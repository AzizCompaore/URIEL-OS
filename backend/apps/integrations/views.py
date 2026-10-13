from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from apps.crm.models import Contact, Opportunity, AttentionItem
from apps.core.models import AuditLog

class NoemaLeadWebhookView(APIView):
    """
    La synchronisation des données utilisateur du site NOEMA est désactivée pour cette version.
    Toutes les données sont saisies manuellement dans le CRM.
    """
    def post(self, request):
        return Response({
            'success': False,
            'disabled': True,
            'message': 'La synchronisation Noema est désactivée pour cette version. Les données sont saisies manuellement dans le CRM.'
        }, status=status.HTTP_410_GONE)

    def get(self, request):
        return Response({
            'success': False,
            'disabled': True,
            'message': 'La synchronisation Noema est désactivée pour cette version. Les données sont saisies manuellement dans le CRM.'
        }, status=status.HTTP_410_GONE)
