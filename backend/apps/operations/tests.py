from tempfile import TemporaryDirectory

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from rest_framework.test import APITestCase

from apps.operations.models import ConstructionMilestone, MilestoneEvidence

User = get_user_model()


class ConstructionMilestoneCrudApiTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser(
            username='operations-admin@example.com',
            email='operations-admin@example.com',
            password='SecureOperationsPass123!',
        )
        self.client.force_authenticate(self.admin)

    def test_milestone_crud_persists_manual_report_and_progress(self):
        created = self.client.post('/api/v1/operations/milestones/', {
            'title': 'Fondations',
            'description': 'Rapport initial',
            'stepNumber': 1,
            'category': 'FONDATIONS',
            'progressPercentage': 0,
            'status': 'A_VENIR',
            'targetDate': '2030-06-01',
            'technicalInspector': 'Inspecteur de chantier',
            'photos': [],
            'comments': 'Saisie terrain',
            'programId': '',
        }, format='json')
        self.assertEqual(created.status_code, 201, created.data)
        milestone_id = created.data['id']

        updated = self.client.patch(
            f'/api/v1/operations/milestones/{milestone_id}/',
            {'progressPercentage': 50, 'status': 'EN_COURS', 'comments': 'Avancement mis à jour'},
            format='json',
        )
        self.assertEqual(updated.status_code, 200, updated.data)
        self.assertEqual(updated.data['progressPercentage'], 50)
        self.assertEqual(updated.data['comments'], 'Avancement mis à jour')

        deleted = self.client.delete(f'/api/v1/operations/milestones/{milestone_id}/')
        self.assertEqual(deleted.status_code, 204)
        self.assertFalse(ConstructionMilestone.objects.filter(pk=milestone_id).exists())

    def test_milestone_evidence_upload_download_and_delete(self):
        milestone = ConstructionMilestone.objects.create(
            title='Photo-test',
            description='Test',
            target_date='2030-06-01',
        )
        with TemporaryDirectory() as media_root, override_settings(MEDIA_ROOT=media_root):
            upload = SimpleUploadedFile(
                'chantier.png',
                b'\x89PNG\r\n\x1a\ncontenu image',
                content_type='image/png',
            )
            response = self.client.post(
                f'/api/v1/operations/milestones/{milestone.pk}/photos/',
                {'file': upload, 'caption': 'État du chantier'},
                format='multipart',
            )
            self.assertEqual(response.status_code, 201, response.data)
            photo = response.data['photos'][0]
            self.assertTrue(photo['id'])
            self.assertIn('/photos/', photo['url'])
            photo_id = photo['id']

            downloaded = self.client.get(photo['url'])
            self.assertEqual(downloaded.status_code, 200)
            self.assertEqual(b''.join(downloaded.streaming_content), b'\x89PNG\r\n\x1a\ncontenu image')

            deleted = self.client.delete(
                f'/api/v1/operations/milestones/{milestone.pk}/photos/{photo_id}/',
            )
            self.assertEqual(deleted.status_code, 204)
            self.assertFalse(MilestoneEvidence.objects.filter(pk=photo_id).exists())
