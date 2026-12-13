import React from 'react';
import {
  LayoutDashboard,
  Tractor,
  Wheat,
  CalendarCheck2,
  Boxes,
  CircleDollarSign,
  BarChart3,
  Users2,
  X,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activePath: string;
  onNavigate: (path: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  activePath,
  onNavigate,
}) => {
  const { isAdmin } = useAuth();
  const { t } = useLanguage();

  const navigation = [
    { name: t.nav.dashboard, path: '/dashboard', icon: LayoutDashboard },
    { name: t.nav.farms, path: '/farms', icon: Tractor },
    { name: t.nav.cropsLivestock, path: '/crops-livestock', icon: Wheat },
    { name: t.nav.activities, path: '/activities', icon: CalendarCheck2 },
    { name: t.nav.inventory, path: '/inventory', icon: Boxes },
    { name: t.nav.financials, path: '/financials', icon: CircleDollarSign },
    { name: t.nav.reports, path: '/reports', icon: BarChart3 },
  ];

  if (isAdmin) {
    navigation.push({ name: t.nav.userManagement, path: '/admin/users', icon: Users2 });
  }

  const handleLinkClick = (path: string) => {
    onNavigate(path);
    if (window.innerWidth < 768) {
      onClose();
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 md:hidden backdrop-blur-xs transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 flex flex-col transition-transform duration-200 ease-in-out md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand header */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-900/40">
              <Wheat className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-white text-lg tracking-tight">{t.common.appName}</span>
              <span className="block text-[10px] text-emerald-400 font-semibold tracking-wider uppercase">
                {t.common.appSubtitle}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="md:hidden text-slate-400 hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation links */}
        <div className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {t.common.mainMenu}
          </div>
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = activePath === item.path || (item.path === '/dashboard' && activePath === '/');
            return (
              <button
                key={item.path}
                onClick={() => handleLinkClick(item.path)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer text-left ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/70'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>

        {/* Prototype notice badge */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40 m-3 rounded-xl">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold mb-1">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{t.common.prototypeMode}</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            {t.common.prototypeNotice}
          </p>
        </div>
      </aside>
    </>
  );
};
