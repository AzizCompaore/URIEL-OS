from rest_framework import serializers

from .models import ConstructionMilestone, MilestoneEvidence
from apps.programs.models import Program


class MilestoneEvidenceSerializer(serializers.ModelSerializer):
    date = serializers.DateTimeField(source='created_at', read_only=True)

    class Meta:
        model = MilestoneEvidence
        fields = ('id', 'caption', 'date')
        read_only_fields = fields

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['id'] = str(instance.pk)
        data['date'] = instance.created_at.date().isoformat()
        data['url'] = f'/api/v1/operations/milestones/{instance.milestone_id}/photos/{instance.pk}/download/'
        return data


class ConstructionMilestoneSerializer(serializers.ModelSerializer):
    programId = serializers.PrimaryKeyRelatedField(
        source='program', queryset=Program.objects.all(), required=False, allow_null=True,
    )
    stepNumber = serializers.IntegerField(source='step_number', required=False)
    progressPercentage = serializers.IntegerField(source='progress_percentage')
    targetDate = serializers.DateField(source='target_date')
    completedDate = serializers.DateField(source='actual_date', required=False, allow_null=True)
    technicalInspector = serializers.CharField(source='technical_inspector', required=False, allow_blank=True)
    photos = serializers.SerializerMethodField()

    class Meta:
        model = ConstructionMilestone
        fields = (
            'id', 'programId', 'title', 'stepNumber', 'category',
            'progressPercentage', 'status', 'targetDate', 'completedDate',
            'technicalInspector', 'photos', 'comments', 'description',
        )

    def get_fields(self):
        fields = super().get_fields()
        return fields

    def validate_progressPercentage(self, value):
        if not 0 <= value <= 100:
            raise serializers.ValidationError('La progression doit être comprise entre 0 et 100 %.')
        return value

    def get_photos(self, instance):
        legacy_photos = instance.photos if isinstance(instance.photos, list) else []
        evidence_photos = MilestoneEvidenceSerializer(instance.evidence_photos.all(), many=True).data
        return legacy_photos + evidence_photos

    def to_internal_value(self, data):
        mapped = data.copy()
        if data.get('programId') == '':
            mapped['programId'] = None
        if data.get('status'):
            mapped['status'] = {
                'VALIDE_CONTROLE_TECHNIQUE': 'COMPLETED',
                'EN_COURS': 'IN_PROGRESS',
                'A_VENIR': 'UPCOMING',
                'RETARD': 'DELAYED',
            }.get(data['status'], data['status'])
        return super().to_internal_value(mapped)

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['id'] = str(instance.pk)
        data['programId'] = str(instance.program_id or '')
        data['status'] = {
            'COMPLETED': 'VALIDE_CONTROLE_TECHNIQUE',
            'IN_PROGRESS': 'EN_COURS',
            'UPCOMING': 'A_VENIR',
            'DELAYED': 'RETARD',
        }.get(instance.status, instance.status)
        return data
