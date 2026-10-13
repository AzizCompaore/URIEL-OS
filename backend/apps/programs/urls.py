from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ProgramViewSet, AssetViewSet

router = DefaultRouter()
router.register(r'list', ProgramViewSet)
router.register(r'assets', AssetViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
