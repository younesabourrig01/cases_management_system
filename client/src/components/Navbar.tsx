import React from 'react';
import { Smartphone, Layers, HardDrive } from 'lucide-react';

interface NavbarProps {
  activeTab: 'phones' | 'cases';
  setActiveTab: (tab: 'phones' | 'cases') => void;
  phonesCount: number;
  casesCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  phonesCount,
  casesCount,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Branding */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-indigo-600 flex items-center justify-center text-white shadow-sm shadow-indigo-200">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-slate-900 tracking-tight">CasesHub</h1>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  SQLite Offline
                </span>
              </div>
              <p className="text-xs text-slate-500">Phone & Case Management System</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
            <button
              onClick={() => setActiveTab('phones')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'phones'
                  ? 'bg-white text-indigo-700 shadow-xs border border-slate-200/60 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span>Phones</span>
              <span className={`text-xs px-1.5 py-0.2 rounded-full ${
                activeTab === 'phones' ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-200/80 text-slate-600'
              }`}>
                {phonesCount}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('cases')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'cases'
                  ? 'bg-white text-indigo-700 shadow-xs border border-slate-200/60 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Cases</span>
              <span className={`text-xs px-1.5 py-0.2 rounded-full ${
                activeTab === 'cases' ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-200/80 text-slate-600'
              }`}>
                {casesCount}
              </span>
            </button>
          </nav>

          {/* Storage Mode indicator */}
          <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
            <HardDrive className="w-3.5 h-3.5 text-slate-400" />
            <span>Local Database Active</span>
          </div>
        </div>
      </div>
    </header>
  );
};
