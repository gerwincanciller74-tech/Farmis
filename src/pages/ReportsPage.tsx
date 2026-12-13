import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  Printer,
  TrendingUp,
  TrendingDown,
  PieChart,
  Calendar,
  Wheat,
  Tractor,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { useFarm } from '../context/FarmContext';
import { useLanguage } from '../context/LanguageContext';
import { reportApi } from '../api/reportApi';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Loading } from '../components/ui/Loading';
import { formatCurrency, formatDate } from '../utils/formatters';

export const ReportsPage: React.FC = () => {
  const { selectedFarmId, selectedFarm } = useFarm();
  const { t } = useLanguage();
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      setLoading(true);
      try {
        const res = await reportApi.getSummary(selectedFarmId || undefined);
        if (res.success) setSummary(res.data);
      } catch (err) {
        console.error('Failed to load summary report:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [selectedFarmId]);

  if (loading) return <Loading message="Compiling farm analytics and report tables..." />;

  const handlePrint = () => {
    window.print();
  };

  const totalIncome = summary?.totalIncome || 0;
  const totalExpenses = summary?.totalExpenses || 0;
  const netProfit = summary?.netProfit || 0;
  const marginPercent = totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(1) : 0;

  return (
    <div className="space-y-6 print:p-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {t.pages.reportsTitle}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {t.pages.reportsSubtitle}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handlePrint}
          leftIcon={<Printer className="w-4 h-4" />}
        >
          Print / Export Report
        </Button>
      </div>

      {/* Official Printable Report Container */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs print:border-none print:shadow-none space-y-6">
        {/* Report Header for Paper / PDF */}
        <div className="border-b border-slate-200 pb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 uppercase tracking-wider">
                FarmMIS Automated Report
              </span>
              <span className="text-xs text-slate-400">
                Generated: {formatDate(new Date().toISOString())}
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              {selectedFarm ? `Farm Audit: ${selectedFarm.name}` : 'Comprehensive Multi-Farm Summary Report'}
            </h2>
            <p className="text-xs text-slate-500">
              Scope: {selectedFarm ? `Sole parcel (${selectedFarm.sizeHectares} ha)` : `${summary?.totalFarms || 0} registered parcels (${summary?.totalAreaHectares || 0} ha total)`}
            </p>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Overall Operating Status</span>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 inline-block mt-0.5">
              Healthy Agronomic Operations
            </span>
          </div>
        </div>

        {/* Financial Highlights */}
        <div>
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
            1. Financial Performance Statement
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Gross Farm Revenue</span>
              <p className="text-lg font-bold text-emerald-700 mt-1">{formatCurrency(totalIncome)}</p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Operating Expenditures</span>
              <p className="text-lg font-bold text-rose-600 mt-1">{formatCurrency(totalExpenses)}</p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Net Farm Margin</span>
              <p className={`text-lg font-bold mt-1 ${netProfit >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
                {formatCurrency(netProfit)}
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Profit Margin Rate</span>
              <p className="text-lg font-bold text-teal-700 mt-1">{marginPercent}%</p>
            </div>
          </div>
        </div>

        {/* Category Breakdown with Progress Bars */}
        <div>
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
            2. Cash Flow by Category Breakdown
          </h3>
          {summary?.categoryBreakdown?.length === 0 ? (
            <p className="text-xs text-slate-400 py-3">No categorized transactions available.</p>
          ) : (
            <div className="space-y-3">
              {summary?.categoryBreakdown?.map((cat: any) => {
                const isIncome = cat.type === 'Income';
                const baseTotal = isIncome ? totalIncome : totalExpenses;
                const sharePercent = baseTotal > 0 ? ((cat.total / baseTotal) * 100).toFixed(1) : 0;

                return (
                  <div key={cat.id} className="p-3 bg-slate-50/70 rounded-lg border border-slate-100">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-slate-800">
                        {cat.name} ({cat.count} transactions)
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{formatCurrency(cat.total)}</span>
                        <span className="text-[10px] text-slate-500">({sharePercent}% of {cat.type})</span>
                      </div>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${isIncome ? 'bg-emerald-500' : 'bg-rose-500'}`}
                        style={{ width: `${Math.min(Number(sharePercent), 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Agronomic Production & Health Overview */}
        <div>
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
            3. Agronomic Assets & Productivity Summary
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <span className="font-bold text-slate-800 block">Cultivated Crop Parcels</span>
              <div className="flex justify-between text-slate-600">
                <span>Active Crop Plantings:</span>
                <span className="font-bold text-slate-900">{summary?.activeCrops}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Total Monitored Area:</span>
                <span className="font-bold text-slate-900">{summary?.totalAreaHectares} ha</span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <span className="font-bold text-slate-800 block">{t.cropsLivestock.livestockTab}</span>
              <div className="flex justify-between text-slate-600">
                <span>{t.dashboard.totalLivestock}:</span>
                <span className="font-bold text-slate-900">{summary?.totalLivestock}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>{t.dashboard.healthyCount}:</span>
                <span className="font-bold text-emerald-700">{summary?.healthyLivestock}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>{t.cropsLivestock.activePregnancies}:</span>
                <span className="font-bold text-violet-700">{summary?.pregnantLivestock ?? 0}</span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <span className="font-bold text-slate-800 block">Supply Chain & Inputs</span>
              <div className="flex justify-between text-slate-600">
                <span>Low-Stock Warnings:</span>
                <span className={`font-bold ${summary?.lowStockInputs > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
                  {summary?.lowStockInputs} items
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Stock Restock Status:</span>
                <span className="font-bold text-slate-900">
                  {summary?.lowStockInputs === 0 ? 'Optimal' : 'Action Required'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Sign-off disclaimer for BSCS Capstone */}
        <div className="pt-6 border-t border-slate-200 text-center text-xs text-slate-400">
          <p>FarmMIS - Web-Based Farm Management Information System for Small-Scale Farmers</p>
          <p className="mt-0.5 text-[11px]">BSCS Thesis Project Prototype • Static Local JSON Storage</p>
        </div>
      </div>
    </div>
  );
};
