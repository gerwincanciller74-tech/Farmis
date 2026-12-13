import React, { useState, useEffect } from 'react';
import {
  CircleDollarSign,
  TrendingUp,
  TrendingDown,
  Plus,
  Filter,
  Trash2,
  Calendar,
  FileText,
  DollarSign,
} from 'lucide-react';
import { useFarm } from '../context/FarmContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { financeApi } from '../api/financeApi';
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

export const FinancialsPage: React.FC = () => {
  const { farms, selectedFarmId } = useFarm();
  const { showToast } = useToast();
  const { t } = useLanguage();
  const [records, setRecords] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [typeFilter, setTypeFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Deletion state
  const [recordToDelete, setRecordToDelete] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [farmId, setFarmId] = useState<number>(farms[0]?.id || 1);
  const [transType, setTransType] = useState<'Income' | 'Expense'>('Expense');
  const [categoryId, setCategoryId] = useState<number>(5);
  const [amount, setAmount] = useState('1500');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [reference, setReference] = useState('');

  const fetchFinanceData = async () => {
    setLoading(true);
    try {
      const [recordsRes, catRes] = await Promise.all([
        financeApi.getAll({
          farmId: selectedFarmId || undefined,
          type: typeFilter !== 'All' ? typeFilter : undefined,
          categoryId: categoryFilter !== 'All' ? Number(categoryFilter) : undefined,
        }),
        financeApi.getCategories(),
      ]);

      if (recordsRes.success) setRecords(recordsRes.data);
      if (catRes.success) setCategories(catRes.data);
    } catch (err) {
      console.error('Failed to load financial records:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinanceData();
  }, [selectedFarmId, typeFilter, categoryFilter]);

  const handleCreateRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await financeApi.create({
        farmId,
        categoryId,
        type: transType,
        amount: Number(amount),
        date,
        description,
        reference,
      });
      showToast(`${transType} record logged successfully!`);
      setModalOpen(false);
      fetchFinanceData();
    } catch (err: any) {
      showToast(err.message || 'Failed to record transaction', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!recordToDelete) return;
    setIsDeleting(true);
    try {
      await financeApi.delete(recordToDelete.id);
      showToast('Financial transaction deleted.');
      fetchFinanceData();
      setRecordToDelete(null);
    } catch (err: any) {
      showToast(err.message || 'Failed to delete transaction', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const totalIncome = records
    .filter((r) => r.type === 'Income')
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);
  const totalExpense = records
    .filter((r) => r.type === 'Expense')
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);
  const netBalance = totalIncome - totalExpense;

  const filteredCategories = categories.filter((c) => c.type === transType);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.pages.financialsTitle}</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {t.pages.financialsSubtitle}
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            setDescription('');
            setReference('');
            setModalOpen(true);
          }}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          {t.pages.addTransaction}
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase">Total Revenue</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-700 mt-2">{formatCurrency(totalIncome)}</p>
          <span className="text-xs text-slate-500 mt-0.5 block">From crop and livestock sales</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase">Total Expenses</span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-rose-600 mt-2">{formatCurrency(totalExpense)}</p>
          <span className="text-xs text-slate-500 mt-0.5 block">Seeds, fertilizers, labor, vet care</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase">Net Farm Profit</span>
            <div className="w-8 h-8 rounded-lg bg-slate-50 text-slate-700 flex items-center justify-center">
              <CircleDollarSign className="w-4 h-4" />
            </div>
          </div>
          <p
            className={`text-2xl font-bold mt-2 ${
              netBalance >= 0 ? 'text-slate-900' : 'text-rose-600'
            }`}
          >
            {formatCurrency(netBalance)}
          </p>
          <span className="text-xs text-slate-500 mt-0.5 block">Net operational farm margin</span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase">Type:</span>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none"
            >
              <option value="All">All Types</option>
              <option value="Income">Income (Revenue)</option>
              <option value="Expense">Expense (Cost)</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase">Category:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.type})
                </option>
              ))}
            </select>
          </div>
        </div>

        <span className="text-xs text-slate-500">
          Showing {records.length} financial transaction(s)
        </span>
      </div>

      {/* Ledger Table */}
      <Card title="Financial Ledger" subtitle="Itemized history of farm transactions">
        {loading ? (
          <Loading message="Loading financial ledger..." />
        ) : records.length === 0 ? (
          <EmptyState
            icon={<CircleDollarSign className="w-8 h-8" />}
            title="No transactions logged"
            description="Record payments received from crops or receipts for fertilizers, seeds, and labor."
            actionText="Record Transaction"
            onAction={() => setModalOpen(true)}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500 tracking-wider">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Farm Parcel</th>
                  <th className="py-3 px-4">Ref / Receipt</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((r) => {
                  const isIncome = r.type === 'Income';
                  return (
                    <tr key={r.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        {formatDate(r.date)}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900 max-w-sm">
                        {r.description}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700">
                          {r.categoryName}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{r.farmName}</td>
                      <td className="py-3.5 px-4 text-xs font-mono text-slate-500">
                        {r.reference || '—'}
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right font-bold whitespace-nowrap ${
                          isIncome ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {isIncome ? `+${formatCurrency(r.amount)}` : `-${formatCurrency(r.amount)}`}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setRecordToDelete(r)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                          title="Delete transaction"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* RECORD TRANSACTION MODAL */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record Financial Transaction"
        subtitle="Log farm income or operating expenses with official receipt references."
      >
        <form onSubmit={handleCreateRecord} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setTransType('Expense');
                const firstExp = categories.find((c) => c.type === 'Expense');
                if (firstExp) setCategoryId(firstExp.id);
              }}
              className={`p-3 rounded-xl border text-center font-bold text-xs transition-colors cursor-pointer ${
                transType === 'Expense'
                  ? 'border-rose-500 bg-rose-50 text-rose-700'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              📉 Expense (Cost)
            </button>

            <button
              type="button"
              onClick={() => {
                setTransType('Income');
                const firstInc = categories.find((c) => c.type === 'Income');
                if (firstInc) setCategoryId(firstInc.id);
              }}
              className={`p-3 rounded-xl border text-center font-bold text-xs transition-colors cursor-pointer ${
                transType === 'Income'
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              📈 Income (Revenue)
            </button>
          </div>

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
              label="Classification Category"
              value={categoryId}
              onChange={(e) => setCategoryId(Number(e.target.value))}
            >
              {filteredCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Amount (₱)"
              type="number"
              step="0.01"
              min="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 2500.00"
            />
            <Input
              label="Transaction Date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <Input
            label="Transaction Description"
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Purchased 4 bags complete fertilizer from supplier"
          />

          <Input
            label="Receipt / Reference / Invoice #"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="e.g. OR-99214 or INV-1002"
          />

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Transaction
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(recordToDelete)}
        onClose={() => setRecordToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Financial Transaction"
        message={`Are you sure you want to delete this ${recordToDelete?.type} record of ${formatCurrency(recordToDelete?.amount)} (${recordToDelete?.description})?`}
        confirmText="Yes, Delete Transaction"
        isLoading={isDeleting}
      />
    </div>
  );
};
