
import React from 'react';

interface StatsCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  icon?: React.ReactNode;
}

export const StatsCard: React.FC<StatsCardProps> = ({ label, value, subValue, icon }) => {
  return (
    <div className="bg-slate-800 border border-slate-700 p-4 rounded-xl shadow-lg flex flex-col items-center justify-center transition-all hover:border-indigo-500/50">
      <div className="flex items-center gap-2 mb-1">
        {icon}
        <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-3xl font-bold text-white mono">{value}</div>
      {subValue && <div className="text-indigo-400 text-xs font-medium">{subValue}</div>}
    </div>
  );
};
