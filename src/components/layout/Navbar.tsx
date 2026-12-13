import React from 'react';
import { Menu, Sprout, LogOut, ChevronDown, Languages } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFarm } from '../../context/FarmContext';
import { useLanguage } from '../../context/LanguageContext';
import { Badge } from '../ui/Badge';

export const Navbar: React.FC<{ onToggleSidebar: () => void }> = ({ onToggleSidebar }) => {
  const { user, logout, isAdmin } = useAuth();
  const { farms, selectedFarmId, setSelectedFarmId } = useFarm();
  const { language, setLanguage, t } = useLanguage();

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
      <div className="px-4 sm:px-6 py-3 flex items-center justify-between gap-2">
        {/* Left: Mobile Menu & Farm Selector */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Toggle navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Farm Switcher Dropdown */}
          <div className="relative flex items-center">
            <span className="hidden sm:flex items-center text-xs font-semibold text-slate-500 uppercase tracking-wider mr-2">
              <Sprout className="w-3.5 h-3.5 text-emerald-600 mr-1" /> {t.common.farmContext}:
            </span>
            <div className="relative">
              <select
                value={selectedFarmId || ''}
                onChange={(e) => setSelectedFarmId(e.target.value ? Number(e.target.value) : null)}
                className="appearance-none bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs sm:text-sm font-medium py-1.5 pl-3 pr-8 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              >
                <option value="">
                  🌱 {t.common.allAccessibleFarms} ({farms.length})
                </option>
                {farms.map((farm) => (
                  <option key={farm.id} value={farm.id}>
                    🏡 {farm.name} ({farm.sizeHectares} {t.common.hectares})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Right: Language Switcher, User Profile & Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div
            className="inline-flex items-center bg-slate-100 border border-slate-200 rounded-lg p-0.5"
            role="group"
            aria-label={t.common.language}
          >
            <Languages className="w-3.5 h-3.5 text-slate-500 ml-1.5 mr-1 hidden sm:block" />
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2 py-1 text-[11px] font-bold rounded-md transition-colors cursor-pointer ${
                language === 'en'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('tl')}
              className={`px-2 py-1 text-[11px] font-bold rounded-md transition-colors cursor-pointer ${
                language === 'tl'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              TL
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs uppercase border border-emerald-200">
              {user?.username?.substring(0, 2) || 'FM'}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-slate-800 leading-tight">
                {user?.farmer?.fullName || user?.username}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <Badge variant={isAdmin ? 'warning' : 'primary'} className="text-[10px] py-0 px-1.5">
                  {user?.role?.toUpperCase()}
                </Badge>
              </div>
            </div>
          </div>

          <button
            onClick={() => logout()}
            title={t.common.logout}
            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
