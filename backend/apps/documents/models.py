from django.db import models
from django.conf import settings

class DocumentItem(models.Model):
    CATEGORY_CHOICES = [
        ('ACTE_NOTARIE_ACD', 'Titre de Propriété & ACD (Arrêté Concession Définitive)'),
        ('CONTRAT_RESERVATION', 'Contrat de Réservation Préliminaire VEFA'),
        ('PLANS_TECHNIQUES', 'Plans Architecte & Permis de Construire'),
        ('PLAN_ARCHITECTURAL', 'Plans architecturaux'),
        ('CONTROLE_TECHNIQUE', 'Rapport de Contrôle Bureau Veritas'),
        ('PV_CONTROLE_CHANTIER', 'Procès-verbal de contrôle chantier'),
        ('PIECE_IDENTITE', 'Pièce d\'identité & Justificatif Diaspora'),
        ('IDENTITE_KYC', 'Pièce d’identité et KYC'),
        ('FINANCE_RECU', 'Quittance de Paiement Séquestre Notaire'),
        ('RECU_PAIEMENT', 'Reçu de paiement'),
        ('ATTESTATION_FINANCIERE', 'Attestation financière'),
    ]

    STATUS_CHOICES = [
        ('VERIFIE', 'Vérifié & Validé conforme'),
        ('EN_ATTENTE', 'En cours d\'instruction notariale'),
        ('A_RENOUVELER', 'Document incomplet ou à renouveler'),
        ('VALIDE_CONFORME', 'Validé conforme'),
        ('REJETE', 'Rejeté'),
        ('EXPIRE', 'Expiré'),
    ]

    title = models.CharField(max_length=255)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='EN_ATTENTE')
    file = models.FileField(upload_to='vault/%Y/%m/', blank=True)
    related_entity_type = models.CharField(max_length=100, blank=True)
    related_entity_id = models.CharField(max_length=100, blank=True)
    related_entity_name = models.CharField(max_length=255, blank=True)
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='uploaded_documents',
    )
    validated_by = models.CharField(max_length=150, blank=True)
    notes = models.TextField(blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-uploaded_at']

    def __str__(self):
        return f"{self.title} ({self.get_category_display()})"
