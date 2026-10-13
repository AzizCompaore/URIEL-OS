from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DocumentItemViewSet

router = DefaultRouter()
router.register(r'vault', DocumentItemViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
