import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  MapPin,
  Layers,
  Droplets,
  Sprout,
  Lightbulb,
} from 'lucide-react';
import { farmApi } from '../api/farmApi';
import { useLanguage } from '../context/LanguageContext';
import { getSoilProfile } from '../utils/soilTypes';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Loading } from '../components/ui/Loading';
import { formatCurrency, formatDate } from '../utils/formatters';

export const FarmDetailPage: React.FC<{
  farmId: number;
  onBack: () => void;
  onNavigateTab: (path: string) => void;
}> = ({ farmId, onBack, onNavigateTab }) => {
  const { language, t } = useLanguage();
  const [farm, setFarm] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFarm = async () => {
      setLoading(true);
      try {
        const res = await farmApi.getById(farmId);
        if (res.success) {
          setFarm(res.data);
        }
      } catch (err) {
        console.error('Failed to load farm detail:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFarm();
  }, [farmId]);

  if (loading) return <Loading message={t.farmDetail.loadingDetails} />;
  if (!farm) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500 mb-4">{t.farmDetail.notFound}</p>
        <Button variant="outline" onClick={onBack}>
          {t.farmDetail.backToFarms}
        </Button>
      </div>
    );
  }

  const soilProfile = getSoilProfile(farm.soilType, language);

  return (
    <div className="space-y-6">
      {/* Header with Back Button */}
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={onBack}
          leftIcon={<ArrowLeft className="w-4 h-4" />}
        >
          {t.farmDetail.backToFarms}
        </Button>
      </div>

      {/* Farm Hero Overview Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{farm.name}</h1>
              <Badge status={farm.status}>{farm.status}</Badge>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-500 flex-wrap">
              <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{farm.location}</span>
              <span>•</span>
              <span>
                {t.farmDetail.ownerLabel}: {farm.owner ? farm.owner.fullName : '-'}
              </span>
            </div>
          </div>

          {/* Quick Metrics Badge */}
          <div className="flex items-center gap-4 bg-slate-50 px-4 py-3 rounded-xl border border-slate-200/80">
            <div>
              <span className="text-[10px] font-semibold text-slate-400 uppercase block">
                {t.farmDetail.totalArea}
              </span>
              <span className="text-lg font-bold text-slate-900">
                {farm.sizeHectares} {t.common.hectares}
              </span>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div>
              <span className="text-[10px] font-semibold text-slate-400 uppercase block">
                {t.farms.soilClassification}
              </span>
              <span className="text-sm font-bold text-slate-900">{soilProfile.label}</span>
            </div>
          </div>
        </div>

        {farm.description && (
          <p className="mt-4 pt-4 border-t border-slate-100 text-sm text-slate-600 leading-relaxed">
            {farm.description}
          </p>
        )}
      </div>

      {/* Soil Type Profile & Field Description Card */}
      <Card
        title={t.farmDetail.soilProfileTitle}
        subtitle={`${t.farms.soilClassification}: ${soilProfile.label}`}
      >
        <div className="space-y-4">
          <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800 block mb-1">
              {t.farmDetail.farmerSoilNotes}
            </span>
            <p className="text-sm text-slate-800 leading-relaxed">
              {farm.soilDescription ? farm.soilDescription : t.farmDetail.noCustomSoilNotes}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center gap-1.5 font-bold text-slate-800 mb-1">
                <Layers className="w-4 h-4 text-amber-600" />
                <span>{t.farms.characteristics}</span>
              </div>
              <p className="text-slate-600 leading-relaxed">{soilProfile.characteristics}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center gap-1.5 font-bold text-slate-800 mb-1">
                <Droplets className="w-4 h-4 text-sky-600" />
                <span>{t.farms.drainage}</span>
              </div>
              <p className="text-slate-600 leading-relaxed">{soilProfile.drainage}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center gap-1.5 font-bold text-slate-800 mb-1">
                <Sprout className="w-4 h-4 text-emerald-600" />
                <span>{t.farms.recommendedCrops}</span>
              </div>
              <p className="text-slate-600 leading-relaxed">{soilProfile.recommendedCrops}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center gap-1.5 font-bold text-slate-800 mb-1">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <span>{t.farms.managementTip}</span>
              </div>
              <p className="text-slate-600 leading-relaxed">{soilProfile.managementTip}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Financial Snapshot on this Farm */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-xs font-semibold text-slate-400 uppercase">
            {t.farmDetail.totalIncome}
          </span>
          <p className="text-xl font-bold text-emerald-700 mt-1">
            {formatCurrency(farm.financialSummary?.totalIncome || 0)}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-xs font-semibold text-slate-400 uppercase">
            {t.farmDetail.totalExpenses}
          </span>
          <p className="text-xl font-bold text-rose-600 mt-1">
            {formatCurrency(farm.financialSummary?.totalExpenses || 0)}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-xs font-semibold text-slate-400 uppercase">
            {t.farmDetail.netBalance}
          </span>
          <p className="text-xl font-bold text-slate-900 mt-1">
            {formatCurrency(farm.financialSummary?.netBalance || 0)}
          </p>
        </div>
      </div>

      {/* 2-Column Assets breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Crops on this farm */}
        <Card
          title={`${t.farmDetail.cropsInParcel} (${farm.crops?.length || 0})`}
          action={
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigateTab('/crops-livestock')}
            >
              {t.nav.cropsLivestock}
            </Button>
          }
        >
          {farm.crops?.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">{t.farmDetail.noCrops}</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {farm.crops?.map((crop: any) => (
                <div key={crop.id} className="py-3 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-800">{crop.name}</h4>
                    <p className="text-xs text-slate-500">
                      {crop.variety} • {crop.areaPlantedHectares} {t.common.hectares} •{' '}
                      {formatDate(crop.plantingDate)}
                    </p>
                  </div>
                  <Badge status={crop.status}>{crop.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Livestock on this farm */}
        <Card
          title={`${t.farmDetail.livestockInParcel} (${farm.livestock?.length || 0})`}
          action={
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigateTab('/crops-livestock')}
            >
              {t.nav.cropsLivestock}
            </Button>
          }
        >
          {farm.livestock?.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">{t.farmDetail.noLivestock}</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {farm.livestock?.map((animal: any) => (
                <div key={animal.id} className="py-3 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-800">
                      {animal.tagNumber} ({animal.name})
                    </h4>
                    <p className="text-xs text-slate-500">
                      {animal.type} • {animal.breed} • {animal.gender}
                    </p>
                  </div>
                  <Badge status={animal.status}>{animal.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Recent Field Activities */}
      <Card title={t.farmDetail.recentActivities}>
        {farm.recentActivities?.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">{t.farmDetail.noActivities}</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {farm.recentActivities?.map((act: any) => (
              <div key={act.id} className="py-3 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-800">{act.activityType}</span>
                    <span className="text-xs text-slate-400">• {formatDate(act.date)}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">{act.description}</p>
                </div>
                <Badge status={act.status}>{act.status}</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
