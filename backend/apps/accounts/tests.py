import json
from io import BytesIO
from tempfile import TemporaryDirectory

from django.core.files.uploadedfile import SimpleUploadedFile
from django.contrib.auth import get_user_model
from django.test import override_settings
from PIL import Image
from rest_framework.test import APITestCase

User = get_user_model()


class AccountAccessTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser(
            username='mireille.lebouler@urielgroupe.com',
            email='mireille.lebouler@urielgroupe.com',
            password='SecureAdminPass123!',
            first_name='Mireille',
            last_name='Le Bouler',
        )
        self.admin.can_view_key_figures = True
        self.admin.set_access_code('482951')
        self.admin.save()
        self.employee = User.objects.create_user(
            username='employee@urielgroupe.com',
            email='employee@urielgroupe.com',
            password='SecureEmployee123!',
        )
        self.employee.can_view_key_figures = True
        self.employee.set_access_code('731604')
        self.employee.save()

    def test_login_uses_email_and_returns_authenticated_user(self):
        response = self.client.post('/api/v1/accounts/auth/login/', {
            'email': self.admin.email,
            'password': 'SecureAdminPass123!',
        })
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['user']['email'], self.admin.email)
        self.assertTrue(response.data['user']['isSuperAdmin'])
        self.assertNotIn('access_code_hash', response.data['user'])

    def test_employee_cannot_manage_accounts(self):
        self.client.force_authenticate(self.employee)
        self.assertEqual(self.client.get('/api/v1/accounts/users/').status_code, 403)
        response = self.client.post('/api/v1/accounts/users/', {}, format='json')
        self.assertEqual(response.status_code, 403)

    def test_only_admin_can_create_non_admin_accounts(self):
        self.client.force_authenticate(self.admin)
        response = self.client.post('/api/v1/accounts/users/', {
            'name': 'Nadia Traoré',
            'email': 'nadia@urielgroupe.com',
            'role': 'CONSEILLER_COMMERCIAL',
            'roleTitle': 'Conseillère commerciale',
            'organizationCode': 'IMMODIASPO',
            'phone': '+33 6 00 00 00 00',
            'location': 'Paris',
            'status': 'ACTIVE',
            'password': 'SecureNadia123!',
            'accessCode': '193746',
            'permissions': {
                'canCreatePrograms': False,
                'canEditAssets': False,
                'canManageLeads': True,
                'canValidateNotary': False,
                'canManageFinance': False,
                'canAccessAudit': False,
                'canViewKeyFigures': True,
            },
        }, format='json')
        self.assertEqual(response.status_code, 201, response.data)
        created = User.objects.get(email='nadia@urielgroupe.com')
        self.assertFalse(created.is_superuser)
        self.assertTrue(created.check_password('SecureNadia123!'))
        self.assertTrue(created.check_access_code('193746'))
        self.assertNotIn('access_code_hash', response.data)

    def test_admin_can_upload_profile_photo_and_delete_collaborators(self):
        image_data = BytesIO()
        Image.new('RGB', (2, 2), color='white').save(image_data, format='PNG')
        image_data.seek(0)
        permissions = {
            'canCreatePrograms': False,
            'canEditAssets': False,
            'canManageLeads': False,
            'canValidateNotary': False,
            'canManageFinance': False,
            'canAccessAudit': False,
            'canViewKeyFigures': False,
        }
        self.client.force_authenticate(self.admin)

        with TemporaryDirectory() as media_root, override_settings(MEDIA_ROOT=media_root):
            response = self.client.post('/api/v1/accounts/users/', {
                'name': 'Nadia Traoré',
                'email': 'photo@urielgroupe.com',
                'role': 'CONSEILLER_COMMERCIAL',
                'organizationCode': 'IMMODIASPO',
                'status': 'ACTIVE',
                'password': 'StrongPassword123!',
                'accessCode': '193746',
                'permissions': json.dumps(permissions),
                'avatarFile': SimpleUploadedFile('avatar.png', image_data.getvalue(), content_type='image/png'),
            }, format='multipart')

            self.assertEqual(response.status_code, 201, response.data)
            created = User.objects.get(email='photo@urielgroupe.com')
            self.assertTrue(created.avatar_image.name)
            self.assertIn('/media/user-avatars/', response.data['avatar'])

        self.assertEqual(self.client.delete(f'/api/v1/accounts/users/{self.employee.pk}/').status_code, 204)
        self.assertFalse(User.objects.filter(pk=self.employee.pk).exists())
        response = self.client.delete(f'/api/v1/accounts/users/{self.admin.pk}/')
        self.assertEqual(response.status_code, 403)

    def test_financial_endpoint_requires_authorized_personal_code(self):
        self.client.force_authenticate(self.employee)
        endpoint = '/api/v1/finance/schedules/'

        self.assertEqual(self.client.get(endpoint).status_code, 403)

        code_response = self.client.post('/api/v1/accounts/auth/verify-code/', {'code': '731604'}, format='json')
        self.assertEqual(code_response.status_code, 200)
        self.client.credentials(HTTP_X_URIEL_FIGURE_TOKEN=code_response.data['figureAccessToken'])
        self.assertEqual(self.client.get(endpoint).status_code, 200)

    def test_invalid_code_does_not_unlock_figures(self):
        self.client.force_authenticate(self.employee)
        response = self.client.post('/api/v1/accounts/auth/verify-code/', {'code': '000000'}, format='json')
        self.assertEqual(response.status_code, 403)
