from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ConstructionMilestoneViewSet

router = DefaultRouter()
router.register(r'milestones', ConstructionMilestoneViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
