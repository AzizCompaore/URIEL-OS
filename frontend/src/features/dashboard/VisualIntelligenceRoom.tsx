import React, { useMemo, useState } from 'react';
import { ArrowUpRight, BarChart3, Building2, CalendarDays, Globe2, HardHat, LockKeyhole, Users } from 'lucide-react';
import {
  Asset,
  ClientProject,
  Contact,
  Opportunity,
  PaymentScheduleItem,
} from '../../types';
import { formatCurrencyEur, formatCurrencyXof } from '../../utils/formatters';
import { useKeyFiguresVisible } from '../security/KeyFiguresContext';
import {
  CHANTIER_S_CURVE,
  DIASPORA_FUNNEL_DATA,
  DIASPORA_GEOGRAPHY,
  MONTHLY_FINANCIAL_SERIES,
  NOEMA_PRESENTATION_SUMMARY,
  NOEMA_TYPOLOGY_BREAKDOWN,
  STRATEGIC_RADAR_DATA,
} from '../../data/analyticsData';

interface VisualIntelligenceRoomProps {
  assets: Asset[];
  contacts: Contact[];
  opportunities: Opportunity[];
  payments: PaymentScheduleItem[];
  projects: ClientProject[];
  onNavigateTab: (tab: string) => void;
}

const stageLabels: Record<Opportunity['stage'], string> = {
  NOUVEAU: 'Nouveau',
  QUALIFICATION: 'Qualification',
  ETUDE_FINANCIERE: 'Étude financière',
  SOLUTION_PROPOSEE: 'Solution proposée',
  NEGOCIATION: 'Négociation',
  RESERVATION_SIGNEE: 'Réservation signée',
  ACTE_NOTARIE: 'Acte notarié',
  GAGNE: 'Gagné',
  PERDU: 'Perdu',
};

const statusLabels: Record<Asset['status'], string> = {
  AVAILABLE: 'Disponible',
  OPTIONED: 'Optionné',
  RESERVED: 'Réservé',
  SOLD: 'Vendu',
  BLOCKED: 'Bloqué',
};

const palette = ['#9a7b4f', '#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#64748b'];

function EmptyState({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl bg-[#f9f9fb] border border-dashed border-black/10 px-5 py-8 text-center text-xs text-[#86868b]">{children}</div>;
}

export const VisualIntelligenceRoom: React.FC<VisualIntelligenceRoomProps> = ({
  assets,
  contacts,
  opportunities,
  payments,
  projects,
  onNavigateTab,
}) => {
  const figuresVisible = useKeyFiguresVisible();
  const [chartMode, setChartMode] = useState<'PRESENTATION' | 'LIVE'>('PRESENTATION');
  const [yearFilter, setYearFilter] = useState('ALL');
  const [currency, setCurrency] = useState<'EUR' | 'XOF'>('EUR');

  const years = useMemo(() => [...new Set(
    payments.filter(item => item.paidAmountEur > 0 && item.paidDate)
      .map(item => item.paidDate!.slice(0, 4)),
  )].sort(), [payments]);

  const monthlyCollections = useMemo(() => {
    const totals = new Map<string, number>();
    for (const payment of payments) {
      if (payment.paidAmountEur <= 0 || !payment.paidDate) continue;
      const month = payment.paidDate.slice(0, 7);
      if (yearFilter !== 'ALL' && !month.startsWith(yearFilter)) continue;
      totals.set(month, (totals.get(month) || 0) + payment.paidAmountEur);
    }
    return [...totals.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [payments, yearFilter]);

  const opportunityStages = useMemo(() => {
    const counts = new Map<Opportunity['stage'], number>();
    opportunities.forEach(item => counts.set(item.stage, (counts.get(item.stage) || 0) + 1));
    return [...counts.entries()].map(([stage, count]) => ({ stage, count }));
  }, [opportunities]);

  const assetStatuses = useMemo(() => {
    const counts = new Map<Asset['status'], number>();
    assets.forEach(item => counts.set(item.status, (counts.get(item.status) || 0) + 1));
    return [...counts.entries()].map(([status, count]) => ({ status, count }));
  }, [assets]);

  const countryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    contacts.forEach(item => {
      const country = item.residenceCountry?.trim() || 'Non renseigné';
      counts.set(country, (counts.get(country) || 0) + 1);
    });
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [contacts]);

  const totalCollected = payments.reduce((sum, item) => sum + item.paidAmountEur, 0);
  const wonOpportunities = opportunities.filter(item =>
    ['RESERVATION_SIGNEE', 'ACTE_NOTARIE', 'GAGNE'].includes(item.stage),
  );
  const wonVolume = wonOpportunities.reduce((sum, item) => sum + item.amountEur, 0);
  const formatMoney = (amount: number) => currency === 'EUR'
    ? formatCurrencyEur(amount)
    : formatCurrencyXof(amount * 655.957);
  const maximumMonthlyTotal = Math.max(1, ...monthlyCollections.map(([, value]) => value));

  return (
    <section className="space-y-5" aria-label="Analyse visuelle des données enregistrées">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#1d1d1f]">Salle de Visualisation</h2>
          <p className="mt-1 text-xs text-[#86868b]">
            {chartMode === 'PRESENTATION'
              ? 'Graphiques historiques NOEMA conservés pour la présentation.'
              : 'Graphiques calculés à partir des données enregistrées dans URIEL OS.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-full bg-white border border-black/10 p-1 text-xs">
            {([
              ['PRESENTATION', 'Présentation NOEMA'],
              ['LIVE', 'Données saisies'],
            ] as const).map(([mode, label]) => (
              <button key={mode} type="button" onClick={() => setChartMode(mode)}
                className={`rounded-full px-3 py-1.5 font-semibold ${chartMode === mode ? 'bg-[#1d1d1f] text-white' : 'text-[#68686b]'}`}>
                {label}
              </button>
            ))}
          </div>
          {chartMode === 'LIVE' && figuresVisible && years.length > 0 && (
            <select aria-label="Filtrer par année" value={yearFilter} onChange={event => setYearFilter(event.target.value)}
              className="rounded-full bg-white border border-black/10 px-3 py-2 text-xs">
              <option value="ALL">Toutes les années</option>
              {years.map(year => <option key={year} value={year}>{year}</option>)}
            </select>
          )}
          {chartMode === 'LIVE' && <div className="flex rounded-full bg-white border border-black/10 p-1 text-xs">
            {(['EUR', 'XOF'] as const).map(code => (
              <button key={code} type="button" onClick={() => setCurrency(code)}
                className={`rounded-full px-3 py-1.5 font-semibold ${currency === code ? 'bg-[#1d1d1f] text-white' : 'text-[#68686b]'}`}>
                {code}
              </button>
            ))}
          </div>}
        </div>
      </header>

      {!figuresVisible && (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <LockKeyhole className="h-4 w-4 shrink-0" />
          <span>Déverrouillez les chiffres depuis la barre supérieure pour afficher les données financières et commerciales.</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Lots suivis" value={figuresVisible ? assets.length.toLocaleString('fr-FR') : '••••••'} icon={<Building2 className="h-4 w-4" />} />
        <MetricCard label="Contacts enregistrés" value={figuresVisible ? contacts.length.toLocaleString('fr-FR') : '••••••'} icon={<Users className="h-4 w-4" />} />
        <MetricCard label="Projets clients" value={figuresVisible ? projects.length.toLocaleString('fr-FR') : '••••••'} icon={<ArrowUpRight className="h-4 w-4" />} />
        <MetricCard label="Échéances VEFA" value={figuresVisible ? payments.length.toLocaleString('fr-FR') : '••••••'} icon={<CalendarDays className="h-4 w-4" />} />
      </div>

      {chartMode === 'PRESENTATION' ? (
        <NoemaPresentationCharts figuresVisible={figuresVisible} formatMoney={formatMoney} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <ChartCard title="Encaissements réels par mois" description="Somme des paiements saisis avec une date d’encaissement.">
              {!figuresVisible ? <EmptyState>Chiffres masqués jusqu’au déverrouillage.</EmptyState> : monthlyCollections.length === 0 ? (
                <EmptyState>Aucun encaissement daté n’est encore enregistré.</EmptyState>
              ) : (
                <div className="space-y-3">
                  <svg viewBox="0 0 640 220" role="img" aria-label="Histogramme des encaissements mensuels" className="h-52 w-full">
                    <line x1="40" y1="180" x2="620" y2="180" stroke="#e5e5ea" />
                    {monthlyCollections.map(([month, amount], index) => {
                      const width = Math.min(44, 500 / monthlyCollections.length);
                      const step = 560 / monthlyCollections.length;
                      const height = (amount / maximumMonthlyTotal) * 145;
                      const x = 50 + index * step;
                      return (
                        <g key={month}>
                          <rect x={x} y={180 - height} width={width} height={height} rx="6" fill="#c5a880" />
                          <text x={x + width / 2} y="200" textAnchor="middle" className="fill-[#86868b] text-[10px]">{month}</text>
                        </g>
                      );
                    })}
                  </svg>
                  <p className="text-right text-xs font-semibold text-[#515154]">
                    Total enregistré : <SensitiveValue>{formatMoney(totalCollected)}</SensitiveValue>
                  </p>
                </div>
              )}
            </ChartCard>

            <ChartCard title="Opportunités par étape" description="Répartition des dossiers CRM actuellement enregistrés.">
              {!figuresVisible ? <EmptyState>Déverrouillez les chiffres pour consulter le pipeline.</EmptyState> : opportunityStages.length === 0 ? <EmptyState>Aucune opportunité n’est encore enregistrée.</EmptyState> : (
                <div className="space-y-3">
                  {opportunityStages.map(({ stage, count }, index) => (
                    <BarRow key={stage} label={stageLabels[stage]} count={count} maximum={Math.max(...opportunityStages.map(item => item.count))}
                      color={palette[index % palette.length]} />
                  ))}
                  {figuresVisible && (
                    <p className="border-t border-black/5 pt-3 text-right text-xs font-semibold text-[#515154]">
                      Valeur des dossiers gagnés : <SensitiveValue>{formatMoney(wonVolume)}</SensitiveValue>
                    </p>
                  )}
                </div>
              )}
            </ChartCard>

            <ChartCard title="Disponibilité des lots" description="Statuts issus du registre des lots.">
              {!figuresVisible ? <EmptyState>Déverrouillez les chiffres pour consulter les statuts des lots.</EmptyState> : assetStatuses.length === 0 ? <EmptyState>Aucun lot n’est encore enregistré.</EmptyState> : (
                <div className="space-y-3">
                  {assetStatuses.map(({ status, count }, index) => (
                    <BarRow key={status} label={statusLabels[status]} count={count} maximum={assets.length}
                      color={palette[index % palette.length]} />
                  ))}
                </div>
              )}
            </ChartCard>

            <ChartCard title="Contacts par pays de résidence" description="Pays saisis sur les fiches contacts.">
              {!figuresVisible ? <EmptyState>Déverrouillez les chiffres pour consulter cette répartition.</EmptyState> : countryCounts.length === 0 ? <EmptyState>Aucun pays de résidence n’est renseigné.</EmptyState> : (
                <div className="space-y-3">
                  {countryCounts.map(([country, count], index) => (
                    <BarRow key={country} label={country} count={count} maximum={Math.max(...countryCounts.map(item => item[1]))}
                      color={palette[index % palette.length]} icon={<Globe2 className="h-3.5 w-3.5" />} />
                  ))}
                </div>
              )}
            </ChartCard>

            <ChartCard title="Parcours clients" description="Nombre de projets clients par étape d’accompagnement.">
              {!figuresVisible ? <EmptyState>Déverrouillez les chiffres pour consulter cette répartition.</EmptyState> : projects.length === 0 ? <EmptyState>Aucun projet client n’est encore enregistré.</EmptyState> : (
                <div className="grid grid-cols-4 gap-2">
                  {Array.from({ length: 8 }, (_, index) => {
                    const step = index + 1;
                    const count = projects.filter(project => project.currentStep === step).length;
                    return (
                      <button key={step} type="button" onClick={() => onNavigateTab('projects')}
                        className="rounded-xl border border-black/5 bg-[#f9f9fb] p-3 text-center hover:bg-white">
                        <span className="block text-[10px] text-[#86868b]">Étape {step}</span>
                        <span className="mt-1 block text-lg font-bold tabular-nums text-[#1d1d1f]">{count}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </ChartCard>
          </div>

          <p className="flex items-center gap-2 text-[11px] text-[#86868b]">
            <BarChart3 className="h-3.5 w-3.5" />
            Les graphiques restent vides lorsqu’aucune donnée correspondante n’a été saisie. Aucun scénario ni chiffre de démonstration n’est affiché.
          </p>
        </>
      )}
    </section>
  );
};

function NoemaPresentationCharts({
  figuresVisible,
  formatMoney,
}: {
  figuresVisible: boolean;
  formatMoney: (amount: number) => string;
}) {
  const financialMaximum = Math.max(
    ...MONTHLY_FINANCIAL_SERIES.flatMap(point => [
      point.caReserveCumulEur,
      point.cashInCollectedEur,
      point.constructionDecaisseEur,
    ]),
    1,
  );
  const chartWidth = 640;
  const chartHeight = 210;
  const chartLeft = 42;
  const chartTop = 12;
  const chartPlotWidth = 580;
  const chartPlotHeight = 150;
  const financialX = (index: number) => chartLeft + index * chartPlotWidth / (MONTHLY_FINANCIAL_SERIES.length - 1);
  const financialY = (value: number) => chartTop + chartPlotHeight * (1 - value / financialMaximum);
  const financialPath = (values: number[]) => values.map((value, index) =>
    `${index === 0 ? 'M' : 'L'} ${financialX(index)} ${financialY(value)}`,
  ).join(' ');
  const progressPath = (points: { value: number; index: number }[]) => points.map(({ value, index }, pointIndex) =>
    `${pointIndex === 0 ? 'M' : 'L'} ${chartLeft + index * chartPlotWidth / (CHANTIER_S_CURVE.length - 1)} ${chartTop + chartPlotHeight * (1 - value / 100)}`,
  ).join(' ');
  const maxFunnelCount = Math.max(...DIASPORA_FUNNEL_DATA.map(stage => stage.count), 1);
  const maxGeographyShare = Math.max(...DIASPORA_GEOGRAPHY.map(region => region.sharePercent), 1);
  const radarCenter = { x: 175, y: 132 };
  const radarRadius = 82;
  const radarPoint = (score: number, index: number) => {
    const angle = -Math.PI / 2 + index * (2 * Math.PI / STRATEGIC_RADAR_DATA.length);
    return {
      x: radarCenter.x + Math.cos(angle) * radarRadius * score / 100,
      y: radarCenter.y + Math.sin(angle) * radarRadius * score / 100,
    };
  };
  const radarPolygon = (key: 'score' | 'target') => STRATEGIC_RADAR_DATA.map((dimension, index) => {
    const point = radarPoint(dimension[key], index);
    return `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`;
  }).join(' ') + ' Z';
  const currentFinancialPoint = MONTHLY_FINANCIAL_SERIES.find(point => point.monthKey === '2026-10');
  const financialTarget = MONTHLY_FINANCIAL_SERIES[MONTHLY_FINANCIAL_SERIES.length - 1].caReserveCumulEur;
  const targetProgress = currentFinancialPoint
    ? (currentFinancialPoint.caReserveCumulEur / financialTarget) * 100
    : 0;

  if (!figuresVisible) {
    return <EmptyState>Déverrouillez les chiffres depuis la barre supérieure pour afficher les graphiques de présentation.</EmptyState>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-950">
        <BarChart3 className="mt-0.5 h-4 w-4 shrink-0" />
        <p><strong>Jeu de présentation fictif.</strong> Ces séries historiques sont conservées pour la démonstration NOEMA et ne représentent pas des chiffres vérifiés ni les données saisies dans l’application.</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <PresentationMetricCard
          label="CA réservé cumulé"
          value={currentFinancialPoint ? formatMoney(currentFinancialPoint.caReserveCumulEur) : '—'}
          detail={`${targetProgress.toFixed(1)}% de l’objectif (${formatMoney(financialTarget)})`}
          icon={<BarChart3 className="h-4 w-4" />}
        />
        <PresentationMetricCard
          label="Trésorerie encaissée séquestre"
          value={currentFinancialPoint ? formatMoney(currentFinancialPoint.cashInCollectedEur) : '—'}
          detail="Appels de fonds présentés comme honorés"
          icon={<ArrowUpRight className="h-4 w-4" />}
        />
        <PresentationMetricCard
          label="Rythme commercial NOEMA"
          value={`${NOEMA_PRESENTATION_SUMMARY.commercializedLots} / ${NOEMA_PRESENTATION_SUMMARY.marketableLots} lots`}
          detail={`${Math.round(NOEMA_PRESENTATION_SUMMARY.commercializedLots / NOEMA_PRESENTATION_SUMMARY.marketableLots * 100)}% vendus · ${NOEMA_PRESENTATION_SUMMARY.marketableLots - NOEMA_PRESENTATION_SUMMARY.commercializedLots} restants`}
          icon={<Building2 className="h-4 w-4" />}
        />
        <PresentationMetricCard
          label="Chantier Cocody"
          value={`${NOEMA_PRESENTATION_SUMMARY.constructionProgressPercent}% global`}
          detail={`+${NOEMA_PRESENTATION_SUMMARY.constructionScheduleLeadDays} jours · gros œuvre ${NOEMA_PRESENTATION_SUMMARY.majorWorksProgressPercent}%`}
          icon={<HardHat className="h-4 w-4" />}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ChartCard title="Évolution financière NOEMA" description="Chiffre d’affaires réservé, encaissements et décaissements — prévision incluse.">
          <div className="overflow-x-auto">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} role="img" aria-label="Évolution financière historique et prévisionnelle de NOEMA" className="h-56 min-w-[540px] w-full">
              <rect x={financialX(8)} y={chartTop} width={chartWidth - financialX(8)} height={chartPlotHeight} fill="#faf7f2" />
              {[0, 0.5, 1].map(step => {
                const y = chartTop + chartPlotHeight * step;
                return <line key={step} x1={chartLeft} y1={y} x2={chartLeft + chartPlotWidth} y2={y} stroke="#e5e5ea" />;
              })}
              <path d={financialPath(MONTHLY_FINANCIAL_SERIES.map(point => point.caReserveCumulEur))} fill="none" stroke="#9a7b4f" strokeWidth="3" />
              <path d={financialPath(MONTHLY_FINANCIAL_SERIES.map(point => point.cashInCollectedEur))} fill="none" stroke="#3b82f6" strokeWidth="2.5" />
              <path d={financialPath(MONTHLY_FINANCIAL_SERIES.map(point => point.constructionDecaisseEur))} fill="none" stroke="#10b981" strokeWidth="2.5" />
              {MONTHLY_FINANCIAL_SERIES.map((point, index) => (
                <g key={point.monthKey}>
                  <circle cx={financialX(index)} cy={financialY(point.caReserveCumulEur)} r="3" fill="#9a7b4f">
                    <title>{point.label} · réservé : {formatMoney(point.caReserveCumulEur)}</title>
                  </circle>
                  {index % 2 === 0 && <text x={financialX(index)} y="184" textAnchor="middle" className="fill-[#86868b] text-[9px]">{point.label}</text>}
                </g>
              ))}
            </svg>
          </div>
          <ChartLegend items={[
            ['Réservations cumulées', '#9a7b4f'],
            ['Encaissements', '#3b82f6'],
            ['Décaissements chantier', '#10b981'],
          ]} />
          <p className="mt-3 text-right text-xs font-semibold text-[#515154]">
            Réservations projetées : <SensitiveValue>{formatMoney(MONTHLY_FINANCIAL_SERIES[MONTHLY_FINANCIAL_SERIES.length - 1].caReserveCumulEur)}</SensitiveValue>
          </p>
        </ChartCard>

        <ChartCard title="Courbe en S du chantier" description="Avancement contractuel prévisionnel comparé au réalisé historique.">
          <svg viewBox="0 0 640 210" role="img" aria-label="Courbe en S de l’avancement prévu et réalisé du chantier NOEMA" className="h-56 w-full">
            {[0, 25, 50, 75, 100].map(value => {
              const y = 162 - value * 1.35;
              return <g key={value}>
                <line x1="42" y1={y} x2="620" y2={y} stroke="#e5e5ea" />
                <text x="34" y={y + 3} textAnchor="end" className="fill-[#86868b] text-[9px]">{value}%</text>
              </g>;
            })}
            <path d={progressPath(CHANTIER_S_CURVE.map((point, index) => ({ value: point.plannedProgress, index })))} fill="none" stroke="#c5a880" strokeWidth="3" strokeDasharray="7 5" />
            <path d={progressPath(CHANTIER_S_CURVE.flatMap((point, index) =>
              point.actualProgress === undefined ? [] : [{ value: point.actualProgress, index }],
            ))} fill="none" stroke="#10b981" strokeWidth="3" />
            {CHANTIER_S_CURVE.filter(point => point.actualProgress !== undefined).map((point, index) => {
              const x = 42 + index * 580 / (CHANTIER_S_CURVE.length - 1);
              const y = 12 + 150 * (1 - point.actualProgress! / 100);
              return <circle key={point.period} cx={x} cy={y} r="4" fill="#10b981">
                <title>{point.label} · réalisé : {point.actualProgress}%</title>
              </circle>;
            })}
            {CHANTIER_S_CURVE.map((point, index) => index % 2 === 0 && (
              <text key={point.period} x={42 + index * 580 / (CHANTIER_S_CURVE.length - 1)} y="184" textAnchor="middle" className="fill-[#86868b] text-[9px]">{point.label}</text>
            ))}
          </svg>
          <ChartLegend items={ [['Prévision', '#c5a880'], ['Réalisé', '#10b981']] } />
        </ChartCard>

        <ChartCard title="Entonnoir commercial diaspora" description="Volumes de prospects fictifs par étape du parcours commercial.">
          <div className="space-y-3">
            {DIASPORA_FUNNEL_DATA.map(stage => (
              <div key={stage.id}>
                <div className="mb-1 flex items-center justify-between gap-3 text-[11px]">
                  <span className="truncate font-medium text-[#515154]">{stage.label}</span>
                  <span className="shrink-0 font-semibold tabular-nums">{stage.count} · {stage.conversionFromPrevious}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#f0f0f2]">
                  <div className="h-full rounded-full" style={{ width: `${stage.count / maxFunnelCount * 100}%`, backgroundColor: stage.color }} />
                </div>
                <p className="mt-1 text-right text-[10px] text-[#86868b]">
                  <SensitiveValue>{formatMoney(stage.totalVolumeEur)}</SensitiveValue> · cycle moyen {stage.avgCycleDays} j
                </p>
              </div>
            ))}
          </div>
        </ChartCard>

        <ChartCard title="Répartition typologique des lots" description="Statuts présentés par type de logement dans le jeu historique NOEMA.">
          <div className="space-y-5">
            {NOEMA_TYPOLOGY_BREAKDOWN.map(item => (
              <div key={item.code}>
                <div className="mb-2 flex items-start justify-between gap-3 text-xs">
                  <span className="font-semibold text-[#1d1d1f]">{item.code}</span>
                  <span className="text-right text-[#86868b]">{item.totalLots} lots · {item.avgSurfaceM2} m²</span>
                </div>
                <div className="flex h-3 overflow-hidden rounded-full bg-[#f0f0f2]" role="img" aria-label={`${item.code}: ${item.soldLots} vendus, ${item.reservedLots} réservés, ${item.availableLots} disponibles`}>
                  <span style={{ width: `${item.soldLots / item.totalLots * 100}%`, backgroundColor: '#9a7b4f' }} />
                  <span style={{ width: `${item.reservedLots / item.totalLots * 100}%`, backgroundColor: '#3b82f6' }} />
                  <span style={{ width: `${item.availableLots / item.totalLots * 100}%`, backgroundColor: '#10b981' }} />
                </div>
                <div className="mt-1 flex justify-between text-[10px] text-[#86868b]">
                  <span>Vendus {item.soldLots}</span><span>Réservés {item.reservedLots}</span><span>Disponibles {item.availableLots}</span>
                </div>
              </div>
            ))}
          </div>
          <ChartLegend items={ [['Vendus', '#9a7b4f'], ['Réservés', '#3b82f6'], ['Disponibles', '#10b981']] } />
        </ChartCard>

        <ChartCard title="Origine géographique des investisseurs" description="Répartition fictive des volumes par région de résidence.">
          <div className="space-y-4">
            {DIASPORA_GEOGRAPHY.map(region => (
              <div key={region.code}>
                <div className="mb-1 flex justify-between gap-3 text-xs">
                  <span className="truncate font-medium text-[#515154]">{region.flag} {region.country}</span>
                  <span className="shrink-0 font-semibold tabular-nums">{region.sharePercent}% · {region.investorCount} profils</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#f0f0f2]">
                  <div className="h-full rounded-full bg-[#9a7b4f]" style={{ width: `${region.sharePercent / maxGeographyShare * 100}%` }} />
                </div>
                <p className="mt-1 text-right text-[10px] text-[#86868b]">
                  {region.keyHubs} · volume <SensitiveValue>{formatMoney(region.totalVolumeEur)}</SensitiveValue>
                </p>
              </div>
            ))}
          </div>
        </ChartCard>

        <ChartCard title="Radar stratégique NOEMA" description="Indices historiques fictifs comparés aux objectifs de présentation.">
          <div className="overflow-x-auto">
            <svg viewBox="0 0 360 270" role="img" aria-label="Radar des indicateurs stratégiques NOEMA" className="h-64 min-w-[340px] w-full">
              {[25, 50, 75, 100].map(level => (
                <polygon key={level} points={STRATEGIC_RADAR_DATA.map((_, index) => {
                  const point = radarPoint(level, index);
                  return `${point.x},${point.y}`;
                }).join(' ')} fill="none" stroke="#e5e5ea" />
              ))}
              <path d={radarPolygon('target')} fill="none" stroke="#c5a880" strokeWidth="2" strokeDasharray="5 4" />
              <path d={radarPolygon('score')} fill="#9a7b4f" fillOpacity=".18" stroke="#9a7b4f" strokeWidth="2.5" />
              {STRATEGIC_RADAR_DATA.map((item, index) => {
                const anchor = radarPoint(118, index);
                const score = radarPoint(item.score, index);
                return <g key={item.axis}>
                  <line x1={radarCenter.x} y1={radarCenter.y} x2={radarPoint(100, index).x} y2={radarPoint(100, index).y} stroke="#e5e5ea" />
                  <circle cx={score.x} cy={score.y} r="3.5" fill="#9a7b4f"><title>{item.axis}: {item.score}%</title></circle>
                  <text x={anchor.x} y={anchor.y} textAnchor={anchor.x < radarCenter.x - 20 ? 'end' : anchor.x > radarCenter.x + 20 ? 'start' : 'middle'} className="fill-[#515154] text-[8px]">{item.axis}</text>
                </g>;
              })}
            </svg>
          </div>
          <ChartLegend items={ [['Score historique', '#9a7b4f'], ['Objectif', '#c5a880']] } />
        </ChartCard>
      </div>
    </div>
  );
}

function ChartLegend({ items }: { items: [string, string][] }) {
  return (
    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[10px] text-[#68686b]">
      {items.map(([label, color]) => (
        <span key={label} className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
          {label}
        </span>
      ))}
    </div>
  );
}

function MetricCard({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-black/[0.06] bg-white p-4">
      <div>
        <p className="text-xs text-[#86868b]">{label}</p>
        <p className="mt-1 text-xl font-bold tabular-nums text-[#1d1d1f]">{value}</p>
      </div>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#faf7f2] text-[#9a7b4f]">{icon}</span>
    </div>
  );
}

function ChartCard({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="min-h-64 rounded-3xl border border-black/[0.06] bg-white p-5 shadow-[0_2px_16px_rgba(0,0,0,0.03)]">
      <h3 className="text-sm font-bold text-[#1d1d1f]">{title}</h3>
      <p className="mb-4 mt-1 text-[11px] text-[#86868b]">{description}</p>
      {children}
    </section>
  );
}

function PresentationMetricCard({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-[#86868b]">{label}</p>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#faf7f2] text-[#9a7b4f]">{icon}</span>
      </div>
      <p className="mt-2 text-xl font-bold tracking-tight text-[#1d1d1f]">{value}</p>
      <p className="mt-1 text-[11px] text-[#86868b]">{detail}</p>
    </section>
  );
}

function BarRow({ label, count, maximum, color, icon }: { label: string; count: number; maximum: number; color: string; icon?: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_2fr_auto] items-center gap-3 text-xs">
      <span className="flex min-w-0 items-center gap-1.5 truncate text-[#515154]">{icon}{label}</span>
      <span className="h-2 overflow-hidden rounded-full bg-[#f0f0f2]">
        <span className="block h-full rounded-full" style={{ backgroundColor: color, width: `${maximum ? Math.max(2, count / maximum * 100) : 0}%` }} />
      </span>
      <span className="w-8 text-right font-semibold tabular-nums text-[#1d1d1f]">{count}</span>
    </div>
  );
}

function SensitiveValue({ children }: { children: React.ReactNode }) {
  const visible = useKeyFiguresVisible();
  return <span>{visible ? children : '••••••'}</span>;
}
