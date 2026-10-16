"""
URL configuration for URIEL OS project.
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework.decorators import api_view
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.conf import settings
from django.conf.urls.static import static
from rest_framework.decorators import permission_classes
from rest_framework_simplejwt.views import TokenRefreshView
from apps.core.api import AuditLogViewSet
from apps.core.api import analytics_summary
from rest_framework.routers import DefaultRouter

router = DefaultRouter()
router.register('audit-logs', AuditLogViewSet, basename='audit-logs')

@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    return Response({
        'status': 'ok',
        'system': 'URIEL OS — Django REST Framework Core',
        'version': '1.0.0',
        'framework': 'Django 5.0 + DRF',
        'endpoints': {
            'accounts': '/api/v1/accounts/',
            'crm': '/api/v1/crm/',
            'programs': '/api/v1/programs/',
            'finance': '/api/v1/finance/',
            'operations': '/api/v1/operations/',
            'documents': '/api/v1/documents/',
        }
    })

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/v1/accounts/auth/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('api/v1/health/', health_check, name='health-check'),
    path('api/v1/accounts/', include('apps.accounts.urls')),
    path('api/v1/crm/', include('apps.crm.urls')),
    path('api/v1/programs/', include('apps.programs.urls')),
    path('api/v1/finance/', include('apps.finance.urls')),
    path('api/v1/operations/', include('apps.operations.urls')),
    path('api/v1/documents/', include('apps.documents.urls')),
    path('api/v1/core/', include(router.urls)),
    path('api/v1/core/analytics/', analytics_summary, name='analytics-summary'),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
