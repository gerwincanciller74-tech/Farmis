import React, { useState, useEffect } from 'react';
import {
  Wheat,
  ShieldCheck,
  Plus,
  Stethoscope,
  Trash2,
  HeartPulse,
  Baby,
  Calendar,
  Edit2,
} from 'lucide-react';
import { useFarm } from '../context/FarmContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { cropApi } from '../api/cropApi';
import { livestockApi } from '../api/livestockApi';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Loading } from '../components/ui/Loading';
import { EmptyState } from '../components/ui/EmptyState';
import { formatDate, formatCurrency } from '../utils/formatters';

const GESTATION_DAYS_BY_TYPE: Record<string, number> = {
  Cattle: 283,
  Carabao: 310,
  Goat: 150,
  Swine: 114,
  Sheep: 150,
};

function calculateExpectedDueDate(breedingDate: string, animalType: string): string {
  if (!breedingDate) return '';
  const days = GESTATION_DAYS_BY_TYPE[animalType] || 150;
  const date = new Date(breedingDate);
  if (isNaN(date.getTime())) return '';
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().split('T')[0];
}

export const CropsLivestockPage: React.FC = () => {
  const { farms, selectedFarmId } = useFarm();
  const { showToast } = useToast();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'crops' | 'livestock' | 'pregnancy'>('crops');

  // Deletion confirm dialog state
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'crop' | 'livestock' | 'health' | 'pregnancy';
    id: number;
    name: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // CROPS STATE
  const [crops, setCrops] = useState<any[]>([]);
  const [loadingCrops, setLoadingCrops] = useState(true);
  const [cropStatusFilter, setCropStatusFilter] = useState('All');
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [harvestModalOpen, setHarvestModalOpen] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState<any>(null);
  const [harvestYield, setHarvestYield] = useState<string>('1500');

  // CROP FORM
  const [cropFarmId, setCropFarmId] = useState<number>(farms[0]?.id || 1);
  const [cropName, setCropName] = useState('');
  const [cropVariety, setCropVariety] = useState('');
  const [cropArea, setCropArea] = useState('1.0');
  const [cropPlantingDate, setCropPlantingDate] = useState(new Date().toISOString().split('T')[0]);
  const [cropExpectedHarvest, setCropExpectedHarvest] = useState('');
  const [cropStatus, setCropStatus] = useState('Growing');
  const [cropNotes, setCropNotes] = useState('');

  // LIVESTOCK STATE
  const [livestock, setLivestock] = useState<any[]>([]);
  const [loadingLivestock, setLoadingLivestock] = useState(true);
  const [livestockStatusFilter, setLivestockStatusFilter] = useState('All');
  const [livestockModalOpen, setLivestockModalOpen] = useState(false);
  const [healthModalOpen, setHealthModalOpen] = useState(false);
  const [selectedAnimal, setSelectedAnimal] = useState<any>(null);
  const [animalDetail, setAnimalDetail] = useState<any>(null);
  const [loadingHealth, setLoadingHealth] = useState(false);

  // LIVESTOCK FORM
  const [animalFarmId, setAnimalFarmId] = useState<number>(farms[0]?.id || 1);
  const [animalTag, setAnimalTag] = useState('');
  const [animalName, setAnimalName] = useState('');
  const [animalType, setAnimalType] = useState('Cattle');
  const [animalBreed, setAnimalBreed] = useState('Brahman');
  const [animalBirthDate, setAnimalBirthDate] = useState(new Date().toISOString().split('T')[0]);
  const [animalGender, setAnimalGender] = useState<'Male' | 'Female'>('Female');
  const [animalStatus, setAnimalStatus] = useState('Healthy');
  const [animalNotes, setAnimalNotes] = useState('');

  // HEALTH FORM
  const [healthType, setHealthType] = useState('Vaccination');
  const [healthDesc, setHealthDesc] = useState('');
  const [healthCost, setHealthCost] = useState('350');
  const [healthAdminBy, setHealthAdminBy] = useState('Veterinarian Dr. Santos');
  const [healthNextDue, setHealthNextDue] = useState('');

  // PREGNANCY MONITORING STATE
  const [pregnancies, setPregnancies] = useState<any[]>([]);
  const [loadingPregnancies, setLoadingPregnancies] = useState(true);
  const [pregnancyStatusFilter, setPregnancyStatusFilter] = useState('All');
  const [pregnancyModalOpen, setPregnancyModalOpen] = useState(false);
  const [editingPregnancy, setEditingPregnancy] = useState<any>(null);

  // PREGNANCY FORM
  const [pregLivestockId, setPregLivestockId] = useState<number | ''>('');
  const [pregBreedingDate, setPregBreedingDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [pregExpectedDueDate, setPregExpectedDueDate] = useState('');
  const [pregSireInfo, setPregSireInfo] = useState('');
  const [pregVetCheckDate, setPregVetCheckDate] = useState('');
  const [pregStatus, setPregStatus] = useState('Pregnant');
  const [pregActualBirthDate, setPregActualBirthDate] = useState('');
  const [pregOffspringCount, setPregOffspringCount] = useState('');
  const [pregNotes, setPregNotes] = useState('');

  // FETCH CROPS
  const fetchCrops = async () => {
    setLoadingCrops(true);
    try {
      const res = await cropApi.getAll({
        farmId: selectedFarmId || undefined,
        status: cropStatusFilter,
      });
      if (res.success) setCrops(res.data);
    } catch (err) {
      console.error('Error fetching crops:', err);
    } finally {
      setLoadingCrops(false);
    }
  };

  // FETCH LIVESTOCK
  const fetchLivestock = async () => {
    setLoadingLivestock(true);
    try {
      const res = await livestockApi.getAll({
        farmId: selectedFarmId || undefined,
        status: livestockStatusFilter,
      });
      if (res.success) setLivestock(res.data);
    } catch (err) {
      console.error('Error fetching livestock:', err);
    } finally {
      setLoadingLivestock(false);
    }
  };

  // FETCH PREGNANCIES
  const fetchPregnancies = async () => {
    setLoadingPregnancies(true);
    try {
      const res = await livestockApi.getPregnancies({
        farmId: selectedFarmId || undefined,
        status: pregnancyStatusFilter,
      });
      if (res.success) setPregnancies(res.data);
    } catch (err) {
      console.error('Error fetching pregnancies:', err);
    } finally {
      setLoadingPregnancies(false);
    }
  };

  useEffect(() => {
    fetchCrops();
    fetchLivestock();
    fetchPregnancies();
  }, [selectedFarmId, cropStatusFilter, livestockStatusFilter, pregnancyStatusFilter]);

  // Female livestock eligible for pregnancy monitoring
  const femaleLivestock = livestock.filter((a) => a.gender === 'Female');

  // Open Create Pregnancy Modal
  const openAddPregnancyModal = (preselectedAnimal?: any) => {
    setEditingPregnancy(null);
    const targetAnimal = preselectedAnimal || femaleLivestock[0];
    const targetId = targetAnimal ? targetAnimal.id : '';
    const today = new Date().toISOString().split('T')[0];

    setPregLivestockId(targetId);
    setPregBreedingDate(today);
    setPregExpectedDueDate(
      targetAnimal ? calculateExpectedDueDate(today, targetAnimal.type) : ''
    );
    setPregSireInfo('');
    setPregVetCheckDate('');
    setPregStatus('Pregnant');
    setPregActualBirthDate('');
    setPregOffspringCount('');
    setPregNotes('');
    setPregnancyModalOpen(true);
  };

  // Open Edit / Delivery Pregnancy Modal
  const openEditPregnancyModal = (record: any) => {
    setEditingPregnancy(record);
    setPregLivestockId(record.livestockId);
    setPregBreedingDate(record.breedingDate || '');
    setPregExpectedDueDate(record.expectedDueDate || '');
    setPregSireInfo(record.sireInfo || '');
    setPregVetCheckDate(record.vetCheckDate || '');
    setPregStatus(record.status || 'Pregnant');
    setPregActualBirthDate(
      record.actualBirthDate || new Date().toISOString().split('T')[0]
    );
    setPregOffspringCount(
      record.offspringCount !== null && record.offspringCount !== undefined
        ? String(record.offspringCount)
        : ''
    );
    setPregNotes(record.notes || '');
    setPregnancyModalOpen(true);
  };

  const handlePregnancyAnimalOrDateChange = (newAnimalId: number | '', newBreedingDate: string) => {
    setPregLivestockId(newAnimalId);
    setPregBreedingDate(newBreedingDate);
    if (!editingPregnancy && newAnimalId && newBreedingDate) {
      const animal = femaleLivestock.find((a) => a.id === Number(newAnimalId));
      if (animal) {
        setPregExpectedDueDate(calculateExpectedDueDate(newBreedingDate, animal.type));
      }
    }
  };

  // CROP SUBMIT
  const handleSaveCrop = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await cropApi.create({
        farmId: cropFarmId,
        name: cropName,
        variety: cropVariety,
        areaPlantedHectares: Number(cropArea),
        plantingDate: cropPlantingDate,
        expectedHarvestDate: cropExpectedHarvest || undefined,
        status: cropStatus,
        notes: cropNotes,
      });
      showToast(`Planted crop "${cropName}" registered successfully!`);
      setCropModalOpen(false);
      fetchCrops();
    } catch (err: any) {
      showToast(err.message || 'Failed to save crop', 'error');
    }
  };

  const handleHarvestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCrop) return;
    try {
      await cropApi.update(selectedCrop.id, {
        status: 'Harvested',
        yieldKg: Number(harvestYield),
        actualHarvestDate: new Date().toISOString().split('T')[0],
      });
      showToast(`Harvest of ${selectedCrop.name} logged (${harvestYield} kg)!`);
      setHarvestModalOpen(false);
      fetchCrops();
    } catch (err: any) {
      showToast(err.message || 'Failed to record harvest', 'error');
    }
  };

  // LIVESTOCK SUBMIT
  const handleSaveLivestock = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await livestockApi.create({
        farmId: animalFarmId,
        tagNumber: animalTag,
        name: animalName || animalTag,
        type: animalType,
        breed: animalBreed,
        birthDate: animalBirthDate,
        gender: animalGender,
        status: animalStatus,
        notes: animalNotes,
      });
      showToast(`Livestock "${animalTag}" registered successfully!`);
      setLivestockModalOpen(false);
      fetchLivestock();
    } catch (err: any) {
      showToast(err.message || 'Failed to register animal', 'error');
    }
  };

  // PREGNANCY SUBMIT
  const handleSavePregnancy = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingPregnancy) {
        await livestockApi.updatePregnancyRecord(editingPregnancy.id, {
          breedingDate: pregBreedingDate,
          expectedDueDate: pregExpectedDueDate,
          status: pregStatus,
          sireInfo: pregSireInfo,
          vetCheckDate: pregVetCheckDate || null,
          actualBirthDate:
            pregStatus === 'Delivered' ? pregActualBirthDate || null : null,
          offspringCount:
            pregStatus === 'Delivered' && pregOffspringCount !== ''
              ? Number(pregOffspringCount)
              : null,
          notes: pregNotes,
        });
        showToast('Pregnancy monitoring record updated!');
      } else {
        if (!pregLivestockId) {
          showToast('Please select a female animal', 'error');
          return;
        }
        await livestockApi.addPregnancyRecord({
          livestockId: Number(pregLivestockId),
          breedingDate: pregBreedingDate,
          expectedDueDate: pregExpectedDueDate || undefined,
          status: pregStatus,
          sireInfo: pregSireInfo,
          vetCheckDate: pregVetCheckDate || undefined,
          notes: pregNotes,
        });
        showToast('Pregnancy monitoring record added!');
      }
      setPregnancyModalOpen(false);
      fetchPregnancies();
      fetchLivestock();
    } catch (err: any) {
      showToast(err.message || 'Failed to save pregnancy record', 'error');
    }
  };

  // OPEN HEALTH MODAL
  const openHealthModal = async (animal: any) => {
    setSelectedAnimal(animal);
    setHealthModalOpen(true);
    setLoadingHealth(true);
    try {
      const res = await livestockApi.getById(animal.id);
      if (res.success) {
        setAnimalDetail(res.data);
      }
    } catch (err) {
      console.error('Error fetching animal detail:', err);
    } finally {
      setLoadingHealth(false);
    }
  };

  // ADD HEALTH RECORD
  const handleAddHealthRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAnimal) return;
    try {
      await livestockApi.addHealthRecord(selectedAnimal.id, {
        type: healthType,
        description: healthDesc,
        treatmentCost: Number(healthCost),
        administeredBy: healthAdminBy,
        nextDueDate: healthNextDue || undefined,
      });
      showToast(`Health record logged for ${selectedAnimal.tagNumber}!`);
      const res = await livestockApi.getById(selectedAnimal.id);
      if (res.success) setAnimalDetail(res.data);
      setHealthDesc('');
      fetchLivestock();
    } catch (err: any) {
      showToast(err.message || 'Failed to add health record', 'error');
    }
  };

  const handleExecuteDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      if (deleteTarget.type === 'crop') {
        await cropApi.delete(deleteTarget.id);
        showToast(`Crop "${deleteTarget.name}" deleted.`);
        fetchCrops();
      } else if (deleteTarget.type === 'livestock') {
        await livestockApi.delete(deleteTarget.id);
        showToast(`Livestock "${deleteTarget.name}" removed.`);
        fetchLivestock();
        fetchPregnancies();
      } else if (deleteTarget.type === 'health') {
        await livestockApi.deleteHealthRecord(deleteTarget.id);
        showToast('Health record removed.');
        if (selectedAnimal) {
          const res = await livestockApi.getById(selectedAnimal.id);
          if (res.success) setAnimalDetail(res.data);
        }
      } else if (deleteTarget.type === 'pregnancy') {
        await livestockApi.deletePregnancyRecord(deleteTarget.id);
        showToast('Pregnancy monitoring record removed.');
        fetchPregnancies();
        fetchLivestock();
      }
      setDeleteTarget(null);
    } catch (err: any) {
      showToast(err.message || 'Failed to delete record', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  // Pregnancy summary counters
  const activePregCount = pregnancies.filter(
    (p) => p.status === 'Pregnant' || p.status === 'Monitoring'
  ).length;
  const dueSoonCount = pregnancies.filter(
    (p) =>
      (p.status === 'Pregnant' || p.status === 'Monitoring') &&
      p.daysRemaining <= 30
  ).length;
  const deliveredCount = pregnancies.filter((p) => p.status === 'Delivered').length;
  const totalOffspring = pregnancies.reduce(
    (sum, p) => sum + Number(p.offspringCount || 0),
    0
  );

  const selectedPregAnimal = femaleLivestock.find(
    (a) => a.id === Number(pregLivestockId)
  );

  return (
    <div className="space-y-6">
      {/* Top Header & Action Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {t.cropsLivestock.title}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">{t.cropsLivestock.subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'crops' && (
            <Button
              variant="primary"
              onClick={() => {
                setCropName('');
                setCropVariety('');
                setCropModalOpen(true);
              }}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              {t.cropsLivestock.addCrop}
            </Button>
          )}
          {activeTab === 'livestock' && (
            <Button
              variant="primary"
              onClick={() => {
                setAnimalTag('');
                setAnimalName('');
                setLivestockModalOpen(true);
              }}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              {t.cropsLivestock.addLivestock}
            </Button>
          )}
          {activeTab === 'pregnancy' && (
            <Button
              variant="primary"
              onClick={() => openAddPregnancyModal()}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              {t.cropsLivestock.addPregnancy}
            </Button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center border-b border-slate-200 overflow-x-auto">
        <button
          onClick={() => setActiveTab('crops')}
          className={`flex items-center gap-2 py-3 px-5 text-sm font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'crops'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Wheat className="w-4 h-4" />
          <span>
            {t.cropsLivestock.cropsTab} ({crops.length})
          </span>
        </button>

        <button
          onClick={() => setActiveTab('livestock')}
          className={`flex items-center gap-2 py-3 px-5 text-sm font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'livestock'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>
            {t.cropsLivestock.livestockTab} ({livestock.length})
          </span>
        </button>

        <button
          onClick={() => setActiveTab('pregnancy')}
          className={`flex items-center gap-2 py-3 px-5 text-sm font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'pregnancy'
              ? 'border-violet-600 text-violet-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <HeartPulse className="w-4 h-4" />
          <span>
            {t.cropsLivestock.pregnancyTab} ({activePregCount})
          </span>
        </button>
      </div>

      {/* ======================= CROPS TAB ======================= */}
      {activeTab === 'crops' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 uppercase">
                {t.common.status}:
              </span>
              <select
                value={cropStatusFilter}
                onChange={(e) => setCropStatusFilter(e.target.value)}
                className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="All">{t.common.allStatuses}</option>
                <option value="Growing">Growing</option>
                <option value="Vegetative">Vegetative</option>
                <option value="Flowering">Flowering</option>
                <option value="Harvested">Harvested</option>
                <option value="Failed">Failed</option>
              </select>
            </div>
            <span className="text-xs text-slate-500">
              {crops.length} {t.cropsLivestock.cropsTab}
            </span>
          </div>

          {loadingCrops ? (
            <Loading message={t.common.loading} />
          ) : crops.length === 0 ? (
            <EmptyState
              icon={<Wheat className="w-8 h-8" />}
              title={t.cropsLivestock.noCrops}
              description={t.cropsLivestock.subtitle}
              actionText={t.cropsLivestock.addCrop}
              onAction={() => setCropModalOpen(true)}
            />
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-xs">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500 tracking-wider">
                    <th className="py-3 px-4">{t.cropsLivestock.cropName}</th>
                    <th className="py-3 px-4">{t.cropsLivestock.farm}</th>
                    <th className="py-3 px-4">{t.cropsLivestock.area}</th>
                    <th className="py-3 px-4">{t.cropsLivestock.plantingHarvest}</th>
                    <th className="py-3 px-4">{t.common.status}</th>
                    <th className="py-3 px-4">{t.cropsLivestock.yield}</th>
                    <th className="py-3 px-4 text-right">{t.common.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {crops.map((crop) => (
                    <tr key={crop.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        {crop.name}
                        <span className="block text-xs font-normal text-slate-500">
                          {crop.variety || 'Standard seed'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{crop.farmName}</td>
                      <td className="py-3 px-4 font-medium text-slate-700">
                        {crop.areaPlantedHectares} {t.common.hectares}
                      </td>
                      <td className="py-3 px-4 text-slate-600 text-xs">
                        <div>{formatDate(crop.plantingDate)}</div>
                        <div className="text-slate-400">
                          → {crop.expectedHarvestDate ? formatDate(crop.expectedHarvestDate) : '—'}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge status={crop.status}>{crop.status}</Badge>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-800">
                        {crop.yieldKg ? `${crop.yieldKg.toLocaleString()} kg` : '—'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {crop.status !== 'Harvested' && (
                            <Button
                              variant="secondary"
                              size="sm"
                              className="text-xs"
                              onClick={() => {
                                setSelectedCrop(crop);
                                setHarvestModalOpen(true);
                              }}
                            >
                              {t.cropsLivestock.markHarvested}
                            </Button>
                          )}
                          <button
                            onClick={() =>
                              setDeleteTarget({
                                type: 'crop',
                                id: crop.id,
                                name: crop.name,
                              })
                            }
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                            title={t.common.delete}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ======================= LIVESTOCK TAB ======================= */}
      {activeTab === 'livestock' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 uppercase">
                {t.common.status}:
              </span>
              <select
                value={livestockStatusFilter}
                onChange={(e) => setLivestockStatusFilter(e.target.value)}
                className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="All">{t.common.allStatuses}</option>
                <option value="Healthy">Healthy</option>
                <option value="Under Treatment">Under Treatment</option>
                <option value="Sick">Sick / Isolated</option>
              </select>
            </div>
            <span className="text-xs text-slate-500">
              {livestock.length} {t.cropsLivestock.livestockTab}
            </span>
          </div>

          {loadingLivestock ? (
            <Loading message={t.common.loading} />
          ) : livestock.length === 0 ? (
            <EmptyState
              icon={<ShieldCheck className="w-8 h-8" />}
              title={t.cropsLivestock.noLivestock}
              description={t.cropsLivestock.subtitle}
              actionText={t.cropsLivestock.addLivestock}
              onAction={() => setLivestockModalOpen(true)}
            />
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-xs">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500 tracking-wider">
                    <th className="py-3 px-4">{t.cropsLivestock.tagAnimal}</th>
                    <th className="py-3 px-4">{t.cropsLivestock.speciesBreed}</th>
                    <th className="py-3 px-4">{t.cropsLivestock.farm}</th>
                    <th className="py-3 px-4">{t.cropsLivestock.genderAge}</th>
                    <th className="py-3 px-4">{t.common.status}</th>
                    <th className="py-3 px-4 text-right">{t.cropsLivestock.healthAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {livestock.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-slate-900">{item.tagNumber}</span>
                          {item.activePregnancy && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-100 text-violet-800 border border-violet-200">
                              <HeartPulse className="w-3 h-3" />
                              {t.cropsLivestock.pregnantTag}
                            </span>
                          )}
                        </div>
                        {item.name && item.name !== item.tagNumber && (
                          <span className="block text-xs text-slate-500">"{item.name}"</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-800">
                        {item.type}
                        <span className="block text-xs text-slate-500">{item.breed}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{item.farmName}</td>
                      <td className="py-3 px-4 text-slate-600 text-xs">
                        <div className="font-medium text-slate-700">
                          {item.gender === 'Female'
                            ? t.cropsLivestock.female
                            : t.cropsLivestock.male}
                        </div>
                        <div className="text-slate-400">{formatDate(item.birthDate)}</div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge status={item.status}>{item.status}</Badge>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-xs"
                            onClick={() => openHealthModal(item)}
                            leftIcon={<Stethoscope className="w-3.5 h-3.5 text-emerald-600" />}
                          >
                            {t.cropsLivestock.healthLog}
                          </Button>
                          {item.gender === 'Female' && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-xs border-violet-200 text-violet-700 hover:bg-violet-50"
                              onClick={() => {
                                if (item.activePregnancy) {
                                  setActiveTab('pregnancy');
                                } else {
                                  openAddPregnancyModal(item);
                                }
                              }}
                              leftIcon={<HeartPulse className="w-3.5 h-3.5 text-violet-600" />}
                            >
                              {t.cropsLivestock.recordPregnancyBtn}
                            </Button>
                          )}
                          <button
                            onClick={() =>
                              setDeleteTarget({
                                type: 'livestock',
                                id: item.id,
                                name: `${item.tagNumber} (${item.name || item.type})`,
                              })
                            }
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                            title={t.common.delete}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ======================= PREGNANCY MONITORING TAB ======================= */}
      {activeTab === 'pregnancy' && (
        <div className="space-y-4">
          {/* Summary Stats Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {t.cropsLivestock.activePregnancies}
              </span>
              <p className="text-2xl font-bold text-violet-700 mt-1">{activePregCount}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {t.cropsLivestock.dueSoon30}
              </span>
              <p className="text-2xl font-bold text-amber-600 mt-1">{dueSoonCount}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {t.cropsLivestock.deliveredCount}
              </span>
              <p className="text-2xl font-bold text-emerald-700 mt-1">{deliveredCount}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {t.cropsLivestock.totalOffspring}
              </span>
              <p className="text-2xl font-bold text-slate-900 mt-1">{totalOffspring}</p>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 uppercase">
                {t.common.status}:
              </span>
              <select
                value={pregnancyStatusFilter}
                onChange={(e) => setPregnancyStatusFilter(e.target.value)}
                className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:ring-violet-500 focus:outline-none"
              >
                <option value="All">{t.common.allStatuses}</option>
                <option value="Pregnant">{t.cropsLivestock.statusPregnant}</option>
                <option value="Monitoring">{t.cropsLivestock.statusMonitoring}</option>
                <option value="Delivered">{t.cropsLivestock.statusDelivered}</option>
                <option value="Aborted / Lost">{t.cropsLivestock.statusLost}</option>
              </select>
            </div>
            <span className="text-xs text-slate-500">
              {pregnancies.length} {t.cropsLivestock.pregnancyTab}
            </span>
          </div>

          {/* Pregnancies Table */}
          {loadingPregnancies ? (
            <Loading message={t.common.loading} />
          ) : pregnancies.length === 0 ? (
            <EmptyState
              icon={<HeartPulse className="w-8 h-8" />}
              title={t.cropsLivestock.noPregnancies}
              description={t.cropsLivestock.gestationGuideNote}
              actionText={t.cropsLivestock.addPregnancy}
              onAction={() => openAddPregnancyModal()}
            />
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-xs">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500 tracking-wider">
                    <th className="py-3 px-4">{t.cropsLivestock.damAnimal}</th>
                    <th className="py-3 px-4">{t.cropsLivestock.breedingDate}</th>
                    <th className="py-3 px-4">{t.cropsLivestock.expectedDueDate}</th>
                    <th className="py-3 px-4 min-w-[200px]">
                      {t.cropsLivestock.gestationProgress}
                    </th>
                    <th className="py-3 px-4">{t.common.status}</th>
                    <th className="py-3 px-4 text-right">{t.common.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pregnancies.map((rec) => {
                    const isActive = rec.status === 'Pregnant' || rec.status === 'Monitoring';
                    return (
                      <tr key={rec.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">
                            {rec.tagNumber} — {rec.animalName}
                          </div>
                          <div className="text-xs text-slate-500">
                            {rec.animalType} • {rec.farmName}
                          </div>
                          {rec.sireInfo && (
                            <div className="text-[11px] text-slate-400 mt-0.5 truncate max-w-[220px]">
                              {rec.sireInfo}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-700">
                          <div>{formatDate(rec.breedingDate)}</div>
                          {rec.vetCheckDate && (
                            <div className="text-slate-400 mt-0.5">
                              Vet: {formatDate(rec.vetCheckDate)}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-xs">
                          <div className="font-semibold text-slate-800">
                            {formatDate(rec.expectedDueDate)}
                          </div>
                          {rec.status === 'Delivered' && rec.actualBirthDate && (
                            <div className="text-emerald-700 font-medium mt-0.5 flex items-center gap-1">
                              <Baby className="w-3.5 h-3.5" />
                              {formatDate(rec.actualBirthDate)} ({rec.offspringCount ?? 0})
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {isActive ? (
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-medium text-slate-700">
                                  {rec.daysElapsed} / {rec.totalGestationDays} d ({rec.progressPercent}%)
                                </span>
                                <span
                                  className={`font-bold ${
                                    rec.daysRemaining <= 0
                                      ? 'text-rose-600'
                                      : rec.daysRemaining <= 30
                                      ? 'text-amber-600'
                                      : 'text-violet-700'
                                  }`}
                                >
                                  {rec.daysRemaining <= 0
                                    ? `${Math.abs(rec.daysRemaining)} ${t.cropsLivestock.overdueDays}`
                                    : `${rec.daysRemaining} ${t.cropsLivestock.daysLeft}`}
                                </span>
                              </div>
                              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all ${
                                    rec.daysRemaining <= 0
                                      ? 'bg-rose-500'
                                      : rec.daysRemaining <= 30
                                      ? 'bg-amber-500'
                                      : 'bg-violet-600'
                                  }`}
                                  style={{ width: `${rec.progressPercent}%` }}
                                />
                              </div>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-500">
                              {rec.notes || '—'}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <Badge status={rec.status}>{rec.status}</Badge>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-xs"
                              onClick={() => openEditPregnancyModal(rec)}
                              leftIcon={<Edit2 className="w-3.5 h-3.5 text-violet-600" />}
                            >
                              {t.cropsLivestock.updateDelivery}
                            </Button>
                            <button
                              onClick={() =>
                                setDeleteTarget({
                                  type: 'pregnancy',
                                  id: rec.id,
                                  name: `${rec.tagNumber} (${rec.animalName})`,
                                })
                              }
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                              title={t.common.delete}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ======================= MODAL: PLANT CROP ======================= */}
      <Modal
        isOpen={cropModalOpen}
        onClose={() => setCropModalOpen(false)}
        title={t.cropsLivestock.addCrop}
        subtitle={t.cropsLivestock.subtitle}
      >
        <form onSubmit={handleSaveCrop} className="space-y-4">
          <Select
            label={t.cropsLivestock.farm}
            value={cropFarmId}
            onChange={(e) => setCropFarmId(Number(e.target.value))}
          >
            {farms.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} ({f.sizeHectares} {t.common.hectares})
              </option>
            ))}
          </Select>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={t.cropsLivestock.cropName}
              required
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              placeholder="e.g. Sweet Corn, Tomato, Rice"
            />
            <Input
              label="Variety / Hybrid"
              value={cropVariety}
              onChange={(e) => setCropVariety(e.target.value)}
              placeholder="e.g. Sugar King F1, RC 222"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label={`${t.cropsLivestock.area} (${t.common.hectares})`}
              type="number"
              step="0.1"
              required
              value={cropArea}
              onChange={(e) => setCropArea(e.target.value)}
            />
            <Input
              label="Planting Date"
              type="date"
              required
              value={cropPlantingDate}
              onChange={(e) => setCropPlantingDate(e.target.value)}
            />
            <Input
              label="Expected Harvest"
              type="date"
              value={cropExpectedHarvest}
              onChange={(e) => setCropExpectedHarvest(e.target.value)}
            />
          </div>

          <Select
            label={t.common.status}
            value={cropStatus}
            onChange={(e) => setCropStatus(e.target.value)}
            options={[
              { value: 'Growing', label: 'Growing' },
              { value: 'Vegetative', label: 'Vegetative' },
              { value: 'Flowering', label: 'Flowering' },
            ]}
          />

          <div className="w-full">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              {t.common.notes}
            </label>
            <textarea
              rows={2}
              value={cropNotes}
              onChange={(e) => setCropNotes(e.target.value)}
              placeholder="e.g. Basal fertilizer applied, furrow spacing 75cm."
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <Button type="button" variant="outline" onClick={() => setCropModalOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button type="submit" variant="primary">
              {t.common.save}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ======================= MODAL: LOG HARVEST ======================= */}
      <Modal
        isOpen={harvestModalOpen}
        onClose={() => setHarvestModalOpen(false)}
        title={`${t.cropsLivestock.markHarvested}: ${selectedCrop?.name}`}
      >
        <form onSubmit={handleHarvestSubmit} className="space-y-4">
          <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-xs text-emerald-800">
            <strong>{selectedCrop?.farmName}</strong> • {selectedCrop?.variety} (
            {selectedCrop?.areaPlantedHectares} {t.common.hectares})
          </div>

          <Input
            label={`${t.cropsLivestock.yield} (kg)`}
            type="number"
            step="1"
            min="1"
            required
            value={harvestYield}
            onChange={(e) => setHarvestYield(e.target.value)}
          />

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <Button type="button" variant="outline" onClick={() => setHarvestModalOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button type="submit" variant="primary">
              {t.common.save}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ======================= MODAL: REGISTER LIVESTOCK ======================= */}
      <Modal
        isOpen={livestockModalOpen}
        onClose={() => setLivestockModalOpen(false)}
        title={t.cropsLivestock.addLivestock}
        subtitle={t.cropsLivestock.subtitle}
      >
        <form onSubmit={handleSaveLivestock} className="space-y-4">
          <Select
            label={t.cropsLivestock.farm}
            value={animalFarmId}
            onChange={(e) => setAnimalFarmId(Number(e.target.value))}
          >
            {farms.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </Select>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Ear Tag / ID *"
              required
              value={animalTag}
              onChange={(e) => setAnimalTag(e.target.value)}
              placeholder="e.g. BOV-004"
            />
            <Input
              label="Animal Name"
              value={animalName}
              onChange={(e) => setAnimalName(e.target.value)}
              placeholder="e.g. Bella"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Species / Type"
              value={animalType}
              onChange={(e) => setAnimalType(e.target.value)}
              options={[
                { value: 'Cattle', label: 'Cattle (Bovine)' },
                { value: 'Goat', label: 'Goat (Caprine)' },
                { value: 'Swine', label: 'Swine / Pig' },
                { value: 'Carabao', label: 'Carabao (Water Buffalo)' },
                { value: 'Poultry', label: 'Poultry / Chicken flock' },
              ]}
            />
            <Input
              label="Breed *"
              required
              value={animalBreed}
              onChange={(e) => setAnimalBreed(e.target.value)}
              placeholder="e.g. Brahman, Anglo-Nubian"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Birth Date"
              type="date"
              required
              value={animalBirthDate}
              onChange={(e) => setAnimalBirthDate(e.target.value)}
            />
            <Select
              label="Gender"
              value={animalGender}
              onChange={(e) => setAnimalGender(e.target.value as any)}
              options={[
                { value: 'Female', label: t.cropsLivestock.female },
                { value: 'Male', label: t.cropsLivestock.male },
              ]}
            />
          </div>

          <Select
            label={t.common.status}
            value={animalStatus}
            onChange={(e) => setAnimalStatus(e.target.value)}
            options={[
              { value: 'Healthy', label: 'Healthy' },
              { value: 'Under Treatment', label: 'Under Treatment' },
              { value: 'Sick', label: 'Sick / Isolated' },
            ]}
          />

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <Button type="button" variant="outline" onClick={() => setLivestockModalOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button type="submit" variant="primary">
              {t.common.save}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ======================= MODAL: PREGNANCY MONITORING ADD/EDIT ======================= */}
      <Modal
        isOpen={pregnancyModalOpen}
        onClose={() => setPregnancyModalOpen(false)}
        title={
          editingPregnancy
            ? `${t.cropsLivestock.updateDelivery}: ${editingPregnancy.tagNumber} (${editingPregnancy.animalName})`
            : t.cropsLivestock.addPregnancy
        }
        subtitle={t.cropsLivestock.gestationGuideNote}
      >
        <form onSubmit={handleSavePregnancy} className="space-y-4">
          {!editingPregnancy && (
            <Select
              label={t.cropsLivestock.damAnimal}
              value={pregLivestockId}
              onChange={(e) =>
                handlePregnancyAnimalOrDateChange(
                  e.target.value ? Number(e.target.value) : '',
                  pregBreedingDate
                )
              }
            >
              {femaleLivestock.length === 0 ? (
                <option value="">No female livestock available</option>
              ) : (
                femaleLivestock.map((animal) => (
                  <option key={animal.id} value={animal.id}>
                    {animal.tagNumber} — {animal.name} ({animal.type} • {animal.farmName})
                  </option>
                ))
              )}
            </Select>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={`${t.cropsLivestock.breedingDate} *`}
              type="date"
              required
              value={pregBreedingDate}
              onChange={(e) =>
                handlePregnancyAnimalOrDateChange(pregLivestockId, e.target.value)
              }
            />
            <Input
              label={`${t.cropsLivestock.expectedDueDate} *`}
              type="date"
              required
              value={pregExpectedDueDate}
              onChange={(e) => setPregExpectedDueDate(e.target.value)}
              helperText={
                selectedPregAnimal
                  ? `${selectedPregAnimal.type}: ~${
                      GESTATION_DAYS_BY_TYPE[selectedPregAnimal.type] || 150
                    } days`
                  : undefined
              }
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={t.cropsLivestock.sireInfo}
              value={pregSireInfo}
              onChange={(e) => setPregSireInfo(e.target.value)}
              placeholder="e.g. Brahman Sire #BR-402 / AI"
            />
            <Input
              label={t.cropsLivestock.vetCheckDate}
              type="date"
              value={pregVetCheckDate}
              onChange={(e) => setPregVetCheckDate(e.target.value)}
            />
          </div>

          <Select
            label={t.common.status}
            value={pregStatus}
            onChange={(e) => setPregStatus(e.target.value)}
            options={[
              { value: 'Pregnant', label: t.cropsLivestock.statusPregnant },
              { value: 'Monitoring', label: t.cropsLivestock.statusMonitoring },
              { value: 'Delivered', label: t.cropsLivestock.statusDelivered },
              { value: 'Aborted / Lost', label: t.cropsLivestock.statusLost },
            ]}
          />

          {pregStatus === 'Delivered' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl">
              <Input
                label={t.cropsLivestock.actualBirthDate}
                type="date"
                required
                value={pregActualBirthDate}
                onChange={(e) => setPregActualBirthDate(e.target.value)}
              />
              <Input
                label={t.cropsLivestock.offspringCount}
                type="number"
                min="0"
                required
                value={pregOffspringCount}
                onChange={(e) => setPregOffspringCount(e.target.value)}
                placeholder="e.g. 1"
              />
            </div>
          )}

          <div className="w-full">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              {t.common.notes}
            </label>
            <textarea
              rows={2}
              value={pregNotes}
              onChange={(e) => setPregNotes(e.target.value)}
              placeholder="Palpation findings, nutrition ration, or kidding/calving notes..."
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <Button type="button" variant="outline" onClick={() => setPregnancyModalOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button type="submit" variant="primary" disabled={!editingPregnancy && !pregLivestockId}>
              {t.common.save}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ======================= MODAL: HEALTH RECORDS ======================= */}
      <Modal
        isOpen={healthModalOpen}
        onClose={() => setHealthModalOpen(false)}
        title={`${t.cropsLivestock.healthLog}: ${selectedAnimal?.tagNumber} (${selectedAnimal?.name})`}
        maxWidth="xl"
      >
        <div className="space-y-6">
          <form
            onSubmit={handleAddHealthRecord}
            className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3"
          >
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              {t.cropsLivestock.healthLog}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Select
                label="Event Type"
                value={healthType}
                onChange={(e) => setHealthType(e.target.value)}
                options={[
                  { value: 'Vaccination', label: 'Vaccination' },
                  { value: 'Deworming', label: 'Deworming' },
                  { value: 'Medical Treatment', label: 'Medical Treatment' },
                  { value: 'Routine Checkup', label: 'Routine Checkup' },
                ]}
              />
              <Input
                label="Cost (₱)"
                type="number"
                value={healthCost}
                onChange={(e) => setHealthCost(e.target.value)}
              />
              <Input
                label="Administered By"
                value={healthAdminBy}
                onChange={(e) => setHealthAdminBy(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Description & Medication"
                required
                value={healthDesc}
                onChange={(e) => setHealthDesc(e.target.value)}
                placeholder="e.g. Foot rot cleaning and antiseptic spray"
              />
              <Input
                label="Next Due Date"
                type="date"
                value={healthNextDue}
                onChange={(e) => setHealthNextDue(e.target.value)}
              />
            </div>

            <div className="flex justify-end pt-1">
              <Button type="submit" variant="primary" size="sm">
                {t.common.save}
              </Button>
            </div>
          </form>

          <div>
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              {t.cropsLivestock.healthLog} ({animalDetail?.healthRecords?.length || 0})
            </h4>

            {loadingHealth ? (
              <Loading message={t.common.loading} />
            ) : animalDetail?.healthRecords?.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">{t.common.noRecords}</p>
            ) : (
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {animalDetail?.healthRecords?.map((h: any) => (
                  <div
                    key={h.id}
                    className="p-3 bg-white border border-slate-200 rounded-lg flex items-start justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{h.type}</span>
                        <span className="text-slate-400">• {formatDate(h.date)}</span>
                        {h.treatmentCost > 0 && (
                          <span className="text-rose-600 font-semibold">
                            {formatCurrency(h.treatmentCost)}
                          </span>
                        )}
                      </div>
                      <p className="text-slate-600 mt-1">{h.description}</p>
                      <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-3">
                        <span>Admin: {h.administeredBy}</span>
                        {h.nextDueDate && <span>Next due: {formatDate(h.nextDueDate)}</span>}
                      </div>
                    </div>

                    <button
                      onClick={() =>
                        setDeleteTarget({
                          type: 'health',
                          id: h.id,
                          name: `${h.type} event (${h.description})`,
                        })
                      }
                      className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                      title={t.common.delete}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleExecuteDelete}
        title={t.common.confirmDelete}
        message={`${deleteTarget?.name || ''}`}
        confirmText={t.common.yesDelete}
        isLoading={isDeleting}
      />
    </div>
  );
};
