import os

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = 'Configure le compte administrateur principal de Madame Le Bouler.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--remove-other-accounts',
            action='store_true',
            help='Supprime explicitement les autres comptes existants.',
        )
        parser.add_argument(
            '--if-missing',
            action='store_true',
            help='Ne modifie pas un compte administrateur principal déjà configuré.',
        )

    def handle(self, *args, **options):
        email = os.getenv('URIEL_ADMIN_EMAIL', 'mireille.lebouler@urielgroupe.com').strip().lower()
        user_model = get_user_model()
        existing_user = user_model.objects.filter(email__iexact=email).first()
        if options['if_missing'] and existing_user and existing_user.is_active and existing_user.is_superuser:
            self.stdout.write(f'Compte administrateur principal déjà configuré : {email}')
            return

        password = os.getenv('URIEL_ADMIN_INITIAL_PASSWORD', '')
        access_code = os.getenv('URIEL_ADMIN_INITIAL_CODE', '')

        if len(password) < 10:
            raise CommandError('Définissez URIEL_ADMIN_INITIAL_PASSWORD (10 caractères minimum) dans l’environnement.')
        if len(access_code) != 6 or not access_code.isdigit():
            raise CommandError('Définissez URIEL_ADMIN_INITIAL_CODE avec exactement 6 chiffres dans l’environnement.')

        password_user = user_model(
            username=email,
            email=email,
            first_name='Mireille',
            last_name='Le Bouler',
        )
        try:
            validate_password(password, user=password_user)
        except ValidationError as exc:
            raise CommandError('; '.join(exc.messages)) from exc

        user = existing_user
        if user is None:
            user = user_model.objects.create(
                username=email,
                email=email,
                first_name='Mireille',
                last_name='Le Bouler',
            )
        user.username = email
        user.email = email
        user.first_name = 'Mireille'
        user.last_name = 'Le Bouler'
        user.role = 'DIRECTION_GENERALE'
        user.role_title = 'Présidente & Fondatrice'
        user.organization = 'URIEL_GROUPE'
        user.location = ''
        user.is_active = True
        user.is_staff = True
        user.is_superuser = True
        user.can_create_programs = True
        user.can_edit_assets = True
        user.can_manage_leads = True
        user.can_validate_notary = True
        user.can_manage_finance = True
        user.can_access_audit = True
        user.can_view_key_figures = True
        user.set_password(password)
        user.set_access_code(access_code)
        user.save()

        other_superusers = user_model.objects.exclude(pk=user.pk).filter(is_superuser=True)
        other_superusers.update(is_superuser=False, is_staff=False)
        if options['remove_other_accounts']:
            user_model.objects.exclude(pk=user.pk).delete()

        self.stdout.write(self.style.SUCCESS(f'Compte administrateur principal prêt : {email}'))
