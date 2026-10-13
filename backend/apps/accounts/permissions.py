from rest_framework.permissions import BasePermission
from rest_framework.throttling import ScopedRateThrottle
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import AccessToken


class PrimaryAdminOnly(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_superuser)


class FigureCodeRateThrottle(ScopedRateThrottle):
    scope = 'access_code'


class FigureAccessRequired(BasePermission):
    message = 'Un code personnel valide est requis pour consulter ces chiffres.'

    def has_permission(self, request, view):
        user = request.user
        token_string = request.headers.get('X-Uriel-Figure-Token', '')
        if not user or not user.is_authenticated or not user.can_view_key_figures or not token_string:
            return False

        try:
            token = AccessToken(token_string)
        except TokenError:
            return False

        return (
            token.get('user_id') == str(user.pk)
            and token.get('figures_unlocked') is True
            and token.get('access_code_hash') == user.access_code_hash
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
