from django.urls import path
from .views import GeminiCopilotView

urlpatterns = [
    path('chat/', GeminiCopilotView.as_view(), name='copilot-chat'),
]
