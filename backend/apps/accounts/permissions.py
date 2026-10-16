from rest_framework.permissions import BasePermission
from rest_framework.throttling import AnonRateThrottle, ScopedRateThrottle
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import AccessToken


class PrimaryAdminOnly(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_superuser)


class FigureCodeRateThrottle(ScopedRateThrottle):
    scope = 'access_code'


class LoginRateThrottle(AnonRateThrottle):
    scope = 'login'


class FigureAccessRequired(BasePermission):
    message = 'Un code personnel valide est requis pour consulter ces chiffres.'

    def has_permission(self, request, view):
        user = request.user
        token_string = request.headers.get('X-Uriel-Figure-Token', '')
        if not user or not user.is_authenticated:
            return False
        if not user.is_superuser and not user.can_view_key_figures:
            return False
        if not token_string:
            return False

        try:
            token = AccessToken(token_string)
        except TokenError:
            return False

        return (
            str(token.get('user_id')) == str(user.pk)
            and token.get('figures_unlocked') is True
            and token.get('access_code_hash') == user.access_code_hash
        )


def can_edit_key_figures(request):
    user = request.user
    return bool(
        user
        and user.is_authenticated
        and (user.is_superuser or user.can_edit_key_figures)
        and FigureAccessRequired().has_permission(request, None)
    )


def can_view_key_figures(request):
    return FigureAccessRequired().has_permission(request, None)


class ProgramCatalogReadRequired(BasePermission):
    message = 'Votre compte ne dispose pas du droit de consulter les programmes.'

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        return bool(
            user.is_superuser
            or user.can_create_programs
            or user.can_edit_assets
            or FigureAccessRequired().has_permission(request, view)
        )


class AssetCatalogReadRequired(BasePermission):
    message = 'Votre compte ne dispose pas du droit de consulter les lots.'

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        return bool(
            user.is_superuser
            or user.can_edit_assets
        )


class FinanceCatalogReadRequired(BasePermission):
    message = 'Votre compte ne dispose pas du droit de consulter le module financier.'

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        return bool(
            user.is_superuser
            or user.can_manage_finance
        )


class OpportunityCatalogReadRequired(BasePermission):
    message = 'Votre compte ne dispose pas du droit de consulter les opportunités.'

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        return bool(
            user.is_superuser
            or user.can_manage_leads
        )


class DomainPermission(BasePermission):
    flag = None
    message = 'Votre compte ne dispose pas du droit requis pour cette opération.'

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if user.is_superuser or request.method in ('GET', 'HEAD', 'OPTIONS'):
            return True
        return bool(self.flag and getattr(user, self.flag, False))


class LeadManagementRequired(DomainPermission):
    flag = 'can_manage_leads'


class ProgramManagementRequired(DomainPermission):
    flag = 'can_create_programs'


class AssetManagementRequired(DomainPermission):
    flag = 'can_edit_assets'


class FinanceManagementRequired(DomainPermission):
    flag = 'can_manage_finance'


class NotaryManagementRequired(DomainPermission):
    flag = 'can_validate_notary'


class OperationsManagementRequired(DomainPermission):
    flag = 'can_create_programs'


class AuditAccessRequired(BasePermission):
    message = 'Votre compte ne dispose pas du droit de consulter le journal d’audit.'

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user and user.is_authenticated
            and (user.is_superuser or user.can_access_audit)
        )
