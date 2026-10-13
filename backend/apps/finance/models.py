from django.db import models
from django.conf import settings
from apps.crm.models import Contact

class PaymentScheduleItem(models.Model):
    STATUS_CHOICES = [
        ('A_ECHOIR', 'À échoir selon avancement'),
        ('EN_ATTENTE_VIREMENT', 'Appel émis - En attente virement'),
        ('PAYE', 'Encaissé sur compte séquestre notaire'),
        ('EN_RETARD', 'En retard de paiement'),
    ]

    contact = models.ForeignKey(Contact, on_delete=models.CASCADE, related_name='payments')
    project = models.ForeignKey(
        'crm.ClientProject',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='payment_schedules',
    )
    project_label = models.CharField(max_length=255, blank=True)
    lot_number = models.CharField(max_length=50) # ex: A204
    milestone_name = models.CharField(max_length=150) # ex: 'Fondations & Dalle RDC (25%)'
    percentage = models.DecimalField(max_digits=5, decimal_places=2) # 25.00
    amount_eur = models.DecimalField(max_digits=12, decimal_places=2)
    amount_xof = models.DecimalField(max_digits=15, decimal_places=2)
    paid_amount_eur = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    due_date = models.DateField()
    status = models.CharField(max_length=40, choices=STATUS_CHOICES, default='A_ECHOIR')
    paid_date = models.DateField(null=True, blank=True)
    payment_method = models.CharField(max_length=100, blank=True)
    receipt_number = models.CharField(max_length=100, blank=True)
    linked_milestone = models.CharField(max_length=150, blank=True)
    notary_escrow_ref = models.CharField(max_length=100, blank=True)
    bank_name = models.CharField(max_length=150, blank=True)
    receipt_doc_url = models.URLField(blank=True, default='')

    class Meta:
        ordering = ['due_date']

    def __str__(self):
        return f"{self.contact} - {self.lot_number} ({self.milestone_name}): {self.amount_eur} € [{self.status}]"


class PaymentTransaction(models.Model):
    schedule = models.ForeignKey(
        PaymentScheduleItem,
        on_delete=models.CASCADE,
        related_name='transactions',
    )
    amount_eur = models.DecimalField(max_digits=12, decimal_places=2)
    payment_date = models.DateField()
    payment_method = models.CharField(max_length=100, blank=True)
    receipt_number = models.CharField(max_length=128, unique=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='payment_transactions',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-payment_date', '-created_at']

    def __str__(self):
        return f"{self.receipt_number}: {self.amount_eur} €"
