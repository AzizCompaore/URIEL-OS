import { 
  User, 
  OrganizationUnit, 
  Program, 
  Contact, 
  ClientProject, 
  Asset, 
  Opportunity, 
  PaymentScheduleItem, 
  DocumentItem, 
  ConstructionMilestone, 
  InteractionLog, 
  AuditLog, 
  AttentionItem 
} from '../types';

export const INITIAL_ORGS: OrganizationUnit[] = [
  {
    id: 'org-uriel-groupe',
    code: 'URIEL_GROUPE',
    name: 'Uriel Groupe (Maison Mère)',
    type: 'HOLDING',
    country: 'FR',
    description: 'Holding de tête fondée en 2018 par Mireille Le Bouler. Stratégie globale, investissement et gouvernance du patrimoine diaspora.',
    leadExecutive: 'Mireille Le Bouler'
  },
  {
    id: 'org-immodiaspo',
    code: 'IMMODIASPO',
    name: 'ImmoDiaspo (Pôle Commercial & Accompagnement)',
    type: 'SUBSIDIARY',
    country: 'FR',
    description: 'Pôle d\'excellence dédié à l\'accompagnement immobilier, au financement bancaire et à la sécurisation des acquéreurs de la diaspora.',
    leadExecutive: 'Sophie N\'Diaye'
  },
  {
    id: 'org-uriel-afrique',
    code: 'URIEL_AFRIQUE',
    name: 'Uriel Group Afrique (Maîtrise d\'Ouvrage Abidjan)',
    type: 'SUBSIDIARY',
    country: 'CI',
    description: 'Présence directe en Côte d\'Ivoire : maîtrise d\'ouvrage, suivi de chantier en lien avec APAVE et Labosol, sécurisation foncière.',
    leadExecutive: 'Aziz Compaoré'
  }
];

export const INITIAL_PROGRAMS: Program[] = [
  {
    id: 'prog-noema',
    orgUnitCode: 'URIEL_AFRIQUE',
    name: 'Résidence NOEMA',
    slug: 'residence-noema',
    type: 'REAL_ESTATE',
    status: 'ACTIVE',
    headline: 'Une signature architecturale contemporaine au cœur d\'Angré Djorogobité',
    locationCity: 'Abidjan',
    locationAddress: 'Angré Djorogobité, Cocody, Abidjan (Côte d\'Ivoire)',
    buildingFloors: 'Bâtiment R+7 avec stationnement au rez-de-chaussée',
    builtSurfaceM2: 3250,
    locationCountry: 'CI',
    budgetTargetEur: 3850000,
    budgetTargetXof: 2525434450,
    revenueCollectedEur: 1650000,
    totalAssetsCount: 39,
    marketedVefaCount: 36,
    soldAssetsCount: 16,
    startDate: '2026-07-01',
    deliveryDateTarget: '2029-01-31',
    description: 'Programme résidentiel R+7 d\'exception à Angré Djorogobité (Cocody, Abidjan) de 39 lots au total, dont 36 appartements commercialisés en VEFA par phases (T2 et T3) et 3 lots penthouse conservés par la maîtrise d’ouvrage. Prestations et espaces communs de prestige : stationnement couvert au rez-de-chaussée, hall d’accueil soigné, piscine privée résidents, boîtes aux lettres individuelles, conciergerie diaspora 24h/24, gestion locative à distance et gardiennage permanent 24/7.',
    technicalPartners: [
      'Méniger-Bamba Construction & Immobilier (Promoteur)',
      'URIEL GROUP (Partenaire promoteur & MO)',
      'ImmoDiaspo (Commercialisation & Financement)',
      'BHCI (Partenaire Bancaire VEFA)',
      'APAVE Côte d\'Ivoire (Contrôle Technique)',
      'AGTS (Laboratoire Géotechnique & Sols)',
      'Cabinet Archi Mage (Architectes)',
      'OpenBoxci Design (Architectes)'
    ],
    tags: ['Standing R+7', 'Angré Djorogobité', 'Cocody', 'VEFA', 'T2 & T3', 'Piscine & Parking RDC', 'Partenariat BHCI']
  }
];

// Helper to generate the exact 39 lots of Résidence NOEMA R+7
// 36 appartements commercialisés en VEFA (T2 de 50.01 m² et T3 de 100.10 m² + balcon 4.56 m²)
// + 3 lots Penthouse au R+7 conservés par la maîtrise d'ouvrage
const generateNoemaAssets = (): Asset[] => {
  const assets: Asset[] = [];

  // Étages 1 à 6 : 36 appartements commercialisés en VEFA
  // Répartition par étage : 4 à 5 appartements par étage (Mix T2 et T3)
  // Grille tarifaire officielle issue de la grille officielle https://laresidencenoema.com :
  // - T2 (50.01 m², 0 m² balcon) : 59M FCFA (Lancement) / 65M FCFA (Gros œuvre) / 69M FCFA (Hors d'eau)
  // - T3 (100.10 m² + balcon 4.56 m²) : 109M FCFA (Lancement) / 115M FCFA (Gros œuvre) / 129M FCFA (Hors d'eau)
  
  // Total 19 lots T2 et 17 lots T3 = 36 lots commercialisés en VEFA
  const floorConfig: { floor: number; apts: { num: number; type: 'T2' | 'T3' }[] }[] = [
    { floor: 1, apts: [{ num: 1, type: 'T2' }, { num: 2, type: 'T2' }, { num: 3, type: 'T3' }, { num: 4, type: 'T3' }, { num: 5, type: 'T2' }, { num: 6, type: 'T2' }] },
    { floor: 2, apts: [{ num: 1, type: 'T2' }, { num: 2, type: 'T3' }, { num: 3, type: 'T2' }, { num: 4, type: 'T3' }, { num: 5, type: 'T2' }, { num: 6, type: 'T3' }] },
    { floor: 3, apts: [{ num: 1, type: 'T3' }, { num: 2, type: 'T2' }, { num: 3, type: 'T3' }, { num: 4, type: 'T2' }, { num: 5, type: 'T2' }, { num: 6, type: 'T3' }] },
    { floor: 4, apts: [{ num: 1, type: 'T2' }, { num: 2, type: 'T3' }, { num: 3, type: 'T2' }, { num: 4, type: 'T3' }, { num: 5, type: 'T2' }, { num: 6, type: 'T3' }] },
    { floor: 5, apts: [{ num: 1, type: 'T3' }, { num: 2, type: 'T2' }, { num: 3, type: 'T3' }, { num: 4, type: 'T2' }, { num: 5, type: 'T2' }, { num: 6, type: 'T3' }] },
    { floor: 6, apts: [{ num: 1, type: 'T2' }, { num: 2, type: 'T3' }, { num: 3, type: 'T2' }, { num: 4, type: 'T3' }, { num: 5, type: 'T3' }, { num: 6, type: 'T2' }] }
  ];

  floorConfig.forEach(({ floor, apts }) => {
    // Phases de commercialisation :
    // Étages 1-2 : phase LANCEMENT
    // Étages 3-4 : phase GROS_OEUVRE
    // Étages 5-6 : phase HORS_D_EAU
    const phase: Asset['phase'] = floor <= 2 ? 'LANCEMENT' : floor <= 4 ? 'GROS_OEUVRE' : 'HORS_D_EAU';

    apts.forEach(({ num, type }) => {
      const isT3 = type === 'T3';
      const refCode = `NOEMA-${type}-E0${floor}-0${num}`;

      // Caractéristiques certifiées du site officiel
      const livingAreaM2 = isT3 ? 100.10 : 50.01;
      const terraceAreaM2 = isT3 ? 4.56 : 0; // T2 lot sans balcon, T3 balcon 4.56 m²

      const priceLaunchXof = isT3 ? 109000000 : 59000000;
      const priceGrosOeuvreXof = isT3 ? 115000000 : 65000000;
      const priceHorsDeauXof = isT3 ? 129000000 : 69000000;

      let currentPriceXof = priceLaunchXof;
      if (phase === 'GROS_OEUVRE') currentPriceXof = priceGrosOeuvreXof;
      if (phase === 'HORS_D_EAU') currentPriceXof = priceHorsDeauXof;
      const currentPriceEur = Math.round(currentPriceXof / 655.957);

      // Attribution de statuts réalistes pour les lots VEFA
      let status: Asset['status'] = 'AVAILABLE';
      let reservedContactId: string | undefined = undefined;

      if (floor === 1 && num === 1) {
        status = 'SOLD';
        reservedContactId = 'contact-aicha-kone';
      } else if (floor === 1 && num === 2) {
        status = 'SOLD';
        reservedContactId = 'contact-david-traore';
      } else if (floor === 1 && num === 3) {
        status = 'SOLD';
        reservedContactId = 'contact-serge-kouame';
      } else if (floor === 1 && num === 4) {
        status = 'RESERVED';
        reservedContactId = 'contact-paul-gnanou';
      } else if (floor === 1 && num === 5) {
        status = 'SOLD';
      } else if (floor === 2 && num <= 3) {
        status = 'SOLD';
      } else if (floor === 2 && num === 4) {
        status = 'RESERVED';
      } else if (floor === 2 && num === 5) {
        status = 'OPTIONED';
      } else if (floor === 3 && num <= 2) {
        status = 'SOLD';
      } else if (floor === 3 && num === 3) {
        status = 'RESERVED';
      } else if (floor === 4 && num === 1) {
        status = 'SOLD';
      } else if (floor === 4 && num === 2) {
        status = 'OPTIONED';
      } else if (floor === 5 && num === 1) {
        status = 'SOLD';
      } else if (floor === 6 && num === 1) {
        status = 'SOLD';
      }

      const isFounderAdvantage = (floor === 1 && num <= 3);

      assets.push({
        id: `noema-${type.toLowerCase()}-f${floor}-${num}`,
        programId: 'prog-noema',
        referenceCode: refCode,
        building: 'Résidence NOEMA - R+7',
        floor,
        floorLabel: `${floor}${floor === 1 ? 'er' : 'ème'} étage`,
        typology: type,
        livingAreaM2,
        terraceAreaM2,
        phase,
        priceXof: currentPriceXof,
        priceEur: currentPriceEur,
        priceLaunchXof,
        priceGrosOeuvreXof,
        priceHorsDeauXof,
        status,
        orientation: num % 2 === 1 ? 'Est - Angré Djorogobité' : 'Ouest - Vue dégagée Cocody',
        parkingIncluded: true,
        reservedByContactId: reservedContactId,
        features: [
          isT3 ? 'Séjour + coin repas spacieux' : 'Séjour lumineux + coin repas',
          isT3 ? '2 chambres avec salle d\'eau privative' : '1 chambre avec salle d\'eau',
          isT3 ? 'Balcon privatif de 4,56 m²' : 'Lot optimisé sans balcon (50,01 m²)',
          'Cuisine aménagée & buanderie',
          'Dégagement & toilettes visiteurs',
          'Stationnement réservé au RDC',
          'Accès piscine privée & conciergerie 24/7',
          ...(isFounderAdvantage ? ['👑 PRIVILÈGE FONDATEURS : Frais de notaire offerts'] : [])
        ]
      });
    });
  });

  // Étage 7 (R+7 PENTHOUSE) : 3 lots Penthouse conservés par la maîtrise d’ouvrage
  assets.push({
    id: 'noema-ph-01',
    programId: 'prog-noema',
    referenceCode: 'NOEMA-PH-01',
    building: 'Résidence NOEMA - R+7',
    floor: 7,
    floorLabel: 'R+7 Penthouse Sommet',
    typology: 'PENTHOUSE',
    livingAreaM2: 215,
    terraceAreaM2: 55,
    phase: 'LANCEMENT',
    priceXof: 235000000,
    priceEur: 358255,
    priceLaunchXof: 235000000,
    priceGrosOeuvreXof: 250000000,
    priceHorsDeauXof: 270000000,
    status: 'BLOCKED',
    orientation: 'Triple orientation Est-Sud-Ouest (Vue panoramique Cocody)',
    parkingIncluded: true,
    features: [
      'Lot conservé par la maîtrise d’ouvrage (Méniger-Bamba / Uriel)',
      'Terrasse rooftop panoramique',
      'Accès ascenseur privatif sécurisé',
      'Double stationnement au RDC'
    ]
  });

  assets.push({
    id: 'noema-ph-02',
    programId: 'prog-noema',
    referenceCode: 'NOEMA-PH-02',
    building: 'Résidence NOEMA - R+7',
    floor: 7,
    floorLabel: 'R+7 Penthouse Sommet',
    typology: 'PENTHOUSE',
    livingAreaM2: 205,
    terraceAreaM2: 48,
    phase: 'LANCEMENT',
    priceXof: 225000000,
    priceEur: 343009,
    priceLaunchXof: 225000000,
    priceGrosOeuvreXof: 240000000,
    priceHorsDeauXof: 260000000,
    status: 'BLOCKED',
    orientation: 'Plein Sud - Vue Lagune & Coucher de Soleil',
    parkingIncluded: true,
    features: [
      'Lot conservé par la maîtrise d’ouvrage (Méniger-Bamba / Uriel)',
      'Terrasse rooftop privative',
      'Suite parentale de maître',
      'Double stationnement au RDC'
    ]
  });

  assets.push({
    id: 'noema-ph-03',
    programId: 'prog-noema',
    referenceCode: 'NOEMA-PH-03',
    building: 'Résidence NOEMA - R+7',
    floor: 7,
    floorLabel: 'R+7 Penthouse Sommet',
    typology: 'PENTHOUSE',
    livingAreaM2: 198,
    terraceAreaM2: 42,
    phase: 'LANCEMENT',
    priceXof: 215000000,
    priceEur: 327765,
    priceLaunchXof: 215000000,
    priceGrosOeuvreXof: 230000000,
    priceHorsDeauXof: 250000000,
    status: 'BLOCKED',
    orientation: 'Est & Nord - Vue Angré Djorogobité',
    parkingIncluded: true,
    features: [
      'Lot conservé par la maîtrise d’ouvrage (Méniger-Bamba / Uriel)',
      'Terrasse dînatoire privative',
      'Double stationnement au RDC'
    ]
  });

  return assets;
};

// 39 lots au total : 36 appartements commercialisés en VEFA et 3 penthouses conservés MO.
export const INITIAL_ASSETS: Asset[] = generateNoemaAssets();

export const INITIAL_CONTACTS: Contact[] = [
  {
    id: 'contact-aicha-kone',
    firstName: 'Aïcha',
    lastName: 'Koné',
    email: 'aicha.kone@gmail.com',
    phone: '+33 6 45 89 12 34',
    whatsappPhone: '+33 6 45 89 12 34',
    residenceCountry: 'FR',
    residenceCity: 'Paris',
    types: ['CLIENT', 'INVESTOR'],
    kycStatus: 'VERIFIED',
    leadScore: 98,
    source: 'SAISIE_MANUELLE_CRM',
    campaign: 'fondateurs_noema',
    medium: 'direct',
    assignedAgentId: 'user-kevin',
    budgetMinEur: 85000,
    budgetMaxEur: 110000,
    notes: 'Directrice financière à La Défense. Acquéreuse du Lot NOEMA-A101 (T2 50m² à 59M FCFA). Bénéficie du Privilège Fondateurs avec frais de notaire offerts.',
    createdAt: '2026-06-15T10:00:00Z',
    lastContactedAt: '2026-10-02T14:30:00Z'
  },
  {
    id: 'contact-david-traore',
    firstName: 'David',
    lastName: 'Traoré',
    email: 'david.traore@ingenierie-paris.fr',
    phone: '+33 7 89 45 61 23',
    whatsappPhone: '+33 7 89 45 61 23',
    residenceCountry: 'FR',
    residenceCity: 'Lyon',
    types: ['CLIENT', 'INVESTOR'],
    kycStatus: 'VERIFIED',
    leadScore: 95,
    source: 'SAISIE_MANUELLE_CRM',
    assignedAgentId: 'user-sophie',
    budgetMinEur: 60000,
    budgetMaxEur: 95000,
    notes: 'Ingénieur télécom à Lyon. Acquéreur du Lot NOEMA-A102 (T2 50m² à 59M FCFA). VEFA signée, appel de fonds fondations payé.',
    createdAt: '2026-06-18T14:00:00Z',
    lastContactedAt: '2026-09-28T16:00:00Z'
  },
  {
    id: 'contact-serge-kouame',
    firstName: 'Serge',
    lastName: 'Kouamé',
    email: 's.kouame@invest-consulting.com',
    phone: '+32 4 72 34 56 78',
    whatsappPhone: '+32 4 72 34 56 78',
    residenceCountry: 'BE',
    residenceCity: 'Bruxelles',
    types: ['CLIENT', 'INVESTOR'],
    kycStatus: 'VERIFIED',
    leadScore: 92,
    source: 'WHATSAPP',
    assignedAgentId: 'user-kevin',
    budgetMinEur: 160000,
    budgetMaxEur: 180000,
    notes: 'Consultant international résidant à Bruxelles. Acquéreur du Lot NOEMA-A103 (T3 100m² à 109M FCFA). Recherche un rendement locatif meublé supérieur à 9% net.',
    createdAt: '2026-07-02T11:00:00Z',
    lastContactedAt: '2026-10-04T09:15:00Z'
  },
  {
    id: 'contact-paul-gnanou',
    firstName: 'Paul',
    lastName: 'Gnanou',
    email: 'paul.gnanou@logistique-inter.com',
    phone: '+1 202 555 0192',
    whatsappPhone: '+1 202 555 0192',
    residenceCountry: 'US',
    residenceCity: 'Washington DC',
    types: ['PROSPECT', 'INVESTOR'],
    kycStatus: 'PENDING_REVIEW',
    leadScore: 84,
    source: 'WHATSAPP',
    assignedAgentId: 'user-aziz',
    budgetMinEur: 100000,
    budgetMaxEur: 175000,
    notes: 'Cadre dans une organisation multilatérale à Washington. En cours de finalisation sur un T3 (NOEMA-A104).',
    createdAt: '2026-08-10T16:00:00Z',
    lastContactedAt: '2026-10-06T18:00:00Z'
  },
  {
    id: 'contact-fatima-bamba',
    firstName: 'Fatima',
    lastName: 'Bamba',
    email: 'f.bamba@clinique-abidjan.ci',
    phone: '+225 07 44 55 66 77',
    whatsappPhone: '+225 07 44 55 66 77',
    residenceCountry: 'CI',
    residenceCity: 'Abidjan',
    types: ['CLIENT', 'INVESTOR'],
    kycStatus: 'VERIFIED',
    leadScore: 96,
    source: 'DIRECT_CALL',
    assignedAgentId: 'user-sophie',
    budgetMinEur: 320000,
    budgetMaxEur: 380000,
    notes: 'Médecin spécialiste à Abidjan. Acquéreuse du Penthouse Royal NOEMA-PH-01 au R+7 (245 000 000 FCFA).',
    createdAt: '2026-07-20T10:00:00Z',
    lastContactedAt: '2026-10-05T11:00:00Z'
  }
];

export const INITIAL_CLIENT_PROJECTS: ClientProject[] = [
  {
    id: 'proj-aicha-01',
    referenceNumber: 'EXP-NOEMA-2026-001',
    contactId: 'contact-aicha-kone',
    programId: 'prog-noema',
    title: 'Acquisition VEFA T2 NOEMA E01-01 (50,01 m²)',
    archetype: 'RENTIER',
    currentStep: 6, // Acquérir / Réaliser
    status: 'CONTRACTING',
    totalBudgetEur: 89945,
    equityContributionEur: 27000,
    bankFinancingEur: 62945,
    assignedManagerId: 'user-kevin',
    selectedAssetId: 'noema-t2-f1-1',
    notes: 'Contrat préliminaire signé. Compte séquestre notarial chez Maître Fatou Diallo. Frais de notaire offerts (Offre Fondateurs). Partenariat BHCI VEFA.',
    createdAt: '2026-06-20T10:00:00Z',
    targetDeliveryDate: '2029-01-31'
  },
  {
    id: 'proj-david-01',
    referenceNumber: 'EXP-NOEMA-2026-002',
    contactId: 'contact-david-traore',
    programId: 'prog-noema',
    title: 'Acquisition VEFA T2 NOEMA E01-02 (50,01 m²)',
    archetype: 'RENTIER',
    currentStep: 7, // Suivi de Chantier
    status: 'CONSTRUCTION',
    totalBudgetEur: 89945,
    equityContributionEur: 35000,
    bankFinancingEur: 54945,
    assignedManagerId: 'user-sophie',
    selectedAssetId: 'noema-t2-f1-2',
    notes: 'Tranche fondations spéciales en cours (avancement 70%). Prochaine tranche : élévation gros œuvre R+7.',
    createdAt: '2026-06-25T11:00:00Z',
    targetDeliveryDate: '2029-01-31'
  },
  {
    id: 'proj-serge-01',
    referenceNumber: 'EXP-NOEMA-2026-003',
    contactId: 'contact-serge-kouame',
    programId: 'prog-noema',
    title: 'Acquisition VEFA T3 NOEMA E01-03 (100,10 m²)',
    archetype: 'RENTIER',
    currentStep: 6,
    status: 'CONTRACTING',
    totalBudgetEur: 166169,
    equityContributionEur: 50000,
    bankFinancingEur: 116169,
    assignedManagerId: 'user-kevin',
    selectedAssetId: 'noema-t3-f1-3',
    notes: 'Dossier financement validé avec la BHCI (partenaire bancaire VEFA officiel). Acte authentique en cours de formalisation notariée.',
    createdAt: '2026-07-05T14:00:00Z',
    targetDeliveryDate: '2029-01-31'
  }
];

export const INITIAL_OPPORTUNITIES: Opportunity[] = [
  {
    id: 'opp-01',
    title: 'Acquisition T2 NOEMA E01-01 — Aïcha Koné',
    contactId: 'contact-aicha-kone',
    projectId: 'proj-aicha-01',
    programId: 'prog-noema',
    assetId: 'noema-t2-f1-1',
    stage: 'RESERVATION_SIGNEE',
    amountEur: 89945,
    probabilityPct: 90,
    assignedUserId: 'user-kevin',
    expectedCloseDate: '2026-10-25',
    source: 'SAISIE_MANUELLE_CRM',
    createdAt: '2026-06-20T10:00:00Z',
    updatedAt: '2026-10-02T15:00:00Z'
  },
  {
    id: 'opp-02',
    title: 'Vente T2 NOEMA E01-02 — David Traoré',
    contactId: 'contact-david-traore',
    projectId: 'proj-david-01',
    programId: 'prog-noema',
    assetId: 'noema-t2-f1-2',
    stage: 'ACTE_NOTARIE',
    amountEur: 89945,
    probabilityPct: 100,
    assignedUserId: 'user-sophie',
    expectedCloseDate: '2026-09-30',
    source: 'SAISIE_MANUELLE_CRM',
    createdAt: '2026-06-25T11:00:00Z',
    updatedAt: '2026-09-30T17:00:00Z'
  },
  {
    id: 'opp-03',
    title: 'Contrat VEFA T3 NOEMA E01-03 — Serge Kouamé',
    contactId: 'contact-serge-kouame',
    projectId: 'proj-serge-01',
    programId: 'prog-noema',
    assetId: 'noema-t3-f1-3',
    stage: 'RESERVATION_SIGNEE',
    amountEur: 166169,
    probabilityPct: 85,
    assignedUserId: 'user-kevin',
    expectedCloseDate: '2026-11-10',
    source: 'WHATSAPP',
    createdAt: '2026-07-05T14:00:00Z',
    updatedAt: '2026-10-04T09:30:00Z'
  },
  {
    id: 'opp-04',
    title: 'Réservation Penthouse NOEMA-PH-01 — Fatima Bamba',
    contactId: 'contact-fatima-bamba',
    programId: 'prog-noema',
    assetId: 'noema-ph-01',
    stage: 'ACTE_NOTARIE',
    amountEur: 358255,
    probabilityPct: 100,
    assignedUserId: 'user-sophie',
    expectedCloseDate: '2026-10-01',
    source: 'DIRECT_CALL',
    createdAt: '2026-07-20T10:00:00Z',
    updatedAt: '2026-10-05T11:30:00Z'
  },
  {
    id: 'opp-05',
    title: 'Réservation T3 NOEMA E01-04 — Paul Gnanou',
    contactId: 'contact-paul-gnanou',
    programId: 'prog-noema',
    assetId: 'noema-t3-f1-4',
    stage: 'NEGOCIATION',
    amountEur: 166169,
    probabilityPct: 65,
    assignedUserId: 'user-aziz',
    expectedCloseDate: '2026-11-15',
    source: 'WHATSAPP',
    createdAt: '2026-08-10T16:00:00Z',
    updatedAt: '2026-10-06T18:00:00Z'
  }
];

export const INITIAL_PAYMENT_SCHEDULES: PaymentScheduleItem[] = [
  {
    id: 'pay-01',
    projectId: 'proj-aicha-01',
    contactId: 'contact-aicha-kone',
    label: '1. Dépôt de garantie réservation (5%)',
    percentage: 5,
    amountEur: 4497,
    amountXof: 2950000,
    dueDate: '2026-07-15',
    status: 'PAID',
    paidAmountEur: 4497,
    paidDate: '2026-07-12T10:00:00Z',
    paymentMethod: 'Virement bancaire compte séquestre notaire',
    receiptNumber: 'QUITTANCE-NOEMA-2026-01'
  },
  {
    id: 'pay-02',
    projectId: 'proj-aicha-01',
    contactId: 'contact-aicha-kone',
    label: '2. Achèvement des fondations spéciales (20%)',
    percentage: 20,
    amountEur: 17989,
    amountXof: 11800000,
    dueDate: '2026-10-30',
    status: 'PENDING',
    paidAmountEur: 0,
    paymentMethod: 'Compte séquestre notarial Maître Diallo'
  },
  {
    id: 'pay-03',
    projectId: 'proj-david-01',
    contactId: 'contact-david-traore',
    label: '1. Dépôt de garantie réservation (5%)',
    percentage: 5,
    amountEur: 4497,
    amountXof: 2950000,
    dueDate: '2026-07-05',
    status: 'PAID',
    paidAmountEur: 4497,
    paidDate: '2026-07-02T14:00:00Z',
    paymentMethod: 'Virement international',
    receiptNumber: 'QUITTANCE-NOEMA-2026-02'
  },
  {
    id: 'pay-04',
    projectId: 'proj-david-01',
    contactId: 'contact-david-traore',
    label: '2. Achèvement des fondations spéciales (20%)',
    percentage: 20,
    amountEur: 17989,
    amountXof: 11800000,
    dueDate: '2026-10-15',
    status: 'PAID',
    paidAmountEur: 17989,
    paidDate: '2026-10-08T11:00:00Z',
    paymentMethod: 'Virement compte séquestre',
    receiptNumber: 'QUITTANCE-NOEMA-2026-03'
  }
];

export const INITIAL_DOCUMENTS: DocumentItem[] = [
  {
    id: 'doc-01',
    title: 'ACD Notarié - Titre Foncier Résidence NOEMA (Angré Djorogobité)',
    category: 'ACTE_NOTARIE_ACD',
    fileName: 'ACD_NOEMA_Angre_Djorogobite_Conservation_Fonciere.pdf',
    fileSize: '5.2 Mo',
    programId: 'prog-noema',
    uploadedAt: '2024-02-10T11:00:00Z',
    uploadedBy: 'Maître Fatou Diallo',
    verificationStatus: 'VALIDE_CONFORME',
    verifiedBy: 'Maître Fatou Diallo',
    notes: 'Arrêté de Concession Définitive (ACD) officiel publié et purgé de tout recours pour la parcelle de la Résidence NOEMA.'
  },
  {
    id: 'doc-02',
    title: 'Permis de Construire Officiel Bâtiment R+7 Angré Djorogobité',
    category: 'ACTE_NOTARIE_ACD',
    fileName: 'Permis_Construire_R7_Noema_Ministere_Construction.pdf',
    fileSize: '8.4 Mo',
    programId: 'prog-noema',
    uploadedAt: '2024-05-12T09:00:00Z',
    uploadedBy: 'Aziz Compaoré',
    verificationStatus: 'VALIDE_CONFORME',
    verifiedBy: 'Mireille Le Bouler',
    notes: 'Autorisation ministérielle de construire pour l\'immeuble R+7 de 39 lots (36 en VEFA + 3 conservés par la maîtrise d\'ouvrage).'
  },
  {
    id: 'doc-03',
    title: 'Rapport Géotechnique & Étude de Sol - AGTS Côte d\'Ivoire',
    category: 'PV_CONTROLE_CHANTIER',
    fileName: 'Rapport_Geotechnique_AGTS_Noema_Angre.pdf',
    fileSize: '4.8 Mo',
    programId: 'prog-noema',
    uploadedAt: '2024-04-18T14:00:00Z',
    uploadedBy: 'Aziz Compaoré',
    verificationStatus: 'VALIDE_CONFORME',
    verifiedBy: 'Aziz Compaoré',
    notes: 'Validation des sondages et dimensionnement des pieux forés en béton armé par AGTS.'
  },
  {
    id: 'doc-04',
    title: 'PV de Contrôle Technique & Sécurité - APAVE Côte d\'Ivoire',
    category: 'PV_CONTROLE_CHANTIER',
    fileName: 'PV_Controle_APAVE_Fondations_R7_Sept2026.pdf',
    fileSize: '6.7 Mo',
    programId: 'prog-noema',
    uploadedAt: '2026-09-20T10:00:00Z',
    uploadedBy: 'Aziz Compaoré',
    verificationStatus: 'VALIDE_CONFORME',
    verifiedBy: 'Aziz Compaoré',
    notes: 'Contrôle technique APAVE : conformité structurelle des fondations profondes et respect des normes parasismiques.'
  },
  {
    id: 'doc-05',
    title: 'Accord de Partenariat VEFA - BHCI (Banque de l\'Habitat)',
    category: 'ATTESTATION_FINANCIERE',
    fileName: 'Convention_Partenariat_VEFA_BHCI_Noema.pdf',
    fileSize: '3.9 Mo',
    programId: 'prog-noema',
    uploadedAt: '2026-06-10T15:00:00Z',
    uploadedBy: 'Marcel Koffi',
    verificationStatus: 'VALIDE_CONFORME',
    verifiedBy: 'Mireille Le Bouler',
    notes: 'Partenariat bancaire VEFA officiel avec la BHCI. Prêt acquéreur diaspora avec taux indicatif de 8% et durée adaptée.'
  }
];

export const INITIAL_CONSTRUCTION_MILESTONES: ConstructionMilestone[] = [
  {
    id: 'milestone-01',
    programId: 'prog-noema',
    title: 'Études géotechniques, permis & Fondations spéciales',
    stepNumber: 1,
    category: 'FONDATIONS',
    progressPercentage: 70,
    status: 'EN_COURS',
    targetDate: '2026-12-31',
    technicalInspector: 'APAVE Côte d\'Ivoire & AGTS',
    photos: [
      {
        url: 'https://laresidencenoema.com/images/Photo%20actuelle%20du%20chantier.jpeg',
        caption: 'Chantier réel de la Résidence NOEMA à Angré Djorogobité Abidjan — Réalisation des pieux forés',
        date: '2026-10-01'
      }
    ],
    comments: 'Validation des sondages de sol, obtention intégrale du Permis de Construire officiel et réalisation des pieux forés en béton armé. Avancement conforme à 70%.'
  },
  {
    id: 'milestone-02',
    programId: 'prog-noema',
    title: 'Élévation de la structure Gros Œuvre (R+7)',
    stepNumber: 2,
    category: 'GROS_OEUVRE',
    progressPercentage: 0,
    status: 'A_VENIR',
    targetDate: '2027-10-31',
    technicalInspector: 'APAVE & Cabinet Archi Mage',
    photos: [],
    comments: 'Coulage des dalles et poteaux jusqu\'au 8ème niveau. Respect strict des normes parasismiques et contrôles hebdomadaires de laboratoire agréé.'
  },
  {
    id: 'milestone-03',
    programId: 'prog-noema',
    title: 'Maçonnerie, Cloisons & Réseaux techniques',
    stepNumber: 3,
    category: 'SECOND_OEUVRE',
    progressPercentage: 0,
    status: 'A_VENIR',
    targetDate: '2028-04-30',
    technicalInspector: 'APAVE',
    photos: [],
    comments: 'Pose des briques, gainage électrique, plomberie multicouche, pré-câblage fibre optique et climatisation.'
  },
  {
    id: 'milestone-04',
    programId: 'prog-noema',
    title: 'Façades épurées, Menuiseries & Finitions',
    stepNumber: 4,
    category: 'SECOND_OEUVRE',
    progressPercentage: 0,
    status: 'A_VENIR',
    targetDate: '2028-10-31',
    technicalInspector: 'APAVE & OpenBoxci Design',
    photos: [],
    comments: 'Enduits extérieurs étanches haute durabilité, baies vitrées aluminium double vitrage et finitions premium haut de gamme.'
  },
  {
    id: 'milestone-05',
    programId: 'prog-noema',
    title: 'Finitions intérieures & Livraison prévisionnelle',
    stepNumber: 5,
    category: 'FINITIONS',
    progressPercentage: 0,
    status: 'A_VENIR',
    targetDate: '2029-01-31',
    technicalInspector: 'APAVE & Méniger-Bamba (MBCI)',
    photos: [],
    comments: 'Carrelages grand format, sanitaires suspendus, menuiseries intérieures, essais d\'équipements et remise solennelle des clés aux acquéreurs (Livraison Janvier 2029).'
  }
];

export const INITIAL_INTERACTIONS: InteractionLog[] = [
  {
    id: 'inter-01',
    contactId: 'contact-aicha-kone',
    type: 'WHATSAPP',
    summary: 'Point sur l\'offre Fondateurs et remise du contrat VEFA',
    details: 'Mme Koné a confirmé le virement du dépôt de garantie (5%) sur le compte séquestre notarial. Confirmation de la prise en charge des frais de notaire offerts aux 3 premiers acquéreurs.',
    authorName: 'Kévin M\'Bahia',
    createdAt: '2026-10-02T14:30:00Z'
  },
  {
    id: 'inter-02',
    contactId: 'contact-david-traore',
    type: 'CALL',
    summary: 'Notification d\'achèvement des fondations et appel de fonds 20%',
    details: 'M. Traoré a reçu le PV APAVE et les photos du chantier. Règlement de l\'échéance 20% effectué.',
    authorName: 'Sophie N\'Diaye',
    createdAt: '2026-09-28T16:00:00Z'
  }
];

export const INITIAL_ATTENTION_ITEMS: AttentionItem[] = [
  {
    id: 'att-01',
    priority: 'HAUTE',
    category: 'COMMERCIAL',
    title: 'Offre Fondateurs NOEMA : 1 place restante sur les 3 premiers acquéreurs',
    description: 'Les lots A101 et A102 ont validé leur contrat avec frais de notaire offerts. Il ne reste qu\'un seul lot éligible à cette offre d\'ouverture.',
    actionLabel: 'Proposer l\'offre au prospect le plus chaud',
    targetModule: 'crm',
    targetId: 'opp-03',
    createdAt: '2026-10-07T08:00:00Z'
  },
  {
    id: 'att-02',
    priority: 'MOYENNE',
    category: 'CHANTIER',
    title: 'Visite de contrôle technique APAVE — Dalle R+5',
    description: 'Inspection des fers à béton et résistance des poutres R+5 par l\'ingénieur APAVE Côte d\'Ivoire.',
    actionLabel: 'Consulter le journal de chantier',
    targetModule: 'operations',
    targetId: 'milestone-03',
    createdAt: '2026-10-08T09:30:00Z'
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'audit-01',
    timestamp: '2026-10-08T11:00:00Z',
    userName: 'Mireille Le Bouler',
    userRole: 'Présidente & Fondatrice',
    action: 'CREATE',
    entityType: 'Program',
    entityId: 'prog-noema',
    description: 'Validation de la maquette financière et de la commercialisation de la Résidence NOEMA R+7 (Cocody-Angré).'
  },
  {
    id: 'audit-02',
    timestamp: '2026-10-08T14:30:00Z',
    userName: 'Kévin M\'Bahia',
    userRole: 'Conseiller Clientèle Diaspora',
    action: 'STAGE_CHANGE',
    entityType: 'Opportunity',
    entityId: 'opp-01',
    description: 'Signature du contrat préliminaire de réservation pour le lot NOEMA-A101 (T2 50m² à 59M FCFA).',
    previousValue: 'NEGOCIATION',
    newValue: 'RESERVATION_SIGNEE'
  }
];
