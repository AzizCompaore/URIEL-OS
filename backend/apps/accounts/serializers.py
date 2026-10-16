import json

from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers
from .models import User


class UserPermissionsSerializer(serializers.Serializer):
    canCreatePrograms = serializers.BooleanField(source='can_create_programs')
    canEditAssets = serializers.BooleanField(source='can_edit_assets')
    canManageLeads = serializers.BooleanField(source='can_manage_leads')
    canValidateNotary = serializers.BooleanField(source='can_validate_notary')
    canManageFinance = serializers.BooleanField(source='can_manage_finance')
    canAccessAudit = serializers.BooleanField(source='can_access_audit')
    canViewKeyFigures = serializers.BooleanField(source='can_view_key_figures')
    canEditKeyFigures = serializers.BooleanField(source='can_edit_key_figures')


class UserSerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()
    name = serializers.SerializerMethodField()
    organizationCode = serializers.CharField(source='organization', read_only=True)
    roleTitle = serializers.CharField(source='role_title', read_only=True)
    isSuperAdmin = serializers.BooleanField(source='is_superuser', read_only=True)
    avatar = serializers.SerializerMethodField()
    permissions = serializers.SerializerMethodField()
    status = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name', 'name',
            'role', 'roleTitle', 'organizationCode', 'phone', 'location',
            'avatar', 'isSuperAdmin', 'status', 'permissions'
        ]
        read_only_fields = fields

    def get_name(self, obj):
        return obj.get_full_name() or obj.username

    def get_id(self, obj):
        return str(obj.pk)

    def get_avatar(self, obj):
        if obj.avatar_image:
            request = self.context.get('request')
            return request.build_absolute_uri(obj.avatar_image.url) if request else obj.avatar_image.url
        return obj.avatar

    def get_permissions(self, obj):
        return {
            'canManageUsers': obj.is_superuser,
            'canCreatePrograms': obj.can_create_programs,
            'canEditAssets': obj.can_edit_assets,
            'canManageLeads': obj.can_manage_leads,
            'canValidateNotary': obj.can_validate_notary,
            'canManageFinance': obj.can_manage_finance,
            'canAccessAudit': obj.can_access_audit,
            'canViewKeyFigures': obj.can_view_key_figures or obj.is_superuser,
            'canEditKeyFigures': obj.can_edit_key_figures or obj.is_superuser,
        }

    def get_status(self, obj):
        return 'ACTIVE' if obj.is_active else 'SUSPENDED'


class ProfileUpdateSerializer(serializers.ModelSerializer):
    name = serializers.CharField(write_only=True, required=False, max_length=150)
    email = serializers.EmailField(required=False)
    phone = serializers.CharField(required=False, allow_blank=True, max_length=50)
    location = serializers.CharField(required=False, allow_blank=True, max_length=150)
    avatarFile = serializers.ImageField(write_only=True, required=False, allow_null=True)
    password = serializers.CharField(write_only=True, min_length=10, required=False, trim_whitespace=False)

    class Meta:
        model = User
        fields = ['name', 'email', 'phone', 'location', 'avatarFile', 'password']

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(email__iexact=value).exclude(pk=self.instance.pk).exists():
            raise serializers.ValidationError('Un compte existe déjà avec cette adresse e-mail.')
        return value

    def validate_password(self, value):
        try:
            validate_password(value, user=self.instance)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.messages) from exc
        return value

    def validate_avatarFile(self, value):
        if value and value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError('La photo de profil ne peut pas dépasser 5 Mo.')
        return value

    def update(self, instance, validated_data):
        name = validated_data.pop('name', None)
        password = validated_data.pop('password', None)
        avatar_file = validated_data.pop('avatarFile', None)

        if name is not None:
            instance.first_name, _, instance.last_name = name.strip().partition(' ')
        for field, value in validated_data.items():
            setattr(instance, field, value)
        instance.username = instance.email.lower()
        if password:
            instance.set_password(password)
        if avatar_file:
            instance.avatar_image = avatar_file
        instance.save()
        return instance

    def to_representation(self, instance):
        return UserSerializer(instance, context=self.context).data


class ManagedUserSerializer(serializers.ModelSerializer):
    name = serializers.CharField(write_only=True)
    organizationCode = serializers.CharField(source='organization')
    roleTitle = serializers.CharField(source='role_title', required=False, allow_blank=True)
    permissions = UserPermissionsSerializer()
    password = serializers.CharField(write_only=True, min_length=10, required=False)
    accessCode = serializers.CharField(write_only=True, min_length=6, max_length=6, required=False, trim_whitespace=False)
    avatarFile = serializers.ImageField(write_only=True, required=False, allow_null=True)
    isSuperAdmin = serializers.BooleanField(source='is_superuser', read_only=True)
    avatar = serializers.SerializerMethodField()
    status = serializers.ChoiceField(
        choices=('ACTIVE', 'SUSPENDED'),
        source='is_active',
        required=False,
        default='ACTIVE',
    )

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'name', 'role', 'roleTitle',
            'organizationCode', 'phone', 'location', 'avatar', 'avatarFile',
            'isSuperAdmin', 'status', 'permissions', 'password', 'accessCode'
        ]
        read_only_fields = ['id', 'username', 'avatar', 'isSuperAdmin']

    def get_avatar(self, obj):
        if obj.avatar_image:
            request = self.context.get('request')
            return request.build_absolute_uri(obj.avatar_image.url) if request else obj.avatar_image.url
        return obj.avatar

    def to_representation(self, instance):
        return UserSerializer(instance, context=self.context).data

    def validate_email(self, value):
        value = value.strip().lower()
        queryset = User.objects.filter(email__iexact=value)
        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)
        if queryset.exists():
            raise serializers.ValidationError('Un compte existe déjà avec cette adresse e-mail.')
        return value

    def validate_password(self, value):
        user = User(
            username=self.initial_data.get('email', ''),
            email=self.initial_data.get('email', ''),
            first_name=str(self.initial_data.get('name', '')).split(' ', 1)[0],
        )
        try:
            validate_password(value, user=user)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.messages) from exc
        return value

    def validate_accessCode(self, value):
        if not value.isdigit():
            raise serializers.ValidationError('Le code personnel doit contenir exactement 6 chiffres.')
        return value

    def validate_avatarFile(self, value):
        if value and value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError('La photo de profil ne peut pas dépasser 5 Mo.')
        return value

    def validate_status(self, value):
        return value == 'ACTIVE'

    def validate(self, attrs):
        if self.instance and self.instance.is_superuser:
            raise serializers.ValidationError('Le compte administrateur principal ne peut pas être modifié ici.')
        permissions = attrs.get('permissions', {})
        if permissions.get('can_edit_key_figures') and not permissions.get('can_view_key_figures'):
            raise serializers.ValidationError({
                'permissions': 'La modification des chiffres clés exige aussi leur consultation autorisée.'
            })
        if not self.instance and not attrs.get('password'):
            raise serializers.ValidationError({'password': 'Un mot de passe est requis pour créer le compte.'})
        if not self.instance and not attrs.get('accessCode'):
            raise serializers.ValidationError({'accessCode': 'Un code personnel à 6 chiffres est requis.'})
        return attrs

    def to_internal_value(self, data):
        if hasattr(data, 'get') and isinstance(data.get('permissions'), str):
            try:
                permissions = json.loads(data.get('permissions'))
            except json.JSONDecodeError as exc:
                raise serializers.ValidationError({'permissions': 'Format des permissions invalide.'}) from exc
            if not isinstance(permissions, dict):
                raise serializers.ValidationError({'permissions': 'Les permissions doivent être un objet.'})
            data = data.dict() if hasattr(data, 'dict') else data.copy()
            data['permissions'] = permissions
        return super().to_internal_value(data)

    def _set_permissions(self, user, permissions):
        for field, value in permissions.items():
            setattr(user, field, value)

    def create(self, validated_data):
        permissions = validated_data.pop('permissions')
        password = validated_data.pop('password')
        access_code = validated_data.pop('accessCode')
        avatar_file = validated_data.pop('avatarFile', None)
        name = validated_data.pop('name')
        is_active = validated_data.pop('is_active', True)
        first_name, _, last_name = name.strip().partition(' ')
        email = validated_data['email'].lower()
        user = User(
            **validated_data,
            username=email,
            first_name=first_name,
            last_name=last_name,
            is_active=is_active,
            is_staff=False,
            is_superuser=False,
        )
        user.set_password(password)
        user.set_access_code(access_code)
        self._set_permissions(user, permissions)
        if avatar_file:
            user.avatar_image = avatar_file
        user.save()
        return user

    def update(self, instance, validated_data):
        permissions = validated_data.pop('permissions')
        password = validated_data.pop('password', None)
        access_code = validated_data.pop('accessCode', None)
        avatar_file = validated_data.pop('avatarFile', None)
        name = validated_data.pop('name', instance.get_full_name())
        instance.first_name, _, instance.last_name = name.strip().partition(' ')
        for field, value in validated_data.items():
            setattr(instance, field, value)
        instance.username = instance.email.lower()
        self._set_permissions(instance, permissions)
        if password:
            instance.set_password(password)
        if access_code:
            instance.set_access_code(access_code)
        if avatar_file:
            instance.avatar_image = avatar_file
        instance.save()
        return instance
