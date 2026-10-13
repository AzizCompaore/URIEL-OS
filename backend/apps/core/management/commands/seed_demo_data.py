import json
import unicodedata
from decimal import Decimal
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.accounts.models import User
from apps.crm.models import AttentionItem, ClientProject, Contact, InteractionLog, Opportunity
from apps.finance.models import PaymentScheduleItem, PaymentTransaction
from apps.operations.models import ConstructionMilestone
from apps.programs.models import Asset, Program


ADDITIONAL_NOEMA_ASSETS = (
    (1, 6, 'T2'),
    (2, 6, 'T3'),
    (3, 5, 'T2'),
    (3, 6, 'T3'),
    (4, 5, 'T2'),
    (4, 6, 'T3'),
    (5, 5, 'T2'),
    (5, 6, 'T3'),
    (6, 6, 'T2'),
)


class Command(BaseCommand):
    help = 'Restaure le jeu de présentation NOEMA depuis les fixtures historiques.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--replace-legacy-sample',
            action='store_true',
            help='Remplace les six anciens lots-échantillons NOEMA non liés.',
        )

    @transaction.atomic
    def handle(self, *args, **options):
        admin = User.objects.filter(is_superuser=True, is_active=True).first()
        if admin is None:
            raise CommandError(
                'Aucun compte administrateur actif. Configurez le compte principal avant le seed.'
            )

        fixture_path = Path(__file__).resolve().parents[2] / 'fixtures' / 'noema_presentation.json'
        with fixture_path.open(encoding='utf-8') as fixture_file:
            fixture = json.load(fixture_file)

        self._remove_previous_generated_demo()
        if options['replace_legacy_sample']:
            self._remove_legacy_noema_sample()

        program_data = fixture['programs'][0]
        program, _ = Program.objects.update_or_create(
            code='NOEMA',
            defaults={
                'name': program_data['name'],
                'program_type': 'IMMOBILIER',
                'status': 'EN_COMMERCIALISATION',
                'city': program_data['locationCity'],
                'district': 'Cocody',
                'organization_code': program_data['orgUnitCode'],
                'headline': program_data['headline'],
                'location_address': program_data['locationAddress'],
                'location_country': program_data['locationCountry'],
                'building_floors': program_data['buildingFloors'],
                'built_surface_sqm': Decimal(str(program_data['builtSurfaceM2'])),
                'budget_target_eur': Decimal(str(program_data['budgetTargetEur'])),
                'budget_target_xof': Decimal(str(program_data['budgetTargetXof'])),
                'revenue_collected_eur': Decimal(str(program_data['revenueCollectedEur'])),
                'total_units': program_data['totalAssetsCount'],
                'marketed_vefa_count': program_data['marketedVefaCount'],
                'sold_assets_count': program_data['soldAssetsCount'],
                'units_sold_or_reserved': program_data['soldAssetsCount'],
                'progress_percentage': 70,
                'start_date': program_data['startDate'],
                'delivery_date': program_data['deliveryDateTarget'],
                'technical_partners': program_data['technicalPartners'],
                'tags': program_data['tags'],
                'description': (
                    'DONNÉES FICTIVES DE PRÉSENTATION — à vérifier avant tout usage opérationnel.\n\n'
                    + program_data['description']
                ),
            },
        )

        contacts = {}
        for data in fixture['contacts']:
            contact = self._find_existing_contact(data)
            values = {
                'first_name': data['firstName'],
                'last_name': data['lastName'],
                'email': data['email'],
                'phone': data['phone'],
                'whatsapp_phone': data.get('whatsappPhone', ''),
                'residence_country': data['residenceCountry'],
                'residence_city': data['residenceCity'],
                'types': data['types'],
                'kyc_status': data['kycStatus'],
                'lead_score': data['leadScore'],
                'source': data['source'],
                'campaign': data.get('campaign', ''),
                'medium': data.get('medium', ''),
                'assigned_to': admin,
                'budget_min_eur': Decimal(str(data['budgetMinEur'])),
                'budget_max_eur': Decimal(str(data['budgetMaxEur'])),
                'project_profile': data.get('projectProfile', ''),
                'notes': data['notes'],
            }
            if contact is None:
                contact = Contact.objects.create(**values)
            else:
                for field, value in values.items():
                    setattr(contact, field, value)
                contact.save()
            contacts[data['id']] = contact

        asset_data = list(fixture['assets'])
        for floor, number, typology in ADDITIONAL_NOEMA_ASSETS:
            template = next(
                item for item in fixture['assets']
                if item['floor'] == floor and item['typology'] == typology
            )
            additional_asset = template.copy()
            additional_asset.update({
                'id': f"noema-{typology.lower()}-f{floor}-{number}",
                'referenceCode': f'NOEMA-{typology}-E0{floor}-0{number}',
                'status': 'AVAILABLE',
            })
            additional_asset.pop('reservedByContactId', None)
            asset_data.append(additional_asset)

        assets = {}
        for data in asset_data:
            contact = contacts.get(data.get('reservedByContactId'))
            asset, _ = Asset.objects.update_or_create(
                program=program,
                lot_number=data['referenceCode'],
                defaults={
                    'building': 'NOEMA',
                    'floor': data['floor'],
                    'typology': data['typology'],
                    'surface_sqm': Decimal(str(data['livingAreaM2'])),
                    'balcony_sqm': Decimal(str(data.get('terraceAreaM2', 0))),
                    'terrace_sqm': Decimal(str(data.get('terraceAreaM2', 0))),
                    'price_eur': Decimal(str(data['priceEur'])),
                    'price_xof': Decimal(str(data['priceXof'])),
                    'price_launch_xof': Decimal(str(data['priceLaunchXof'])),
                    'price_gros_oeuvre_xof': Decimal(str(data['priceGrosOeuvreXof'])),
                    'price_hors_deau_xof': Decimal(str(data['priceHorsDeauXof'])),
                    'commercial_phase': data['phase'],
                    'parking_spaces': int(data['parkingIncluded']),
                    'status': self._asset_status(data['status']),
                    'orientation': data['orientation'],
                    'parking_included': data['parkingIncluded'],
                    'features': data['features'],
                    'reserved_by_contact': contact,
                },
            )
            assets[data['id']] = asset

        projects = {}
        project_asset_ids = {
            project['id']: project['selectedAssetId']
            for project in fixture['projects']
        }
        for data in fixture['projects']:
            project, _ = ClientProject.objects.update_or_create(
                reference_number=data['referenceNumber'],
                defaults={
                    'contact': contacts[data['contactId']],
                    'program': program,
                    'title': data['title'],
                    'archetype': data['archetype'],
                    'current_step': data['currentStep'],
                    'status': data['status'],
                    'total_budget_eur': Decimal(str(data['totalBudgetEur'])),
                    'equity_contribution_eur': Decimal(str(data['equityContributionEur'])),
                    'bank_financing_eur': Decimal(str(data['bankFinancingEur'])),
                    'assigned_manager': admin,
                    'selected_asset': assets[data['selectedAssetId']],
                    'notes': data['notes'],
                    'target_delivery_date': data['targetDeliveryDate'],
                },
            )
            projects[data['id']] = project

        for data in asset_data:
            asset = assets[data['id']]
            project = next(
                (
                    candidate
                    for candidate in projects.values()
                    if candidate.selected_asset_id == asset.pk
                ),
                None,
            )
            if asset.assigned_project_id != (project.pk if project else None):
                asset.assigned_project = project
                asset.save(update_fields=['assigned_project'])

        opportunities = {}
        for data in fixture['opportunities']:
            opportunity, _ = Opportunity.objects.update_or_create(
                title=data['title'],
                defaults={
                    'contact': contacts[data['contactId']],
                    'program': program,
                    'asset': assets.get(data.get('assetId')),
                    'project': projects.get(data.get('projectId')),
                    'assigned_user': admin,
                    'stage': data['stage'],
                    'estimated_amount_eur': Decimal(str(data['amountEur'])),
                    'probability_percentage': data['probabilityPct'],
                    'targeted_lot': assets[data['assetId']].lot_number if data.get('assetId') else '',
                    'expected_close_date': data.get('expectedCloseDate'),
                    'source': data['source'],
                    'lost_reason': data.get('lostReason', ''),
                },
            )
            opportunities[data['id']] = opportunity

        for data in fixture['payments']:
            project = projects[data['projectId']]
            asset = assets[project_asset_ids[data['projectId']]]
            receipt = data.get('receiptNumber', '')
            status = {
                'PENDING': 'A_ECHOIR',
                'OVERDUE': 'EN_RETARD',
                'PAID': 'PAYE',
                'PARTIAL': 'EN_ATTENTE_VIREMENT',
            }[data['status']]
            paid_date = data.get('paidDate')
            payment, _ = PaymentScheduleItem.objects.update_or_create(
                contact=contacts[data['contactId']],
                lot_number=asset.lot_number,
                milestone_name=data['label'],
                defaults={
                    'project': project,
                    'project_label': project.title,
                    'percentage': Decimal(str(data['percentage'])),
                    'amount_eur': Decimal(str(data['amountEur'])),
                    'amount_xof': Decimal(str(data['amountXof'])),
                    'paid_amount_eur': Decimal(str(data['paidAmountEur'])),
                    'due_date': data['dueDate'],
                    'status': status,
                    'paid_date': paid_date[:10] if paid_date else None,
                    'payment_method': data.get('paymentMethod', ''),
                    'receipt_number': receipt,
                    'linked_milestone': data['label'],
                },
            )
            if payment.paid_amount_eur and receipt:
                PaymentTransaction.objects.update_or_create(
                    receipt_number=receipt,
                    defaults={
                        'schedule': payment,
                        'amount_eur': payment.paid_amount_eur,
                        'payment_date': payment.paid_date or payment.due_date,
                        'payment_method': payment.payment_method,
                        'created_by': admin,
                    },
                )

        channel_map = {
            'CALL': 'PHONE',
            'WHATSAPP': 'WHATSAPP',
            'EMAIL': 'EMAIL',
            'MEETING': 'VISIO',
            'NOTE': 'EMAIL',
            'EVENT_VISIT': 'EVENT',
        }
        for data in fixture['interactions']:
            InteractionLog.objects.update_or_create(
                contact=contacts[data['contactId']],
                channel=channel_map[data['type']],
                summary=data['summary'],
                defaults={
                    'project': projects.get(data.get('projectId')),
                    'author_name': data['authorName'],
                    'next_step': data.get('details', ''),
                },
            )

        milestone_status = {
            'A_VENIR': 'UPCOMING',
            'EN_COURS': 'IN_PROGRESS',
            'VALIDE_CONTROLE_TECHNIQUE': 'COMPLETED',
            'RETARD': 'DELAYED',
        }
        for data in fixture['milestones']:
            ConstructionMilestone.objects.update_or_create(
                program=program,
                step_number=data['stepNumber'],
                defaults={
                    'title': data['title'],
                    'description': data.get('comments', ''),
                    'program_name': program.name,
                    'category': data['category'],
                    'progress_percentage': data['progressPercentage'],
                    'target_date': data['targetDate'],
                    'status': milestone_status[data['status']],
                    'bureau_veritas_validated': data['status'] == 'VALIDE_CONTROLE_TECHNIQUE',
                    'technical_inspector': data['technicalInspector'],
                    'photos': [],
                    'comments': data.get('comments', ''),
                    'photo_url': '',
                },
            )

        severity_map = {'CRITIQUE': 'HIGH', 'HAUTE': 'HIGH', 'MOYENNE': 'MEDIUM'}
        for data in fixture['attention']:
            AttentionItem.objects.update_or_create(
                title=data['title'],
                defaults={
                    'description': data['description'],
                    'severity': severity_map[data['priority']],
                    'type': 'MILESTONE_DELAY' if data['category'] == 'CHANTIER' else 'UNASSIGNED_LEAD',
                    'action_label': data['actionLabel'],
                    'target_module': data['targetModule'],
                    'target_id': data['targetId'],
                    'is_resolved': False,
                },
            )

        self.stdout.write(self.style.SUCCESS(
            'Jeu NOEMA restauré : 39 lots, 5 contacts, 3 dossiers, 5 opportunités, '
            '4 échéances, 5 jalons et 2 interactions. Documents non simulés : téléversez les fichiers réels.'
        ))

    @staticmethod
    def _normalize_name(value):
        decomposed = unicodedata.normalize('NFKD', value.casefold())
        return ''.join(character for character in decomposed if not unicodedata.combining(character))

    def _find_existing_contact(self, data):
        existing = Contact.objects.filter(email__iexact=data['email']).first()
        if existing:
            return existing

        expected_first = self._normalize_name(data['firstName'])
        expected_last = self._normalize_name(data['lastName'])
        for contact in Contact.objects.all():
            actual_first = self._normalize_name(contact.first_name).replace('dr ', '').strip()
            if (
                self._normalize_name(contact.last_name).strip() == expected_last
                and actual_first.startswith(expected_first)
            ):
                return contact
        return None

    @staticmethod
    def _asset_status(status):
        return {
            'AVAILABLE': 'DISPONIBLE',
            'OPTIONED': 'OPTIONNE',
            'RESERVED': 'RESERVE',
            'SOLD': 'VENDU',
            'BLOCKED': 'BLOQUE',
        }[status]

    def _remove_previous_generated_demo(self):
        Opportunity.objects.filter(title__startswith='DEMO-OPP-').delete()
        ClientProject.objects.filter(reference_number__startswith='DEMO-DOS-').delete()
        ConstructionMilestone.objects.filter(title__endswith='— démonstration').delete()
        AttentionItem.objects.filter(title__endswith='— démonstration').delete()
        AttentionItem.objects.filter(
            title='Visite de contrôle technique APAVE — Dalle R+5',
        ).delete()
        Program.objects.filter(code='DEMO-PRESENTATION-2026').delete()
        Contact.objects.filter(email__startswith='presentation.contact').delete()

    def _remove_legacy_noema_sample(self):
        program = Program.objects.filter(code='NOEMA').first()
        if program is None:
            return

        legacy_lots = Asset.objects.filter(
            program=program,
            lot_number__in=['A101', 'A102', 'A201', 'A204', 'B201', 'B401'],
        )
        for asset in legacy_lots:
            if asset.client_projects.exists() or asset.opportunities.exists():
                raise CommandError(
                    f'Le lot échantillon {asset.lot_number} est lié à des dossiers; '
                    'il ne sera pas supprimé. Détachez-le avant de remplacer le jeu de démonstration.'
                )

        legacy_payments = PaymentScheduleItem.objects.filter(lot_number__in=['A101', 'A102', 'A201', 'A204', 'B201', 'B401'])
        if PaymentTransaction.objects.filter(schedule__in=legacy_payments).exists():
            raise CommandError(
                'Des transactions sont liées aux anciens lots-échantillons; elles ne seront pas supprimées.'
            )
        legacy_payments.delete()
        legacy_lots.delete()
        ConstructionMilestone.objects.filter(
            program__isnull=True,
            title__in=['Terrassement & Fondations Spéciales', 'Élévation Gros Œuvre R+4'],
        ).delete()
