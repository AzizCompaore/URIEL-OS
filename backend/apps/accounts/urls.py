from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import UserViewSet, current_user, login, update_current_user_profile, verify_access_code

router = DefaultRouter()
router.register(r'users', UserViewSet)

urlpatterns = [
    path('auth/login/', login, name='login'),
    path('auth/verify-code/', verify_access_code, name='verify-access-code'),
    path('me/', current_user, name='current-user'),
    path('me/profile/', update_current_user_profile, name='update-current-user-profile'),
    path('', include(router.urls)),
]
