"""
WSGI config for URIEL OS project.
"""
import os
from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'uriel_os.settings')
application = get_wsgi_application()
