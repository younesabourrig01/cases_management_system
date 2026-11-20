import React from 'react';
import { Smartphone, Layers } from 'lucide-react';

interface StatsOverviewProps {
  totalPhones: number;
  totalCases: number;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ totalPhones, totalCases }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
      {/* Total Phones Card */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center gap-4 transition-all hover:shadow-sm">
        <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
          <Smartphone className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Total Phone Models
          </p>
          <h3 className="text-2xl font-bold text-slate-900 mt-0.5">{totalPhones}</h3>
        </div>
      </div>

      {/* Available Cases Card */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center gap-4 transition-all hover:shadow-sm">
        <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
          <Layers className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Available Cases
          </p>
          <h3 className="text-2xl font-bold text-slate-900 mt-0.5">{totalCases}</h3>
        </div>
      </div>
    </div>
  );
};
