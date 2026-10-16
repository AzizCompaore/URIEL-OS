from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from apps.crm.models import Contact
from apps.finance.models import PaymentScheduleItem, PaymentTransaction

User = get_user_model()


class PaymentScheduleCrudApiTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser(
            username='finance-admin@example.com',
            email='finance-admin@example.com',
            password='SecureFinancePass123!',
        )
        self.admin.can_view_key_figures = True
        self.admin.set_access_code('593817')
        self.admin.save()
        self.client.force_authenticate(self.admin)
        token = self.client.post(
            '/api/v1/accounts/auth/verify-code/',
            {'code': '593817'},
            format='json',
        )
        self.assertEqual(token.status_code, 200, token.data)
        self.client.credentials(HTTP_X_URIEL_FIGURE_TOKEN=token.data['figureAccessToken'])
        self.contact = Contact.objects.create(first_name='Awa', last_name='Kouamé')

    def test_schedule_crud_converts_currency_and_tracks_partial_collection(self):
        created = self.client.post('/api/v1/finance/schedules/', {
            'contactId': str(self.contact.pk),
            'lotNumber': 'B-204',
            'label': 'Appel de fonds',
            'percentage': '25.00',
            'amountEur': '1000.00',
            'dueDate': '2020-01-01',
            'status': 'PENDING',
        }, format='json')
        self.assertEqual(created.status_code, 201, created.data)
        payment_id = created.data['id']
        self.assertEqual(created.data['amountXof'], 655957.0)
        self.assertEqual(created.data['status'], 'OVERDUE')

        partial = self.client.post(
            f'/api/v1/finance/schedules/{payment_id}/mark_as_paid/',
            {'amount_eur': '300', 'payment_method': 'Virement', 'receipt_number': 'REC-TEST-1'},
            format='json',
        )
        self.assertEqual(partial.status_code, 200, partial.data)
        self.assertEqual(partial.data['paidAmountEur'], 300.0)
        self.assertEqual(partial.data['status'], 'OVERDUE')
        self.assertEqual(len(partial.data['transactions']), 1)
        self.assertTrue(partial.data['transactions'][0]['receiptNumber'].startswith('REC-'))

        updated = self.client.patch(
            f'/api/v1/finance/schedules/{payment_id}/',
            {'amountEur': '1200.00'},
            format='json',
        )
        self.assertEqual(updated.status_code, 200, updated.data)
        self.assertEqual(updated.data['amountXof'], 787148.4)

        blocked_delete = self.client.delete(f'/api/v1/finance/schedules/{payment_id}/')
        self.assertEqual(blocked_delete.status_code, 400)
        self.assertTrue(PaymentScheduleItem.objects.filter(pk=payment_id).exists())
        self.assertTrue(PaymentTransaction.objects.filter(schedule_id=payment_id).exists())

        deletable = self.client.post('/api/v1/finance/schedules/', {
            'contactId': str(self.contact.pk),
            'lotNumber': 'B-205',
            'label': 'Échéance sans encaissement',
            'percentage': '5.00',
            'amountEur': '200.00',
            'dueDate': '2030-01-01',
        }, format='json')
        self.assertEqual(deletable.status_code, 201, deletable.data)
        deleted = self.client.delete(f"/api/v1/finance/schedules/{deletable.data['id']}/")
        self.assertEqual(deleted.status_code, 204)

    def test_finance_manager_can_access_finance_module_without_company_figure_unlock(self):
        finance_user = User.objects.create_user(
            username='finance-operator@example.com',
            email='finance-operator@example.com',
            password='SecureFinancePass123!',
            can_manage_finance=True,
        )
        self.client.force_authenticate(finance_user)
        self.client.credentials()

        self.assertEqual(self.client.get('/api/v1/finance/schedules/').status_code, 200)
        denied_unlock = self.client.post(
            '/api/v1/accounts/auth/verify-code/',
            {'code': '593817'},
            format='json',
        )
        self.assertEqual(denied_unlock.status_code, 403)
