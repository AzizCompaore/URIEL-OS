from rest_framework import serializers, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db.models import Count, Sum
from django.db.models.functions import TruncMonth
from django.db import models
from apps.accounts.permissions import AuditAccessRequired
from apps.accounts.permissions import FigureAccessRequired
from apps.crm.models import ClientProject, Contact, Opportunity
from apps.finance.models import PaymentScheduleItem
from apps.programs.models import Asset

from .models import AuditLog


class AuditedModelViewSet(viewsets.ModelViewSet):
    def record_audit(self, action, instance):
        user = self.request.user
        AuditLog.objects.create(
            user=user,
            user_name=user.get_full_name() or user.email,
            user_role=user.get_role_display() if hasattr(user, 'get_role_display') else '',
            action=action,
            entity_type=instance.__class__.__name__,
            entity_id=str(instance.pk),
            description=f'{action} {instance.__class__.__name__} #{instance.pk}',
        )

    def perform_create(self, serializer):
        self.record_audit('CREATE', serializer.save())

    def perform_update(self, serializer):
        self.record_audit('UPDATE', serializer.save())

    def perform_destroy(self, instance):
        self.record_audit('DELETE', instance)
        instance.delete()


class AuditLogSerializer(serializers.ModelSerializer):
    id = serializers.CharField(read_only=True)
    userName = serializers.CharField(source='user_name')
    userRole = serializers.CharField(source='user_role')
    entityType = serializers.CharField(source='entity_type')
    entityId = serializers.CharField(source='entity_id')

    class Meta:
        model = AuditLog
        fields = ('id', 'timestamp', 'userName', 'userRole', 'action', 'entityType', 'entityId', 'description')


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.all().order_by('-timestamp')
    serializer_class = AuditLogSerializer
    permission_classes = [IsAuthenticated, AuditAccessRequired]


@api_view(['GET'])
@permission_classes([IsAuthenticated, FigureAccessRequired])
def analytics_summary(request):
    won_stages = ('RESERVATION_SIGNEE', 'ACTE_NOTARIE', 'GAGNE')
    total_collected = PaymentScheduleItem.objects.aggregate(
        total=Sum('paid_amount_eur'),
    )['total'] or 0
    monthly_collections = PaymentScheduleItem.objects.filter(
        paid_amount_eur__gt=0,
        paid_date__isnull=False,
    ).annotate(
        month=TruncMonth('paid_date'),
    ).values('month').annotate(
        amount=Sum('paid_amount_eur'),
    ).order_by('month')
    opportunity_totals = Opportunity.objects.aggregate(
        pipeline=Sum('estimated_amount_eur'),
        won=Sum(
            'estimated_amount_eur',
            filter=models.Q(stage__in=won_stages),
        ),
    )
    countries = Contact.objects.values('residence_country').annotate(
        count=Count('id'),
    ).order_by('-count', 'residence_country')[:8]
    project_steps = ClientProject.objects.values('current_step').annotate(
        count=Count('id'),
    ).order_by('current_step')
    project_profiles = ClientProject.objects.values('archetype').annotate(
        count=Count('id'),
    )

    return Response({
        'totalAssets': Asset.objects.count(),
        'soldAssets': Asset.objects.filter(status__in=('VENDU', 'LIVRE', 'RESERVE')).count(),
        'totalContacts': Contact.objects.count(),
        'totalProjects': ClientProject.objects.count(),
        'totalPayments': PaymentScheduleItem.objects.count(),
        'totalCollectedEur': float(total_collected),
        'monthlyCollections': [
            {
                'month': item['month'].strftime('%Y-%m'),
                'amountEur': float(item['amount']),
            }
            for item in monthly_collections
        ],
        'opportunitiesCount': Opportunity.objects.count(),
        'pipelineEur': float(opportunity_totals['pipeline'] or 0),
        'wonVolumeEur': float(opportunity_totals['won'] or 0),
        'opportunityStages': list(Opportunity.objects.values('stage').annotate(
            count=Count('id'),
        ).order_by('stage')),
        'assetStatuses': [
            {
                'status': {
                    'DISPONIBLE': 'AVAILABLE',
                    'OPTIONNE': 'OPTIONED',
                    'RESERVE': 'RESERVED',
                    'VENDU': 'SOLD',
                    'LIVRE': 'SOLD',
                    'BLOQUE': 'BLOCKED',
                }.get(item['status'], item['status']),
                'count': item['count'],
            }
            for item in Asset.objects.values('status').annotate(
                count=Count('id'),
            ).order_by('status')
        ],
        'countries': [
            {
                'country': item['residence_country'] or 'Non renseigné',
                'count': item['count'],
            }
            for item in countries
        ],
        'projectsByStep': [
            {'step': item['current_step'], 'count': item['count']}
            for item in project_steps
        ],
        'rentierCount': sum(
            item['count'] for item in project_profiles if item['archetype'] == 'RENTIER'
        ),
        'promoterCount': sum(
            item['count'] for item in project_profiles if item['archetype'] == 'PROMOTEUR'
        ),
    })
