import React, { useEffect, useState } from 'react';
import { 
  KeyRound, 
  Building2, 
  Maximize2,
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  Search,
  Filter,
  X,
  UserCheck,
  Tag,
  ShieldCheck,
  MapPin,
  Layers,
  ArrowRight
} from 'lucide-react';
import { Asset, Contact, Program, AssetTypology, AssetStatus, AssetCommercialPhase } from '../../types';
import { formatCurrencyEur, formatCurrencyXof } from '../../utils/formatters';

interface AssetsViewProps {
  assets: Asset[];
  contacts: Contact[];
  programs?: Program[];
  canViewAssets: boolean;
  onReserveAsset?: (assetId: string, contactId: string) => void;
  onAddAsset?: (asset: Asset) => Promise<Asset>;
  onUpdateAsset?: (asset: Asset) => Promise<Asset>;
  onDeleteAsset?: (assetId: string) => void;
  onSelectContact: (contactId: string) => void;
}

export const AssetsView: React.FC<AssetsViewProps> = ({
  assets,
  contacts,
  programs = [],
  canViewAssets,
  onReserveAsset,
  onAddAsset,
  onUpdateAsset,
  onDeleteAsset,
  onSelectContact
}) => {
  const figuresVisible = canViewAssets;
  const [programFilter, setProgramFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [typologyFilter, setTypologyFilter] = useState<string>('ALL');
  const [floorFilter, setFloorFilter] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(assets[0] || null);

  useEffect(() => {
    setSelectedAsset(current => assets.find(asset => asset.id === current?.id) || assets[0] || null);
  }, [assets]);
  
  // Modals state
  const [showReserveModal, setShowReserveModal] = useState(false);
  const [reserveContactId, setReserveContactId] = useState<string>(contacts[0]?.id || '');
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  // Form State for CRUD
  const [formData, setFormData] = useState<{
    programId: string;
    referenceCode: string;
    building: string;
    floor: number | '';
    typology: AssetTypology | '';
    livingAreaM2: number | '';
    terraceAreaM2: number | '';
    phase: AssetCommercialPhase | '';
    priceLaunchXof: number | '';
    priceGrosOeuvreXof: number | '';
    priceHorsDeauXof: number | '';
    status: AssetStatus | '';
    orientation: string;
    parkingIncluded: boolean;
    features: string;
    reservedByContactId: string;
  }>({
    programId: '',
    referenceCode: '',
    building: '',
    floor: '',
    typology: '',
    livingAreaM2: '',
    terraceAreaM2: '',
    phase: '',
    priceLaunchXof: '',
    priceGrosOeuvreXof: '',
    priceHorsDeauXof: '',
    status: '',
    orientation: '',
    parkingIncluded: false,
    features: '',
    reservedByContactId: ''
  });
  const [formError, setFormError] = useState('');

  const handleOpenAdd = () => {
    setEditingAsset(null);
    setFormData({
      programId: '',
      referenceCode: '',
      building: '',
      floor: '',
      typology: '',
      livingAreaM2: '',
      terraceAreaM2: '',
      phase: '',
      priceLaunchXof: '',
      priceGrosOeuvreXof: '',
      priceHorsDeauXof: '',
      status: '',
      orientation: '',
      parkingIncluded: false,
      features: '',
      reservedByContactId: ''
    });
    setFormError('');
    setShowAddEditModal(true);
  };

  const handleOpenEdit = (asset: Asset) => {
    setEditingAsset(asset);
    setFormData({
      programId: asset.programId,
      referenceCode: asset.referenceCode,
      building: asset.building,
      floor: asset.floor,
      typology: asset.typology,
      livingAreaM2: asset.livingAreaM2,
      terraceAreaM2: asset.terraceAreaM2,
      phase: asset.phase,
      priceLaunchXof: asset.priceLaunchXof,
      priceGrosOeuvreXof: asset.priceGrosOeuvreXof,
      priceHorsDeauXof: asset.priceHorsDeauXof,
      status: asset.status,
      orientation: asset.orientation,
      parkingIncluded: asset.parkingIncluded,
      features: asset.features.join(', '),
      reservedByContactId: asset.reservedByContactId || ''
    });
    setFormError('');
    setShowAddEditModal(true);
  };

  const handleSaveAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.programId || !formData.referenceCode.trim() || !formData.building.trim()
      || formData.floor === '' || !formData.typology || formData.livingAreaM2 === ''
      || formData.terraceAreaM2 === '' || !formData.phase || !formData.status) {
      setFormError('Renseignez les champs obligatoires avant d’enregistrer le lot.');
      return;
    }

    let activePriceXof = formData.priceLaunchXof;
    if (formData.phase === 'GROS_OEUVRE') activePriceXof = formData.priceGrosOeuvreXof;
    if (formData.phase === 'HORS_D_EAU') activePriceXof = formData.priceHorsDeauXof;
    if (activePriceXof === '') {
      setFormError('Saisissez le prix correspondant à la phase commerciale active.');
      return;
    }
    const activePrice = Number(activePriceXof);
    const activePriceEur = Math.round(activePrice / 655.957);

    const assetPayload: Asset = {
      id: editingAsset ? editingAsset.id : '',
      programId: formData.programId,
      referenceCode: formData.referenceCode,
      building: formData.building.trim(),
      floor: Number(formData.floor),
      floorLabel: formData.floor === 0 ? 'RDC' : `R+${formData.floor}`,
      typology: formData.typology,
      livingAreaM2: Number(formData.livingAreaM2),
      terraceAreaM2: Number(formData.terraceAreaM2),
      phase: formData.phase,
      priceXof: activePrice,
      priceEur: activePriceEur,
      priceLaunchXof: Number(formData.priceLaunchXof || 0),
      priceGrosOeuvreXof: Number(formData.priceGrosOeuvreXof || 0),
      priceHorsDeauXof: Number(formData.priceHorsDeauXof || 0),
      status: formData.status,
      orientation: formData.orientation,
      parkingIncluded: formData.parkingIncluded,
      features: formData.features.split(',').map(f => f.trim()).filter(Boolean),
      reservedByContactId: formData.reservedByContactId || undefined
    };

    setFormError('');
    try {
      const saved = editingAsset
        ? await onUpdateAsset?.(assetPayload)
        : await onAddAsset?.(assetPayload);
      if (saved) {
        setSelectedAsset(saved);
        setShowAddEditModal(false);
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'L’enregistrement du lot a échoué.');
    }
  };

  const handleDelete = (assetId: string) => {
    if (onDeleteAsset) {
      onDeleteAsset(assetId);
      if (selectedAsset?.id === assetId) {
        setSelectedAsset(assets.find(a => a.id !== assetId) || null);
      }
    }
    setShowDeleteConfirm(null);
  };

  const handleConfirmReservation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset || !reserveContactId || !onReserveAsset) return;
    onReserveAsset(selectedAsset.id, reserveContactId);
    setShowReserveModal(false);
  };

  const filteredAssets = assets.filter(a => {
    const matchesProgram = programFilter === 'ALL' || a.programId === programFilter;
    const matchesStatus = statusFilter === 'ALL' || a.status === statusFilter;
    const matchesTypology = typologyFilter === 'ALL' || a.typology === typologyFilter;
    const matchesFloor = floorFilter === 'ALL' || String(a.floor) === floorFilter;
    const matchesSearch = search === '' || 
      a.referenceCode.toLowerCase().includes(search.toLowerCase()) ||
      a.features.some(f => f.toLowerCase().includes(search.toLowerCase()));
    return matchesProgram && matchesStatus && matchesTypology && matchesFloor && matchesSearch;
  });

  const availableCount = assets.filter(a => a.status === 'AVAILABLE').length;
  const optionedCount = assets.filter(a => a.status === 'OPTIONED').length;
  const reservedCount = assets.filter(a => a.status === 'RESERVED').length;
  const soldCount = assets.filter(a => a.status === 'SOLD').length;

  const reservedContact = contacts.find(c => c.id === selectedAsset?.reservedByContactId);

  if (!canViewAssets) {
    return (
      <div className="max-w-2xl mx-auto mt-12 p-8 rounded-3xl bg-white border border-black/[0.06] text-center shadow-2xs">
        <KeyRound className="w-8 h-8 mx-auto text-[#c5a880]" />
        <h1 className="mt-3 text-lg font-bold text-[#1d1d1f]">Accès à l’inventaire des lots</h1>
        <p className="mt-2 text-sm text-[#86868b]">
          Pour consulter les lots, demandez la permission « Lots et prix » à l’administratrice ou déverrouillez les chiffres clés si votre compte y est autorisé.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      <div className="bg-white p-6 rounded-3xl border border-black/[0.06] shadow-[0_2px_16px_rgba(0,0,0,0.03)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-[#9a7b4f]">
            <Building2 className="w-4 h-4 text-[#c5a880]" />
            <span>Programmes & foncier · Inventaire</span>
          </div>
          <h1 className="text-2xl font-bold text-[#1d1d1f] tracking-tight mt-1">
            Inventaire des lots
          </h1>
          <p className="text-xs text-[#86868b] mt-1 max-w-2xl leading-relaxed">
            Gérez les lots rattachés aux programmes créés dans l’application.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          {onAddAsset && (
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2.5 rounded-full bg-[#1d1d1f] hover:bg-black text-white text-xs font-semibold flex items-center space-x-2 shadow-xs transition-all"
            >
              <Plus className="w-4 h-4 text-[#c5a880]" />
              <span>Nouveau Lot</span>
            </button>
          )}
        </div>
      </div>

      {/* Inventory KPI Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-white border border-black/[0.06] shadow-2xs">
          <div className="text-[11px] text-[#86868b] font-medium">Disponibles à la vente</div>
          <div className="text-xl font-bold text-emerald-700 mt-0.5 tabular-nums">{availableCount} Lots</div>
          <div className="text-[10px] text-[#86868b]">Prêts pour contrat VEFA</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-black/[0.06] shadow-2xs">
          <div className="text-[11px] text-[#86868b] font-medium">Sous Option Commerciale</div>
          <div className="text-xl font-bold text-amber-700 mt-0.5 tabular-nums">{optionedCount} Lots</div>
          <div className="text-[10px] text-[#86868b]">Étude solvabilité en cours</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-black/[0.06] shadow-2xs">
          <div className="text-[11px] text-[#86868b] font-medium">Réservations Signées</div>
          <div className="text-xl font-bold text-blue-700 mt-0.5 tabular-nums">{reservedCount} Lots</div>
          <div className="text-[10px] text-[#86868b]">Contrats préliminaires signés</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-black/[0.06] shadow-2xs">
          <div className="text-[11px] text-[#86868b] font-medium">Ventes Fermes & Actées</div>
          <div className="text-xl font-bold text-purple-700 mt-0.5 tabular-nums">{soldCount} Lots</div>
          <div className="text-[10px] text-[#86868b]">Séquestre notarié débloqué</div>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white p-3.5 rounded-2xl border border-black/[0.06] shadow-2xs flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#86868b]" />
          <input
            type="text"
            placeholder="Rechercher par référence (ex: A101, PH-01)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#f4f4f7] rounded-xl border-transparent focus:border-[#c5a880] focus:bg-white focus:outline-hidden"
          />
        </div>

        {programs.length > 0 && (
          <div className="flex items-center space-x-2">
            <span className="text-xs text-[#86868b] font-medium hidden sm:inline">Programme :</span>
            <select
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
              className="text-xs bg-[#f4f4f7] border border-transparent rounded-xl px-3 py-1.5 text-[#1d1d1f] font-semibold focus:outline-hidden"
            >
              <option value="ALL">Tous programmes ({programs.length})</option>
              {programs.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        )}

        <div className="flex items-center space-x-2">
          <span className="text-xs text-[#86868b] font-medium hidden sm:inline">Statut :</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-[#f4f4f7] border border-transparent rounded-xl px-3 py-1.5 text-[#1d1d1f] font-semibold focus:outline-hidden"
          >
            <option value="ALL">Tous statuts</option>
            <option value="AVAILABLE">Disponibles</option>
            <option value="OPTIONED">Optionnés</option>
            <option value="RESERVED">Réservés</option>
            <option value="SOLD">Vendus</option>
          </select>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs text-[#86868b] font-medium hidden sm:inline">Typologie :</span>
          <select
            value={typologyFilter}
            onChange={(e) => setTypologyFilter(e.target.value)}
            className="text-xs bg-[#f4f4f7] border border-transparent rounded-xl px-3 py-1.5 text-[#1d1d1f] font-semibold focus:outline-hidden"
          >
            <option value="ALL">Toutes typologies</option>
            <option value="T2">T2 · 50,01 m² (dès {figuresVisible ? '59M FCFA' : '••••••'})</option>
            <option value="T3">T3 · 100,10 m² + Balcon 4,56 m² (dès {figuresVisible ? '109M FCFA' : '••••••'})</option>
            <option value="PENTHOUSE">Penthouses R+7 (Conservés Maîtrise d'Ouvrage)</option>
          </select>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs text-[#86868b] font-medium hidden sm:inline">Niveau :</span>
          <select
            value={floorFilter}
            onChange={(e) => setFloorFilter(e.target.value)}
            className="text-xs bg-[#f4f4f7] border border-transparent rounded-xl px-3 py-1.5 text-[#1d1d1f] font-semibold focus:outline-hidden"
          >
            <option value="ALL">Tous étages (RDC à R+7)</option>
            <option value="1">1er étage (Lancement)</option>
            <option value="2">2ème étage (Lancement)</option>
            <option value="3">3ème étage (Gros œuvre)</option>
            <option value="4">4ème étage (Gros œuvre)</option>
            <option value="5">5ème étage (Hors d'eau)</option>
            <option value="6">6ème étage (Hors d'eau)</option>
            <option value="7">R+7 (Penthouse Sommet)</option>
          </select>
        </div>
      </div>

      {/* Main Grid: Lots Cards (Left) + Detail Card (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Lots List */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[780px] overflow-y-auto pr-1">
          {filteredAssets.map((asset) => {
            const isSelected = selectedAsset?.id === asset.id;
            return (
              <div
                key={asset.id}
                onClick={() => setSelectedAsset(asset)}
                className={`p-4 rounded-3xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                  isSelected
                    ? 'bg-[#fbf9f5] border-[#c5a880] shadow-md ring-1 ring-[#c5a880]/30'
                    : 'bg-white border-black/[0.06] hover:border-black/[0.12] shadow-2xs hover:shadow-xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-sm text-[#1d1d1f] font-mono">
                      {asset.referenceCode}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      asset.status === 'AVAILABLE' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/50' :
                      asset.status === 'OPTIONED' ? 'bg-amber-50 text-amber-800 border border-amber-200/50' :
                      asset.status === 'RESERVED' ? 'bg-blue-50 text-blue-800 border border-blue-200/50' :
                      'bg-purple-50 text-purple-800 border border-purple-200/50'
                    }`}>
                      {asset.status === 'AVAILABLE' ? 'DISPONIBLE' :
                       asset.status === 'OPTIONED' ? 'OPTIONNÉ' :
                       asset.status === 'RESERVED' ? 'RÉSERVÉ' :
                       asset.status === 'BLOCKED' ? 'BLOQUÉ' : 'VENDU'}
                    </span>
                  </div>

                  <div className="text-xs text-[#515154] font-medium">
                    {asset.typology} · {asset.livingAreaM2} m² · {asset.floorLabel || `Étage ${asset.floor}`}
                  </div>
                  <div className="text-[11px] text-[#86868b] truncate mt-0.5">
                    {asset.orientation || 'Orientation non renseignée'}
                  </div>
                </div>

                <div className="pt-2 border-t border-black/[0.04] flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-[#1d1d1f] font-mono tabular-nums">
                      <AssetPrice canViewPrices={canViewAssets}>{asset.priceXof > 0 ? formatCurrencyXof(asset.priceXof) : 'Non renseigné'}</AssetPrice>
                    </div>
                    <div className="text-[10px] text-[#86868b]">
                      <AssetPrice canViewPrices={canViewAssets}>{asset.priceEur > 0 ? `~ ${formatCurrencyEur(asset.priceEur)}` : 'Prix EUR non renseigné'}</AssetPrice>
                    </div>
                  </div>

                  <span className="text-[10px] font-semibold text-[#a6824b] bg-amber-50 px-2 py-0.5 rounded-full">
                    {asset.phase === 'LANCEMENT' ? 'Lancement' : asset.phase === 'GROS_OEUVRE' ? 'Gros Œuvre' : 'Hors d\'eau'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Active Asset Detailed Profile */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-black/[0.06] p-6 shadow-[0_2px_16px_rgba(0,0,0,0.03)] space-y-5 sticky top-20 self-start">
          {selectedAsset ? (
            <div className="space-y-5">
              <div className="flex items-start justify-between pb-3 border-b border-black/[0.06]">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xl font-bold font-mono text-[#1d1d1f]">{selectedAsset.referenceCode}</span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-[#faf7f2] text-[#9a7b4f] border border-[#e8d7c1]/60">
                      {selectedAsset.typology}
                    </span>
                  </div>
                  <p className="text-xs text-[#86868b] mt-0.5">
                    {programs.find(program => program.id === selectedAsset.programId)?.name || 'Programme'} · {selectedAsset.building} · {selectedAsset.floorLabel || `Niveau ${selectedAsset.floor}`}
                  </p>
                </div>

                <div className="flex items-center space-x-1.5">
                  {onUpdateAsset && (
                    <button
                      onClick={() => handleOpenEdit(selectedAsset)}
                      className="p-2 text-[#86868b] hover:text-[#1d1d1f] hover:bg-[#f4f4f7] rounded-xl transition-colors"
                      title="Modifier les données de ce lot"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  )}
                  {onDeleteAsset && (
                    <button
                      onClick={() => setShowDeleteConfirm(selectedAsset.id)}
                      className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
                      title="Supprimer ce lot"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Price Grid across the commercial phases */}
              <div className="p-4 rounded-2xl bg-[#faf7f2] border border-[#e8d7c1]/50 space-y-2">
                <div className="text-xs font-semibold text-[#1d1d1f] flex items-center justify-between">
                  <span>Tarifs enregistrés par phase :</span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center pt-1">
                  <div className={`p-2 rounded-xl ${selectedAsset.phase === 'LANCEMENT' ? 'bg-white border border-[#c5a880] shadow-xs' : 'bg-black/[0.02]'}`}>
                    <div className="text-[10px] text-[#86868b] font-medium">1. Lancement</div>
                    <div className="text-xs font-bold text-[#1d1d1f] mt-0.5 font-mono"><AssetPrice canViewPrices={canViewAssets}>{selectedAsset.priceLaunchXof > 0 ? formatCurrencyXof(selectedAsset.priceLaunchXof) : 'Non renseigné'}</AssetPrice></div>
                  </div>

                  <div className={`p-2 rounded-xl ${selectedAsset.phase === 'GROS_OEUVRE' ? 'bg-white border border-[#c5a880] shadow-xs' : 'bg-black/[0.02]'}`}>
                    <div className="text-[10px] text-[#86868b] font-medium">2. Gros Œuvre</div>
                    <div className="text-xs font-bold text-[#1d1d1f] mt-0.5 font-mono"><AssetPrice canViewPrices={canViewAssets}>{selectedAsset.priceGrosOeuvreXof > 0 ? formatCurrencyXof(selectedAsset.priceGrosOeuvreXof) : 'Non renseigné'}</AssetPrice></div>
                  </div>

                  <div className={`p-2 rounded-xl ${selectedAsset.phase === 'HORS_D_EAU' ? 'bg-white border border-[#c5a880] shadow-xs' : 'bg-black/[0.02]'}`}>
                    <div className="text-[10px] text-[#86868b] font-medium">3. Hors d'eau</div>
                    <div className="text-xs font-bold text-[#1d1d1f] mt-0.5 font-mono"><AssetPrice canViewPrices={canViewAssets}>{selectedAsset.priceHorsDeauXof > 0 ? formatCurrencyXof(selectedAsset.priceHorsDeauXof) : 'Non renseigné'}</AssetPrice></div>
                  </div>
                </div>
              </div>

              {/* Specifications */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-[#f9f9fb] border border-black/[0.03]">
                  <span className="text-[#86868b] block text-[11px]">Surface Habitable</span>
                  <span className="font-bold text-[#1d1d1f] text-sm">{selectedAsset.livingAreaM2} m²</span>
                </div>
                <div className="p-3 rounded-2xl bg-[#f9f9fb] border border-black/[0.03]">
                  <span className="text-[#86868b] block text-[11px]">Terrasse / Balcon</span>
                  <span className="font-bold text-[#1d1d1f] text-sm">{selectedAsset.terraceAreaM2} m²</span>
                </div>
                <div className="p-3 rounded-2xl bg-[#f9f9fb] border border-black/[0.03]">
                  <span className="text-[#86868b] block text-[11px]">Orientation</span>
                  <span className="font-semibold text-[#1d1d1f] truncate block">{selectedAsset.orientation || 'Non renseignée'}</span>
                </div>
                <div className="p-3 rounded-2xl bg-[#f9f9fb] border border-black/[0.03]">
                  <span className="text-[#86868b] block text-[11px]">Stationnement</span>
                  <span className="font-semibold text-[#1d1d1f]">{selectedAsset.parkingIncluded ? 'Parking inclus' : 'Optionnel'}</span>
                </div>
              </div>

              {/* Features list */}
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[#1d1d1f]">Prestations & Équipements :</div>
                <div className="space-y-1">
                  {selectedAsset.features.map((feat, idx) => (
                    <div key={idx} className="flex items-center space-x-2 text-xs text-[#515154]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Acquéreur Associé ou Action de Réservation */}
              {selectedAsset.status === 'AVAILABLE' && onReserveAsset ? (
                <button
                  onClick={() => {
                    setReserveContactId(contacts[0]?.id || '');
                    setShowReserveModal(true);
                  }}
                  className="w-full py-3 rounded-full bg-[#1d1d1f] hover:bg-black text-white text-xs font-semibold shadow-xs transition-all flex items-center justify-center space-x-2"
                >
                  <UserCheck className="w-4 h-4 text-[#c5a880]" />
                  <span>Attribuer / Réserver pour un Acquéreur</span>
                </button>
              ) : selectedAsset.status === 'AVAILABLE' ? (
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 text-center">
                  Lot disponible à la vente
                </div>
              ) : reservedContact ? (
                <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-200/60 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] text-blue-700 font-bold uppercase tracking-wide">Acquéreur Attribué :</span>
                    <div className="font-bold text-[#1d1d1f] mt-0.5">{reservedContact.firstName} {reservedContact.lastName}</div>
                    <div className="text-[11px] text-[#86868b]">{reservedContact.residenceCity} ({reservedContact.residenceCountry})</div>
                  </div>
                  <button
                    onClick={() => onSelectContact(reservedContact.id)}
                    className="px-3 py-1.5 rounded-full bg-white text-blue-800 font-semibold border border-blue-200 shadow-2xs hover:bg-blue-50"
                  >
                    Voir fiche 360°
                  </button>
                </div>
              ) : (
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 text-center">
                  Lot marqué comme {selectedAsset.status}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 text-[#86868b] text-xs">
              Sélectionnez un lot pour visualiser sa fiche complète.
            </div>
          )}
        </div>
      </div>

      {/* Modal: Reserve Asset */}
      {showReserveModal && selectedAsset && onReserveAsset && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-black/[0.08]">
            <div className="flex items-center justify-between border-b border-black/[0.06] pb-3">
              <h3 className="font-bold text-base text-[#1d1d1f]">
                Réserver le Lot {selectedAsset.referenceCode}
              </h3>
              <button onClick={() => setShowReserveModal(false)} className="p-1 hover:bg-slate-100 rounded-full">
                <X className="w-4 h-4 text-[#86868b]" />
              </button>
            </div>

            <form onSubmit={handleConfirmReservation} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#1d1d1f]">Sélectionner l'acquéreur (Diaspora) :</label>
                <select
                  value={reserveContactId}
                  onChange={(e) => setReserveContactId(e.target.value)}
                  className="w-full mt-1.5 px-3 py-2 text-xs rounded-xl border border-black/[0.1] bg-white"
                >
                  {contacts.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName} ({c.residenceCity}, {c.residenceCountry})
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 rounded-2xl bg-[#faf7f2] border border-[#e8d7c1]/60 text-xs space-y-1">
                <div className="font-bold text-[#1d1d1f]">Montant VEFA : <AssetPrice canViewPrices={canViewAssets}>{formatCurrencyXof(selectedAsset.priceXof)}</AssetPrice></div>
                <div className="text-[11px] text-[#86868b]">
                  Dépôt de garantie initial (5%) : <strong className="text-emerald-700"><AssetPrice canViewPrices={canViewAssets}>{formatCurrencyXof(selectedAsset.priceXof * 0.05)}</AssetPrice></strong> sur compte séquestre notarial.
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReserveModal(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-full hover:bg-slate-100"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold rounded-full bg-[#1d1d1f] text-white hover:bg-black"
                >
                  Confirmer la réservation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add / Edit Asset (Full CRUD) */}
      {showAddEditModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-black/[0.08] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-black/[0.06] pb-3">
              <h3 className="font-bold text-base text-[#1d1d1f]">
                {editingAsset ? `Modifier le lot ${editingAsset.referenceCode}` : 'Ajouter un lot'}
              </h3>
              <button onClick={() => setShowAddEditModal(false)} className="p-1 hover:bg-slate-100 rounded-full">
                <X className="w-4 h-4 text-[#86868b]" />
              </button>
            </div>

            <form onSubmit={handleSaveAsset} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#1d1d1f]">Programme *</label>
                <select
                  required
                  value={formData.programId}
                  onChange={(e) => setFormData({ ...formData, programId: e.target.value })}
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1] bg-white font-medium"
                >
                  <option value="">Sélectionner un programme</option>
                  {programs.map(p => (
                    <option key={p.id} value={p.id}>{p.name}{p.locationCity ? ` (${p.locationCity})` : ''}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#1d1d1f]">Référence du Lot *</label>
                  <input
                    type="text"
                    required
                    value={formData.referenceCode}
                    onChange={(e) => setFormData({ ...formData, referenceCode: e.target.value })}
                    maxLength={50}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#1d1d1f]">Bâtiment *</label>
                  <input
                    type="text"
                    required
                    maxLength={10}
                    value={formData.building}
                    onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#1d1d1f]">Étage (0 = rez-de-chaussée) *</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={formData.floor}
                  onChange={(e) => setFormData({ ...formData, floor: e.target.value === '' ? '' : parseInt(e.target.value) })}
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#1d1d1f]">Typologie *</label>
                  <select
                    required
                    value={formData.typology}
                    onChange={(e) => setFormData({ ...formData, typology: e.target.value as AssetTypology | '' })}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1] bg-white"
                  >
                    <option value="">Choisir une typologie</option>
                    <option value="T2">T2</option>
                    <option value="T3">T3</option>
                    <option value="T4">T4</option>
                    <option value="PENTHOUSE">Penthouse</option>
                    <option value="COMMERCIAL">Espace commercial</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#1d1d1f]">Statut commercial *</label>
                  <select
                    required
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as AssetStatus | '' })}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1] bg-white"
                  >
                    <option value="">Choisir un statut</option>
                    <option value="AVAILABLE">Disponible</option>
                    <option value="OPTIONED">Optionné</option>
                    <option value="RESERVED">Réservé</option>
                    <option value="SOLD">Vendu</option>
                    <option value="BLOCKED">Bloqué</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#1d1d1f]">Surface habitable (m²) *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={formData.livingAreaM2}
                    onChange={(e) => setFormData({ ...formData, livingAreaM2: e.target.value === '' ? '' : parseFloat(e.target.value) })}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#1d1d1f]">Surface terrasse (m²) *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={formData.terraceAreaM2}
                    onChange={(e) => setFormData({ ...formData, terraceAreaM2: e.target.value === '' ? '' : parseFloat(e.target.value) })}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1]"
                  />
                </div>
              </div>

              {/* Price across commercial phases */}
              <div className="p-3.5 rounded-2xl bg-[#faf7f2] border border-[#e8d7c1]/50 space-y-3">
                <label className="text-xs font-bold text-[#1d1d1f] block">Tarifs par phase (FCFA)</label>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <span className="text-[10px] text-[#86868b] block">Lancement</span>
                    <input
                      type={figuresVisible ? 'number' : 'password'}
                      min="0"
                      disabled={!figuresVisible}
                      required={formData.phase === 'LANCEMENT'}
                      value={figuresVisible ? formData.priceLaunchXof : '••••••'}
                      onChange={(e) => setFormData({ ...formData, priceLaunchXof: e.target.value === '' ? '' : Number(e.target.value) })}
                      className="w-full mt-1 px-2.5 py-1.5 text-xs font-mono rounded-lg border border-black/[0.1]"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-[#86868b] block">Gros œuvre</span>
                    <input
                      type={figuresVisible ? 'number' : 'password'}
                      min="0"
                      disabled={!figuresVisible}
                      required={formData.phase === 'GROS_OEUVRE'}
                      value={figuresVisible ? formData.priceGrosOeuvreXof : '••••••'}
                      onChange={(e) => setFormData({ ...formData, priceGrosOeuvreXof: e.target.value === '' ? '' : Number(e.target.value) })}
                      className="w-full mt-1 px-2.5 py-1.5 text-xs font-mono rounded-lg border border-black/[0.1]"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-[#86868b] block">Hors d’eau</span>
                    <input
                      type={figuresVisible ? 'number' : 'password'}
                      min="0"
                      disabled={!figuresVisible}
                      required={formData.phase === 'HORS_D_EAU'}
                      value={figuresVisible ? formData.priceHorsDeauXof : '••••••'}
                      onChange={(e) => setFormData({ ...formData, priceHorsDeauXof: e.target.value === '' ? '' : Number(e.target.value) })}
                      className="w-full mt-1 px-2.5 py-1.5 text-xs font-mono rounded-lg border border-black/[0.1]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#1d1d1f]">Phase commerciale active *</label>
                  <select
                    required
                    value={formData.phase}
                    onChange={(e) => setFormData({ ...formData, phase: e.target.value as AssetCommercialPhase | '' })}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1] bg-white"
                  >
                    <option value="">Choisir une phase</option>
                    <option value="LANCEMENT">Lancement</option>
                    <option value="GROS_OEUVRE">Gros œuvre</option>
                    <option value="HORS_D_EAU">Hors d’eau / hors air</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#1d1d1f]">Orientation / Vue</label>
                <input
                  type="text"
                  value={formData.orientation}
                  onChange={(e) => setFormData({ ...formData, orientation: e.target.value })}
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#1d1d1f]">Prestations (séparées par des virgules)</label>
                <input
                  type="text"
                  value={formData.features}
                  onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1]"
                />
              </div>

              <div className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={formData.parkingIncluded}
                  onChange={(e) => setFormData({ ...formData, parkingIncluded: e.target.checked })}
                />
                <label>Stationnement inclus</label>
              </div>

              {formError && <p role="alert" className="text-xs text-red-700">{formError}</p>}

              <div className="flex justify-end space-x-2 pt-2 border-t border-black/[0.06]">
                <button
                  type="button"
                  onClick={() => setShowAddEditModal(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-full hover:bg-slate-100"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold rounded-full bg-[#1d1d1f] text-white hover:bg-black"
                >
                  {editingAsset ? 'Enregistrer les modifications' : 'Créer le lot'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-rose-100">
            <h3 className="font-bold text-base text-[#1d1d1f]">Confirmer la suppression</h3>
            <p className="text-xs text-[#86868b]">
              Êtes-vous sûr de vouloir supprimer définitivement ce lot ? Cette action est irréversible.
            </p>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="px-4 py-2 text-xs font-semibold rounded-full hover:bg-slate-100"
              >
                Annuler
              </button>
              <button
                onClick={() => handleDelete(showDeleteConfirm)}
                className="px-4 py-2 text-xs font-semibold rounded-full bg-rose-600 text-white hover:bg-rose-700"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function AssetPrice({ canViewPrices, children }: { canViewPrices: boolean; children: React.ReactNode }) {
  return canViewPrices ? <>{children}</> : <span aria-label="Prix du lot masqué">••••••</span>;
}
