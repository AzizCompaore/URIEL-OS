from django.core.management import call_command
from django.test import TestCase

from apps.crm.models import AttentionItem, ClientProject, Contact, InteractionLog, Opportunity
from apps.finance.models import PaymentScheduleItem, PaymentTransaction
from apps.operations.models import ConstructionMilestone
from apps.programs.models import Asset, Program


class DemoDataCommandTests(TestCase):
    def setUp(self):
        from apps.accounts.models import User

        self.admin = User.objects.create_superuser(
            username='demo-admin@example.com',
            email='demo-admin@example.com',
            password='SecureDemoPass123!',
        )
        self.existing_contact = Contact.objects.create(
            first_name='Donnée',
            last_name='À conserver',
            email='existing@example.invalid',
        )

    def test_demo_data_command_adds_a_complete_reusable_presentation_set(self):
        call_command('seed_demo_data', replace_legacy_sample=True, verbosity=0)

        self.assertTrue(Program.objects.filter(
            code='NOEMA',
            total_units=39,
            marketed_vefa_count=36,
        ).exists())
        self.assertEqual(Asset.objects.filter(program__code='NOEMA').count(), 39)
        self.assertEqual(Contact.objects.exclude(email='existing@example.invalid').count(), 5)
        self.assertEqual(ClientProject.objects.filter(reference_number__startswith='EXP-NOEMA-').count(), 3)
        self.assertEqual(Opportunity.objects.filter(program__code='NOEMA').count(), 5)
        self.assertEqual(PaymentScheduleItem.objects.filter(project__program__code='NOEMA').count(), 4)
        self.assertEqual(PaymentTransaction.objects.filter(schedule__project__program__code='NOEMA').count(), 3)
        self.assertEqual(ConstructionMilestone.objects.filter(program__code='NOEMA').count(), 5)
        self.assertEqual(InteractionLog.objects.filter(contact__email__in=[
            'aicha.kone@gmail.com',
            'david.traore@ingenierie-paris.fr',
        ]).count(), 2)
        self.assertEqual(AttentionItem.objects.count(), 1)
        self.assertFalse(AttentionItem.objects.filter(target_module='operations').exists())
        self.assertTrue(Contact.objects.filter(pk=self.existing_contact.pk).exists())

        call_command('seed_demo_data', replace_legacy_sample=True, verbosity=0)

        self.assertEqual(Program.objects.filter(code='NOEMA').count(), 1)
        self.assertEqual(Asset.objects.filter(program__code='NOEMA').count(), 39)
        self.assertEqual(Contact.objects.exclude(email='existing@example.invalid').count(), 5)
        self.assertEqual(ClientProject.objects.filter(reference_number__startswith='EXP-NOEMA-').count(), 3)
        self.assertEqual(Opportunity.objects.filter(program__code='NOEMA').count(), 5)
        self.assertEqual(PaymentScheduleItem.objects.filter(project__program__code='NOEMA').count(), 4)
        self.assertEqual(PaymentTransaction.objects.filter(schedule__project__program__code='NOEMA').count(), 3)
        self.assertEqual(ConstructionMilestone.objects.filter(program__code='NOEMA').count(), 5)
        self.assertEqual(InteractionLog.objects.filter(contact__email__in=[
            'aicha.kone@gmail.com',
            'david.traore@ingenierie-paris.fr',
        ]).count(), 2)
        self.assertEqual(AttentionItem.objects.count(), 1)
        self.assertFalse(AttentionItem.objects.filter(target_module='operations').exists())
