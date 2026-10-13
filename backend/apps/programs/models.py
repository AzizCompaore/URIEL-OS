from django.db import models

class Program(models.Model):
    TYPE_CHOICES = [
        ('IMMOBILIER', 'Promotion & Résidence Haut Standing'),
        ('PROMOTEUR_ACCOMPAGNEMENT', 'Accompagnement Bâtisseur / Foncier'),
        ('FORMATION_ACADEMY', 'Uriel Business Academy'),
    ]

    STATUS_CHOICES = [
        ('EN_CONSTRUCTION', 'En cours de construction'),
        ('EN_COMMERCIALISATION', 'En cours de commercialisation'),
        ('LIVRE', 'Livré avec succès'),
        ('EN_ETUDE', 'En cours de structuration'),
    ]

    name = models.CharField(max_length=255)
    code = models.CharField(max_length=50, unique=True)
    program_type = models.CharField(max_length=50, choices=TYPE_CHOICES, blank=True, default='')
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, blank=True, default='')
    city = models.CharField(max_length=100, blank=True)
    district = models.CharField(max_length=100, blank=True)
    organization_code = models.CharField(max_length=50, blank=True)
    headline = models.CharField(max_length=255, blank=True)
    location_address = models.CharField(max_length=255, blank=True)
    location_country = models.CharField(max_length=100, blank=True)
    building_floors = models.CharField(max_length=100, blank=True)
    built_surface_sqm = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    budget_target_eur = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    budget_target_xof = models.DecimalField(max_digits=16, decimal_places=2, default=0)
    revenue_collected_eur = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    total_units = models.IntegerField(default=0)
    marketed_vefa_count = models.IntegerField(default=0)
    sold_assets_count = models.IntegerField(default=0)
    units_sold_or_reserved = models.IntegerField(default=0)
    progress_percentage = models.IntegerField(default=0)
    start_date = models.DateField(null=True, blank=True)
    technical_partners = models.JSONField(default=list, blank=True)
    tags = models.JSONField(default=list, blank=True)
    description = models.TextField(blank=True)
    delivery_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.district}, {self.city})"

class Asset(models.Model):
    STATUS_CHOICES = [
        ('DISPONIBLE', 'Disponible à la vente'),
        ('OPTIONNE', 'Option posée (72h)'),
        ('RESERVE', 'Réservation signée (VEFA)'),
        ('VENDU', 'Acte notarié passé & Vendu'),
        ('LIVRE', 'Clés remises & Livré'),
        ('BLOQUE', 'Indisponible'),
    ]

    TYPOLOGY_CHOICES = [
        ('T2', 'T2 - 2 Pièces Standing'),
        ('T3', 'T3 - 3 Pièces Grand Confort'),
        ('T4', 'T4 - 4 Pièces Familial Prestige'),
        ('PENTHOUSE', 'Penthouse Vue Panoramique'),
        ('COMMERCIAL', 'Local commercial'),
    ]

    program = models.ForeignKey(Program, on_delete=models.CASCADE, related_name='assets')
    lot_number = models.CharField(max_length=50) # ex: A101, A201, B401
    building = models.CharField(max_length=10, blank=True, default='')
    floor = models.IntegerField(default=0)
    typology = models.CharField(max_length=30, choices=TYPOLOGY_CHOICES, blank=True, default='')
    surface_sqm = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    balcony_sqm = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    terrace_sqm = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    price_eur = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    price_xof = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    price_launch_xof = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    price_gros_oeuvre_xof = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    price_hors_deau_xof = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    commercial_phase = models.CharField(max_length=30, blank=True)
    parking_spaces = models.IntegerField(default=0)
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='DISPONIBLE')
    orientation = models.CharField(max_length=50, blank=True)
    parking_included = models.BooleanField(default=False)
    features = models.JSONField(default=list, blank=True)
    reserved_by_contact = models.ForeignKey('crm.Contact', on_delete=models.SET_NULL, null=True, blank=True, related_name='reserved_assets')
    assigned_project = models.ForeignKey('crm.ClientProject', on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_assets')
    buyer_name = models.CharField(max_length=150, blank=True)

    class Meta:
        ordering = ['lot_number']

    def __str__(self):
        return f"{self.lot_number} ({self.typology} - {self.surface_sqm} m²) - {self.price_eur} €"
