import json
from io import BytesIO
from tempfile import TemporaryDirectory

from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.cache import cache
from django.contrib.auth import get_user_model
from django.test import override_settings
from PIL import Image
from rest_framework.test import APITestCase

User = get_user_model()


class AccountAccessTests(APITestCase):
    def setUp(self):
        cache.clear()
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

    def test_login_normalizes_email(self):
        response = self.client.post('/api/v1/accounts/auth/login/', {
            'email': f'  {self.admin.email.upper()}  ',
            'password': 'SecureAdminPass123!',
        })

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['user']['email'], self.admin.email)

    def test_suspended_account_cannot_login(self):
        self.employee.is_active = False
        self.employee.save(update_fields=['is_active'])

        response = self.client.post('/api/v1/accounts/auth/login/', {
            'email': self.employee.email,
            'password': 'SecureEmployee123!',
        })

        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.data['detail'], 'Adresse e-mail ou mot de passe invalide.')

    def test_employee_cannot_manage_accounts(self):
        self.client.force_authenticate(self.employee)
        self.assertEqual(self.client.get('/api/v1/accounts/users/').status_code, 403)
        response = self.client.post('/api/v1/accounts/users/', {}, format='json')
        self.assertEqual(response.status_code, 403)

    def test_edit_key_figures_permission_requires_view_permission(self):
        self.client.force_authenticate(self.admin)
        response = self.client.post('/api/v1/accounts/users/', {
            'name': 'Contrôleur financier',
            'email': 'controleur@urielgroupe.com',
            'role': 'RESPONSABLE_FINANCE',
            'roleTitle': 'Contrôleur financier',
            'organizationCode': 'URIEL_GROUPE',
            'status': 'ACTIVE',
            'password': 'R8!qV5@tM2#xP9',
            'accessCode': '193746',
            'permissions': {
                'canCreatePrograms': True,
                'canEditAssets': False,
                'canManageLeads': False,
                'canValidateNotary': False,
                'canManageFinance': False,
                'canAccessAudit': False,
                'canViewKeyFigures': False,
                'canEditKeyFigures': True,
            },
        }, format='json')

        self.assertEqual(response.status_code, 400)
        self.assertIn('permissions', response.data)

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
                'canEditKeyFigures': False,
            },
        }, format='json')
        self.assertEqual(response.status_code, 201, response.data)
        created = User.objects.get(email='nadia@urielgroupe.com')
        self.assertFalse(created.is_superuser)
        self.assertTrue(created.check_password('SecureNadia123!'))
        self.assertTrue(created.check_access_code('193746'))
        self.assertNotIn('access_code_hash', response.data)

        login_response = self.client.post('/api/v1/accounts/auth/login/', {
            'email': 'nadia@urielgroupe.com',
            'password': 'SecureNadia123!',
        })
        self.assertEqual(login_response.status_code, 200)
        self.assertEqual(login_response.data['user']['id'], str(created.pk))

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
            'canEditKeyFigures': False,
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

    def test_changing_account_email_updates_login_username(self):
        self.client.force_authenticate(self.admin)
        response = self.client.put(f'/api/v1/accounts/users/{self.employee.pk}/', {
            'name': 'Employé',
            'email': '  NEW.EMPLOYEE@URIELGROUPE.COM ',
            'role': 'CONSEILLER_COMMERCIAL',
            'roleTitle': 'Conseiller commercial',
            'organizationCode': 'IMMODIASPO',
            'phone': '',
            'location': '',
            'status': 'ACTIVE',
            'permissions': {
                'canCreatePrograms': False,
                'canEditAssets': False,
                'canManageLeads': True,
                'canValidateNotary': False,
                'canManageFinance': False,
                'canAccessAudit': False,
                'canViewKeyFigures': False,
                'canEditKeyFigures': False,
            },
        }, format='json')

        self.assertEqual(response.status_code, 200, response.data)
        self.employee.refresh_from_db()
        self.assertEqual(self.employee.email, 'new.employee@urielgroupe.com')
        self.assertEqual(self.employee.username, self.employee.email)

        self.client.force_authenticate(user=None)
        login_response = self.client.post('/api/v1/accounts/auth/login/', {
            'email': self.employee.email,
            'password': 'SecureEmployee123!',
        })
        self.assertEqual(login_response.status_code, 200)

    def test_admin_can_update_own_profile_without_changing_privileges(self):
        self.client.force_authenticate(self.admin)
        response = self.client.patch('/api/v1/accounts/me/profile/', {
            'name': 'Mireille Uriel',
            'email': '  MIREILLE.NEW@URIELGROUPE.COM ',
            'phone': '+33 6 11 22 33 44',
            'location': 'Paris',
            'password': 'NewSecureAdminPass456!',
            'role': 'CONSEILLER_COMMERCIAL',
            'organizationCode': 'IMMODIASPO',
            'status': 'SUSPENDED',
            'permissions': {'canManageUsers': False},
        }, format='json')

        self.assertEqual(response.status_code, 200, response.data)
        self.admin.refresh_from_db()
        self.assertEqual(self.admin.email, 'mireille.new@urielgroupe.com')
        self.assertEqual(self.admin.username, self.admin.email)
        self.assertEqual(self.admin.get_full_name(), 'Mireille Uriel')
        self.assertEqual(self.admin.phone, '+33 6 11 22 33 44')
        self.assertEqual(self.admin.location, 'Paris')
        self.assertTrue(self.admin.is_superuser)
        self.assertTrue(self.admin.is_active)
        self.assertTrue(self.admin.check_password('NewSecureAdminPass456!'))

        self.client.force_authenticate(user=None)
        login_response = self.client.post('/api/v1/accounts/auth/login/', {
            'email': self.admin.email,
            'password': 'NewSecureAdminPass456!',
        })
        self.assertEqual(login_response.status_code, 200)

    def test_finance_permission_allows_schedule_read_without_figure_code(self):
        self.employee.can_manage_finance = True
        self.employee.save(update_fields=['can_manage_finance'])
        self.client.force_authenticate(self.employee)
        endpoint = '/api/v1/finance/schedules/'

        self.assertEqual(self.client.get(endpoint).status_code, 200)

    def test_invalid_code_does_not_unlock_figures(self):
        self.client.force_authenticate(self.employee)
        response = self.client.post('/api/v1/accounts/auth/verify-code/', {'code': '000000'}, format='json')
        self.assertEqual(response.status_code, 403)
