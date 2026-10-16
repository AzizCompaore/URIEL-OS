import React, { useState } from 'react';
import { ArrowUpRight, BarChart3, Building2, CalendarDays, LockKeyhole, Users } from 'lucide-react';
import { Asset, KeyFiguresAnalytics } from '../../types';
import { formatCurrencyEur, formatCurrencyXof } from '../../utils/formatters';
import { useKeyFiguresVisible } from '../security/KeyFiguresContext';
import { DIASPORA_FUNNEL_DATA, MONTHLY_FINANCIAL_SERIES, NOEMA_TYPOLOGY_BREAKDOWN } from '../../data/analyticsData';

interface VisualIntelligenceRoomProps {
  analytics: KeyFiguresAnalytics;
  onNavigateTab: (tab: string) => void;
}

const stageLabels: Record<KeyFiguresAnalytics['opportunityStages'][number]['stage'], string> = {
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

const colors = {
  gold: '#ad8145',
  blue: '#5382a8',
  teal: '#4f9286',
  violet: '#8b75a5',
  rose: '#bc6f70',
  green: '#648c69',
  slate: '#72869a',
  amber: '#c18a4b',
};

const chartPalette = [colors.blue, colors.teal, colors.violet, colors.amber, colors.rose, colors.slate, colors.gold];

const assetStatusColors: Record<Asset['status'], string> = {
  AVAILABLE: colors.teal,
  OPTIONED: colors.amber,
  RESERVED: colors.blue,
  SOLD: colors.green,
  BLOCKED: colors.rose,
};

function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-black/10 bg-[#f8f8fa] px-5 py-8 text-center text-xs text-[#6e6e73]">
      {children}
    </div>
  );
}

export const VisualIntelligenceRoom: React.FC<VisualIntelligenceRoomProps> = ({ analytics, onNavigateTab }) => {
  const figuresVisible = useKeyFiguresVisible();
  const [yearFilter, setYearFilter] = useState('ALL');
  const [showForecast, setShowForecast] = useState(true);
  const [currency, setCurrency] = useState<'EUR' | 'XOF'>('EUR');
  const [selectedMonth, setSelectedMonth] = useState('2026-10');
  const [selectedFunnelStage, setSelectedFunnelStage] = useState<string | null>(DIASPORA_FUNNEL_DATA[0]?.id ?? null);
  const [selectedAssetStatus, setSelectedAssetStatus] = useState<Asset['status'] | null>(null);
  const [selectedTypology, setSelectedTypology] = useState<string | null>(NOEMA_TYPOLOGY_BREAKDOWN[0]?.code ?? null);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [selectedProjectStep, setSelectedProjectStep] = useState<number | null>(null);

  const years = [...new Set(MONTHLY_FINANCIAL_SERIES.map(point => String(point.year)))].sort();
  const financialData = MONTHLY_FINANCIAL_SERIES.filter(point =>
    (yearFilter === 'ALL' || String(point.year) === yearFilter)
      && (showForecast || !point.isForecast),
  );
  const selectedFinancialData = financialData.find(point => point.monthKey === selectedMonth)
    ?? financialData[financialData.length - 1];
  const assetStatuses = analytics.assetStatuses;
  const selectedAssetStatusData = assetStatuses.find(({ status }) => status === selectedAssetStatus);
  const assetStatusTotal = assetStatuses.reduce((total, item) => total + item.count, 0);
  const selectedAssetStatusPercent = selectedAssetStatusData && assetStatusTotal
    ? Math.round(selectedAssetStatusData.count / assetStatusTotal * 100)
    : 0;
  const selectedFunnelData = DIASPORA_FUNNEL_DATA.find(stage => stage.id === selectedFunnelStage);
  const selectedFunnelIndex = selectedFunnelData
    ? DIASPORA_FUNNEL_DATA.indexOf(selectedFunnelData)
    : -1;
  const previousFunnelStage = selectedFunnelIndex > 0
    ? DIASPORA_FUNNEL_DATA[selectedFunnelIndex - 1]
    : undefined;
  const selectedTypologyData = NOEMA_TYPOLOGY_BREAKDOWN.find(item => item.code === selectedTypology);
  const countries = analytics.countries.reduce<{ country: string; count: number }[]>((normalized, item) => {
    const country = countryDisplayName(item.country);
    const existing = normalized.find(entry => entry.country === country);
    if (existing) existing.count += item.count;
    else normalized.push({ country, count: item.count });
    return normalized;
  }, []);
  const selectedCountryData = countries.find(item => item.country === selectedCountry);
  const countryContactTotal = countries.reduce((total, item) => total + item.count, 0);
  const selectedProjectData = analytics.projectsByStep.find(item => item.step === selectedProjectStep);
  const formatMoney = (amount: number) => currency === 'EUR'
    ? formatCurrencyEur(amount)
    : formatCurrencyXof(amount * 655.957);
  const financialMaximum = Math.max(
    ...financialData.map(point => Math.max(point.caReserveCumulEur, point.cashInCollectedEur)),
    1,
  );
  const chart = { width: 720, height: 280, left: 54, top: 22, plotWidth: 630, plotHeight: 190 };
  const financialX = (index: number) => chart.left + index * chart.plotWidth / Math.max(financialData.length - 1, 1);
  const financialY = (value: number) => chart.top + chart.plotHeight * (1 - value / financialMaximum);
  const financialPath = (key: 'caReserveCumulEur' | 'cashInCollectedEur') => financialData.map((point, index) =>
    `${index === 0 ? 'M' : 'L'} ${financialX(index)} ${financialY(point[key])}`,
  ).join(' ');
  const reservationAreaPath = financialData.length
    ? `${financialPath('caReserveCumulEur')} L ${financialX(financialData.length - 1)} ${chart.top + chart.plotHeight} L ${financialX(0)} ${chart.top + chart.plotHeight} Z`
    : '';
  const maxFunnelCount = Math.max(...DIASPORA_FUNNEL_DATA.map(stage => stage.count), 1);
  const maxProjectStepCount = Math.max(...analytics.projectsByStep.map(item => item.count), 1);

  if (!figuresVisible) {
    return (
      <section className="mx-auto mt-8 max-w-2xl rounded-3xl border border-[#e4e6eb] bg-white p-8 text-center shadow-sm">
        <LockKeyhole className="mx-auto h-8 w-8 text-[#72869a]" />
        <h2 className="mt-3 text-lg font-bold text-[#1d1d1f]">Indicateurs confidentiels</h2>
        <p className="mt-2 text-sm text-[#6e6e73]">
          L’accès aux graphiques consolidés est réservé aux comptes autorisés par l’administratrice principale.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-5" aria-label="Salle de visualisation des indicateurs">
      <header className="relative isolate overflow-hidden rounded-[2rem] border border-white bg-gradient-to-br from-white via-[#f8fafc] to-[#f5f3ed] p-5 shadow-[0_8px_30px_rgba(30,41,59,0.06)] sm:p-7">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-28 -z-10 h-72 w-72 rounded-full bg-[#5382a8]/[0.08] blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 right-1/4 -z-10 h-56 w-56 rounded-full bg-[#ad8145]/[0.08] blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#dce5ec] bg-white/80 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-[#526f87]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#5382a8]" />
              Salle de visualisation · V1
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#1d1d1f] sm:text-3xl">Les indicateurs du groupe</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#6e6e73]">
              Une vue unique des indicateurs commerciaux, financiers, immobiliers et clients.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="dashboard-currency">Devise des montants</label>
            <div id="dashboard-currency" className="flex rounded-full border border-black/[0.06] bg-white p-1 text-xs shadow-sm">
              {(['EUR', 'XOF'] as const).map(code => (
                <button
                  key={code}
                  type="button"
                  aria-pressed={currency === code}
                  onClick={() => setCurrency(code)}
                  className={`rounded-full px-3.5 py-2 font-semibold transition-all ${currency === code ? 'bg-[#1d1d1f] text-white shadow-sm' : 'text-[#6e6e73] hover:bg-[#f2f2f7]'}`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="relative mt-5 flex items-start gap-3 rounded-2xl border border-[#e8dfce] bg-[#fffdf9]/90 px-4 py-3 text-xs leading-relaxed text-[#6c5b3e]">
          <BarChart3 className="mt-0.5 h-4 w-4 shrink-0 text-[#ad8145]" />
          <p><strong>Données fictives de démonstration.</strong> Tous les chiffres affichés dans cette salle sont simulés pour la V1 et ne constituent pas des résultats réels ou vérifiés.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Lots suivis" value={analytics.totalAssets.toLocaleString('fr-FR')} note="Parc enregistré" icon={<Building2 className="h-4 w-4" />} color={colors.blue} />
        <MetricCard label="Contacts" value={analytics.totalContacts.toLocaleString('fr-FR')} note="Fiches du portefeuille" icon={<Users className="h-4 w-4" />} color={colors.violet} />
        <MetricCard label="Projets clients" value={analytics.totalProjects.toLocaleString('fr-FR')} note="Dossiers accompagnés" icon={<ArrowUpRight className="h-4 w-4" />} color={colors.teal} />
        <MetricCard label="Échéances VEFA" value={analytics.totalPayments.toLocaleString('fr-FR')} note="Calendrier de paiements" icon={<CalendarDays className="h-4 w-4" />} color={colors.amber} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard label="Pipeline commercial" value={formatMoney(analytics.pipelineEur)} note={`${analytics.opportunitiesCount.toLocaleString('fr-FR')} opportunités simulées`} color={colors.violet} />
        <SummaryCard label="Valeur concrétisée" value={formatMoney(analytics.wonVolumeEur)} note="Réservations, actes et ventes simulés" color={colors.teal} />
        <SummaryCard label="Encaissements cumulés" value={formatMoney(analytics.totalCollectedEur)} note={`Lots commercialisés : ${analytics.soldAssets} / ${analytics.totalAssets}`} color={colors.amber} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ChartCard title="Trajectoire financière" description="Réservations cumulées et encaissements présentés dans le scénario V1." accent={colors.blue}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5 rounded-full bg-[#f2f2f7] p-1">
              {(['ALL', ...years] as const).map(year => (
                <button
                  key={year}
                  type="button"
                  aria-pressed={yearFilter === year}
                  onClick={() => {
                    setYearFilter(year);
                    const matchingPoints = MONTHLY_FINANCIAL_SERIES.filter(point =>
                      (year === 'ALL' || String(point.year) === year) && (showForecast || !point.isForecast),
                    );
                    setSelectedMonth(matchingPoints[matchingPoints.length - 1]?.monthKey ?? '');
                  }}
                  className={`rounded-full px-3 py-1.5 text-[10px] font-semibold transition-colors ${yearFilter === year ? 'bg-white text-[#1d1d1f] shadow-sm' : 'text-[#6e6e73] hover:text-[#1d1d1f]'}`}
                >
                  {year === 'ALL' ? 'Toutes les années' : year}
                </button>
              ))}
            </div>
            <button
              type="button"
              aria-pressed={showForecast}
              onClick={() => {
                const nextShowForecast = !showForecast;
                if (!nextShowForecast && selectedFinancialData?.isForecast) {
                  const lastActualPoint = financialData.filter(point => !point.isForecast).at(-1);
                  setSelectedMonth(lastActualPoint?.monthKey ?? '');
                }
                setShowForecast(nextShowForecast);
              }}
              className={`rounded-full border px-3 py-1.5 text-[10px] font-semibold transition-colors ${showForecast ? 'border-[#e2d9ec] bg-[#f7f3fa] text-[#6e5d82]' : 'border-black/10 bg-white text-[#6e6e73]'}`}
            >
              {showForecast ? 'Prévisions incluses' : 'Afficher les prévisions'}
            </button>
          </div>
          <div className="overflow-x-auto rounded-2xl bg-gradient-to-b from-[#fbfcfe] to-white px-2 pt-3">
            <svg viewBox={`0 0 ${chart.width} ${chart.height}`} role="group" aria-label="Trajectoire financière. Sélectionnez un point pour afficher le détail de la période." className="h-64 min-w-[560px] w-full overflow-visible">
              <defs>
                <linearGradient id="reservationArea" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor={colors.blue} stopOpacity=".2" />
                  <stop offset="100%" stopColor={colors.blue} stopOpacity="0" />
                </linearGradient>
              </defs>
              {financialData.some(point => point.isForecast) && (
                <rect
                  x={financialX(financialData.findIndex(point => point.isForecast))}
                  y={chart.top}
                  width={chart.left + chart.plotWidth - financialX(financialData.findIndex(point => point.isForecast))}
                  height={chart.plotHeight}
                  rx="10"
                  fill="#f5f1f9"
                />
              )}
              {[0, 0.33, 0.66, 1].map(step => {
                const y = chart.top + chart.plotHeight * step;
                return <line key={step} x1={chart.left} y1={y} x2={chart.left + chart.plotWidth} y2={y} stroke="#e9edf2" strokeDasharray={step === 1 ? undefined : '3 6'} />;
              })}
              {reservationAreaPath && <path d={reservationAreaPath} fill="url(#reservationArea)" />}
              {financialData.length > 1 && <>
                <path d={financialPath('caReserveCumulEur')} fill="none" stroke={colors.blue} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d={financialPath('cashInCollectedEur')} fill="none" stroke={colors.teal} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </>}
              {financialData.map((point, index) => {
                const isSelected = selectedFinancialData?.monthKey === point.monthKey;
                return (
                  <g key={point.monthKey} className="cursor-pointer" onMouseEnter={() => setSelectedMonth(point.monthKey)}>
                    <line x1={financialX(index)} y1={chart.top} x2={financialX(index)} y2={chart.top + chart.plotHeight} stroke={isSelected ? '#c5d3df' : 'transparent'} strokeDasharray="3 4" />
                    <circle cx={financialX(index)} cy={financialY(point.caReserveCumulEur)} r={isSelected ? 7 : 4} fill={colors.blue} stroke="white" strokeWidth="2.5"
                      tabIndex={0} role="button" aria-label={`${point.label}, réservé ${formatMoney(point.caReserveCumulEur)}`}
                      onClick={() => setSelectedMonth(point.monthKey)}
                      onFocus={() => setSelectedMonth(point.monthKey)}
                      onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelectedMonth(point.monthKey); } }}>
                      <title>{point.label} · réservé : {formatMoney(point.caReserveCumulEur)}</title>
                    </circle>
                    <circle cx={financialX(index)} cy={financialY(point.cashInCollectedEur)} r={isSelected ? 5 : 2.8} fill={colors.teal} stroke="white" strokeWidth="2" />
                    {index % 2 === 0 && <text x={financialX(index)} y={chart.top + chart.plotHeight + 24} textAnchor="middle" className="fill-[#737b86] text-[10px]">{point.label}</text>}
                  </g>
                );
              })}
            </svg>
          </div>
          <ChartLegend items={ [['Réservations cumulées', colors.blue], ['Encaissements', colors.teal], ['Prévisions', colors.violet]] } />
          <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-[#f6f8fb] p-3 sm:grid-cols-4">
            <DetailValue label={selectedFinancialData?.label ?? 'Période'} value={selectedFinancialData ? (selectedFinancialData.isForecast ? 'Prévision' : 'Historique simulé') : 'Aucune période'} />
            <DetailValue label="Réservé cumulé" value={selectedFinancialData ? formatMoney(selectedFinancialData.caReserveCumulEur) : '—'} color={colors.blue} />
            <DetailValue label="Encaissé" value={selectedFinancialData ? formatMoney(selectedFinancialData.cashInCollectedEur) : '—'} color={colors.teal} />
            <DetailValue label="Nouveaux contrats" value={selectedFinancialData ? String(selectedFinancialData.newContractsSigned) : '—'} color={colors.amber} />
          </div>
        </ChartCard>

        <ChartCard title="Entonnoir commercial" description="La largeur des étapes diminue avec le nombre de profils restant dans le parcours." accent={colors.violet}>
          <div className="overflow-x-auto rounded-2xl bg-gradient-to-br from-[#faf9fc] to-white py-2">
            <svg viewBox="0 0 620 390" role="group" aria-label="Entonnoir commercial fictif, sélectionnez une étape pour afficher ses détails." className="h-[360px] min-w-[480px] w-full">
              <defs>
                {DIASPORA_FUNNEL_DATA.map((stage, index) => (
                  <linearGradient key={stage.id} id={`funnelGradient-${stage.id}`} x1="0" x2="1" y1="0" y2="1">
                    <stop offset="0%" stopColor={chartPalette[index % chartPalette.length]} stopOpacity=".82" />
                    <stop offset="100%" stopColor={chartPalette[index % chartPalette.length]} />
                  </linearGradient>
                ))}
              </defs>
              {DIASPORA_FUNNEL_DATA.map((stage, index) => {
                const segmentHeight = 62;
                const top = 14 + index * 70;
                const topWidth = 490 * (stage.count / maxFunnelCount);
                const nextWidth = 490 * ((DIASPORA_FUNNEL_DATA[index + 1]?.count ?? 0) / maxFunnelCount);
                const bottomWidth = index === DIASPORA_FUNNEL_DATA.length - 1 ? 0 : nextWidth;
                const center = 310;
                const isSelected = selectedFunnelStage === stage.id;
                const points = `${center - topWidth / 2},${top} ${center + topWidth / 2},${top} ${center + bottomWidth / 2},${top + segmentHeight} ${center - bottomWidth / 2},${top + segmentHeight}`;
                const chartLabel = ['Prospects', 'Solvabilité', 'Choix du lot', 'Réservation', 'Acte notarié'][index] ?? stage.label;
                return (
                  <g key={stage.id} className="cursor-pointer" role="button" tabIndex={0}
                    aria-label={`${stage.label}: ${stage.count} profils, conversion ${stage.conversionFromPrevious}%`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedFunnelStage(stage.id)}
                    onFocus={() => setSelectedFunnelStage(stage.id)}
                    onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelectedFunnelStage(stage.id); } }}>
                    <polygon points={points} fill={`url(#funnelGradient-${stage.id})`} opacity={isSelected ? 1 : 0.82} stroke="white" strokeWidth={isSelected ? 3 : 2} className="transition-all duration-300 hover:opacity-100" />
                    <text x={center} y={top + 37} textAnchor="middle" className="fill-white text-[11px] font-semibold">{chartLabel}</text>
                    <title>{stage.label}: {stage.count} profils · conversion {stage.conversionFromPrevious}%</title>
                  </g>
                );
              })}
            </svg>
          </div>
          {selectedFunnelData && (
            <div aria-live="polite" className="mt-3 rounded-2xl border border-[#e9e4ef] bg-[#faf8fc] p-4">
              <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[9px] font-semibold uppercase tracking-wide text-[#737b86]">
                    Étape {selectedFunnelIndex + 1} sur {DIASPORA_FUNNEL_DATA.length}
                  </p>
                  <h4 className="mt-1 break-words text-sm font-bold leading-snug text-[#1d1d1f]">
                    {selectedFunnelData.label.replace(/^\d+\.\s*/, '')}
                  </h4>
                </div>
                <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-[#737b86]">
                  {previousFunnelStage
                    ? `${Math.max(0, previousFunnelStage.count - selectedFunnelData.count).toLocaleString('fr-FR')} profils sortis à cette étape`
                    : 'Entrée du parcours'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <DetailValue label="Profils à l’étape" value={selectedFunnelData.count.toLocaleString('fr-FR')} color={chartPalette[selectedFunnelIndex % chartPalette.length]} />
                <DetailValue label={previousFunnelStage ? 'Conversion étape précédente' : 'Conversion du parcours'} value={`${selectedFunnelData.conversionFromPrevious.toLocaleString('fr-FR')} %`} color={colors.teal} />
                <DetailValue label="Valeur estimée" value={formatMoney(selectedFunnelData.totalVolumeEur)} color={colors.blue} />
                <DetailValue label="Cycle moyen" value={selectedFunnelData.avgCycleDays ? `${selectedFunnelData.avgCycleDays} jours` : '—'} color={colors.amber} />
              </div>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Statut des lots" description="Répartition des lots enregistrés par état de commercialisation." accent={colors.teal}>
          {assetStatuses.length === 0 ? <EmptyState>Aucun lot n’est encore enregistré.</EmptyState> : (
            <div className="grid items-center gap-5 sm:grid-cols-[minmax(150px,0.9fr)_1.1fr]">
              <div className="relative mx-auto w-full max-w-[220px]">
                <svg viewBox="0 0 180 180" role="img" aria-label={`Répartition de ${assetStatusTotal} lots par statut`} className="w-full overflow-visible">
                  <circle cx="90" cy="90" r="67" fill="none" stroke="#edf0f3" strokeWidth="17" />
                  {assetStatuses.reduce<{ offset: number; segments: React.ReactNode[] }>((result, { status, count }) => {
                    const circumference = 2 * Math.PI * 67;
                    const segmentLength = assetStatusTotal ? circumference * count / assetStatusTotal : 0;
                    if (count > 0) {
                      result.segments.push(
                        <circle key={status} cx="90" cy="90" r="67" fill="none" stroke={assetStatusColors[status]}
                          strokeWidth={selectedAssetStatus === status ? 21 : 17}
                          strokeDasharray={`${Math.max(0, segmentLength - 3)} ${circumference - Math.max(0, segmentLength - 3)}`}
                          strokeDashoffset={-result.offset} strokeLinecap="round"
                          className="transition-all duration-700" transform="rotate(-90 90 90)">
                          <title>{statusLabels[status]} : {count} lots</title>
                        </circle>,
                      );
                    }
                    result.offset += segmentLength;
                    return result;
                  }, { offset: 0, segments: [] }).segments}
                </svg>
                <div aria-live="polite" className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#8b929b]">
                    {selectedAssetStatusData ? statusLabels[selectedAssetStatusData.status] : 'Parc total'}
                  </span>
                  <span className="mt-1 text-3xl font-bold tracking-tight tabular-nums text-[#1d1d1f]">
                    {selectedAssetStatusData?.count ?? assetStatusTotal}
                  </span>
                  <span className="text-[10px] text-[#8b929b]">
                    {selectedAssetStatusData ? `${selectedAssetStatusPercent}% du parc` : 'lots'}
                  </span>
                </div>
                <span aria-hidden="true" className="pointer-events-none absolute -right-1 top-5 h-3 w-3 rounded-full bg-[#c18a4b] shadow-[0_0_14px_#c18a4b80]" />
              </div>
              <div className="space-y-2">
                {assetStatuses.map(({ status, count }, index) => {
                  const isSelected = selectedAssetStatus === status;
                  const percent = assetStatusTotal ? count / assetStatusTotal * 100 : 0;
                  return (
                    <button key={status} type="button" onClick={() => setSelectedAssetStatus(current => current === status ? null : status)}
                      aria-pressed={isSelected}
                      className={`group w-full rounded-2xl border p-3 text-left transition-all hover:-translate-y-0.5 hover:shadow-sm ${isSelected ? 'border-black/10 bg-white shadow-sm' : 'border-transparent bg-[#f8f9fa] hover:bg-white'}`}>
                      <span className="flex items-center justify-between gap-3">
                        <span className="flex min-w-0 items-center gap-2 text-xs font-semibold text-[#515154]">
                          <span className="h-2.5 w-2.5 shrink-0 rounded-full ring-4 ring-black/[0.025]" style={{ backgroundColor: assetStatusColors[status] }} />
                          <span className="truncate">{statusLabels[status]}</span>
                        </span>
                        <span className="shrink-0 text-xs font-bold tabular-nums text-[#1d1d1f]">{count} <span className="font-medium text-[#9299a2]">· {Math.round(percent)}%</span></span>
                      </span>
                      <span className="mt-2 block h-1 overflow-hidden rounded-full bg-[#e9edf0]">
                        <span className="block h-full rounded-full transition-[width] duration-700 ease-out" style={{ width: `${percent}%`, background: `linear-gradient(90deg, ${assetStatusColors[status]}80, ${assetStatusColors[status]})`, transitionDelay: `${index * 70}ms` }} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Typologie du parc" description="Répartition simulée des lots par type de logement et statut commercial." accent={colors.amber}>
          <div className="space-y-3">
            {NOEMA_TYPOLOGY_BREAKDOWN.map((item, index) => {
              const isSelected = selectedTypology === item.code;
              const salesPercent = item.totalLots ? item.soldLots / item.totalLots * 100 : 0;
              const reservedPercent = item.totalLots ? item.reservedLots / item.totalLots * 100 : 0;
              const availablePercent = item.totalLots ? item.availableLots / item.totalLots * 100 : 0;
              return (
                <button key={item.code} type="button" onClick={() => setSelectedTypology(current => current === item.code ? null : item.code)}
                  aria-pressed={isSelected}
                  className={`block w-full rounded-2xl p-3 text-left transition-all ${isSelected ? 'bg-[#f8f7fb] ring-1 ring-[#8b75a5]/20' : 'hover:bg-[#fafbfc]'}`}>
                  <span className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-[#1d1d1f]">{item.code}</span>
                    <span className="text-[10px] text-[#737b86]">{item.totalLots} lots · {item.avgSurfaceM2} m²</span>
                  </span>
                  <span className="flex h-3 overflow-hidden rounded-full bg-[#edf0f3]" role="img" aria-label={`${item.code}: ${item.soldLots} vendus, ${item.reservedLots} réservés, ${item.availableLots} disponibles`}>
                    <span className="transition-[width] duration-500" style={{ width: `${salesPercent}%`, backgroundColor: colors.green }} />
                    <span className="transition-[width] duration-500" style={{ width: `${reservedPercent}%`, backgroundColor: colors.blue }} />
                    <span className="transition-[width] duration-500" style={{ width: `${availablePercent}%`, backgroundColor: colors.amber }} />
                  </span>
                  <span className="mt-2 flex justify-between gap-2 text-[9px] text-[#737b86]">
                    <span>Vendus {item.soldLots}</span><span>Réservés {item.reservedLots}</span><span>Disponibles {item.availableLots}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {selectedTypologyData && (
            <div className="mt-3 rounded-2xl border border-[#e8e4ee] bg-[#faf9fc] p-3">
              <p className="text-xs font-bold text-[#1d1d1f]">{selectedTypologyData.name}</p>
              <p className="mt-1 text-[10px] text-[#737b86]">
                Prix moyen indicatif · <SensitiveValue>{formatMoney(selectedTypologyData.avgPriceEur)}</SensitiveValue>
              </p>
            </div>
          )}
          <ChartLegend items={ [['Vendus', colors.green], ['Réservés', colors.blue], ['Disponibles', colors.amber]] } />
        </ChartCard>

        <ChartCard title="Répartition géographique des contacts" description="Pays de résidence renseignés dans les fiches du portefeuille." accent={colors.amber}>
          {analytics.countries.length === 0 ? <EmptyState>Aucun pays de résidence n’est renseigné.</EmptyState> : (
            <div className="relative overflow-hidden rounded-[1.4rem] bg-gradient-to-br from-[#f5f8fb] via-[#fbf9f5] to-[#f8f6fb] p-4">
              <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full border border-[#8b75a5]/10">
                <span className="absolute inset-3 rounded-full border border-dashed border-[#5382a8]/15" />
                <span className="absolute inset-8 rounded-full border border-[#c18a4b]/15" />
                <span className="absolute left-6 top-7 h-2 w-2 rounded-full bg-[#5382a8]/40" />
                <span className="absolute bottom-8 right-8 h-1.5 w-1.5 rounded-full bg-[#c18a4b]/60" />
              </div>
              <div className="relative mb-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#838b96]">Portefeuille international</p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-[#1d1d1f]">{countryContactTotal.toLocaleString('fr-FR')} <span className="text-xs font-medium text-[#737b86]">contacts</span></p>
                </div>
                <span className="rounded-full border border-white/80 bg-white/75 px-3 py-1.5 text-[10px] font-semibold text-[#686f78] shadow-sm">
                  {countries.length} {countries.length === 1 ? 'pays' : 'pays'}
                </span>
              </div>
              <div className="relative grid gap-2 sm:grid-cols-2">
                {countries.map((item, index) => {
                  const color = chartPalette[index % chartPalette.length];
                  const percent = countryContactTotal ? item.count / countryContactTotal * 100 : 0;
                  const isSelected = selectedCountry === item.country;
                  return (
                    <button key={item.country} type="button" onClick={() => setSelectedCountry(current => current === item.country ? null : item.country)}
                      aria-pressed={isSelected}
                      className={`group relative overflow-hidden rounded-2xl border p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${isSelected ? 'border-white bg-white shadow-md ring-1 ring-[#8b75a5]/20' : 'border-white/70 bg-white/70 hover:bg-white'}`}>
                      <span aria-hidden="true" className="absolute -right-4 -top-5 h-16 w-16 rounded-full opacity-[0.08] transition-transform duration-300 group-hover:scale-125" style={{ backgroundColor: color }} />
                      <span className="relative flex items-center justify-between gap-2">
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-xl shadow-sm">{countryFlag(item.country)}</span>
                          <span className="min-w-0">
                            <span className="block truncate text-xs font-semibold text-[#33363a]">{item.country}</span>
                            <span className="mt-0.5 block text-[9px] text-[#939aa3]">Pays de résidence</span>
                          </span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block text-lg font-bold leading-none tabular-nums text-[#1d1d1f]">{item.count.toLocaleString('fr-FR')}</span>
                          <span className="mt-1 block text-[9px] font-medium tabular-nums text-[#858d97]">{percent.toLocaleString('fr-FR', { maximumFractionDigits: 1 })}%</span>
                        </span>
                      </span>
                      <span className="relative mt-3 block h-1 overflow-hidden rounded-full bg-[#e9edf0]">
                        <span className="block h-full rounded-full transition-[width] duration-700 ease-out" style={{ width: `${percent}%`, background: `linear-gradient(90deg, ${color}70, ${color})`, transitionDelay: `${index * 60}ms` }} />
                      </span>
                    </button>
                  );
                })}
              </div>
              {selectedCountryData && (
                <div aria-live="polite" className="relative mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white bg-white/85 px-4 py-3 text-xs text-[#515154] shadow-sm">
                  <span className="flex items-center gap-2"><span className="text-lg">{countryFlag(selectedCountryData.country)}</span><span><strong style={{ color: chartPalette[countries.indexOf(selectedCountryData) % chartPalette.length] }}>{selectedCountryData.count.toLocaleString('fr-FR')}</strong>{' '}contact{selectedCountryData.count === 1 ? '' : 's'} résident{selectedCountryData.count === 1 ? '' : 's'} · {selectedCountryData.country}</span></span>
                  <span className="rounded-full bg-[#f5f6f8] px-2.5 py-1 text-[10px] font-semibold text-[#737b86]">{countryContactTotal ? `${(selectedCountryData.count / countryContactTotal * 100).toLocaleString('fr-FR', { maximumFractionDigits: 1 })}% du total` : '—'}</span>
                </div>
              )}
            </div>
          )}
        </ChartCard>

        <ChartCard title="Parcours clients" description="Répartition des projets clients dans les huit étapes d’accompagnement." accent={colors.blue} className="xl:col-span-2">
          {analytics.totalProjects === 0 ? <EmptyState>Aucun projet client n’est encore enregistré.</EmptyState> : (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-8">
              {Array.from({ length: 8 }, (_, index) => {
                const step = index + 1;
                const count = analytics.projectsByStep.find(project => project.step === step)?.count ?? 0;
                const color = chartPalette[index % chartPalette.length];
                const isSelected = selectedProjectStep === step;
                return (
                  <button key={step} type="button" onClick={() => setSelectedProjectStep(current => current === step ? null : step)}
                    aria-pressed={isSelected}
                    className={`group relative overflow-hidden rounded-2xl border p-3 text-left transition-all hover:-translate-y-0.5 hover:shadow-md ${isSelected ? 'border-[#d9e3eb] bg-[#f5f8fb] shadow-sm' : 'border-black/[0.05] bg-[#fafbfc] hover:bg-white'}`}>
                    <span className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: color }} />
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-medium text-[#737b86]">Étape {step}</span>
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                    </span>
                    <span className="mt-3 block text-xl font-bold tabular-nums text-[#1d1d1f]">{count}</span>
                    <span className="mt-0.5 block text-[10px] text-[#737b86]">projet{count === 1 ? '' : 's'}</span>
                    <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-[#e9edf1]">
                      <span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${maxProjectStepCount ? count / maxProjectStepCount * 100 : 0}%`, backgroundColor: color }} />
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          {selectedProjectData && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dce5ec] bg-[#f5f8fb] px-4 py-3 text-xs text-[#515154]">
              <span><strong style={{ color: chartPalette[((selectedProjectData.step - 1) % chartPalette.length)] }}>{selectedProjectData.count} dossier{selectedProjectData.count === 1 ? '' : 's'}</strong> à l’étape {selectedProjectData.step}</span>
              <button type="button" onClick={() => onNavigateTab('projects')} className="font-semibold text-[#496e8c] hover:text-[#31536f]">Consulter les projets <span aria-hidden="true">→</span></button>
            </div>
          )}
        </ChartCard>
      </div>

      <p className="flex items-center gap-2 px-1 text-[11px] text-[#737b86]">
        <BarChart3 className="h-3.5 w-3.5 text-[#72869a]" />
        Les graphiques reflètent le scénario fictif de démonstration V1. Ils ne constituent pas un reporting de données réelles.
      </p>
    </section>
  );
};

function ChartLegend({ items }: { items: [string, string][] }) {
  return (
    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[10px] text-[#6e6e73]">
      {items.map(([label, color]) => (
        <span key={label} className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
          {label}
        </span>
      ))}
    </div>
  );
}

function MetricCard({ label, value, note, icon, color }: { label: string; value: string; note: string; icon: React.ReactNode; color: string }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white bg-white p-4 shadow-[0_3px_16px_rgba(30,41,59,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_26px_rgba(30,41,59,0.09)]">
      <span className="absolute inset-x-0 top-0 h-1" style={{ background: `linear-gradient(90deg, ${color}40, ${color})` }} />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#737b86]">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-[#1d1d1f]">{value}</p>
          <p className="mt-1 text-[10px] text-[#8b929b]">{note}</p>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl" style={{ color, backgroundColor: `${color}14` }}>{icon}</span>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, note, color }: { label: string; value: string; note: string; color: string }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white bg-white px-4 py-4 shadow-[0_3px_16px_rgba(30,41,59,0.04)]">
      <span className="absolute inset-y-0 left-0 w-1" style={{ backgroundColor: color }} />
      <p className="text-[11px] font-semibold uppercase tracking-wide text-[#737b86]">{label}</p>
      <p className="mt-2 truncate text-xl font-bold tracking-tight tabular-nums text-[#1d1d1f]">{value}</p>
      <p className="mt-1 truncate text-[10px] text-[#8b929b]">{note}</p>
    </div>
  );
}

function ChartCard({ title, description, children, accent, className = '' }: { title: string; description: string; children: React.ReactNode; accent: string; className?: string }) {
  return (
    <section className={`min-h-64 rounded-3xl border border-white bg-white p-5 shadow-[0_6px_24px_rgba(30,41,59,0.045)] transition-shadow duration-300 hover:shadow-[0_12px_30px_rgba(30,41,59,0.08)] ${className}`}>
      <div className="mb-4 flex gap-3">
        <span className="mt-0.5 w-1 shrink-0 rounded-full" style={{ backgroundColor: accent }} />
        <div>
          <h3 className="text-sm font-bold text-[#1d1d1f]">{title}</h3>
          <p className="mt-1 text-[11px] leading-relaxed text-[#737b86]">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function DetailValue({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="min-w-0 rounded-xl bg-white/85 px-3 py-2">
      <p className="truncate text-[9px] font-semibold uppercase tracking-wide text-[#737b86]">{label}</p>
      <p className="mt-1 truncate text-xs font-bold tabular-nums" style={{ color: color ?? '#1d1d1f' }}>{value}</p>
    </div>
  );
}

function SensitiveValue({ children }: { children: React.ReactNode }) {
  const visible = useKeyFiguresVisible();
  return <span>{visible ? children : '••••••'}</span>;
}

function normalizedCountryKey(country: string) {
  return country
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’`]/g, "'")
    .trim()
    .toLowerCase();
}

function countryDisplayName(country: string) {
  const value = country.trim();
  if (/^[a-z]{2}$/i.test(value)) {
    return new Intl.DisplayNames(['fr'], { type: 'region' }).of(value.toUpperCase()) ?? value;
  }
  const names: Record<string, string> = {
    'belgium': 'Belgique',
    'cote d ivoire': 'Côte d’Ivoire',
    "cote d'ivoire": 'Côte d’Ivoire',
    'ivory coast': 'Côte d’Ivoire',
    'france': 'France',
    'united states': 'États-Unis',
    'etats-unis': 'États-Unis',
    'usa': 'États-Unis',
    'united kingdom': 'Royaume-Uni',
    'great britain': 'Royaume-Uni',
    'germany': 'Allemagne',
    'switzerland': 'Suisse',
    'italy': 'Italie',
    'morocco': 'Maroc',
    'cameroon': 'Cameroun',
    'guinea': 'Guinée',
  };
  return names[normalizedCountryKey(value)] ?? value;
}

function countryFlag(country: string) {
  const normalizedCountry = normalizedCountryKey(country);
  const countryCodes: Record<string, string> = {
    'belgique': 'BE',
    'belgium': 'BE',
    'burkina faso': 'BF',
    'cameroun': 'CM',
    'cameroon': 'CM',
    'canada': 'CA',
    'cote d ivoire': 'CI',
    "cote d'ivoire": 'CI',
    'ivory coast': 'CI',
    'france': 'FR',
    'gabon': 'GA',
    'ghana': 'GH',
    'guinee': 'GN',
    'guinea': 'GN',
    'italie': 'IT',
    'italy': 'IT',
    'mali': 'ML',
    'maroc': 'MA',
    'morocco': 'MA',
    'senegal': 'SN',
    'suisse': 'CH',
    'switzerland': 'CH',
    'togo': 'TG',
    'allemagne': 'DE',
    'germany': 'DE',
    'royaume-uni': 'GB',
    'united kingdom': 'GB',
    'etats-unis': 'US',
    'united states': 'US',
    'usa': 'US',
  };
  const code = /^[a-z]{2}$/i.test(country.trim())
    ? country.trim().toUpperCase()
    : countryCodes[normalizedCountry];
  if (code) {
    return String.fromCodePoint(...[...code].map(letter => 127397 + letter.charCodeAt(0)));
  }
  return '🌍';
}
