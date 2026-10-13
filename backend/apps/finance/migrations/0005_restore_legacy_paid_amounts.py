from django.db import migrations, models
from django.db.models import F


def restore_paid_amounts(apps, schema_editor):
    PaymentScheduleItem = apps.get_model('finance', 'PaymentScheduleItem')
    PaymentScheduleItem.objects.filter(
        status='PAYE',
        paid_amount_eur=0,
    ).update(paid_amount_eur=F('amount_eur'))


class Migration(migrations.Migration):

    dependencies = [
        ('finance', '0004_paymenttransaction'),
    ]

    operations = [
        migrations.RunPython(restore_paid_amounts, migrations.RunPython.noop),
    ]
