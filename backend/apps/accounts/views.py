from django.contrib.auth import authenticate, get_user_model
from rest_framework import status, viewsets
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework_simplejwt.tokens import AccessToken, RefreshToken
from apps.core.models import AuditLog
from .permissions import FigureAccessRequired, FigureCodeRateThrottle, PrimaryAdminOnly
from .serializers import ManagedUserSerializer, UserSerializer

User = get_user_model()


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all().order_by('first_name', 'last_name')
    serializer_class = UserSerializer

    def get_permissions(self):
        return [PrimaryAdminOnly()]

    def get_serializer_class(self):
        if self.action in ('create', 'update', 'partial_update'):
            return ManagedUserSerializer
        return UserSerializer

    def record_account_audit(self, action, user):
        actor = self.request.user
        AuditLog.objects.create(
            user=actor,
            user_name=actor.get_full_name() or actor.email,
            user_role=actor.get_role_display(),
            action=action,
            entity_type='User',
            entity_id=str(user.pk),
            description=f'{action} User #{user.pk}',
        )

    def perform_create(self, serializer):
        self.record_account_audit('CREATE', serializer.save())

    def perform_update(self, serializer):
        self.record_account_audit('UPDATE', serializer.save())

    def perform_destroy(self, instance):
        if instance.is_superuser:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('Le compte administrateur principal ne peut pas être supprimé.')
        if instance.pk == self.request.user.pk:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('Vous ne pouvez pas supprimer votre propre compte.')
        self.record_account_audit('DELETE', instance)
        instance.delete()


@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([AnonRateThrottle])
def login(request):
    email = str(request.data.get('email', '')).strip().lower()
    password = request.data.get('password', '')
    try:
        user = User.objects.get(email__iexact=email, is_active=True)
    except User.DoesNotExist:
        user = None

    authenticated_user = authenticate(
        request,
        username=user.username if user else email,
        password=password,
    )
    if not authenticated_user or not authenticated_user.is_active:
        return Response({'detail': 'Adresse e-mail ou mot de passe invalide.'}, status=status.HTTP_401_UNAUTHORIZED)

    refresh = RefreshToken.for_user(authenticated_user)
    return Response({
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'user': UserSerializer(authenticated_user, context={'request': request}).data,
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
@throttle_classes([FigureCodeRateThrottle])
def verify_access_code(request):
    code = str(request.data.get('code', ''))
    user = request.user
    if not user.can_view_key_figures or not user.check_access_code(code):
        return Response({'detail': 'Code incorrect ou accès aux chiffres non autorisé.'}, status=status.HTTP_403_FORBIDDEN)

    figure_token = AccessToken.for_user(user)
    figure_token['figures_unlocked'] = True
    figure_token['access_code_hash'] = user.access_code_hash
    return Response({'figureAccessToken': str(figure_token)})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user(request):
    return Response(UserSerializer(request.user, context={'request': request}).data)
