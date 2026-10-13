from pathlib import Path
from tempfile import TemporaryDirectory

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from rest_framework.test import APITestCase

from apps.documents.models import DocumentItem


User = get_user_model()


class DocumentVaultTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser(
            username='vault-admin@example.com',
            email='vault-admin@example.com',
            password='SecureVaultPass123!',
            first_name='Vault',
            last_name='Admin',
        )
        self.client.force_authenticate(self.admin)

    def test_upload_and_download_persist_the_original_file(self):
        with TemporaryDirectory() as media_root, override_settings(MEDIA_ROOT=media_root):
            upload = SimpleUploadedFile(
                'contrat.pdf',
                b'%PDF-1.4 contenu du contrat',
                content_type='application/pdf',
            )
            response = self.client.post('/api/v1/documents/vault/', {
                'title': 'Contrat de réservation',
                'category': 'CONTRAT_RESERVATION',
                'file': upload,
                'notes': 'Signé par les parties',
            }, format='multipart')

            self.assertEqual(response.status_code, 201, response.data)
            document_id = response.data['id']
            self.assertEqual(response.data['fileName'], 'contrat.pdf')
            self.assertTrue(response.data['downloadUrl'].endswith(f'/vault/{document_id}/download/'))

            downloaded = self.client.get(f'/api/v1/documents/vault/{document_id}/download/')
            self.assertEqual(downloaded.status_code, 200)
            self.assertEqual(b''.join(downloaded.streaming_content), b'%PDF-1.4 contenu du contrat')

            document_path = DocumentItem.objects.get(pk=document_id).file.path
            deleted = self.client.delete(f'/api/v1/documents/vault/{document_id}/')
            self.assertEqual(deleted.status_code, 204)
            self.assertFalse(Path(document_path).exists())

    def test_upload_requires_a_file_and_rejects_unapproved_extensions(self):
        missing_file = self.client.post('/api/v1/documents/vault/', {
            'title': 'Sans fichier',
            'category': 'CONTRAT_RESERVATION',
        }, format='multipart')
        self.assertEqual(missing_file.status_code, 400)
        self.assertIn('file', missing_file.data)

        invalid_file = SimpleUploadedFile('script.exe', b'not allowed', content_type='application/octet-stream')
        response = self.client.post('/api/v1/documents/vault/', {
            'title': 'Fichier interdit',
            'category': 'CONTRAT_RESERVATION',
            'file': invalid_file,
        }, format='multipart')
        self.assertEqual(response.status_code, 400)
        self.assertIn('file', response.data)
