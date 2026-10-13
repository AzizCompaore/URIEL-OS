from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    AttentionItemViewSet, ClientProjectViewSet, ContactViewSet,
    InteractionLogViewSet, OpportunityViewSet,
)

router = DefaultRouter()
router.register(r'contacts', ContactViewSet)
router.register(r'opportunities', OpportunityViewSet)
router.register(r'interactions', InteractionLogViewSet)
router.register(r'attention-items', AttentionItemViewSet)
router.register(r'client-projects', ClientProjectViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
