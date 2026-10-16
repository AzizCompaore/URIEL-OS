import React, { useState } from 'react';
import { 
  Coins, 
  AlertTriangle, 
  Calculator,
  Filter,
  Pencil,
  Plus,
  Save,
  Trash2,
  X
} from 'lucide-react';
import { PaymentScheduleItem, ClientProject, Contact, User } from '../../types';
import { formatCurrencyEur, formatCurrencyXof, formatDate } from '../../utils/formatters';
import { useKeyFiguresVisible } from '../security/KeyFiguresContext';

interface FinanceViewProps {
  payments: PaymentScheduleItem[];
  projects: ClientProject[];
  contacts: Contact[];
  currentUser: User;
  onCollectPayment: (paymentId: string, amount: number, method: string) => Promise<void>;
  onSavePayment: (payment: PaymentScheduleItem) => Promise<PaymentScheduleItem>;
  onDeletePayment: (paymentId: string) => Promise<void>;
  onSelectContact: (contactId: string) => void;
}

export const FinanceView: React.FC<FinanceViewProps> = ({
  payments,
  projects,
  contacts,
  currentUser,
  onCollectPayment,
  onSavePayment,
  onDeletePayment,
  onSelectContact
}) => {
  const figuresVisible = useKeyFiguresVisible();
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [selectedPaymentForCollect, setSelectedPaymentForCollect] = useState<PaymentScheduleItem | null>(null);
  const [collectAmount, setCollectAmount] = useState<number>(0);
  const [collectMethod, setCollectMethod] = useState<string>('Virement bancaire');
  const [paymentError, setPaymentError] = useState('');
  const [scheduleDraft, setScheduleDraft] = useState<PaymentScheduleItem | null>(null);
  const [scheduleError, setScheduleError] = useState('');
  const [savingSchedule, setSavingSchedule] = useState(false);

  const [simPriceEur, setSimPriceEur] = useState<number>(0);
  const [simEquityPct, setSimEquityPct] = useState<number>(20);
  const [simDurationYears, setSimDurationYears] = useState<number>(15);
  const [simInterestRate, setSimInterestRate] = useState<number>(0);
  const [simGrossRentYieldPct, setSimGrossRentYieldPct] = useState<number>(0);

  const filteredPayments = payments.filter(p => {
    return filterStatus === 'ALL' || p.status === filterStatus;
  });

  const totalDueEur = payments.reduce((sum, p) => sum + p.amountEur, 0);
  const totalCollectedEur = payments.reduce((sum, p) => sum + p.paidAmountEur, 0);
  const totalOverdueEur = payments
    .filter(p => p.status === 'OVERDUE')
    .reduce((sum, p) => sum + p.amountEur - p.paidAmountEur, 0);
  const totalPendingEur = payments
    .filter(p => p.status === 'PENDING' || p.status === 'PARTIAL')
    .reduce((sum, p) => sum + p.amountEur - p.paidAmountEur, 0);

  const collectionRate = totalDueEur ? Math.round((totalCollectedEur / totalDueEur) * 100) : 0;

  // Simulation calculations
  const simEquity = (simPriceEur * simEquityPct) / 100;
  const simLoan = simPriceEur - simEquity;
  const monthlyRate = (simInterestRate / 100) / 12; // Taux bancaire mensuel
  const numPayments = simDurationYears * 12;
  const monthlyInstallment = Math.round(monthlyRate === 0
    ? simLoan / numPayments
    : (simLoan * (monthlyRate * Math.pow(1 + monthlyRate, numPayments))) /
      (Math.pow(1 + monthlyRate, numPayments) - 1));
  const estimatedRentXof = Math.round(simPriceEur * (simGrossRentYieldPct / 100) * 655.957 / 12);

  const handleOpenCollect = (item: PaymentScheduleItem) => {
    setSelectedPaymentForCollect(item);
    setCollectAmount(item.amountEur - item.paidAmountEur);
  };

  const handleSubmitCollect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPaymentForCollect) return;
    setPaymentError('');
    try {
      await onCollectPayment(selectedPaymentForCollect.id, collectAmount, collectMethod);
      setSelectedPaymentForCollect(null);
    } catch (error) {
      setPaymentError(error instanceof Error ? error.message : 'L’enregistrement du paiement a échoué.');
    }
  };

  const handleSubmitSchedule = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!scheduleDraft) return;
    setScheduleError('');
    setSavingSchedule(true);
    try {
      await onSavePayment({
        ...scheduleDraft,
        amountXof: scheduleDraft.amountEur * 655.957,
      });
      setScheduleDraft(null);
    } catch (error) {
      setScheduleError(error instanceof Error ? error.message : 'Impossible d’enregistrer cette échéance.');
    } finally {
      setSavingSchedule(false);
    }
  };

  const startNewSchedule = () => {
    setScheduleError('');
    setScheduleDraft({
      id: '',
      projectId: '',
      projectLabel: '',
      contactId: '',
      lotNumber: '',
      label: '',
      percentage: 0,
      amountEur: 0,
      amountXof: 0,
      dueDate: '',
      status: 'PENDING',
      paidAmountEur: 0,
      linkedMilestone: '',
    });
  };

  const handleDeleteSchedule = async (payment: PaymentScheduleItem) => {
    if (!window.confirm(`Supprimer l’échéance « ${payment.label} » ?`)) return;
    try {
      await onDeletePayment(payment.id);
    } catch {
      // The parent displays the API error.
    }
  };

  if (!figuresVisible && !currentUser.permissions.canManageFinance && !currentUser.isSuperAdmin) {
    return (
      <div className="max-w-2xl mx-auto mt-12 p-8 rounded-3xl bg-white border border-black/[0.06] text-center shadow-xs">
        <Coins className="w-8 h-8 text-[#a6824b] mx-auto mb-3" />
        <h1 className="text-lg font-bold text-[#1d1d1f]">Chiffres financiers masqués</h1>
        <p className="text-sm text-[#86868b] mt-2">Saisissez votre code personnel si votre compte est autorisé à consulter les montants.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1d1d1f] tracking-tight">Gestion Financière & Échéanciers VEFA</h1>
          <p className="text-xs text-[#86868b]">
            Traçabilité des appels de fonds, comptes séquestres notariaux et calendrier de paiements de la diaspora.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs text-[#86868b] font-mono bg-white px-3 py-1.5 rounded-full border border-black/[0.06] shadow-2xs">
            1 EUR = 655,957 XOF (Parité Fixe)
          </span>
          {currentUser.isSuperAdmin || currentUser.permissions.canManageFinance ? (
            <button type="button" onClick={startNewSchedule} className="inline-flex items-center gap-1.5 rounded-full bg-[#1d1d1f] px-3.5 py-2 text-xs font-semibold text-white">
              <Plus className="h-3.5 w-3.5" /> Nouvelle échéance
            </button>
          ) : null}
        </div>
      </div>

      {scheduleDraft && (
        <form onSubmit={handleSubmitSchedule} className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">{scheduleDraft.id ? 'Modifier une échéance' : 'Créer une échéance'}</h2>
            <button type="button" onClick={() => setScheduleDraft(null)} aria-label="Fermer le formulaire"><X className="h-4 w-4" /></button>
          </div>
          {scheduleError && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-xs text-rose-800">{scheduleError}</p>}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            <label className="space-y-1 text-xs font-medium">Client
              <select required value={scheduleDraft.contactId} onChange={e => setScheduleDraft({ ...scheduleDraft, contactId: e.target.value })} className="w-full rounded-xl border p-2.5">
                <option value="">Choisir un contact</option>
                {contacts.map(item => <option key={item.id} value={item.id}>{item.firstName} {item.lastName}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-xs font-medium">Dossier associé
              <select value={scheduleDraft.projectId || ''} onChange={e => setScheduleDraft({
                ...scheduleDraft,
                projectId: e.target.value,
                projectLabel: projects.find(project => project.id === e.target.value)?.title || '',
              })} className="w-full rounded-xl border p-2.5">
                <option value="">Aucun dossier associé</option>
                {projects.map(item => <option key={item.id} value={item.id}>{item.referenceNumber} — {item.title}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-xs font-medium">Lot / référence
              <input required value={scheduleDraft.lotNumber || ''} onChange={e => setScheduleDraft({ ...scheduleDraft, lotNumber: e.target.value })} className="w-full rounded-xl border p-2.5" />
            </label>
            <label className="space-y-1 text-xs font-medium">Libellé
              <input required value={scheduleDraft.label} onChange={e => setScheduleDraft({ ...scheduleDraft, label: e.target.value })} className="w-full rounded-xl border p-2.5" />
            </label>
            <label className="space-y-1 text-xs font-medium">Montant dû (€)
              <input required type="number" min="0.01" step="0.01" value={scheduleDraft.amountEur} onChange={e => setScheduleDraft({ ...scheduleDraft, amountEur: Number(e.target.value) })} className="w-full rounded-xl border p-2.5" />
            </label>
            <label className="space-y-1 text-xs font-medium">Pourcentage contractuel
              <input required type="number" min="0" max="100" step="0.01" value={scheduleDraft.percentage} onChange={e => setScheduleDraft({ ...scheduleDraft, percentage: Number(e.target.value) })} className="w-full rounded-xl border p-2.5" />
            </label>
            <label className="space-y-1 text-xs font-medium">Échéance
              <input required type="date" value={scheduleDraft.dueDate} onChange={e => setScheduleDraft({ ...scheduleDraft, dueDate: e.target.value })} className="w-full rounded-xl border p-2.5" />
            </label>
            <label className="space-y-1 text-xs font-medium">Jalon associé
              <input value={scheduleDraft.linkedMilestone || ''} onChange={e => setScheduleDraft({ ...scheduleDraft, linkedMilestone: e.target.value })} className="w-full rounded-xl border p-2.5" />
            </label>
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={savingSchedule || !contacts.length} className="inline-flex items-center gap-2 rounded-full bg-[#1d1d1f] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">
              <Save className="h-3.5 w-3.5" /> {savingSchedule ? 'Enregistrement…' : 'Enregistrer l’échéance'}
            </button>
          </div>
        </form>
      )}

      {/* KPI Cards - Apple White Luxe */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-black/[0.06] shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
          <div className="text-xs text-[#86868b] font-medium">Total Engagements VEFA</div>
          <div className="text-xl font-bold text-[#1d1d1f] mt-1">{formatCurrencyEur(totalDueEur)}</div>
          <div className="text-[10px] text-[#86868b] mt-0.5">{formatCurrencyXof(totalDueEur * 655.957)}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-black/[0.06] shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
          <div className="text-xs text-[#86868b] font-medium">Fonds Encaissés Validés</div>
          <div className="text-xl font-bold text-emerald-600 mt-1">{formatCurrencyEur(totalCollectedEur)}</div>
          <div className="text-[10px] text-emerald-700 font-medium mt-0.5">Taux d'encaissement : {collectionRate}%</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-rose-200/70 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
          <div className="text-xs text-rose-600 font-semibold flex items-center space-x-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Créances en Retard</span>
          </div>
          <div className="text-xl font-bold text-rose-700 mt-1">{formatCurrencyEur(totalOverdueEur)}</div>
          <div className="text-[10px] text-rose-600 mt-0.5">Relance immédiate requise</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-black/[0.06] shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
          <div className="text-xs text-[#86868b] font-medium">Échéances à Échoir</div>
          <div className="text-xl font-bold text-[#1d1d1f] mt-1">{formatCurrencyEur(totalPendingEur)}</div>
          <div className="text-[10px] text-[#86868b] mt-0.5">Conditionnées aux jalons BTP</div>
        </div>
      </div>

      {/* Payment Schedules Table - Apple Clean White */}
      <div className="bg-white rounded-3xl border border-black/[0.06] shadow-[0_2px_16px_rgba(0,0,0,0.03)] overflow-hidden space-y-4 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="font-bold text-base text-[#1d1d1f]">Registre des Appels de Fonds VEFA</h3>

          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-[#86868b]" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="text-xs bg-[#f2f2f7] border border-transparent rounded-full px-3 py-1.5 text-[#1d1d1f] font-medium"
            >
              <option value="ALL">Tous les statuts</option>
              <option value="OVERDUE">En retard (Action)</option>
              <option value="PENDING">En attente d'échéance</option>
              <option value="PARTIAL">Partiellement encaissé</option>
              <option value="PAID">Encaissé</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f9f9fb] border-b border-black/[0.04] text-[#86868b] font-semibold">
              <tr>
                <th className="p-3.5">Jalon / Appel de Fonds</th>
                <th className="p-3.5">Client Investisseur</th>
                <th className="p-3.5">Échéance</th>
                <th className="p-3.5">Montant EUR / XOF</th>
                <th className="p-3.5">Statut</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.04]">
              {filteredPayments.map((p) => {
                const contact = contacts.find(c => c.id === p.contactId);

                return (
                  <tr key={p.id} className="hover:bg-[#fbfbfd] transition-colors">
                    <td className="p-3.5">
                      <div className="font-bold text-[#1d1d1f]">{p.label}</div>
                      <div className="text-[10px] text-[#86868b]">
                        {p.lotNumber ? `Lot ${p.lotNumber} · ` : ''}{p.linkedMilestone || p.projectLabel || 'Jalon contractuel VEFA'}
                      </div>
                      {!!p.transactions?.length && (
                        <details className="mt-1">
                          <summary className="cursor-pointer text-[10px] font-semibold text-[#8c6b34]">
                            Historique ({p.transactions.length})
                          </summary>
                          <ul className="mt-1 space-y-1 text-[10px] text-[#515154]">
                            {p.transactions.map(item => (
                              <li key={item.id}>
                                {formatDate(item.paidDate)} · {formatCurrencyEur(item.amountEur)} · {item.paymentMethod || 'Moyen non renseigné'} · {item.receiptNumber}
                              </li>
                            ))}
                          </ul>
                        </details>
                      )}
                    </td>

                    <td className="p-3.5">
                      {contact ? (
                        <button
                          onClick={() => onSelectContact(contact.id)}
                          className="font-medium text-[#1d1d1f] hover:text-[#8c6b34] text-left block"
                        >
                          <div className="font-semibold">{contact.firstName} {contact.lastName}</div>
                          <div className="text-[10px] text-[#86868b]">{contact.residenceCity}</div>
                        </button>
                      ) : (
                        <span className="text-[#86868b]">Non rattaché</span>
                      )}
                    </td>

                    <td className="p-3.5">
                      <div className="font-medium text-[#1d1d1f]">{formatDate(p.dueDate)}</div>
                      {p.paidDate && (
                        <div className="text-[10px] text-emerald-600 font-medium">Réglé le {formatDate(p.paidDate)}</div>
                      )}
                    </td>

                    <td className="p-3.5">
                      <div className="font-bold text-[#1d1d1f]">{formatCurrencyEur(p.amountEur)}</div>
                      <div className="text-[10px] text-[#86868b]">{formatCurrencyXof(p.amountXof)}</div>
                    </td>

                    <td className="p-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        p.status === 'PAID' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/60' :
                        p.status === 'OVERDUE' ? 'bg-rose-50 text-rose-700 border border-rose-200/60' :
                        p.status === 'PARTIAL' ? 'bg-blue-50 text-blue-700 border border-blue-200/60' :
                        'bg-amber-50 text-amber-800 border border-amber-200/60'
                      }`}>
                        {p.status === 'PAID' ? 'ENCAISSÉ' :
                        p.status === 'OVERDUE' ? 'EN RETARD' :
                        p.status === 'PARTIAL' ? 'PARTIEL' : 'EN ATTENTE'}
                      </span>
                    </td>

                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {p.status !== 'PAID' && (
                          <button
                            onClick={() => handleOpenCollect(p)}
                            className="px-3.5 py-1 text-xs font-semibold rounded-full bg-[#1d1d1f] hover:bg-black text-white transition-colors"
                          >
                            Encaisser
                          </button>
                        )}
                        {p.receiptNumber && <div className="text-[10px] font-mono text-[#86868b]">{p.receiptNumber}</div>}
                        {(currentUser.isSuperAdmin || currentUser.permissions.canManageFinance) && (
                          <>
                            <button type="button" aria-label={`Modifier ${p.label}`} onClick={() => { setScheduleError(''); setScheduleDraft({ ...p }); }} className="rounded-full border p-1.5"><Pencil className="h-3.5 w-3.5" /></button>
                            {p.paidAmountEur === 0 && (
                              <button type="button" aria-label={`Supprimer ${p.label}`} onClick={() => void handleDeleteSchedule(p)} className="rounded-full border border-rose-200 p-1.5 text-rose-700"><Trash2 className="h-3.5 w-3.5" /></button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Financial Simulator Tool (Apple Clean White Box - No dark container) */}
      <div className="bg-white rounded-3xl p-7 border border-black/[0.06] shadow-[0_2px_16px_rgba(0,0,0,0.03)] space-y-6">
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-2xl bg-[#faf7f2] border border-[#e8d7c1] text-[#9a7b4f] flex items-center justify-center">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1d1d1f]">Simulateur d'Ingénierie Financière Diaspora</h3>
            <p className="text-xs text-[#86868b]">
              Scénario indicatif calculé avec les hypothèses que vous choisissez; ce n’est ni une offre bancaire ni une estimation de loyer vérifiée.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Controls */}
          <div className="space-y-4 bg-[#f9f9fb] p-5 rounded-2xl border border-black/[0.03] text-xs">
            <div>
              <div className="flex justify-between font-semibold mb-1 text-[#1d1d1f]">
                <span>Prix du Bien VEFA (€)</span>
                <span className="text-[#8c6b34] font-bold">{formatCurrencyEur(simPriceEur)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="200000"
                step="5000"
                value={simPriceEur}
                onChange={(e) => setSimPriceEur(Number(e.target.value))}
                className="w-full accent-[#c5a880]"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1 text-[#1d1d1f]">
                <span>Apport personnel ({simEquityPct}%)</span>
                <span className="text-emerald-700 font-bold">{formatCurrencyEur(simEquity)}</span>
              </div>
              <input
                type="range"
                min="10"
                max="60"
                step="5"
                value={simEquityPct}
                onChange={(e) => setSimEquityPct(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1 text-[#1d1d1f]">
                <span>Taux annuel hypothétique ({simInterestRate}%)</span>
                <span className="text-[#8c6b34] font-bold">À renseigner</span>
              </div>
              <div className="flex gap-2">
                {[0, 4, 6, 8, 10].map(r => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSimInterestRate(r)}
                    className={`flex-1 py-1 rounded-lg text-xs font-semibold border transition-all ${
                      simInterestRate === r
                        ? 'bg-[#1d1d1f] text-white border-[#1d1d1f]'
                        : 'bg-white text-[#515154] border-black/[0.08] hover:bg-slate-50'
                    }`}
                  >
                    {r}%
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1 text-[#1d1d1f]">
                <span>Rendement locatif brut hypothétique ({simGrossRentYieldPct}%)</span>
              </div>
              <input type="range" min="0" max="20" step="0.5" value={simGrossRentYieldPct}
                onChange={event => setSimGrossRentYieldPct(Number(event.target.value))}
                className="w-full accent-[#c5a880]" />
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1 text-[#1d1d1f]">
                <span>Durée du Prêt ({simDurationYears} ans)</span>
                <span className="text-[#86868b]">{simDurationYears * 12} mensualités</span>
              </div>
              <input
                type="range"
                min="5"
                max="20"
                step="1"
                value={simDurationYears}
                onChange={(e) => setSimDurationYears(Number(e.target.value))}
                className="w-full accent-[#1d1d1f]"
              />
            </div>
          </div>

          {/* Results Display */}
          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#f9f9fb] p-5 rounded-2xl border border-black/[0.03] text-center flex flex-col justify-center">
              <div className="text-[10px] text-[#86868b] font-semibold uppercase">Mensualité Estimée</div>
              <div className="text-xl font-bold text-[#8c6b34] mt-2">{monthlyInstallment} € / mois</div>
              <div className="text-[10px] text-[#86868b] mt-1">Hypothèse annuelle de {simInterestRate}%</div>
            </div>

            <div className="bg-[#f9f9fb] p-5 rounded-2xl border border-black/[0.03] text-center flex flex-col justify-center">
              <div className="text-[10px] text-[#86868b] font-semibold uppercase">Loyer selon le scénario</div>
              <div className="text-xl font-bold text-emerald-600 mt-2">{formatCurrencyXof(estimatedRentXof)}</div>
              <div className="text-[10px] text-[#86868b] mt-1">{simGrossRentYieldPct}% de rendement brut hypothétique</div>
            </div>

            <div className="bg-[#f9f9fb] p-5 rounded-2xl border border-black/[0.03] text-center flex flex-col justify-center">
              <div className="text-[10px] text-[#86868b] font-semibold uppercase">Effort d'Épargne Net</div>
              <div className="text-xl font-bold text-blue-600 mt-2">
                {Math.max(0, monthlyInstallment - Math.round(estimatedRentXof / 655.957))} € / mois
              </div>
              <div className="text-[10px] text-[#86868b] mt-1">Hors frais, charges et fiscalité</div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Collect Payment */}
      {selectedPaymentForCollect && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl border border-black/[0.08] shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-100">
            <div className="flex items-center justify-between border-b border-black/[0.05] pb-3">
              <h3 className="text-lg font-bold text-[#1d1d1f]">Enregistrer un Encaissement VEFA</h3>
              <button onClick={() => setSelectedPaymentForCollect(null)} className="w-7 h-7 rounded-full bg-[#f2f2f7] text-[#86868b] hover:text-[#1d1d1f] flex items-center justify-center text-xs font-bold">✕</button>
            </div>

            <form onSubmit={handleSubmitCollect} className="space-y-4 text-xs">
              <div className="p-3.5 bg-[#f9f9fb] rounded-2xl space-y-1">
                <div className="font-bold text-[#1d1d1f]">{selectedPaymentForCollect.label}</div>
                <div className="text-[#86868b]">Montant total dû : {formatCurrencyEur(selectedPaymentForCollect.amountEur)}</div>
              </div>

              <div>
                <label className="font-semibold text-[#515154] block mb-1">Montant perçu (€) *</label>
                <input
                  type="number"
                  required
                  min="0.01"
                  max={selectedPaymentForCollect.amountEur - selectedPaymentForCollect.paidAmountEur}
                  step="0.01"
                  value={collectAmount}
                  onChange={(e) => setCollectAmount(Number(e.target.value))}
                  className="w-full p-2.5 bg-[#f2f2f7] border border-transparent rounded-xl text-base font-bold text-[#1d1d1f] outline-none"
                />
              </div>

              {paymentError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-800">{paymentError}</p>}

              <div>
                <label className="font-semibold text-[#515154] block mb-1">Canal de Règlement</label>
                <select
                  value={collectMethod}
                  onChange={(e) => setCollectMethod(e.target.value)}
                  className="w-full p-2.5 bg-[#f2f2f7] border border-transparent rounded-xl outline-none font-medium"
                >
                  <option value="Virement bancaire">Virement bancaire</option>
                  <option value="Paiement par carte">Paiement par carte</option>
                  <option value="Autre">Autre</option>
                </select>
              </div>

              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px]">
                ✓ L'encaissement sera enregistré et inscrit dans le journal d'audit. Le numéro de reçu sera conservé sur l'échéance.
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-black/[0.05]">
                <button
                  type="button"
                  onClick={() => setSelectedPaymentForCollect(null)}
                  className="px-4 py-2 rounded-full border border-black/[0.08] text-[#515154] hover:bg-[#f2f2f7]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={collectAmount <= 0 || collectAmount > selectedPaymentForCollect.amountEur - selectedPaymentForCollect.paidAmountEur}
                  className="px-4 py-2 rounded-full bg-[#1d1d1f] hover:bg-black text-white font-semibold"
                >
                  Confirmer l'Encaissement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
