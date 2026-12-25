import React from 'react';
import { Smartphone, Layers, Package, AlertTriangle } from 'lucide-react';

interface StatsOverviewProps {
  totalPhones: number;
  totalCases: number;
  totalStock: number;
  lowStockCount: number;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({
  totalPhones,
  totalCases,
  totalStock,
  lowStockCount,
}) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
      {/* Total Phones Card */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-3.5 transition-all hover:shadow-sm">
        <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
          <Smartphone className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider truncate">
            Phone Models
          </p>
          <h3 className="text-xl font-bold text-slate-900 mt-0.5">{totalPhones}</h3>
        </div>
      </div>

      {/* Case Models Card */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-3.5 transition-all hover:shadow-sm">
        <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
          <Layers className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider truncate">
            Case Models
          </p>
          <h3 className="text-xl font-bold text-slate-900 mt-0.5">{totalCases}</h3>
        </div>
      </div>

      {/* Total Stock Units Card */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-3.5 transition-all hover:shadow-sm">
        <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
          <Package className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider truncate">
            Total Stock
          </p>
          <h3 className="text-xl font-bold text-slate-900 mt-0.5">{totalStock}</h3>
        </div>
      </div>

      {/* Low Stock Alerts Card */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-3.5 transition-all hover:shadow-sm">
        <div
          className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${
            lowStockCount > 0
              ? 'bg-amber-50 border-amber-200 text-amber-600'
              : 'bg-slate-50 border-slate-200 text-slate-400'
          }`}
        >
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider truncate">
            Low Stock (≤5)
          </p>
          <h3
            className={`text-xl font-bold mt-0.5 ${
              lowStockCount > 0 ? 'text-amber-600' : 'text-slate-900'
            }`}
          >
            {lowStockCount}
          </h3>
        </div>
      </div>
    </div>
  );
};
