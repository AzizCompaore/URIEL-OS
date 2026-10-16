from django.contrib.auth.models import AbstractUser
from django.contrib.auth.hashers import check_password, make_password
from django.db import models

class User(AbstractUser):
    email = models.EmailField(unique=True)

    ROLE_CHOICES = [
        ('DIRECTION_GENERALE', 'Direction Générale'),
        ('RESPONSABLE_IMMODIASPO', 'Responsable Pôle ImmoDiaspo'),
        ('CHEF_PROJET_AFRIQUE', 'Chef de Projets Afrique & Chantiers'),
        ('CONSEILLER_COMMERCIAL', 'Conseiller Commercial Diaspora'),
        ('RESPONSABLE_FINANCE', 'Responsable Finance & Trésorerie'),
        ('JURISTE_NOTAIRE', 'Notaire Partenaire & Juridique'),
    ]

    ORGANIZATION_CHOICES = [
        ('URIEL_GROUPE', 'Uriel Groupe Holding'),
        ('IMMODIASPO', 'ImmoDiaspo'),
        ('URIEL_AFRIQUE', 'Uriel Group Afrique'),
        ('ACADEMY', 'Uriel Business Academy'),
        ('SIGNATURE_TOUR', 'Signature Tour'),
    ]

    role = models.CharField(max_length=50, choices=ROLE_CHOICES, default='CONSEILLER_COMMERCIAL')
    role_title = models.CharField(max_length=150, blank=True)
    organization = models.CharField(max_length=50, choices=ORGANIZATION_CHOICES, default='URIEL_GROUPE')
    phone = models.CharField(max_length=50, blank=True)
    location = models.CharField(max_length=150, blank=True)
    avatar = models.URLField(blank=True, default='')
    avatar_image = models.ImageField(upload_to='user-avatars/', blank=True)
    access_code_hash = models.CharField(max_length=128, blank=True)
    can_create_programs = models.BooleanField(default=False)
    can_edit_assets = models.BooleanField(default=False)
    can_manage_leads = models.BooleanField(default=False)
    can_validate_notary = models.BooleanField(default=False)
    can_manage_finance = models.BooleanField(default=False)
    can_access_audit = models.BooleanField(default=False)
    can_view_key_figures = models.BooleanField(default=False)
    can_edit_key_figures = models.BooleanField(default=False)

    def set_access_code(self, code):
        self.access_code_hash = make_password(code)

    def check_access_code(self, code):
        return bool(self.access_code_hash) and check_password(code, self.access_code_hash)

    def __str__(self):
        return f"{self.get_full_name() or self.username} ({self.get_role_display()})"
