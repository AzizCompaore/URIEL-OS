from rest_framework import viewsets, filters
from rest_framework.exceptions import ValidationError
from rest_framework.decorators import action
from rest_framework.response import Response
from apps.accounts.permissions import (
    AssetManagementRequired, FigureAccessRequired, ProgramManagementRequired,
)
from apps.core.api import AuditedModelViewSet
from .models import Program, Asset
from .serializers import ProgramSerializer, AssetSerializer

class ProgramViewSet(AuditedModelViewSet):
    queryset = Program.objects.all()
    serializer_class = ProgramSerializer
    def get_permissions(self):
        if self.request.method in ('GET', 'HEAD', 'OPTIONS'):
            return [FigureAccessRequired()]
        return [ProgramManagementRequired()]

class AssetViewSet(AuditedModelViewSet):
    queryset = Asset.objects.all()
    serializer_class = AssetSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['lot_number', 'typology', 'status', 'buyer_name']
    def get_permissions(self):
        if self.request.method in ('GET', 'HEAD', 'OPTIONS'):
            return [FigureAccessRequired()]
        return [AssetManagementRequired()]

    @action(detail=True, methods=['patch'])
    def change_status(self, request, pk=None):
        asset = self.get_object()
        new_status = request.data.get('status')
        buyer_name = request.data.get('buyer_name', asset.buyer_name)
        if not new_status:
            raise ValidationError({'status': 'Ce champ est obligatoire.'})
        asset.status = new_status
        asset.buyer_name = buyer_name
        asset.full_clean()
        asset.save()
        self.record_audit('UPDATE', asset)
        return Response(AssetSerializer(asset).data)
