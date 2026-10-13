from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PaymentScheduleItemViewSet

router = DefaultRouter()
router.register(r'schedules', PaymentScheduleItemViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
