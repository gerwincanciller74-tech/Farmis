import React, { useState } from 'react';
import {
  Tractor,
  Plus,
  MapPin,
  Layers,
  Edit2,
  Trash2,
  Eye,
  Sparkles,
} from 'lucide-react';
import { useFarm, FarmItem } from '../context/FarmContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { SOIL_TYPES, getSoilProfile } from '../utils/soilTypes';
import { farmApi } from '../api/farmApi';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Loading } from '../components/ui/Loading';
import { EmptyState } from '../components/ui/EmptyState';

export const FarmsPage: React.FC<{ onInspectFarm: (id: number) => void }> = ({
  onInspectFarm,
}) => {
  const { farms, loadingFarms, refreshFarms } = useFarm();
  const { showToast } = useToast();
  const { language, t } = useLanguage();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFarm, setEditingFarm] = useState<FarmItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Delete dialog state
  const [farmToDelete, setFarmToDelete] = useState<FarmItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [sizeHectares, setSizeHectares] = useState<number | string>('1.0');
  const [soilType, setSoilType] = useState('Loamy Soil');
  const [soilDescription, setSoilDescription] = useState('');
  const [status, setStatus] = useState('Active');
  const [description, setDescription] = useState('');

  const selectedSoilGuide = getSoilProfile(soilType, language);

  const openCreateModal = () => {
    setEditingFarm(null);
    setName('');
    setLocation('');
    setSizeHectares('1.5');
    setSoilType('Loamy Soil');
    setSoilDescription('');
    setStatus('Active');
    setDescription('');
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (farm: FarmItem) => {
    setEditingFarm(farm);
    setName(farm.name);
    setLocation(farm.location);
    setSizeHectares(farm.sizeHectares);
    setSoilType(farm.soilType);
    setSoilDescription(farm.soilDescription || '');
    setStatus(farm.status);
    setDescription(farm.description || '');
    setFormError(null);
    setModalOpen(true);
  };

  const handleApplySoilTemplate = () => {
    const profile = getSoilProfile(soilType, language);
    setSoilDescription(`${profile.shortDesc} ${profile.drainage}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setIsSubmitting(true);

    try {
      if (editingFarm) {
        await farmApi.update(editingFarm.id, {
          name,
          location,
          sizeHectares: Number(sizeHectares),
          soilType,
          soilDescription,
          status,
          description,
        });
        showToast(t.farms.farmUpdated);
      } else {
        await farmApi.create({
          name,
          location,
          sizeHectares: Number(sizeHectares),
          soilType,
          soilDescription,
          status,
          description,
        });
        showToast(t.farms.farmCreated);
      }

      await refreshFarms();
      setModalOpen(false);
    } catch (err: any) {
      setFormError(err.message || 'Failed to save farm details');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!farmToDelete) return;
    setIsDeleting(true);
    try {
      await farmApi.delete(farmToDelete.id);
      showToast(t.farms.farmDeleted);
      await refreshFarms();
      setFarmToDelete(null);
    } catch (err: any) {
      showToast(err.message || 'Failed to delete farm', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredFarms = farms.filter(
    (f) =>
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.location.toLowerCase().includes(search.toLowerCase()) ||
      f.soilType.toLowerCase().includes(search.toLowerCase()) ||
      (f.soilDescription || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.farms.title}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{t.farms.subtitle}</p>
        </div>
        <Button
          variant="primary"
          onClick={openCreateModal}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          {t.farms.addFarm}
        </Button>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-4">
        <input
          type="text"
          placeholder={t.common.search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <div className="text-xs font-semibold text-slate-500 whitespace-nowrap">
          {filteredFarms.length} {t.nav.farms}
        </div>
      </div>

      {/* Farm Cards Grid */}
      {loadingFarms ? (
        <Loading message={t.common.loading} />
      ) : filteredFarms.length === 0 ? (
        <EmptyState
          icon={<Tractor className="w-8 h-8" />}
          title={t.farms.noFarmsTitle}
          description={t.farms.noFarmsDesc}
          actionText={t.farms.addFarm}
          onAction={openCreateModal}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredFarms.map((farm) => {
            const soilGuide = getSoilProfile(farm.soilType, language);
            return (
              <Card
                key={farm.id}
                className="hover:shadow-md transition-shadow group flex flex-col justify-between"
                headerClassName="bg-slate-50/50"
                title={
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{farm.name}</span>
                  </div>
                }
                action={<Badge status={farm.status}>{farm.status}</Badge>}
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="truncate">{farm.location || '-'}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                        {t.farmDetail.totalArea}
                      </span>
                      <span className="font-bold text-slate-800">
                        {farm.sizeHectares} {t.common.hectares}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                        {t.farms.soilType}
                      </span>
                      <span className="font-bold text-slate-800 truncate block">
                        {soilGuide.label}
                      </span>
                    </div>
                  </div>

                  {/* Soil Type Description Badge/Panel */}
                  <div className="bg-amber-50/70 border border-amber-200/70 rounded-lg p-2.5 text-xs">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-800 mb-1">
                      <Layers className="w-3 h-3" />
                      <span>{t.farms.soilDescriptionLabel}</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed line-clamp-2">
                      {farm.soilDescription || soilGuide.shortDesc}
                    </p>
                  </div>

                  <p className="text-xs text-slate-500 line-clamp-2 min-h-[32px]">
                    {farm.description || t.common.noRecords}
                  </p>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      🌾 {farm.cropCount ?? 0} {t.farms.cropsCount}
                    </span>
                    <span>
                      🐄 {farm.livestockCount ?? 0} {t.farms.livestockCount}
                    </span>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-xs"
                    onClick={() => onInspectFarm(farm.id)}
                    leftIcon={<Eye className="w-3.5 h-3.5 text-slate-500" />}
                  >
                    {t.common.viewDetails}
                  </Button>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(farm)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                      title={t.common.edit}
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setFarmToDelete(farm)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                      title={t.common.delete}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add / Edit Farm Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingFarm ? t.farms.editFarm : t.farms.registerFarm}
        subtitle={t.farms.subtitle}
        maxWidth="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg font-medium">
              {formError}
            </div>
          )}

          <Input
            label={t.farms.farmName}
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Green Valley Plot A"
          />

          <Input
            label={t.farms.location}
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Purok 4, Malaybalay City, Bukidnon"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={t.farms.sizeHectares}
              type="number"
              step="0.1"
              min="0.1"
              required
              value={sizeHectares}
              onChange={(e) => setSizeHectares(e.target.value)}
            />

            <Select
              label={t.farms.soilClassification}
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
              options={SOIL_TYPES.map((s) => ({
                value: s.key,
                label: s[language].label,
              }))}
            />
          </div>

          {/* Interactive Agronomic Soil Guide */}
          <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3.5 text-xs space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-amber-900 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-amber-700" />
                {t.farms.soilGuideTitle}: {selectedSoilGuide.label}
              </span>
              <button
                type="button"
                onClick={handleApplySoilTemplate}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-amber-300 text-amber-800 hover:bg-amber-100 font-semibold text-[11px] transition-colors cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                {t.farms.useSoilTemplate}
              </button>
            </div>
            <p className="text-slate-700">
              <strong className="text-slate-900">{t.farms.characteristics}:</strong>{' '}
              {selectedSoilGuide.characteristics}
            </p>
            <p className="text-slate-700">
              <strong className="text-slate-900">{t.farms.drainage}:</strong>{' '}
              {selectedSoilGuide.drainage}
            </p>
            <p className="text-slate-700">
              <strong className="text-slate-900">{t.farms.recommendedCrops}:</strong>{' '}
              {selectedSoilGuide.recommendedCrops}
            </p>
          </div>

          {/* Editable Soil Description */}
          <div className="w-full">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              {t.farms.soilDescriptionLabel} ({t.common.optional})
            </label>
            <textarea
              rows={2}
              value={soilDescription}
              onChange={(e) => setSoilDescription(e.target.value)}
              placeholder={t.farms.soilDescriptionPlaceholder}
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 focus:border-emerald-500 focus:ring-3 focus:ring-emerald-100 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none transition-colors"
            />
          </div>

          <Select
            label={t.common.status}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            options={[
              { value: 'Active', label: t.common.active },
              { value: 'Fallow / Resting', label: t.common.fallow },
              { value: 'Under Development', label: 'Under Development / Clearing' },
            ]}
          />

          <div className="w-full">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              {t.farms.farmOverview}
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Main crop plot for seasonal corn and sweet potatoes."
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 focus:border-emerald-500 focus:ring-3 focus:ring-emerald-100 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none transition-colors"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              {t.common.cancel}
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmitting}
            >
              {editingFarm ? t.farms.saveChanges : t.farms.createParcel}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Farm Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(farmToDelete)}
        onClose={() => setFarmToDelete(null)}
        onConfirm={handleConfirmDelete}
        title={t.common.confirmDelete}
        message={t.farms.deleteConfirmMsg}
        confirmText={t.common.yesDelete}
        isLoading={isDeleting}
      />
    </div>
  );
};
