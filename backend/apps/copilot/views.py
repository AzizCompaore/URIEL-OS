import os
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

class GeminiCopilotView(APIView):
    """
    Module IA désactivé pour la version actuelle.
    Il sera réintroduit dans la version 2 avec un moteur IA dédié et des règles de sécurité spécifiques.
    """
    def post(self, request):
        return Response({
            'success': False,
            'disabled': True,
            'message': 'L’assistant IA est désactivé pour cette version du produit et sera réintroduit dans la prochaine version.'
        }, status=status.HTTP_410_GONE)

    def get(self, request):
        return Response({
            'success': False,
            'disabled': True,
            'message': 'L’assistant IA est désactivé pour cette version du produit et sera réintroduit dans la prochaine version.'
        }, status=status.HTTP_410_GONE)
