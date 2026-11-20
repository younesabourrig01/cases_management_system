import React from 'react';
import { Smartphone, Layers, Tag, ShieldCheck } from 'lucide-react';
import type { Phone, Case } from '../types';

interface StatsOverviewProps {
  phones: Phone[];
  cases: Case[];
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ phones, cases }) => {
  const uniqueBrands = new Set(phones.map((p) => p.brand).filter(Boolean)).size;
  const totalCases = cases.length;
  const avgCases = phones.length > 0 ? (totalCases / phones.length).toFixed(1) : '0';

  const stats = [
    {
      label: 'Total Phone Models',
      value: phones.length,
      icon: Smartphone,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-100',
    },
    {
      label: 'Available Cases',
      value: totalCases,
      icon: Layers,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      borderColor: 'border-indigo-100',
    },
    {
      label: 'Supported Brands',
      value: uniqueBrands,
      icon: Tag,
      color: 'text-violet-600',
      bgColor: 'bg-violet-50',
      borderColor: 'border-violet-100',
    },
    {
      label: 'Avg. Cases / Phone',
      value: avgCases,
      icon: ShieldCheck,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-100',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div
            key={index}
            className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-4 transition-all hover:shadow-sm"
          >
            <div className={`w-12 h-12 rounded-xl ${stat.bgColor} border ${stat.borderColor} flex items-center justify-center ${stat.color} shrink-0`}>
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{stat.label}</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-0.5">{stat.value}</h3>
            </div>
          </div>
        );
      })}
    </div>
  );
};
