from pathlib import Path
import mimetypes

from django.http import FileResponse
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from apps.accounts.permissions import NotaryManagementRequired
from apps.core.api import AuditedModelViewSet
from .models import DocumentItem
from .serializers import DocumentItemSerializer


class DocumentItemViewSet(AuditedModelViewSet):
    queryset = DocumentItem.objects.all().order_by('-uploaded_at')
    serializer_class = DocumentItemSerializer

    def get_permissions(self):
        return [IsAuthenticated(), NotaryManagementRequired()]

    def perform_create(self, serializer):
        self.record_audit('CREATE', serializer.save())

    def perform_update(self, serializer):
        self.record_audit('UPDATE', serializer.save())

    def perform_destroy(self, instance):
        self.record_audit('DELETE', instance)
        instance.file.delete(save=False)
        instance.delete()

    @action(detail=True, methods=['get'])
    def download(self, request, pk=None):
        document = self.get_object()
        if not document.file:
            raise ValidationError({'file': 'Aucun fichier n’est associé à ce document.'})
        filename = Path(document.file.name).name
        content_type = mimetypes.guess_type(filename)[0] or 'application/octet-stream'
        return FileResponse(document.file.open('rb'), as_attachment=True, filename=filename, content_type=content_type)
