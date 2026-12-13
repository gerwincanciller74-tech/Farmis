import React, { useState, useEffect } from 'react';
import {
  CalendarCheck2,
  Plus,
  Search,
  Filter,
  Trash2,
  Edit2,
  Calendar,
  CheckCircle,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useFarm } from '../context/FarmContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { activityApi } from '../api/activityApi';
import { cropApi } from '../api/cropApi';
import { livestockApi } from '../api/livestockApi';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Loading } from '../components/ui/Loading';
import { EmptyState } from '../components/ui/EmptyState';
import { formatDate, formatCurrency } from '../utils/formatters';

export const ActivitiesPage: React.FC = () => {
  const { farms, selectedFarmId } = useFarm();
  const { showToast } = useToast();
  const { t } = useLanguage();
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Deletion confirm dialog state
  const [activityToDelete, setActivityToDelete] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Form Fields
  const [farmId, setFarmId] = useState<number>(farms[0]?.id || 1);
  const [activityType, setActivityType] = useState('Weeding & Cultivation');
  const [targetType, setTargetType] = useState<'general' | 'crop' | 'livestock'>('general');
  const [targetCropId, setTargetCropId] = useState<number | ''>('');
  const [targetAnimalId, setTargetAnimalId] = useState<number | ''>('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [laborCost, setLaborCost] = useState('0');
  const [status, setStatus] = useState<'Scheduled' | 'In Progress' | 'Completed'>('Completed');

  // Related targets for selection
  const [cropsList, setCropsList] = useState<any[]>([]);
  const [livestockList, setLivestockList] = useState<any[]>([]);

  const fetchActivities = async () => {
    setLoading(true);
    try {
      const res = await activityApi.getAll({
        farmId: selectedFarmId || undefined,
        search: search || undefined,
        activityType: typeFilter !== 'All' ? typeFilter : undefined,
        status: statusFilter !== 'All' ? statusFilter : undefined,
      });
      if (res.success) {
        setActivities(res.data);
      }
    } catch (err) {
      console.error('Failed to load activities:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTargets = async (targetFarmId: number) => {
    try {
      const [cropsRes, liveRes] = await Promise.all([
        cropApi.getAll({ farmId: targetFarmId }),
        livestockApi.getAll({ farmId: targetFarmId }),
      ]);
      if (cropsRes.success) setCropsList(cropsRes.data);
      if (liveRes.success) setLivestockList(liveRes.data);
    } catch (err) {
      console.error('Error fetching targets:', err);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, [selectedFarmId, typeFilter, statusFilter]);

  useEffect(() => {
    fetchTargets(farmId);
  }, [farmId]);

  const openCreateModal = () => {
    setEditingId(null);
    setActivityType('Weeding & Cultivation');
    setTargetType('general');
    setTargetCropId('');
    setTargetAnimalId('');
    setDate(new Date().toISOString().split('T')[0]);
    setDescription('');
    setLaborCost('0');
    setStatus('Completed');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {
        farmId,
        activityType,
        date,
        description,
        laborCost: Number(laborCost),
        status,
        cropId: targetType === 'crop' && targetCropId ? Number(targetCropId) : null,
        livestockId: targetType === 'livestock' && targetAnimalId ? Number(targetAnimalId) : null,
      };

      if (editingId) {
        await activityApi.update(editingId, payload);
        showToast('Activity record updated successfully!');
      } else {
        await activityApi.create(payload);
        showToast('Farm activity logged successfully!');
      }

      setModalOpen(false);
      fetchActivities();
    } catch (err: any) {
      showToast(err.message || 'Failed to save activity', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!activityToDelete) return;
    setIsDeleting(true);
    try {
      await activityApi.delete(activityToDelete.id);
      showToast('Activity log removed.');
      fetchActivities();
      setActivityToDelete(null);
    } catch (err: any) {
      showToast(err.message || 'Failed to delete activity', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.pages.activitiesTitle}</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {t.pages.activitiesSubtitle}
          </p>
        </div>
        <Button
          variant="primary"
          onClick={openCreateModal}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          {t.pages.logActivity}
        </Button>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-3 min-w-[280px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search activity description or type..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchActivities()}
              className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <Button variant="secondary" size="sm" onClick={fetchActivities}>
            Search
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="All">All Operation Types</option>
            <option value="Land Preparation">Land Preparation</option>
            <option value="Planting">Planting</option>
            <option value="Weeding & Cultivation">Weeding & Cultivation</option>
            <option value="Spraying / Pest Control">Spraying / Pest Control</option>
            <option value="Fertilizing">Fertilizing</option>
            <option value="Livestock Healthcare">Livestock Healthcare</option>
            <option value="Harvesting">Harvesting</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="All">All Statuses</option>
            <option value="Completed">Completed</option>
            <option value="Scheduled">Scheduled</option>
            <option value="In Progress">In Progress</option>
          </select>
        </div>
      </div>

      {/* Activities Feed / Table */}
      {loading ? (
        <Loading message="Loading field activity logs..." />
      ) : activities.length === 0 ? (
        <EmptyState
          icon={<CalendarCheck2 className="w-8 h-8" />}
          title="No farm activities logged"
          description="Keep detailed daily records of land preparation, seeding, weeding, fertilization, and harvesting."
          actionText="Log Farm Activity"
          onAction={openCreateModal}
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-xs">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500 tracking-wider">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Activity & Description</th>
                <th className="py-3 px-4">Farm & Target Asset</th>
                <th className="py-3 px-4">Labor Cost</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activities.map((act) => (
                <tr key={act.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap font-medium">
                    {formatDate(act.date)}
                  </td>
                  <td className="py-3.5 px-4 max-w-md">
                    <span className="font-semibold text-slate-900 block">{act.activityType}</span>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{act.description}</p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">
                    <span className="font-medium text-slate-800 block">{act.farmName}</span>
                    <span className="text-xs text-slate-400">{act.targetName}</span>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    {act.laborCost > 0 ? (
                      <span className="text-rose-600 font-semibold text-xs">
                        {formatCurrency(act.laborCost)}
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">Free / Self-labor</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge status={act.status}>{act.status}</Badge>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => setActivityToDelete(act)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                      title="Delete activity record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Log Activity Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Farm Activity' : 'Log Farm Activity'}
        subtitle="Record daily fieldwork, labor expenditures, and linked crop or animal targets."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Farm Parcel"
              value={farmId}
              onChange={(e) => setFarmId(Number(e.target.value))}
            >
              {farms.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </Select>

            <Select
              label="Operation Type"
              value={activityType}
              onChange={(e) => setActivityType(e.target.value)}
              options={[
                { value: 'Land Preparation', label: 'Land Preparation / Plowing' },
                { value: 'Planting', label: 'Planting / Direct Seeding' },
                { value: 'Weeding & Cultivation', label: 'Weeding & Cultivation' },
                { value: 'Spraying / Pest Control', label: 'Spraying / Pest Control' },
                { value: 'Fertilizing', label: 'Fertilizing / Soil Conditioning' },
                { value: 'Livestock Healthcare', label: 'Livestock Healthcare / Feeding' },
                { value: 'Harvesting', label: 'Harvesting & Threshing' },
                { value: 'Maintenance', label: 'Equipment & Infrastructure Maintenance' },
              ]}
            />
          </div>

          {/* Target link radio */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Link Activity Target
            </label>
            <div className="flex items-center gap-4 text-xs font-medium text-slate-700 mb-2">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="targetType"
                  checked={targetType === 'general'}
                  onChange={() => setTargetType('general')}
                />
                General Farm Paddock
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="targetType"
                  checked={targetType === 'crop'}
                  onChange={() => setTargetType('crop')}
                />
                Specific Crop Plot
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="targetType"
                  checked={targetType === 'livestock'}
                  onChange={() => setTargetType('livestock')}
                />
                Specific Livestock
              </label>
            </div>

            {targetType === 'crop' && (
              <Select
                value={targetCropId}
                onChange={(e) => setTargetCropId(e.target.value ? Number(e.target.value) : '')}
              >
                <option value="">-- Choose Crop Plot --</option>
                {cropsList.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.variety}) - {c.status}
                  </option>
                ))}
              </Select>
            )}

            {targetType === 'livestock' && (
              <Select
                value={targetAnimalId}
                onChange={(e) => setTargetAnimalId(e.target.value ? Number(e.target.value) : '')}
              >
                <option value="">-- Choose Livestock --</option>
                {livestockList.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.tagNumber} ({l.name || l.type})
                  </option>
                ))}
              </Select>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Date Performed"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />

            <Input
              label="Labor & Operational Cost (₱)"
              type="number"
              step="1"
              min="0"
              value={laborCost}
              onChange={(e) => setLaborCost(e.target.value)}
              helperText="Values > 0 are automatically recorded in financial ledger"
            />
          </div>

          <Select
            label="Activity Status"
            value={status}
            onChange={(e) => setStatus(e.target.value as any)}
            options={[
              { value: 'Completed', label: 'Completed' },
              { value: 'In Progress', label: 'In Progress' },
              { value: 'Scheduled', label: 'Scheduled (Upcoming task)' },
            ]}
          />

          <div className="w-full">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Task Description & Observations *
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Applied 8 bags vermicompost along ridges before morning rainfall. Two hired farm laborers."
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Log Activity
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(activityToDelete)}
        onClose={() => setActivityToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Activity Log"
        message={`Are you sure you want to delete this activity log: "${activityToDelete?.activityType} (${activityToDelete?.description})"?`}
        confirmText="Yes, Delete Log"
        isLoading={isDeleting}
      />
    </div>
  );
};
