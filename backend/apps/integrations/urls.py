from django.urls import path
from .views import NoemaLeadWebhookView

urlpatterns = [
    path('noema/lead/', NoemaLeadWebhookView.as_view(), name='noema-lead-webhook'),
    path('noema/leads/', NoemaLeadWebhookView.as_view(), name='noema-leads-list'),
]
