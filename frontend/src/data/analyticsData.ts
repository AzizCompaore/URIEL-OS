export interface MonthlyFinancialPoint {
  monthKey: string;
  label: string;
  year: number;
  caReserveCumulEur: number;
  cashInCollectedEur: number;
  constructionDecaisseEur: number;
  projectedCashInEur: number;
  bfrEur: number; // Besoin en Fonds de Roulement
  newContractsSigned: number;
  milestoneEvent?: string;
  isForecast?: boolean;
}

export interface SCurveDataPoint {
  period: string;
  label: string;
  plannedProgress: number;
  actualProgress?: number; // undefined if future
  phase: string;
  isMilestone?: boolean;
  milestoneTitle?: string;
  apaveApproved?: boolean;
}

export interface FunnelStageData {
  id: string;
  label: string;
  count: number;
  totalVolumeEur: number;
  conversionFromPrevious: number; // percentage
  avgCycleDays: number;
  color: string;
}

export interface TypologyDistribution {
  code: string;
  name: string;
  totalLots: number;
  soldLots: number;
  reservedLots: number;
  availableLots: number;
  avgSurfaceM2: number;
  avgPriceEur: number;
  color: string;
}

export interface DiasporaRegionData {
  code: string;
  country: string;
  region: string;
  investorCount: number;
  totalVolumeEur: number;
  sharePercent: number;
  flag: string;
  keyHubs: string;
  avgTicketEur: number;
}

export interface RadarDimension {
  axis: string;
  score: number; // 0 to 100
  target: number; // 0 to 100
  benchmark: number;
  comment: string;
}

// 1. Time-series Financial & Cash-Flow Data (2025 - 2027)
export const MONTHLY_FINANCIAL_SERIES: MonthlyFinancialPoint[] = [
  {
    monthKey: '2025-06',
    label: 'Juin 25',
    year: 2025,
    caReserveCumulEur: 0,
    cashInCollectedEur: 0,
    constructionDecaisseEur: 180000,
    projectedCashInEur: 0,
    bfrEur: -180000,
    newContractsSigned: 0,
    milestoneEvent: 'Sécurisation foncière ACD & bornage Cocody'
  },
  {
    monthKey: '2025-09',
    label: 'Sept 25',
    year: 2025,
    caReserveCumulEur: 320000,
    cashInCollectedEur: 64000,
    constructionDecaisseEur: 310000,
    projectedCashInEur: 64000,
    bfrEur: -246000,
    newContractsSigned: 2,
    milestoneEvent: 'Obtention Permis de Construire'
  },
  {
    monthKey: '2025-12',
    label: 'Déc 25',
    year: 2025,
    caReserveCumulEur: 890000,
    cashInCollectedEur: 178000,
    constructionDecaisseEur: 520000,
    projectedCashInEur: 178000,
    bfrEur: -342000,
    newContractsSigned: 3,
    milestoneEvent: 'Lancement Commercial Diaspora (12 réservations amorcées)'
  },
  {
    monthKey: '2026-02',
    label: 'Fév 26',
    year: 2026,
    caReserveCumulEur: 1450000,
    cashInCollectedEur: 320000,
    constructionDecaisseEur: 710000,
    projectedCashInEur: 320000,
    bfrEur: -390000,
    newContractsSigned: 4,
    milestoneEvent: 'Fin terrassement & radier béton armé'
  },
  {
    monthKey: '2026-04',
    label: 'Avr 26',
    year: 2026,
    caReserveCumulEur: 2100000,
    cashInCollectedEur: 620000,
    constructionDecaisseEur: 980000,
    projectedCashInEur: 620000,
    bfrEur: -360000,
    newContractsSigned: 3,
    milestoneEvent: 'Élévation RDC & 1er étage'
  },
  {
    monthKey: '2026-06',
    label: 'Juin 26',
    year: 2026,
    caReserveCumulEur: 2780000,
    cashInCollectedEur: 980000,
    constructionDecaisseEur: 1240000,
    projectedCashInEur: 980000,
    bfrEur: -260000,
    newContractsSigned: 2,
    milestoneEvent: 'Dalle R+2 coulée · Contrôle Veritas'
  },
  {
    monthKey: '2026-08',
    label: 'Août 26',
    year: 2026,
    caReserveCumulEur: 3420000,
    cashInCollectedEur: 1380000,
    constructionDecaisseEur: 1520000,
    projectedCashInEur: 1380000,
    bfrEur: -140000,
    newContractsSigned: 2,
    milestoneEvent: 'Dalle R+3 coulée · Contrôle APAVE validé'
  },
  {
    monthKey: '2026-10',
    label: 'Oct 26',
    year: 2026,
    caReserveCumulEur: 3980000,
    cashInCollectedEur: 1820000,
    constructionDecaisseEur: 1750000,
    projectedCashInEur: 1820000,
    bfrEur: 70000,
    newContractsSigned: 1,
    milestoneEvent: 'Gros Œuvre R+4 achevé à 92% (Point actuel)'
  },
  // Future forecast
  {
    monthKey: '2026-12',
    label: 'Déc 26',
    year: 2026,
    caReserveCumulEur: 4450000,
    cashInCollectedEur: 2350000,
    constructionDecaisseEur: 2050000,
    projectedCashInEur: 2350000,
    bfrEur: 300000,
    newContractsSigned: 3,
    milestoneEvent: 'Mise hors d\'eau & charpente terrasse',
    isForecast: true
  },
  {
    monthKey: '2027-02',
    label: 'Fév 27',
    year: 2027,
    caReserveCumulEur: 4950000,
    cashInCollectedEur: 2980000,
    constructionDecaisseEur: 2380000,
    projectedCashInEur: 2980000,
    bfrEur: 600000,
    newContractsSigned: 2,
    milestoneEvent: 'Second œuvre, cloisons & fluides',
    isForecast: true
  },
  {
    monthKey: '2027-04',
    label: 'Avr 27',
    year: 2027,
    caReserveCumulEur: 5400000,
    cashInCollectedEur: 3750000,
    constructionDecaisseEur: 2750000,
    projectedCashInEur: 3750000,
    bfrEur: 1000000,
    newContractsSigned: 2,
    milestoneEvent: 'Carrelages, menuiseries & ascenseurs',
    isForecast: true
  },
  {
    monthKey: '2027-06',
    label: 'Juin 27',
    year: 2027,
    caReserveCumulEur: 5650000,
    cashInCollectedEur: 4600000,
    constructionDecaisseEur: 3050000,
    projectedCashInEur: 4600000,
    bfrEur: 1550000,
    newContractsSigned: 1,
    milestoneEvent: 'Finitions de luxe & aménagement parvis',
    isForecast: true
  },
  {
    monthKey: '2027-08',
    label: 'Août 27',
    year: 2027,
    caReserveCumulEur: 5760000,
    cashInCollectedEur: 5472000,
    constructionDecaisseEur: 3200000,
    projectedCashInEur: 5472000,
    bfrEur: 2272000,
    newContractsSigned: 0,
    milestoneEvent: 'Remise solennelle des clés aux 36 acquéreurs VEFA',
    isForecast: true
  }
];

// 2. Chantier S-Curve (Courbe en S Prévisionnel vs Réalisé — Angré Djorogobité Bâtiment R+7)
// Durée contractuelle totale annoncée de 30 mois — Livraison prévisionnelle Janvier 2029
export const CHANTIER_S_CURVE: SCurveDataPoint[] = [
  { period: '2026-07', label: 'Juil 26', plannedProgress: 10, actualProgress: 12, phase: 'Sondages géotechniques AGTS & Permis officiel', apaveApproved: true },
  { period: '2026-09', label: 'Sept 26', plannedProgress: 25, actualProgress: 28, phase: 'Implantation & foration pieux spéciaux', apaveApproved: true },
  { period: '2026-10', label: 'Oct 26', plannedProgress: 35, actualProgress: 38, phase: 'Fondations spéciales & pieux en cours (70% jalon 1)', isMilestone: true, milestoneTitle: 'Jalon Actuel : Fondations Spéciales 70%', apaveApproved: true },
  { period: '2026-12', label: 'Déc 26', plannedProgress: 45, phase: 'Achèvement fondations & radier armé RDC', milestoneTitle: 'Fin Jalon 1' },
  { period: '2027-04', label: 'Avr 27', plannedProgress: 55, phase: 'Élévation structure RDC, R+1 et R+2', milestoneTitle: 'Gros Œuvre Bas' },
  { period: '2027-08', label: 'Août 27', plannedProgress: 68, phase: 'Coulage dalles R+3, R+4 et R+5', milestoneTitle: 'Gros Œuvre Médian' },
  { period: '2027-10', label: 'Oct 27', plannedProgress: 75, phase: 'Structure R+7 Penthouse & toiture terrasse', milestoneTitle: 'Fin Gros Œuvre R+7' },
  { period: '2028-04', label: 'Avr 28', plannedProgress: 85, phase: 'Maçonnerie, cloisons & réseaux fluides/élec', milestoneTitle: 'Second Œuvre' },
  { period: '2028-10', label: 'Oct 28', plannedProgress: 94, phase: 'Façades contemporaines, menuiseries & baies vitrées', milestoneTitle: 'Hors d\'eau / Hors d\'air' },
  { period: '2028-12', label: 'Déc 28', plannedProgress: 98, phase: 'Finitions intérieures, carrelages, piscine & parvis', milestoneTitle: 'Pré-réception APAVE' },
  { period: '2029-01', label: 'Janv 29', plannedProgress: 100, phase: 'Livraison officielle & remise solennelle des clés aux 36 acquéreurs VEFA', milestoneTitle: 'Livraison Résidence NOEMA' }
];

// 3. Diaspora Funnel Pipeline (Entonnoir de Conversion des Capitaux)
export const DIASPORA_FUNNEL_DATA: FunnelStageData[] = [
  {
    id: 'leads',
    label: '1. Contacts & Prospects Diaspora',
    count: 142,
    totalVolumeEur: 28400000,
    conversionFromPrevious: 100,
    avgCycleDays: 0,
    color: '#94a3b8'
  },
  {
    id: 'solvability',
    label: '2. Solvabilité Étudiée & Validée',
    count: 84,
    totalVolumeEur: 17640000,
    conversionFromPrevious: 59.1,
    avgCycleDays: 14,
    color: '#60a5fa'
  },
  {
    id: 'lot_selected',
    label: '3. Attribution & Choix Lot NOEMA',
    count: 35,
    totalVolumeEur: 7850000,
    conversionFromPrevious: 41.6,
    avgCycleDays: 18,
    color: '#a78bfa'
  },
  {
    id: 'reservation_signed',
    label: '4. Contrats de Réservation VEFA Signés',
    count: 21,
    totalVolumeEur: 4720000,
    conversionFromPrevious: 60.0,
    avgCycleDays: 10,
    color: '#f59e0b'
  },
  {
    id: 'notary_act',
    label: '5. Actes Notariés & Déblocage Séquestre',
    count: 16,
    totalVolumeEur: 3620000,
    conversionFromPrevious: 76.2,
    avgCycleDays: 25,
    color: '#10b981'
  }
];

// 4. Typology Breakdown (Répartition des 39 lots NOEMA R+7)
// 36 appartements commercialisés en VEFA + 3 lots Penthouse conservés par la maîtrise d'ouvrage
export const NOEMA_TYPOLOGY_BREAKDOWN: TypologyDistribution[] = [
  {
    code: 'T2',
    name: 'T2 Étage Courant · 50,01 m² (Dès 59M FCFA)',
    totalLots: 19,
    soldLots: 9,
    reservedLots: 2,
    availableLots: 8,
    avgSurfaceM2: 50.01,
    avgPriceEur: 89945,
    color: '#c5a880'
  },
  {
    code: 'T3',
    name: 'T3 Étage Courant · 100,10 m² + Balcon 4,56 m² (Dès 109M FCFA)',
    totalLots: 17,
    soldLots: 7,
    reservedLots: 3,
    availableLots: 7,
    avgSurfaceM2: 100.10,
    avgPriceEur: 166169,
    color: '#0284c7'
  },
  {
    code: 'PENTHOUSE',
    name: 'Penthouses R+7 Sommet (Conservés Maîtrise d\'Ouvrage)',
    totalLots: 3,
    soldLots: 0,
    reservedLots: 3,
    availableLots: 0,
    avgSurfaceM2: 206,
    avgPriceEur: 343009,
    color: '#7c3aed'
  }
];

// 5. Geographic Inflow Origin (Diaspora Hubs)
export const DIASPORA_GEOGRAPHY: DiasporaRegionData[] = [
  {
    code: 'FR',
    country: 'France',
    region: 'Île-de-France, Rhône-Alpes & Gironde',
    investorCount: 11,
    totalVolumeEur: 2480000,
    sharePercent: 54.2,
    flag: '🇫🇷',
    keyHubs: 'Paris, Lyon, Bordeaux',
    avgTicketEur: 225000
  },
  {
    code: 'CI',
    country: 'Côte d\'Ivoire (Résidents)',
    region: 'Abidjan (Cocody, Plateau, Marcory)',
    investorCount: 4,
    totalVolumeEur: 920000,
    sharePercent: 20.1,
    flag: '🇨🇮',
    keyHubs: 'Cocody Danga, Riviera Golf',
    avgTicketEur: 230000
  },
  {
    code: 'US_CA',
    country: 'USA & Canada',
    region: 'Côte Est & Québec',
    investorCount: 3,
    totalVolumeEur: 710000,
    sharePercent: 15.5,
    flag: '🇺🇸',
    keyHubs: 'Atlanta, Washington DC, Montréal',
    avgTicketEur: 236000
  },
  {
    code: 'BE_CH',
    country: 'Belgique & Suisse',
    region: 'Bruxelles, Genève & Lausanne',
    investorCount: 2,
    totalVolumeEur: 470000,
    sharePercent: 10.2,
    flag: '🇧🇪',
    keyHubs: 'Bruxelles, Genève',
    avgTicketEur: 235000
  }
];

// 6. Strategic Radar Dimensions (Audits et indices de solidité Uriel Group)
export const STRATEGIC_RADAR_DATA: RadarDimension[] = [
  { axis: 'Sécurité Foncière (ACD)', score: 98, target: 100, benchmark: 75, comment: 'ACD purgé de tout recours, acte notarié consolidé' },
  { axis: 'Cadence Commerciale', score: 88, target: 85, benchmark: 60, comment: '44% vendu avant l\'achèvement du gros œuvre' },
  { axis: 'Rigueur Budgétaire', score: 94, target: 95, benchmark: 70, comment: 'Dépenses à +1.8% du budget prévisionnel (sous tolérance 5%)' },
  { axis: 'Avancement Chantier', score: 92, target: 90, benchmark: 65, comment: 'Gros œuvre à 92%, +4 jours d\'avance sur planning' },
  { axis: 'Agrément APAVE & Qualité', score: 96, target: 95, benchmark: 80, comment: 'Tous PV de contrôle technique APAVE sans réserve bloquante' },
  { axis: 'Satisfaction Diaspora', score: 95, target: 90, benchmark: 72, comment: 'NPS 92/100 lors des bilans de satisfaction acquéreurs diaspora' }
];

export const NOEMA_PRESENTATION_SUMMARY = {
  commercializedLots: 16,
  marketableLots: 36,
  constructionProgressPercent: 68,
  constructionScheduleLeadDays: 4,
  majorWorksProgressPercent: 92,
} as const;
