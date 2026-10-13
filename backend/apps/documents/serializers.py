from pathlib import Path

from rest_framework import serializers

from .models import DocumentItem


class DocumentItemSerializer(serializers.ModelSerializer):
    fileName = serializers.SerializerMethodField()
    fileSize = serializers.SerializerMethodField()
    uploadedAt = serializers.DateTimeField(source='uploaded_at', read_only=True)
    uploadedBy = serializers.CharField(source='uploaded_by.get_full_name', read_only=True, allow_null=True)
    verificationStatus = serializers.CharField(source='status', required=False)
    verifiedBy = serializers.CharField(source='validated_by', required=False, allow_blank=True)
    contactId = serializers.SerializerMethodField()
    programId = serializers.SerializerMethodField()
    downloadUrl = serializers.SerializerMethodField()
    relatedEntityName = serializers.CharField(source='related_entity_name', required=False, allow_blank=True)
    related_entity_id = serializers.CharField(write_only=True, required=False, allow_blank=True)
    related_entity_type = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = DocumentItem
        fields = (
            'id', 'title', 'category', 'fileName', 'fileSize', 'contactId',
            'programId', 'uploadedAt', 'uploadedBy', 'verificationStatus',
            'verifiedBy', 'notes', 'file', 'downloadUrl', 'relatedEntityName',
            'related_entity_id', 'related_entity_type',
        )
        read_only_fields = ('id', 'fileName', 'fileSize', 'uploadedAt', 'uploadedBy', 'downloadUrl')

    def get_fileName(self, instance):
        return Path(instance.file.name).name if instance.file else ''

    def get_fileSize(self, instance):
        if not instance.file:
            return ''
        size = instance.file.size
        return f'{size / (1024 * 1024):.2f} Mo' if size >= 1024 * 1024 else f'{size / 1024:.0f} Ko'

    def get_contactId(self, instance):
        return instance.related_entity_id if instance.related_entity_type == 'CONTACT' else None

    def get_programId(self, instance):
        return instance.related_entity_id if instance.related_entity_type == 'PROGRAM' else None

    def get_downloadUrl(self, instance):
        if not instance.file:
            return ''
        request = self.context.get('request')
        url = f'/api/v1/documents/vault/{instance.pk}/download/'
        return request.build_absolute_uri(url) if request else url

    def validate_file(self, value):
        if not value:
            return value
        if value.size > 20 * 1024 * 1024:
            raise serializers.ValidationError('La taille maximale d’un document est de 20 Mo.')
        if Path(value.name).suffix.lower() not in {'.pdf', '.png', '.jpg', '.jpeg', '.doc', '.docx', '.xls', '.xlsx'}:
            raise serializers.ValidationError('Format non autorisé. Formats acceptés : PDF, images et documents Office.')
        return value

    def validate(self, attrs):
        if not self.instance and not attrs.get('file'):
            raise serializers.ValidationError({'file': 'Sélectionnez un fichier à déposer.'})
        return attrs

    def create(self, validated_data):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            validated_data['uploaded_by'] = request.user
        return super().create(validated_data)

    def to_internal_value(self, data):
        mapped = data.copy()
        if 'verificationStatus' in data:
            mapped['verificationStatus'] = {
                'VALIDE_CONFORME': 'VALIDE_CONFORME',
                'REJETE': 'REJETE',
                'EN_ATTENTE': 'EN_ATTENTE',
                'EXPIRE': 'EXPIRE',
            }.get(data['verificationStatus'], data['verificationStatus'])
        mapped['related_entity_id'] = data.get('contactId') or data.get('programId') or ''
        mapped['related_entity_type'] = 'CONTACT' if data.get('contactId') else 'PROGRAM' if data.get('programId') else ''
        mapped['related_entity_name'] = data.get('relatedEntityName', '')
        return super().to_internal_value(mapped)

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['id'] = str(instance.pk)
        data['verifiedBy'] = instance.validated_by or None
        data['verificationStatus'] = {
            'VERIFIE': 'VALIDE_CONFORME',
            'VALIDE_CONFORME': 'VALIDE_CONFORME',
            'EN_ATTENTE': 'EN_ATTENTE',
            'REJETE': 'REJETE',
            'EXPIRE': 'EXPIRE',
            'A_RENOUVELER': 'REJETE',
        }.get(instance.status, instance.status)
        return data
