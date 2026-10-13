from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from apps.crm.models import Contact, ClientProject
from apps.programs.models import Program


User = get_user_model()


class ContactCrudApiTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser(
            username='crm-admin@example.com',
            email='crm-admin@example.com',
            password='SecureCrmPass123!',
        )
        self.client.force_authenticate(self.admin)

    def test_contact_crud_uses_frontend_field_names_and_audits_changes(self):
        payload = {
            'firstName': 'Awa',
            'lastName': 'Traoré',
            'email': 'awa@example.com',
            'phone': '+22500000000',
            'whatsappPhone': '+22500000000',
            'residenceCountry': 'Côte d’Ivoire',
            'residenceCity': 'Abidjan',
            'types': ['PROSPECT'],
            'projectProfile': 'PROMOTEUR',
            'kycStatus': 'UNVERIFIED',
            'leadScore': 73,
            'source': 'SAISIE_MANUELLE_CRM',
            'campaign': 'Saisie manuelle',
            'medium': 'CRM',
            'assignedAgentId': '',
            'budgetMinEur': '10000',
            'budgetMaxEur': '50000',
            'notes': 'Création manuelle',
        }
        created = self.client.post('/api/v1/crm/contacts/', payload, format='json')
        self.assertEqual(created.status_code, 201, created.data)
        self.assertEqual(created.data['firstName'], 'Awa')
        self.assertEqual(created.data['leadScore'], 73)
        self.assertEqual(created.data['projectProfile'], 'PROMOTEUR')
        self.assertIsNone(created.data['lastContactedAt'])
        contact_id = created.data['id']

        updated = self.client.patch(f'/api/v1/crm/contacts/{contact_id}/', {
            'residenceCity': 'Yamoussoukro',
        }, format='json')
        self.assertEqual(updated.status_code, 200, updated.data)
        self.assertEqual(updated.data['residenceCity'], 'Yamoussoukro')

        listed = self.client.get('/api/v1/crm/contacts/')
        self.assertEqual(listed.status_code, 200)
        self.assertEqual(listed.data['results'][0]['id'], contact_id)

        audit = self.client.get('/api/v1/core/audit-logs/')
        self.assertEqual(audit.status_code, 200)
        self.assertEqual(
            {entry['action'] for entry in audit.data['results']},
            {'CREATE', 'UPDATE'},
        )

        deleted = self.client.delete(f'/api/v1/crm/contacts/{contact_id}/')
        self.assertEqual(deleted.status_code, 204)

    def test_client_project_crud_persists_manual_fields(self):
        contact = Contact.objects.create(first_name='Mina', last_name='Diallo')
        program = Program.objects.create(name='Programme manuel', code='MANUEL-01')
        payload = {
            'referenceNumber': 'DOS-001',
            'contactId': str(contact.pk),
            'programId': str(program.pk),
            'title': 'Projet patrimonial',
            'archetype': 'RENTIER',
            'currentStep': 1,
            'status': 'DRAFT',
            'totalBudgetEur': '120000',
            'equityContributionEur': '30000',
            'bankFinancingEur': '90000',
            'assignedManagerId': '',
            'selectedAssetId': '',
            'notes': 'Saisi manuellement',
            'targetDeliveryDate': None,
        }

        created = self.client.post('/api/v1/crm/client-projects/', payload, format='json')
        self.assertEqual(created.status_code, 201, created.data)
        project_id = created.data['id']
        self.assertEqual(created.data['contactId'], str(contact.pk))
        self.assertEqual(created.data['targetDeliveryDate'], None)

        updated = self.client.patch(
            f'/api/v1/crm/client-projects/{project_id}/',
            {'currentStep': 2, 'notes': 'Étude démarrée'},
            format='json',
        )
        self.assertEqual(updated.status_code, 200, updated.data)
        self.assertEqual(updated.data['currentStep'], 2)

        deleted = self.client.delete(f'/api/v1/crm/client-projects/{project_id}/')
        self.assertEqual(deleted.status_code, 204)
        self.assertFalse(ClientProject.objects.filter(pk=project_id).exists())
