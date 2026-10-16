from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from apps.core.models import AuditLog
from apps.programs.models import Asset, Program


User = get_user_model()


class ProgramAssetCrudApiTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser(
            username='program-admin@example.com',
            email='program-admin@example.com',
            password='SecureProgramPass123!',
        )
        self.admin.can_view_key_figures = True
        self.admin.set_access_code('482951')
        self.admin.save()
        self.client.force_authenticate(self.admin)
        token = self.client.post('/api/v1/accounts/auth/verify-code/', {'code': '482951'}, format='json')
        self.assertEqual(token.status_code, 200)
        self.client.credentials(HTTP_X_URIEL_FIGURE_TOKEN=token.data['figureAccessToken'])

    def test_program_and_asset_crud_map_frontend_statuses(self):
        program_response = self.client.post('/api/v1/programs/list/', {
            'name': 'Programme test',
            'type': 'REAL_ESTATE',
            'status': 'ACTIVE',
            'orgUnitCode': 'URIEL_GROUPE',
            'locationCity': 'Abidjan',
            'locationCountry': 'Côte d’Ivoire',
        }, format='json')
        self.assertEqual(program_response.status_code, 201, program_response.data)
        program_id = program_response.data['id']

        asset_response = self.client.post('/api/v1/programs/assets/', {
            'programId': program_id,
            'referenceCode': 'A-101',
            'floor': 1,
            'typology': 'T2',
            'livingAreaM2': '60',
            'terraceAreaM2': '5',
            'phase': 'LANCEMENT',
            'priceXof': '65595700',
            'priceEur': '100000',
            'priceLaunchXof': '65595700',
            'priceGrosOeuvreXof': '70000000',
            'priceHorsDeauXof': '75000000',
            'status': 'AVAILABLE',
            'orientation': 'Nord',
            'parkingIncluded': True,
            'features': ['Balcon'],
            'reservedByContactId': '',
            'assignedProjectId': '',
        }, format='json')
        self.assertEqual(asset_response.status_code, 201, asset_response.data)
        asset_id = asset_response.data['id']
        self.assertEqual(asset_response.data['status'], 'AVAILABLE')

        updated = self.client.patch(f'/api/v1/programs/assets/{asset_id}/', {
            'status': 'RESERVED',
        }, format='json')
        self.assertEqual(updated.status_code, 200, updated.data)
        self.assertEqual(updated.data['status'], 'RESERVED')

        listed_programs = self.client.get('/api/v1/programs/list/')
        self.assertEqual(listed_programs.status_code, 200)
        self.assertEqual(listed_programs.data['results'][0]['id'], program_id)

    def test_asset_editor_can_read_program_and_asset_catalog_without_figure_token(self):
        program = Program.objects.create(name='Programme catalogue', code='CATALOGUE-01')
        asset = Asset.objects.create(
            program=program,
            lot_number='A-101',
            status='DISPONIBLE',
        )
        editor = User.objects.create_user(
            username='asset-editor@example.com',
            email='asset-editor@example.com',
            password='SecureAssetPass123!',
            can_edit_assets=True,
        )
        self.client.force_authenticate(editor)
        self.client.credentials()

        programs_response = self.client.get('/api/v1/programs/list/')
        assets_response = self.client.get('/api/v1/programs/assets/')

        self.assertEqual(programs_response.status_code, 200, programs_response.data)
        self.assertIn(str(program.pk), {str(item['id']) for item in programs_response.data['results']})
        visible_program = next(
            item for item in programs_response.data['results']
            if item['id'] == str(program.pk)
        )
        self.assertIsNone(visible_program['budgetTargetEur'])
        self.assertIsNone(visible_program['revenueCollectedEur'])
        self.assertEqual(assets_response.status_code, 200, assets_response.data)
        self.assertIn(str(asset.pk), {str(item['id']) for item in assets_response.data['results']})
        listed_asset = next(
            item for item in assets_response.data['results']
            if item['id'] == str(asset.pk)
        )
        self.assertEqual(listed_asset['priceXof'], '0.00')

        asset_update = self.client.patch(
            f'/api/v1/programs/assets/{asset.pk}/',
            {'status': 'OPTIONNE'},
            format='json',
        )
        self.assertEqual(asset_update.status_code, 200, asset_update.data)

        denied_program_write = self.client.post('/api/v1/programs/list/', {
            'name': 'Programme interdit',
            'type': 'REAL_ESTATE',
        }, format='json')
        self.assertEqual(denied_program_write.status_code, 403)

    def test_program_financial_values_require_explicit_edit_permission_and_figure_code(self):
        program = Program.objects.create(
            name='Programme confidentiel',
            code='BUDGET-01',
            budget_target_eur=1000,
            budget_target_xof=655957,
        )
        program_editor = User.objects.create_user(
            username='program-editor@example.com',
            email='program-editor@example.com',
            password='SecureProgramPass123!',
            can_create_programs=True,
            can_view_key_figures=True,
        )
        self.client.force_authenticate(program_editor)
        self.client.credentials()
        denied = self.client.patch(
            f'/api/v1/programs/list/{program.pk}/',
            {'budgetTargetEur': '2000'},
            format='json',
        )
        self.assertEqual(denied.status_code, 400)
        program.refresh_from_db()
        self.assertEqual(str(program.budget_target_eur), '1000.00')

        program_editor.can_edit_key_figures = True
        program_editor.set_access_code('741258')
        program_editor.save()
        code_response = self.client.post(
            '/api/v1/accounts/auth/verify-code/',
            {'code': '741258'},
            format='json',
        )
        self.assertEqual(code_response.status_code, 200, code_response.data)
        self.client.credentials(
            HTTP_X_URIEL_FIGURE_TOKEN=code_response.data['figureAccessToken'],
        )
        allowed = self.client.patch(
            f'/api/v1/programs/list/{program.pk}/',
            {'budgetTargetEur': '2000'},
            format='json',
        )
        self.assertEqual(allowed.status_code, 200, allowed.data)
        program.refresh_from_db()
        self.assertEqual(str(program.budget_target_eur), '2000.00')
        self.assertTrue(AuditLog.objects.filter(action='KEY_FIGURES_UPDATE').exists())

    def test_asset_catalog_requires_management_permission_or_unlocked_figures(self):
        viewer = User.objects.create_user(
            username='catalog-viewer@example.com',
            email='catalog-viewer@example.com',
            password='SecureViewerPass123!',
        )
        self.client.force_authenticate(viewer)
        self.client.credentials()

        self.assertEqual(self.client.get('/api/v1/programs/list/').status_code, 403)
        self.assertEqual(self.client.get('/api/v1/programs/assets/').status_code, 403)
        self.assertEqual(
            self.client.post('/api/v1/programs/assets/', {}, format='json').status_code,
            403,
        )
