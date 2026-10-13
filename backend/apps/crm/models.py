from django.db import models
from django.conf import settings

class Contact(models.Model):
    KYC_CHOICES = [
        ('UNVERIFIED', 'Non vérifié'),
        ('PENDING_REVIEW', 'En cours de validation'),
        ('VERIFIED', 'Conforme & Validé'),
        ('REJECTED', 'Dossier rejeté'),
    ]

    SOURCE_CHOICES = [
        ('SAISIE_MANUELLE_CRM', 'Saisie manuelle'),
        ('WHATSAPP', 'WhatsApp'),
        ('REFERRAL', 'Recommandation'),
        ('DIRECT_CALL', 'Appel direct'),
        ('SALON_DIASPORA', 'Salon diaspora'),
        ('RESEAUX_SOCIAUX', 'Réseaux sociaux'),
        ('AUTRE', 'Autre'),
    ]

    PROJECT_CHOICES = [
        ('RENTIER', 'Profil Rentier (Locatif haut rendement)'),
        ('PROMOTEUR', 'Profil Promoteur (Valorisation foncière)'),
        ('RESIDENCE_SECONDAIRE', 'Résidence Secondaire Diaspora'),
        ('PATRIMOINE_FAMILIAL', 'Patrimoine familial'),
    ]

    types = models.JSONField(default=list, blank=True)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=50, blank=True)
    whatsapp_phone = models.CharField(max_length=50, blank=True)
    residence_country = models.CharField(max_length=50, blank=True)
    residence_city = models.CharField(max_length=100, blank=True)
    kyc_status = models.CharField(max_length=30, choices=KYC_CHOICES, default='UNVERIFIED')
    lead_score = models.IntegerField(default=0)
    source = models.CharField(max_length=50, choices=SOURCE_CHOICES, default='SAISIE_MANUELLE_CRM')
    project_profile = models.CharField(max_length=50, choices=PROJECT_CHOICES, blank=True, default='')
    budget_min_eur = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    budget_max_eur = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    notes = models.TextField(blank=True)
    campaign = models.CharField(max_length=150, blank=True)
    medium = models.CharField(max_length=100, blank=True)
    assigned_to = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_contacts')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.residence_city})"

class Opportunity(models.Model):
    STAGE_CHOICES = [
        ('NOUVEAU', 'Nouveau Lead'),
        ('QUALIFICATION', 'Qualification & Découverte'),
        ('ETUDE_FINANCIERE', 'Étude de Solvabilité'),
        ('SOLUTION_PROPOSEE', 'Solution Rentier / Promoteur'),
        ('NEGOCIATION', 'Négociation & Choix Lot'),
        ('RESERVATION_SIGNEE', 'Contrat de Réservation Signé'),
        ('ACTE_NOTARIE', 'Acte Notarié & ACD Sécurisé'),
        ('GAGNE', 'Projet concrétisé'),
        ('PERDU', 'Sans Suite / Perdu'),
    ]

    contact = models.ForeignKey(Contact, on_delete=models.CASCADE, related_name='opportunities')
    program = models.ForeignKey('programs.Program', on_delete=models.PROTECT, null=True, blank=True, related_name='opportunities')
    asset = models.ForeignKey('programs.Asset', on_delete=models.SET_NULL, null=True, blank=True, related_name='opportunities')
    assigned_user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_opportunities')
    project = models.ForeignKey('crm.ClientProject', on_delete=models.SET_NULL, null=True, blank=True, related_name='opportunities')
    title = models.CharField(max_length=255)
    stage = models.CharField(max_length=50, choices=STAGE_CHOICES, default='NOUVEAU')
    estimated_amount_eur = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    probability_percentage = models.IntegerField(default=0)
    targeted_lot = models.CharField(max_length=100, blank=True)
    expected_close_date = models.DateField(null=True, blank=True)
    source = models.CharField(max_length=50, blank=True)
    lost_reason = models.TextField(blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']

    def __str__(self):
        return f"{self.title} - {self.get_stage_display()} ({self.estimated_amount_eur} €)"

class InteractionLog(models.Model):
    CHANNEL_CHOICES = [
        ('PHONE', 'Appel Téléphonique'),
        ('WHATSAPP', 'Échange WhatsApp'),
        ('EMAIL', 'Email Professionnel'),
        ('VISIO', 'Visioconférence Google Meet'),
        ('EVENT', 'Rencontre Signature Tour'),
    ]

    contact = models.ForeignKey(Contact, on_delete=models.CASCADE, related_name='interactions')
    project = models.ForeignKey(
        'crm.ClientProject', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='interactions',
    )
    author_name = models.CharField(max_length=150)
    channel = models.CharField(max_length=30, choices=CHANNEL_CHOICES, default='PHONE')
    summary = models.TextField()
    next_step = models.TextField(blank=True)
    date = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date']

    def __str__(self):
        return f"{self.channel} avec {self.contact} le {self.date.strftime('%d/%m/%Y')}"

class AttentionItem(models.Model):
    SEVERITY_CHOICES = [
        ('HIGH', 'Urgence Critique'),
        ('MEDIUM', 'Attention Vigilance'),
        ('LOW', 'Information Suivi'),
    ]

    TYPE_CHOICES = [
        ('PAYMENT_OVERDUE', 'Appel de fonds VEFA en retard'),
        ('KYC_MISSING', 'Justificatif KYC manquant'),
        ('UNASSIGNED_LEAD', 'Lead entrant non attribué'),
        ('MILESTONE_DELAY', 'Alerte cadence chantier'),
    ]

    title = models.CharField(max_length=255)
    description = models.TextField()
    severity = models.CharField(max_length=20, choices=SEVERITY_CHOICES, default='MEDIUM')
    type = models.CharField(max_length=50, choices=TYPE_CHOICES)
    action_label = models.CharField(max_length=100, default='Traiter l\'urgence')
    target_module = models.CharField(max_length=50, default='crm')
    target_id = models.CharField(max_length=100, blank=True)
    is_resolved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)


class ClientProject(models.Model):
    STATUS_CHOICES = [
        ('DRAFT', 'Brouillon'),
        ('STUDY', 'Étude'),
        ('CONTRACTING', 'Contractualisation'),
        ('CONSTRUCTION', 'Construction'),
        ('DELIVERED', 'Livré'),
        ('ON_HOLD', 'En pause'),
    ]
    reference_number = models.CharField(max_length=50, unique=True)
    contact = models.ForeignKey(Contact, on_delete=models.CASCADE, related_name='client_projects')
    program = models.ForeignKey('programs.Program', on_delete=models.PROTECT, related_name='client_projects')
    title = models.CharField(max_length=255)
    archetype = models.CharField(max_length=40, blank=True, default='')
    current_step = models.PositiveSmallIntegerField(default=1)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='DRAFT')
    total_budget_eur = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    equity_contribution_eur = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    bank_financing_eur = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    assigned_manager = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='managed_client_projects',
    )
    selected_asset = models.ForeignKey(
        'programs.Asset', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='client_projects',
    )
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    target_delivery_date = models.DateField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"[{self.severity}] {self.title}"
