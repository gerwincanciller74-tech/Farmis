import React, { useState, useEffect } from 'react';
import {
  Boxes,
  Plus,
  AlertTriangle,
  ArrowDownRight,
  History,
  Trash2,
  Edit2,
  CheckCircle2,
  Search,
} from 'lucide-react';
import { useFarm } from '../context/FarmContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { inputApi } from '../api/inputApi';
import { cropApi } from '../api/cropApi';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Loading } from '../components/ui/Loading';
import { EmptyState } from '../components/ui/EmptyState';
import { formatCurrency, formatDate } from '../utils/formatters';

export const InventoryPage: React.FC = () => {
  const { farms, selectedFarmId } = useFarm();
  const { showToast } = useToast();
  const { t } = useLanguage();
  const [inputs, setInputs] = useState<any[]>([]);
  const [usageHistory, setUsageHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [crops, setCrops] = useState<any[]>([]);

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [selectedInputForApply, setSelectedInputForApply] = useState<any>(null);

  // Deletion state
  const [itemToDelete, setItemToDelete] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Form: Create Input
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Fertilizer');
  const [quantity, setQuantity] = useState('10');
  const [unit, setUnit] = useState('Bags (50kg)');
  const [unitCost, setUnitCost] = useState('450');
  const [reorderLevel, setReorderLevel] = useState('5');
  const [supplier, setSupplier] = useState('');
  const [notes, setNotes] = useState('');

  // Form: Apply Usage
  const [applyFarmId, setApplyFarmId] = useState<number>(farms[0]?.id || 1);
  const [applyCropId, setApplyCropId] = useState<number | ''>('');
  const [applyQuantity, setApplyQuantity] = useState('2');
  const [applyDate, setApplyDate] = useState(new Date().toISOString().split('T')[0]);
  const [applyNotes, setApplyNotes] = useState('');
  const [applyError, setApplyError] = useState<string | null>(null);

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const [inputsRes, usageRes, cropsRes] = await Promise.all([
        inputApi.getAll(),
        inputApi.getUsageHistory({ farmId: selectedFarmId || undefined }),
        cropApi.getAll({ farmId: selectedFarmId || undefined }),
      ]);
      if (inputsRes.success) setInputs(inputsRes.data);
      if (usageRes.success) setUsageHistory(usageRes.data);
      if (cropsRes.success) setCrops(cropsRes.data);
    } catch (err) {
      console.error('Failed to load inventory data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [selectedFarmId]);

  const handleCreateInput = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await inputApi.create({
        name,
        category,
        quantity: Number(quantity),
        unit,
        unitCost: Number(unitCost),
        reorderLevel: Number(reorderLevel),
        supplier,
        notes,
      });
      showToast(`Supply item "${name}" added to inventory!`);
      setCreateModalOpen(false);
      fetchInventory();
    } catch (err: any) {
      showToast(err.message || 'Failed to add supply item', 'error');
    }
  };

  const openApplyModal = (item: any) => {
    setSelectedInputForApply(item);
    setApplyQuantity('1');
    setApplyNotes('');
    setApplyError(null);
    setApplyModalOpen(true);
  };

  const handleApplyUsage = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplyError(null);
    if (!selectedInputForApply || !applyCropId) {
      setApplyError('Please select target crop plot');
      return;
    }

    try {
      await inputApi.recordUsage({
        farmId: applyFarmId,
        cropId: Number(applyCropId),
        inputId: selectedInputForApply.id,
        quantityUsed: Number(applyQuantity),
        dateUsed: applyDate,
        notes: applyNotes,
      });

      showToast(
        `Applied ${applyQuantity} ${selectedInputForApply.unit} to crop plot. Stock deducted!`
      );
      setApplyModalOpen(false);
      fetchInventory();
    } catch (err: any) {
      setApplyError(err.message || 'Failed to record usage');
    }
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    try {
      await inputApi.delete(itemToDelete.id);
      showToast(`Item "${itemToDelete.name}" removed from inventory.`);
      fetchInventory();
      setItemToDelete(null);
    } catch (err: any) {
      showToast(err.message || 'Failed to delete inventory item', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const totalValue = inputs.reduce(
    (sum, i) => sum + Number(i.quantity || 0) * Number(i.unitCost || 0),
    0
  );
  const lowStockCount = inputs.filter((i) => i.isLowStock).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {t.pages.inventoryTitle}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {t.pages.inventorySubtitle}
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            setName('');
            setSupplier('');
            setCreateModalOpen(true);
          }}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          {t.pages.addInventory}
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-xs font-semibold text-slate-400 uppercase">Total Stock Value</span>
          <p className="text-xl font-bold text-slate-900 mt-1">{formatCurrency(totalValue)}</p>
          <span className="text-[11px] text-slate-500 mt-0.5 block">Estimated inventory worth</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-xs font-semibold text-slate-400 uppercase">Catalog Items</span>
          <p className="text-xl font-bold text-emerald-700 mt-1">{inputs.length} Items</p>
          <span className="text-[11px] text-slate-500 mt-0.5 block">Across all categories</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-xs font-semibold text-slate-400 uppercase">Reorder Alerts</span>
          <p
            className={`text-xl font-bold mt-1 ${
              lowStockCount > 0 ? 'text-rose-600' : 'text-slate-900'
            }`}
          >
            {lowStockCount} Item(s)
          </p>
          <span className="text-[11px] text-slate-500 mt-0.5 block">At or below reorder threshold</span>
        </div>
      </div>

      {/* Main Inventory Table */}
      <Card
        title="Stock Level Management"
        subtitle="Current warehouse and on-farm supply stock"
      >
        {loading ? (
          <Loading message="Loading supply inventory..." />
        ) : inputs.length === 0 ? (
          <EmptyState
            icon={<Boxes className="w-8 h-8" />}
            title="No inventory recorded"
            description="Add seeds, fertilizers, veterinary medicines, or livestock feed supplies."
            actionText="Add Supply Item"
            onAction={() => setCreateModalOpen(true)}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500 tracking-wider">
                  <th className="py-3 px-4">Supply Item</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Remaining Stock</th>
                  <th className="py-3 px-4">Unit Cost</th>
                  <th className="py-3 px-4">Stock Value</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inputs.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {item.name}
                      {item.supplier && (
                        <span className="block text-xs font-normal text-slate-500">
                          Supplier: {item.supplier}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{item.category}</td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-slate-800 text-sm">
                        {item.quantity} {item.unit}
                      </span>
                      <span className="block text-[10px] text-slate-400">
                        Min alert: {item.reorderLevel} {item.unit}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700">{formatCurrency(item.unitCost)}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {formatCurrency(item.quantity * item.unitCost)}
                    </td>
                    <td className="py-3 px-4">
                      {item.isLowStock ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-700 border border-rose-200">
                          <AlertTriangle className="w-3 h-3" /> Low Stock
                        </span>
                      ) : (
                        <Badge variant="primary">Adequate</Badge>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          className="text-xs"
                          onClick={() => openApplyModal(item)}
                          disabled={item.quantity <= 0}
                          leftIcon={<ArrowDownRight className="w-3.5 h-3.5 text-emerald-600" />}
                        >
                          Apply to Crop
                        </Button>
                        <button
                          onClick={() => setItemToDelete(item)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                          title="Delete Item"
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
      </Card>

      {/* Input Usage Audit History */}
      <Card
        title="Input Application History"
        subtitle="Auditable records linking fertilizer, seed, and chemical usage directly to crops"
      >
        {usageHistory.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">
            No crop input applications recorded yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {usageHistory.map((u) => (
              <div key={u.id} className="py-3 flex items-start justify-between gap-4 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800">
                      Applied {u.quantityUsed} {u.inputUnit} of {u.inputName}
                    </span>
                    <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-medium">
                      Plot: {u.cropName} ({u.farmName})
                    </span>
                  </div>
                  {u.notes && <p className="text-slate-500 mt-1">{u.notes}</p>}
                </div>
                <span className="text-slate-400 whitespace-nowrap">{formatDate(u.dateUsed)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* MODAL: ADD INPUT */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Add Inventory Item"
        subtitle="Register fertilizer, seeds, pest controls, or livestock feeds."
      >
        <form onSubmit={handleCreateInput} className="space-y-4">
          <Input
            label="Item Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Complete Fertilizer 14-14-14"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Supply Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={[
                { value: 'Fertilizer', label: 'Fertilizer & Soil Conditioner' },
                { value: 'Seeds', label: 'Seeds & Planting Materials' },
                { value: 'Pesticide', label: 'Pesticide / Herbicide / Organic spray' },
                { value: 'Animal Feed', label: 'Animal Feed & Minerals' },
                { value: 'Veterinary Supplies', label: 'Veterinary Supplies' },
                { value: 'Tools & Hardware', label: 'Tools & Hardware' },
              ]}
            />
            <Input
              label="Packaging Unit"
              required
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="e.g. Bags (50kg), Liters, Packs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Starting Quantity"
              type="number"
              min="0"
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
            <Input
              label="Unit Cost (₱)"
              type="number"
              min="0"
              required
              value={unitCost}
              onChange={(e) => setUnitCost(e.target.value)}
            />
            <Input
              label="Reorder Alert Level"
              type="number"
              min="0"
              required
              value={reorderLevel}
              onChange={(e) => setReorderLevel(e.target.value)}
            />
          </div>

          <Input
            label="Supplier / Distributor"
            value={supplier}
            onChange={(e) => setSupplier(e.target.value)}
            placeholder="e.g. Bukidnon Agro Traders"
          />

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <Button type="button" variant="outline" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Inventory Item
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL: APPLY USAGE TO CROP */}
      <Modal
        isOpen={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        title={`Apply Input: ${selectedInputForApply?.name}`}
        subtitle="Deduct used quantity from inventory and assign usage to a crop."
      >
        <form onSubmit={handleApplyUsage} className="space-y-4">
          {applyError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg font-medium">
              {applyError}
            </div>
          )}

          <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-lg text-xs text-emerald-800">
            Available Stock: <strong>{selectedInputForApply?.quantity} {selectedInputForApply?.unit}</strong>
          </div>

          <Select
            label="Target Farm Parcel"
            value={applyFarmId}
            onChange={(e) => setApplyFarmId(Number(e.target.value))}
          >
            {farms.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </Select>

          <Select
            label="Target Crop Plot"
            required
            value={applyCropId}
            onChange={(e) => setApplyCropId(Number(e.target.value))}
          >
            <option value="">-- Choose Crop Plot --</option>
            {crops
              .filter((c) => c.farmId === applyFarmId)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.variety}) - Stage: {c.status}
                </option>
              ))}
          </Select>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={`Quantity Used (${selectedInputForApply?.unit})`}
              type="number"
              min="0.1"
              max={selectedInputForApply?.quantity}
              step="0.1"
              required
              value={applyQuantity}
              onChange={(e) => setApplyQuantity(e.target.value)}
            />
            <Input
              label="Application Date"
              type="date"
              required
              value={applyDate}
              onChange={(e) => setApplyDate(e.target.value)}
            />
          </div>

          <Input
            label="Notes / Dosage / Application Method"
            value={applyNotes}
            onChange={(e) => setApplyNotes(e.target.value)}
            placeholder="e.g. Side-dressed 10cm from base stalks"
          />

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <Button type="button" variant="outline" onClick={() => setApplyModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Confirm & Deduct Stock
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={Boolean(itemToDelete)}
        onClose={() => setItemToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Supply Item"
        message={`Are you sure you want to permanently delete "${itemToDelete?.name}" from your supply inventory?`}
        confirmText="Yes, Delete Item"
        isLoading={isDeleting}
      />
    </div>
  );
};
