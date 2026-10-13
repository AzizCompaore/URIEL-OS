import mimetypes
from pathlib import Path

from django.http import FileResponse
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response
from apps.accounts.permissions import OperationsManagementRequired
from apps.core.api import AuditedModelViewSet
from .models import ConstructionMilestone, MilestoneEvidence
from .serializers import ConstructionMilestoneSerializer

class ConstructionMilestoneViewSet(AuditedModelViewSet):
    queryset = ConstructionMilestone.objects.all().order_by('target_date')
    serializer_class = ConstructionMilestoneSerializer

    def get_permissions(self):
        return [OperationsManagementRequired()]

    @action(
        detail=True,
        methods=['post'],
        parser_classes=[MultiPartParser, FormParser],
        url_path='photos',
    )
    def upload_photo(self, request, pk=None):
        milestone = self.get_object()
        photo = request.FILES.get('file')
        if photo is None:
            raise ValidationError({'file': 'Sélectionnez une photo à déposer.'})
        if photo.size > 10 * 1024 * 1024:
            raise ValidationError({'file': 'La photo ne doit pas dépasser 10 Mo.'})
        extension = Path(photo.name).suffix.lower()
        expected_types = {
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.png': 'image/png',
            '.webp': 'image/webp',
        }
        if expected_types.get(extension) != photo.content_type:
            raise ValidationError({'file': 'Formats acceptés : JPEG, PNG ou WebP.'})
        signature = photo.read(12)
        photo.seek(0)
        is_valid_signature = (
            (photo.content_type == 'image/jpeg' and signature.startswith(b'\xff\xd8\xff'))
            or (photo.content_type == 'image/png' and signature.startswith(b'\x89PNG\r\n\x1a\n'))
            or (
                photo.content_type == 'image/webp'
                and signature[:4] == b'RIFF'
                and signature[8:12] == b'WEBP'
            )
        )
        if not is_valid_signature:
            raise ValidationError({'file': 'Le contenu du fichier ne correspond pas à une image valide.'})

        evidence = MilestoneEvidence.objects.create(
            milestone=milestone,
            file=photo,
            caption=str(request.data.get('caption', ''))[:255],
            uploaded_by=request.user,
        )
        self.record_audit('CREATE', evidence)
        return Response(
            ConstructionMilestoneSerializer(milestone).data,
            status=status.HTTP_201_CREATED,
        )

    @action(
        detail=True,
        methods=['get'],
        url_path=r'photos/(?P<photo_id>[^/.]+)/download',
    )
    def download_photo(self, request, pk=None, photo_id=None):
        milestone = self.get_object()
        evidence = get_object_or_404(milestone.evidence_photos, pk=photo_id)
        filename = Path(evidence.file.name).name
        content_type = mimetypes.guess_type(filename)[0] or 'application/octet-stream'
        response = FileResponse(evidence.file.open('rb'), content_type=content_type)
        response['X-Content-Type-Options'] = 'nosniff'
        return response

    @action(
        detail=True,
        methods=['delete'],
        url_path=r'photos/(?P<photo_id>[^/.]+)',
    )
    def delete_photo(self, request, pk=None, photo_id=None):
        milestone = self.get_object()
        evidence = get_object_or_404(milestone.evidence_photos, pk=photo_id)
        self.record_audit('DELETE', evidence)
        evidence.file.delete(save=False)
        evidence.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
