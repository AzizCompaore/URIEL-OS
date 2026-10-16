from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError
from decimal import Decimal, InvalidOperation
from uuid import uuid4
from django.db import transaction
from apps.accounts.permissions import FinanceCatalogReadRequired, FinanceManagementRequired
from apps.core.api import AuditedModelViewSet
from django.utils import timezone
from .models import PaymentScheduleItem, PaymentTransaction
from .serializers import PaymentScheduleItemSerializer

class PaymentScheduleItemViewSet(AuditedModelViewSet):
    queryset = PaymentScheduleItem.objects.select_related(
        'contact', 'project',
    ).prefetch_related('transactions__created_by').order_by('due_date')
    serializer_class = PaymentScheduleItemSerializer
    def get_permissions(self):
        if self.request.method in ('GET', 'HEAD', 'OPTIONS'):
            return [FinanceCatalogReadRequired()]
        return [FinanceManagementRequired()]

    def perform_destroy(self, instance):
        if instance.paid_amount_eur or instance.transactions.exists():
            raise ValidationError({
                'detail': 'Une échéance ayant des encaissements ne peut pas être supprimée.',
            })
        super().perform_destroy(instance)

    @action(detail=True, methods=['post'])
    def mark_as_paid(self, request, pk=None):
        with transaction.atomic():
            payment = self.get_queryset().select_for_update().get(pk=pk)
            amount = request.data.get('amount_eur', payment.amount_eur)
            try:
                amount = Decimal(str(amount))
            except (TypeError, ValueError, InvalidOperation) as exc:
                raise ValidationError({'amount_eur': 'Montant invalide.'}) from exc
            total_paid = payment.paid_amount_eur + amount
            if amount <= 0 or total_paid > payment.amount_eur:
                raise ValidationError({'amount_eur': 'Le paiement doit être positif et le total encaissé ne peut pas dépasser le montant dû.'})
            payment_date = timezone.localdate()
            transaction_record = PaymentTransaction.objects.create(
                schedule=payment,
                amount_eur=amount,
                payment_date=payment_date,
                payment_method=str(request.data.get('payment_method', '')),
                receipt_number=f'REC-{payment_date:%Y%m%d}-{uuid4().hex.upper()}',
                created_by=request.user,
            )
            payment.status = 'PAYE' if total_paid == payment.amount_eur else 'EN_ATTENTE_VIREMENT'
            payment.paid_date = payment_date
            payment.paid_amount_eur = total_paid
            payment.payment_method = transaction_record.payment_method
            payment.receipt_number = transaction_record.receipt_number
            payment.notary_escrow_ref = str(request.data.get('notary_escrow_ref', payment.notary_escrow_ref))
            payment.save()
            self.record_audit('PAYMENT_RECORDED', payment)
        payment.refresh_from_db()
        return Response(PaymentScheduleItemSerializer(payment).data)
