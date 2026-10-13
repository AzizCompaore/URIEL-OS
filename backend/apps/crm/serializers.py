from rest_framework import serializers

from .models import AttentionItem, ClientProject, Contact, InteractionLog, Opportunity
from apps.accounts.models import User
from apps.programs.models import Asset, Program


class InteractionLogSerializer(serializers.ModelSerializer):
    type = serializers.ChoiceField(
        choices=('CALL', 'WHATSAPP', 'EMAIL', 'MEETING', 'NOTE', 'EVENT_VISIT'),
        write_only=True,
    )
    contactId = serializers.PrimaryKeyRelatedField(source='contact', queryset=Contact.objects.all())
    projectId = serializers.PrimaryKeyRelatedField(
        source='project', queryset=ClientProject.objects.all(), required=False, allow_null=True,
    )
    authorName = serializers.CharField(source='author_name')
    createdAt = serializers.DateTimeField(source='date', read_only=True)
    details = serializers.CharField(source='summary')

    class Meta:
        model = InteractionLog
        fields = ('id', 'contactId', 'projectId', 'type', 'summary', 'details', 'authorName', 'createdAt')
        read_only_fields = ('id', 'createdAt', 'summary')

    def create(self, validated_data):
        interaction_type = validated_data.pop('type', 'CALL')
        validated_data['channel'] = {
            'CALL': 'PHONE',
            'MEETING': 'VISIO',
            'NOTE': 'PHONE',
            'EVENT_VISIT': 'EVENT',
        }.get(interaction_type, 'WHATSAPP')
        return super().create(validated_data)

    def to_internal_value(self, data):
        mapped = data.copy()
        if data.get('projectId') == '':
            mapped['projectId'] = None
        return super().to_internal_value(mapped)

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['id'] = str(instance.pk)
        data['type'] = {
            'PHONE': 'CALL', 'WHATSAPP': 'WHATSAPP', 'EMAIL': 'EMAIL',
            'VISIO': 'MEETING', 'EVENT': 'EVENT_VISIT',
        }.get(instance.channel, 'NOTE')
        data['details'] = instance.summary
        data['contactId'] = str(instance.contact_id)
        data['projectId'] = str(instance.project_id or '')
        return data

class OpportunitySerializer(serializers.ModelSerializer):
    contactId = serializers.PrimaryKeyRelatedField(source='contact', queryset=Contact.objects.all())
    programId = serializers.PrimaryKeyRelatedField(
        source='program', queryset=Program.objects.all(), required=False, allow_null=True,
    )
    assetId = serializers.PrimaryKeyRelatedField(
        source='asset', queryset=Asset.objects.all(), required=False, allow_null=True,
    )
    projectId = serializers.PrimaryKeyRelatedField(
        source='project', queryset=ClientProject.objects.all(), required=False, allow_null=True,
    )
    assignedUserId = serializers.PrimaryKeyRelatedField(
        source='assigned_user', queryset=User.objects.filter(is_active=True), required=False, allow_null=True,
    )
    amountEur = serializers.DecimalField(source='estimated_amount_eur', max_digits=12, decimal_places=2)
    probabilityPct = serializers.IntegerField(source='probability_percentage')
    expectedCloseDate = serializers.DateField(source='expected_close_date', required=False, allow_null=True)
    lostReason = serializers.CharField(source='lost_reason', required=False, allow_blank=True)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)
    updatedAt = serializers.DateTimeField(source='updated_at', read_only=True)

    class Meta:
        model = Opportunity
        fields = (
            'id', 'title', 'contactId', 'programId', 'assetId', 'projectId', 'stage',
            'amountEur', 'probabilityPct', 'assignedUserId', 'expectedCloseDate',
            'source', 'lostReason', 'createdAt', 'updatedAt',
        )
        read_only_fields = ('id', 'createdAt', 'updatedAt')

    def get_fields(self):
        from apps.accounts.models import User
        from apps.programs.models import Asset, Program

        fields = super().get_fields()
        fields['programId'].queryset = Program.objects.all()
        fields['assetId'].queryset = Asset.objects.all()
        fields['assignedUserId'].queryset = User.objects.filter(is_active=True)
        return fields

    def validate_probabilityPct(self, value):
        if not 0 <= value <= 100:
            raise serializers.ValidationError('La probabilité doit être comprise entre 0 et 100 %.')
        return value

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['id'] = str(instance.pk)
        data['assignedUserId'] = str(instance.assigned_user_id or '')
        data['programId'] = str(instance.program_id or '')
        data['assetId'] = str(instance.asset_id or '')
        data['projectId'] = str(instance.project_id or '')
        return data

    def to_internal_value(self, data):
        mapped = data.copy()
        for key in ('programId', 'assetId', 'projectId', 'assignedUserId'):
            if data.get(key) == '':
                mapped[key] = None
        return super().to_internal_value(mapped)


class ContactSerializer(serializers.ModelSerializer):
    firstName = serializers.CharField(source='first_name')
    lastName = serializers.CharField(source='last_name')
    whatsappPhone = serializers.CharField(source='whatsapp_phone', required=False, allow_blank=True)
    residenceCountry = serializers.CharField(source='residence_country', required=False, allow_blank=True)
    residenceCity = serializers.CharField(source='residence_city', required=False, allow_blank=True)
    projectProfile = serializers.ChoiceField(
        source='project_profile', choices=Contact.PROJECT_CHOICES, required=False, allow_blank=True,
    )
    kycStatus = serializers.ChoiceField(source='kyc_status', choices=Contact.KYC_CHOICES, required=False)
    leadScore = serializers.IntegerField(source='lead_score', required=False)
    assignedAgentId = serializers.PrimaryKeyRelatedField(
        source='assigned_to', queryset=User.objects.filter(is_active=True), required=False, allow_null=True,
    )
    budgetMinEur = serializers.DecimalField(source='budget_min_eur', max_digits=12, decimal_places=2)
    budgetMaxEur = serializers.DecimalField(source='budget_max_eur', max_digits=12, decimal_places=2)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)
    lastContactedAt = serializers.SerializerMethodField()
    opportunities = OpportunitySerializer(many=True, read_only=True)
    interactions = InteractionLogSerializer(many=True, read_only=True)

    class Meta:
        model = Contact
        fields = (
            'id', 'firstName', 'lastName', 'email', 'phone', 'whatsappPhone',
            'residenceCountry', 'residenceCity', 'types', 'projectProfile', 'kycStatus', 'leadScore',
            'source', 'campaign', 'medium', 'assignedAgentId', 'budgetMinEur',
            'budgetMaxEur', 'notes', 'createdAt', 'lastContactedAt', 'opportunities', 'interactions',
        )
        read_only_fields = ('id', 'createdAt', 'lastContactedAt', 'opportunities', 'interactions')

    def get_fields(self):
        from apps.accounts.models import User

        fields = super().get_fields()
        fields['assignedAgentId'].queryset = User.objects.filter(is_active=True)
        return fields

    def get_lastContactedAt(self, instance):
        interaction = instance.interactions.order_by('-date').first()
        return interaction.date if interaction else None

    def validate(self, attrs):
        minimum = attrs.get('budget_min_eur', getattr(self.instance, 'budget_min_eur', 0))
        maximum = attrs.get('budget_max_eur', getattr(self.instance, 'budget_max_eur', 0))
        if maximum < minimum:
            raise serializers.ValidationError({'budgetMaxEur': 'Le budget maximal doit être supérieur au budget minimal.'})
        return attrs

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['id'] = str(instance.pk)
        data['assignedAgentId'] = str(instance.assigned_to_id or '')
        return data

    def validate_leadScore(self, value):
        if not 0 <= value <= 100:
            raise serializers.ValidationError('Le score doit être compris entre 0 et 100.')
        return value

    def to_internal_value(self, data):
        mapped = data.copy()
        if data.get('assignedAgentId') == '':
            mapped['assignedAgentId'] = None
        return super().to_internal_value(mapped)


class AttentionItemSerializer(serializers.ModelSerializer):
    priority = serializers.SerializerMethodField()
    category = serializers.SerializerMethodField()
    actionLabel = serializers.CharField(source='action_label')
    targetModule = serializers.CharField(source='target_module')
    targetId = serializers.CharField(source='target_id')
    createdAt = serializers.DateTimeField(source='created_at')

    class Meta:
        model = AttentionItem
        fields = ('id', 'priority', 'category', 'title', 'description', 'actionLabel', 'targetModule', 'targetId', 'createdAt')

    def get_priority(self, instance):
        return {'HIGH': 'CRITIQUE', 'MEDIUM': 'HAUTE', 'LOW': 'MOYENNE'}.get(instance.severity, 'MOYENNE')

    def get_category(self, instance):
        return {
            'PAYMENT_OVERDUE': 'FINANCE',
            'KYC_MISSING': 'KYC_LEGAL',
            'UNASSIGNED_LEAD': 'COMMERCIAL',
            'MILESTONE_DELAY': 'CHANTIER',
        }.get(instance.type, 'COMMERCIAL')

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['id'] = str(instance.pk)
        return data


class ClientProjectSerializer(serializers.ModelSerializer):
    contactId = serializers.PrimaryKeyRelatedField(source='contact', queryset=Contact.objects.all())
    programId = serializers.PrimaryKeyRelatedField(source='program', queryset=Program.objects.all())
    assignedManagerId = serializers.PrimaryKeyRelatedField(
        source='assigned_manager', queryset=User.objects.filter(is_active=True), required=False, allow_null=True,
    )
    selectedAssetId = serializers.PrimaryKeyRelatedField(
        source='selected_asset', queryset=Asset.objects.all(), required=False, allow_null=True,
    )
    referenceNumber = serializers.CharField(source='reference_number')
    currentStep = serializers.IntegerField(source='current_step')
    totalBudgetEur = serializers.DecimalField(source='total_budget_eur', max_digits=12, decimal_places=2)
    equityContributionEur = serializers.DecimalField(source='equity_contribution_eur', max_digits=12, decimal_places=2)
    bankFinancingEur = serializers.DecimalField(source='bank_financing_eur', max_digits=12, decimal_places=2)
    targetDeliveryDate = serializers.DateField(source='target_delivery_date', required=False, allow_null=True)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)

    class Meta:
        model = ClientProject
        fields = (
            'id', 'referenceNumber', 'contactId', 'programId', 'title', 'archetype',
            'currentStep', 'status', 'totalBudgetEur', 'equityContributionEur',
            'bankFinancingEur', 'assignedManagerId', 'selectedAssetId', 'notes',
            'createdAt', 'targetDeliveryDate',
        )
        read_only_fields = ('id', 'createdAt')

    def get_fields(self):
        from apps.accounts.models import User
        from apps.programs.models import Asset, Program

        fields = super().get_fields()
        fields['programId'].queryset = Program.objects.all()
        fields['assignedManagerId'].queryset = User.objects.filter(is_active=True)
        fields['selectedAssetId'].queryset = Asset.objects.all()
        return fields

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['id'] = str(instance.pk)
        data['contactId'] = str(instance.contact_id)
        data['programId'] = str(instance.program_id)
        data['assignedManagerId'] = str(instance.assigned_manager_id or '')
        data['selectedAssetId'] = str(instance.selected_asset_id or '')
        return data

    def to_internal_value(self, data):
        mapped = data.copy()
        for key in ('assignedManagerId', 'selectedAssetId'):
            if data.get(key) == '':
                mapped[key] = None
        return super().to_internal_value(mapped)
