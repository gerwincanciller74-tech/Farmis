import React, { useState, useEffect } from 'react';
import {
  Tractor,
  Wheat,
  Activity,
  CircleDollarSign,
  AlertTriangle,
  TrendingUp,
  PlusCircle,
  Clock,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle,
  HeartPulse,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFarm } from '../context/FarmContext';
import { useLanguage } from '../context/LanguageContext';
import { reportApi } from '../api/reportApi';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Loading } from '../components/ui/Loading';
import { formatCurrency, formatDate } from '../utils/formatters';

export const DashboardPage: React.FC<{ onNavigate: (path: string) => void }> = ({
  onNavigate,
}) => {
  const { user, isAdmin } = useAuth();
  const { selectedFarmId, selectedFarm } = useFarm();
  const { t } = useLanguage();
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true);
      try {
        const res = await reportApi.getSummary(selectedFarmId || undefined);
        if (res.success) {
          setSummary(res.data);
        }
      } catch (err) {
        console.error('Failed to load dashboard summary:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, [selectedFarmId]);

  if (loading) {
    return <Loading message={t.dashboard.loadingDashboard} />;
  }

  const kpis = [
    {
      title: t.dashboard.totalFarms,
      value: summary?.totalFarms ?? 0,
      sub: selectedFarm ? selectedFarm.name : t.common.allAccessibleFarms,
      icon: Tractor,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-100',
      link: '/farms',
    },
    {
      title: t.farmDetail.totalArea,
      value: `${summary?.totalAreaHectares ?? 0} ${t.common.hectares}`,
      sub: t.dashboard.totalHectares,
      icon: Wheat,
      color: 'text-amber-600 bg-amber-50 border-amber-100',
      link: '/farms',
    },
    {
      title: t.dashboard.activeCrops,
      value: summary?.activeCrops ?? 0,
      sub: t.dashboard.inCultivation,
      icon: Activity,
      color: 'text-teal-600 bg-teal-50 border-teal-100',
      link: '/crops-livestock',
    },
    {
      title: t.dashboard.totalLivestock,
      value: `${summary?.totalLivestock ?? 0}`,
      sub: `${summary?.healthyLivestock ?? 0} ${t.dashboard.healthyCount} • ${
        summary?.pregnantLivestock ?? 0
      } ${t.dashboard.pregnantBadge}`,
      icon: ShieldCheck,
      color: 'text-blue-600 bg-blue-50 border-blue-100',
      link: '/crops-livestock',
    },
    {
      title: t.dashboard.netBalance,
      value: formatCurrency(summary?.netProfit ?? 0),
      sub: `${t.dashboard.incomeLabel}: ${formatCurrency(summary?.totalIncome)} | ${
        t.dashboard.expensesLabel
      }: ${formatCurrency(summary?.totalExpenses)}`,
      icon: CircleDollarSign,
      color: 'text-emerald-700 bg-emerald-100/60 border-emerald-200',
      link: '/financials',
    },
    {
      title: t.dashboard.lowStockTitle,
      value: summary?.lowStockInputs ?? 0,
      sub: summary?.lowStockInputs > 0 ? t.dashboard.restockNeeded : t.common.active,
      icon: AlertTriangle,
      color:
        summary?.lowStockInputs > 0
          ? 'text-rose-600 bg-rose-50 border-rose-100'
          : 'text-slate-600 bg-slate-50 border-slate-100',
      link: '/inventory',
    },
  ];

  const getDaysUntil = (dateStr: string) => {
    const diff = Math.ceil((new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  return (
    <div className="space-y-6">
      {/* Top Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-900 rounded-2xl p-6 sm:p-8 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
              {isAdmin ? t.auth.demoAdmin : t.dashboard.title}
            </span>
            {selectedFarm && (
              <span className="text-xs text-emerald-300 font-medium">
                • {t.dashboard.subtitleSingle} {selectedFarm.name}
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Maayong Adlaw, {user?.farmer?.fullName || user?.username}! 🌾
          </h1>
          <p className="text-emerald-100/80 text-sm mt-1 max-w-xl">
            {selectedFarm ? `${t.dashboard.subtitleSingle} ${selectedFarm.name}` : t.dashboard.subtitleAll}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onNavigate('/activities')}
            leftIcon={<PlusCircle className="w-4 h-4" />}
          >
            {t.dashboard.logActivityBtn}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-white border-white/30 hover:bg-white/10"
            onClick={() => onNavigate('/financials')}
            leftIcon={<TrendingUp className="w-4 h-4" />}
          >
            {t.pages.addTransaction}
          </Button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={idx}
              onClick={() => onNavigate(kpi.link)}
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-emerald-300 hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {kpi.title}
                </span>
                <div className={`w-9 h-9 rounded-lg border flex items-center justify-center ${kpi.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-2xl font-bold text-slate-900 tracking-tight">
                  {kpi.value}
                </span>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition-colors" />
              </div>
              <p className="text-xs text-slate-500 mt-1 truncate">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Main Grid: Reminders & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 spans): Recent Activities Log */}
        <div className="lg:col-span-2 space-y-6">
          <Card
            title={t.dashboard.recentActivities}
            action={
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate('/activities')}
              >
                {t.dashboard.viewAll}
              </Button>
            }
          >
            {summary?.recentActivities?.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                {t.dashboard.noActivities}
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {summary?.recentActivities?.map((act: any) => (
                  <div key={act.id} className="py-3.5 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100 mt-0.5">
                        <Activity className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900 text-sm">
                            {act.activityType}
                          </span>
                          <span className="text-xs text-slate-400">• {act.farmName}</span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5">{act.description}</p>
                        <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-400">
                          <span>{formatDate(act.date)}</span>
                          {act.laborCost > 0 && (
                            <span className="text-rose-600 font-medium">
                              {formatCurrency(act.laborCost)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <Badge status={act.status}>{act.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Seasonal / Agricultural Tip Banner */}
          <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-5 flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 border border-amber-200">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-900">
                Agronomic Reminder: Soil Moisture & Fertilizer Timing
              </h4>
              <p className="text-xs text-amber-800/90 mt-1 leading-relaxed">
                Ensure vermicompost or organic basal dressing is incorporated at least 5–7 days prior to seed emergence. Check rainfall forecasts before applying foliar sprays to avoid runoff.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column (1 span): Pregnancy Watch, Upcoming Schedule & Quick Shortcuts */}
        <div className="space-y-6">
          {/* Pregnancy & Upcoming Births Card */}
          <Card
            title={t.dashboard.pregnancyWatch}
            action={
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate('/crops-livestock')}
              >
                {t.dashboard.viewAll}
              </Button>
            }
          >
            {!summary?.upcomingBirths || summary.upcomingBirths.length === 0 ? (
              <p className="text-xs text-slate-500 py-5 text-center">
                {t.dashboard.noUpcomingBirths}
              </p>
            ) : (
              <div className="space-y-3">
                {summary.upcomingBirths.map((preg: any) => {
                  const daysLeft = getDaysUntil(preg.expectedDueDate);
                  return (
                    <div
                      key={preg.id}
                      className="p-3 bg-violet-50/70 rounded-lg border border-violet-200/80 flex items-start gap-3"
                    >
                      <HeartPulse className="w-4 h-4 text-violet-600 shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-bold text-slate-800 truncate">
                            {preg.tagNumber} ({preg.animalName}) • {preg.animalType}
                          </p>
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded font-semibold shrink-0 ${
                              daysLeft <= 0
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-violet-100 text-violet-800'
                            }`}
                          >
                            {daysLeft <= 0
                              ? t.dashboard.overdue
                              : `${daysLeft} ${t.dashboard.daysLeft}`}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5">
                          {t.dashboard.dueOn}: {formatDate(preg.expectedDueDate)} • {preg.farmName}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Scheduling & Reminders */}
          <Card
            title={t.dashboard.upcomingTasks}
            action={
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate('/activities')}
              >
                + {t.common.add}
              </Button>
            }
          >
            {summary?.upcomingTasks?.length === 0 ? (
              <div className="py-6 text-center">
                <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-80" />
                <p className="text-xs text-slate-500">{t.dashboard.noTasks}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {summary?.upcomingTasks?.map((task: any) => (
                  <div
                    key={task.id}
                    className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 flex items-start gap-3"
                  >
                    <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-slate-800 truncate">
                          {task.activityType}
                        </p>
                        <span className="text-[10px] text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded font-medium">
                          {formatDate(task.date)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                        {task.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Quick Access Navigation */}
          <Card title={t.common.actions}>
            <div className="grid grid-cols-2 gap-2 text-xs font-medium">
              <button
                onClick={() => onNavigate('/farms')}
                className="p-3 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200 rounded-lg text-slate-700 text-center transition-colors cursor-pointer"
              >
                🚜 {t.nav.farms}
              </button>
              <button
                onClick={() => onNavigate('/crops-livestock')}
                className="p-3 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200 rounded-lg text-slate-700 text-center transition-colors cursor-pointer"
              >
                🌾 {t.nav.cropsLivestock}
              </button>
              <button
                onClick={() => onNavigate('/inventory')}
                className="p-3 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200 rounded-lg text-slate-700 text-center transition-colors cursor-pointer"
              >
                📦 {t.nav.inventory}
              </button>
              <button
                onClick={() => onNavigate('/reports')}
                className="p-3 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200 rounded-lg text-slate-700 text-center transition-colors cursor-pointer"
              >
                📊 {t.nav.reports}
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
