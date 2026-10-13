from django.conf import settings
from django.db import models

class OrganizationUnit(models.Model):
    CODE_CHOICES = [
        ('URIEL_GROUPE', 'Uriel Groupe Holding'),
        ('IMMODIASPO', 'ImmoDiaspo'),
        ('URIEL_AFRIQUE', 'Uriel Group Afrique'),
        ('ACADEMY', 'Uriel Business Academy'),
        ('SIGNATURE_TOUR', 'Signature Tour'),
    ]
    code = models.CharField(max_length=50, choices=CODE_CHOICES, unique=True)
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    country = models.CharField(max_length=10, default='CI')
    currency = models.CharField(max_length=10, default='EUR')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.code})"

class AuditLog(models.Model):
    ACTION_CHOICES = [
        ('CREATE', 'Création'),
        ('UPDATE', 'Mise à jour'),
        ('DELETE', 'Suppression'),
        ('STAGE_CHANGE', 'Changement d\'étape'),
        ('PRICE_OVERRIDE', 'Modification de prix'),
        ('DOCUMENT_APPROVAL', 'Validation légale de document'),
        ('PAYMENT_RECORDED', 'Enregistrement de paiement VEFA'),
        ('WEBHOOK_INGESTION', 'Capture lead via Webhook'),
    ]
    timestamp = models.DateTimeField(auto_now_add=True)
    user_name = models.CharField(max_length=150)
    user_role = models.CharField(max_length=100)
    action = models.CharField(max_length=50, choices=ACTION_CHOICES)
    entity_type = models.CharField(max_length=100)
    entity_id = models.CharField(max_length=100)
    description = models.TextField()
    previous_value = models.TextField(blank=True, null=True)
    new_value = models.TextField(blank=True, null=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='audit_entries',
    )

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"[{self.timestamp.strftime('%Y-%m-%d %H:%M')}] {self.user_name} - {self.action} ({self.entity_type})"
