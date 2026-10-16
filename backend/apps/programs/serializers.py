from rest_framework import serializers

from .models import Asset, Program
from apps.accounts.models import User
from apps.accounts.permissions import can_edit_key_figures, can_view_key_figures
from apps.crm.models import ClientProject, Contact


class AssetSerializer(serializers.ModelSerializer):
    programId = serializers.PrimaryKeyRelatedField(source='program', queryset=Program.objects.all())
    referenceCode = serializers.CharField(source='lot_number')
    floorLabel = serializers.SerializerMethodField()
    livingAreaM2 = serializers.DecimalField(source='surface_sqm', max_digits=6, decimal_places=2)
    terraceAreaM2 = serializers.DecimalField(source='terrace_sqm', max_digits=6, decimal_places=2)
    phase = serializers.CharField(source='commercial_phase', required=False, allow_blank=True)
    priceXof = serializers.DecimalField(source='price_xof', max_digits=15, decimal_places=2)
    priceEur = serializers.DecimalField(source='price_eur', max_digits=12, decimal_places=2)
    priceLaunchXof = serializers.DecimalField(source='price_launch_xof', max_digits=15, decimal_places=2)
    priceGrosOeuvreXof = serializers.DecimalField(source='price_gros_oeuvre_xof', max_digits=15, decimal_places=2)
    priceHorsDeauXof = serializers.DecimalField(source='price_hors_deau_xof', max_digits=15, decimal_places=2)
    parkingIncluded = serializers.BooleanField(source='parking_included')
    reservedByContactId = serializers.PrimaryKeyRelatedField(
        source='reserved_by_contact', queryset=Contact.objects.all(), required=False, allow_null=True,
    )
    assignedProjectId = serializers.PrimaryKeyRelatedField(
        source='assigned_project', queryset=ClientProject.objects.all(), required=False, allow_null=True,
    )
    building = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = Asset
        fields = (
            'id', 'programId', 'referenceCode', 'building', 'floor', 'floorLabel',
            'typology', 'livingAreaM2', 'terraceAreaM2', 'phase', 'priceXof', 'priceEur',
            'priceLaunchXof', 'priceGrosOeuvreXof', 'priceHorsDeauXof', 'status',
            'orientation', 'parkingIncluded', 'features', 'reservedByContactId', 'assignedProjectId',
        )

    def get_fields(self):
        fields = super().get_fields()
        return fields

    def get_floorLabel(self, instance):
        return 'RDC' if instance.floor == 0 else f'R+{instance.floor}'

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['id'] = str(instance.pk)
        data['programId'] = str(instance.program_id)
        data['status'] = {
            'DISPONIBLE': 'AVAILABLE',
            'OPTIONNE': 'OPTIONED',
            'RESERVE': 'RESERVED',
            'VENDU': 'SOLD',
            'LIVRE': 'SOLD',
            'BLOQUE': 'BLOCKED',
        }.get(instance.status, instance.status)
        data['phase'] = {
            'LANCEMENT': 'LANCEMENT',
            'GROS_OEUVRE': 'GROS_OEUVRE',
            'HORS_D_EAU': 'HORS_D_EAU',
        }.get(instance.commercial_phase, instance.commercial_phase)
        data['reservedByContactId'] = str(instance.reserved_by_contact_id or '')
        data['assignedProjectId'] = str(instance.assigned_project_id or '')
        data['building'] = instance.building
        data['parkingIncluded'] = instance.parking_included
        return data

    def to_internal_value(self, data):
        mapped = data.copy()
        for key in ('reservedByContactId', 'assignedProjectId'):
            if data.get(key) == '':
                mapped[key] = None
        if data.get('status'):
            mapped['status'] = {
                'AVAILABLE': 'DISPONIBLE',
                'OPTIONED': 'OPTIONNE',
                'RESERVED': 'RESERVE',
                'SOLD': 'VENDU',
                'BLOCKED': 'BLOQUE',
            }.get(data['status'], data['status'])
        return super().to_internal_value(mapped)


class ProgramSerializer(serializers.ModelSerializer):
    orgUnitCode = serializers.CharField(source='organization_code', required=False, allow_blank=True)
    slug = serializers.SerializerMethodField()
    code = serializers.CharField(required=False)
    type = serializers.CharField(source='program_type')
    headline = serializers.CharField(required=False, allow_blank=True)
    locationCity = serializers.CharField(source='city', required=False, allow_blank=True)
    locationAddress = serializers.CharField(source='location_address', required=False, allow_blank=True)
    locationCountry = serializers.CharField(source='location_country', required=False, allow_blank=True)
    buildingFloors = serializers.CharField(source='building_floors', required=False, allow_blank=True)
    builtSurfaceM2 = serializers.DecimalField(source='built_surface_sqm', max_digits=12, decimal_places=2, required=False)
    budgetTargetEur = serializers.DecimalField(source='budget_target_eur', max_digits=14, decimal_places=2, required=False)
    budgetTargetXof = serializers.DecimalField(source='budget_target_xof', max_digits=16, decimal_places=2, required=False)
    revenueCollectedEur = serializers.DecimalField(source='revenue_collected_eur', max_digits=14, decimal_places=2, required=False)
    totalAssetsCount = serializers.IntegerField(source='total_units', required=False)
    marketedVefaCount = serializers.IntegerField(source='marketed_vefa_count', required=False)
    soldAssetsCount = serializers.IntegerField(source='sold_assets_count', required=False)
    startDate = serializers.DateField(source='start_date', required=False, allow_null=True)
    deliveryDateTarget = serializers.DateField(source='delivery_date', required=False, allow_null=True)
    technicalPartners = serializers.ListField(source='technical_partners', child=serializers.CharField(), required=False)
    assets = AssetSerializer(many=True, read_only=True)
    description = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = Program
        fields = (
            'id', 'orgUnitCode', 'name', 'code', 'slug', 'type', 'status', 'headline',
            'locationCity', 'locationAddress', 'locationCountry', 'buildingFloors',
            'builtSurfaceM2', 'budgetTargetEur', 'budgetTargetXof', 'revenueCollectedEur',
            'totalAssetsCount', 'marketedVefaCount', 'soldAssetsCount', 'progress_percentage',
            'startDate', 'deliveryDateTarget', 'description', 'technicalPartners', 'tags', 'assets',
        )
        read_only_fields = ('id', 'slug', 'assets')

    def get_slug(self, instance):
        return instance.code.lower().replace('_', '-')

    def create(self, validated_data):
        if not validated_data.get('code'):
            base_code = ''.join(character if character.isalnum() else '-' for character in validated_data['name'].upper()).strip('-')
            validated_data['code'] = base_code[:45]
        return super().create(validated_data)

    def validate(self, attrs):
        financial_fields = {
            'budget_target_eur',
            'budget_target_xof',
            'revenue_collected_eur',
        }
        supplied_financial_fields = financial_fields.intersection(attrs)
        has_changed_financial_values = any(
            attrs[field] != (
                getattr(self.instance, field) if self.instance else 0
            )
            for field in supplied_financial_fields
        )
        if supplied_financial_fields and has_changed_financial_values:
            request = self.context.get('request')
            if not request or not can_edit_key_figures(request):
                raise serializers.ValidationError({
                    'budgetTargetEur': 'La modification des indicateurs financiers de programme exige le droit « Modifier les chiffres clés » et un déverrouillage valide.'
                })

        total_units = attrs.get('total_units', getattr(self.instance, 'total_units', 0))
        marketed = attrs.get('marketed_vefa_count', getattr(self.instance, 'marketed_vefa_count', 0))
        sold = attrs.get('sold_assets_count', getattr(self.instance, 'sold_assets_count', 0))
        if min(total_units, marketed, sold) < 0 or marketed > total_units or sold > total_units:
            raise serializers.ValidationError('Les nombres de lots doivent être positifs et cohérents avec le total.')
        progress = attrs.get('progress_percentage', getattr(self.instance, 'progress_percentage', 0))
        if not 0 <= progress <= 100:
            raise serializers.ValidationError({'progress_percentage': 'La progression doit être comprise entre 0 et 100 %.'})
        return attrs

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['id'] = str(instance.pk)
        data['type'] = {
            'IMMOBILIER': 'REAL_ESTATE',
            'PROMOTEUR_ACCOMPAGNEMENT': 'PROMOTER_SUPPORT',
            'FORMATION_ACADEMY': 'INVESTMENT_VEHICLE',
        }.get(instance.program_type, instance.program_type)
        data['status'] = {
            'EN_ETUDE': 'PLANNED',
            'EN_CONSTRUCTION': 'ACTIVE',
            'EN_COMMERCIALISATION': 'ACTIVE',
            'LIVRE': 'COMPLETED',
        }.get(instance.status, instance.status)
        data['budgetTargetEur'] = float(instance.budget_target_eur)
        data['budgetTargetXof'] = float(instance.budget_target_xof)
        data['revenueCollectedEur'] = float(instance.revenue_collected_eur)
        data['totalAssetsCount'] = instance.total_units
        data['soldAssetsCount'] = instance.sold_assets_count
        request = self.context.get('request')
        if not request or not can_view_key_figures(request):
            data['budgetTargetEur'] = None
            data['budgetTargetXof'] = None
            data['revenueCollectedEur'] = None
        if not request or not (request.user.is_superuser or request.user.can_edit_assets):
            data['assets'] = []
        return data

    def to_internal_value(self, data):
        mapped = data.copy()
        if data.get('type'):
            mapped['type'] = {
                'REAL_ESTATE': 'IMMOBILIER',
                'PROMOTER_SUPPORT': 'PROMOTEUR_ACCOMPAGNEMENT',
                'INVESTMENT_VEHICLE': 'FORMATION_ACADEMY',
            }.get(data['type'], data['type'])
        if data.get('status'):
            mapped['status'] = {
                'PLANNED': 'EN_ETUDE',
                'ACTIVE': 'EN_CONSTRUCTION',
                'DELIVERY_PHASE': 'EN_CONSTRUCTION',
                'COMPLETED': 'LIVRE',
            }.get(data['status'], data['status'])
        return super().to_internal_value(mapped)
