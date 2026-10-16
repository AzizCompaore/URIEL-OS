from rest_framework import status, viewsets
from rest_framework.exceptions import ValidationError
from rest_framework.decorators import action
from rest_framework.response import Response
from apps.accounts.permissions import (
    AssetManagementRequired, FigureAccessRequired, FinanceManagementRequired,
    LeadManagementRequired, NotaryManagementRequired, OpportunityCatalogReadRequired, OperationsManagementRequired,
    ProgramManagementRequired,
)
from apps.core.api import AuditedModelViewSet
from .models import AttentionItem, ClientProject, Contact, InteractionLog, Opportunity
from .serializers import (
    AttentionItemSerializer, ClientProjectSerializer, ContactSerializer,
    InteractionLogSerializer, OpportunitySerializer,
)


class ContactViewSet(AuditedModelViewSet):
    queryset = Contact.objects.all().order_by('-created_at')
    serializer_class = ContactSerializer

    def get_permissions(self):
        return [LeadManagementRequired()]

    def get_queryset(self):
        return Contact.objects.prefetch_related('opportunities', 'interactions').order_by('-created_at')

    @action(detail=True, methods=['post'])
    def add_interaction(self, request, pk=None):
        contact = self.get_object()
        serializer = InteractionLogSerializer(data={
            **request.data,
            'contactId': contact.id
        })
        serializer.is_valid(raise_exception=True)
        interaction = serializer.save()
        self.record_audit('CREATE', interaction)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class OpportunityViewSet(AuditedModelViewSet):
    queryset = Opportunity.objects.all().order_by('-updated_at')
    serializer_class = OpportunitySerializer
    def get_permissions(self):
        if self.request.method in ('GET', 'HEAD', 'OPTIONS'):
            return [OpportunityCatalogReadRequired()]
        return [LeadManagementRequired()]

    @action(detail=True, methods=['patch'])
    def update_stage(self, request, pk=None):
        opportunity = self.get_object()
        new_stage = request.data.get('stage')
        if not new_stage:
            raise ValidationError({'stage': 'Ce champ est obligatoire.'})
        opportunity.stage = new_stage
        opportunity.full_clean()
        opportunity.save()
        self.record_audit('STAGE_CHANGE', opportunity)
        return Response(OpportunitySerializer(opportunity).data)

class InteractionLogViewSet(AuditedModelViewSet):
    queryset = InteractionLog.objects.all().order_by('-date')
    serializer_class = InteractionLogSerializer

    def get_permissions(self):
        return [LeadManagementRequired()]

class AttentionItemViewSet(AuditedModelViewSet):
    queryset = AttentionItem.objects.filter(is_resolved=False).order_by('-created_at')
    serializer_class = AttentionItemSerializer

    def get_permissions(self):
        return [LeadManagementRequired()]

    @action(detail=True, methods=['post'])
    def resolve(self, request, pk=None):
        item = self.get_object()
        item.is_resolved = True
        item.save()
        self.record_audit('UPDATE', item)
        return Response({'status': 'resolved', 'id': item.id})


class ClientProjectViewSet(AuditedModelViewSet):
    queryset = ClientProject.objects.select_related('contact', 'program', 'assigned_manager', 'selected_asset')
    serializer_class = ClientProjectSerializer

    def get_permissions(self):
        return [LeadManagementRequired()]
