from decimal import Decimal

from django.utils import timezone
from rest_framework import serializers

from .models import PaymentScheduleItem, PaymentTransaction


class PaymentTransactionSerializer(serializers.ModelSerializer):
    amountEur = serializers.DecimalField(source='amount_eur', max_digits=12, decimal_places=2)
    paidDate = serializers.DateField(source='payment_date')
    paymentMethod = serializers.CharField(source='payment_method')
    receiptNumber = serializers.CharField(source='receipt_number')
    createdBy = serializers.CharField(source='created_by.get_full_name', read_only=True)

    class Meta:
        model = PaymentTransaction
        fields = ('id', 'amountEur', 'paidDate', 'paymentMethod', 'receiptNumber', 'createdBy')

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['id'] = str(instance.pk)
        return data
from apps.crm.models import ClientProject, Contact


class PaymentScheduleItemSerializer(serializers.ModelSerializer):
    projectId = serializers.PrimaryKeyRelatedField(
        source='project', queryset=ClientProject.objects.all(), required=False, allow_null=True,
    )
    projectLabel = serializers.CharField(source='project_label', required=False, allow_blank=True)
    contactId = serializers.PrimaryKeyRelatedField(source='contact', queryset=Contact.objects.all())
    lotNumber = serializers.CharField(source='lot_number')
    label = serializers.CharField(source='milestone_name')
    amountEur = serializers.DecimalField(source='amount_eur', max_digits=12, decimal_places=2)
    amountXof = serializers.DecimalField(
        source='amount_xof', max_digits=15, decimal_places=2, read_only=True,
    )
    paidAmountEur = serializers.DecimalField(source='paid_amount_eur', max_digits=12, decimal_places=2, required=False)
    dueDate = serializers.DateField(source='due_date')
    paidDate = serializers.DateField(source='paid_date', required=False, allow_null=True)
    paymentMethod = serializers.CharField(source='payment_method', required=False, allow_blank=True)
    receiptNumber = serializers.CharField(source='receipt_number', required=False, allow_blank=True)
    linkedMilestone = serializers.CharField(source='linked_milestone', required=False, allow_blank=True)
    status = serializers.CharField(required=False)
    transactions = PaymentTransactionSerializer(many=True, read_only=True)

    class Meta:
        model = PaymentScheduleItem
        fields = (
            'id', 'projectId', 'projectLabel', 'contactId', 'lotNumber', 'label', 'percentage',
            'amountEur', 'amountXof', 'paidAmountEur', 'dueDate', 'status',
            'paidDate', 'paymentMethod', 'receiptNumber', 'linkedMilestone', 'transactions',
        )

    def get_fields(self):
        fields = super().get_fields()
        return fields

    def validate(self, attrs):
        amount = attrs.get('amount_eur', getattr(self.instance, 'amount_eur', 0))
        paid = attrs.get('paid_amount_eur', getattr(self.instance, 'paid_amount_eur', 0))
        percentage = attrs.get('percentage', getattr(self.instance, 'percentage', 0))
        if amount < 0 or paid < 0 or paid > amount:
            raise serializers.ValidationError('Le montant payé doit être compris entre 0 et le montant dû.')
        if percentage < 0 or percentage > 100:
            raise serializers.ValidationError({'percentage': 'Le pourcentage doit être compris entre 0 et 100.'})
        return attrs

    def to_internal_value(self, data):
        mapped = data.copy()
        if data.get('projectId') == '':
            mapped['projectId'] = None
        if data.get('status'):
            mapped['status'] = {
                'PENDING': 'A_ECHOIR',
                'OVERDUE': 'EN_RETARD',
                'PAID': 'PAYE',
                'PARTIAL': 'EN_ATTENTE_VIREMENT',
            }.get(data['status'], data['status'])
        return super().to_internal_value(mapped)

    def create(self, validated_data):
        validated_data['amount_xof'] = validated_data['amount_eur'] * Decimal('655.957')
        return super().create(validated_data)

    def update(self, instance, validated_data):
        if 'amount_eur' in validated_data and 'amount_xof' not in validated_data:
            validated_data['amount_xof'] = validated_data['amount_eur'] * Decimal('655.957')
        return super().update(instance, validated_data)

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['id'] = str(instance.pk)
        data['projectId'] = str(instance.project_id or '')
        data['contactId'] = str(instance.contact_id)
        data['status'] = {
            'PAYE': 'PAID',
            'EN_RETARD': 'OVERDUE',
            'A_ECHOIR': 'PENDING',
            'EN_ATTENTE_VIREMENT': 'PARTIAL' if instance.paid_amount_eur else 'PENDING',
        }.get(instance.status, 'PENDING')
        if instance.status != 'PAYE' and instance.due_date < timezone.localdate():
            data['status'] = 'OVERDUE'
        data['amountEur'] = float(instance.amount_eur)
        data['amountXof'] = float(instance.amount_xof)
        data['paidAmountEur'] = float(instance.paid_amount_eur)
        data['projectLabel'] = instance.project_label
        return data
