from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase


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
