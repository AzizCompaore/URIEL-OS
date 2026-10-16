from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import AccessToken

from apps.accounts.models import User
from apps.crm.models import Contact


class AnalyticsSummaryTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='figures-reader@example.invalid',
            email='figures-reader@example.invalid',
            password='SecureReader123!',
            can_view_key_figures=True,
        )
        self.user.set_access_code('482951')
        self.user.save()

    def _unlock_figures(self):
        token = AccessToken.for_user(self.user)
        token['figures_unlocked'] = True
        token['access_code_hash'] = self.user.access_code_hash
        self.client.credentials(HTTP_X_URIEL_FIGURE_TOKEN=str(token))

    def test_lot_permission_does_not_grant_key_figure_access(self):
        self.user.can_view_key_figures = False
        self.user.can_edit_assets = True
        self.user.save(update_fields=['can_view_key_figures', 'can_edit_assets'])
        self.client.force_authenticate(self.user)

        response = self.client.get('/api/v1/core/analytics/')

        self.assertEqual(response.status_code, 403)

    def test_analytics_requires_an_unlocked_figure_token(self):
        self.client.force_authenticate(self.user)

        response = self.client.get('/api/v1/core/analytics/')

        self.assertEqual(response.status_code, 403)

    def test_unlocked_analytics_returns_aggregates_without_contact_details(self):
        Contact.objects.create(
            first_name='Confidentiel',
            last_name='Contact',
            email='private-contact@example.invalid',
        )
        self.client.force_authenticate(self.user)
        self._unlock_figures()

        response = self.client.get('/api/v1/core/analytics/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['totalContacts'], 1)
        self.assertEqual(response.data['countries'], [{'country': 'Non renseigné', 'count': 1}])
        self.assertNotIn('Confidentiel', str(response.data))
        self.assertNotIn('private-contact@example.invalid', str(response.data))
