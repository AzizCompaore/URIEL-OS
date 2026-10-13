from rest_framework import serializers, viewsets
from rest_framework.permissions import IsAuthenticated
from apps.accounts.permissions import AuditAccessRequired

from .models import AuditLog


class AuditedModelViewSet(viewsets.ModelViewSet):
    def record_audit(self, action, instance):
        user = self.request.user
        AuditLog.objects.create(
            user=user,
            user_name=user.get_full_name() or user.email,
            user_role=user.get_role_display() if hasattr(user, 'get_role_display') else '',
            action=action,
            entity_type=instance.__class__.__name__,
            entity_id=str(instance.pk),
            description=f'{action} {instance.__class__.__name__} #{instance.pk}',
        )

    def perform_create(self, serializer):
        self.record_audit('CREATE', serializer.save())

    def perform_update(self, serializer):
        self.record_audit('UPDATE', serializer.save())

    def perform_destroy(self, instance):
        self.record_audit('DELETE', instance)
        instance.delete()


class AuditLogSerializer(serializers.ModelSerializer):
    id = serializers.CharField(read_only=True)
    userName = serializers.CharField(source='user_name')
    userRole = serializers.CharField(source='user_role')
    entityType = serializers.CharField(source='entity_type')
    entityId = serializers.CharField(source='entity_id')

    class Meta:
        model = AuditLog
        fields = ('id', 'timestamp', 'userName', 'userRole', 'action', 'entityType', 'entityId', 'description')


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.all().order_by('-timestamp')
    serializer_class = AuditLogSerializer
    permission_classes = [IsAuthenticated, AuditAccessRequired]
