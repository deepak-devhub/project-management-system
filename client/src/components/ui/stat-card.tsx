"use client";

import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: number | string;
  color: 'blue' | 'green' | 'orange' | 'red';
  isFormatted?: boolean;
  onClick?: () => void;
}

const colorMap = {
  blue: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100' },
  green: { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100' },
  orange: { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-100' },
  red: { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-100' },
};

export const StatCard: React.FC<StatCardProps> = ({
  icon: Icon,
  label,
  value,
  color,
  isFormatted = true,
  onClick,
}) => {
  const colors = colorMap[color];
  const numValue = typeof value === 'number' ? value : parseInt(String(value)) || 0;
  const displayValue = isFormatted ? numValue.toLocaleString() : numValue;

  return (
    <div
      onClick={onClick}
      className={`card-modern group p-4 ${onClick ? 'cursor-pointer hover:border-slate-900' : 'cursor-default'}`}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between">
          <div className={`p-2 rounded-2xl ${colors.bg} ${colors.text} transition-transform duration-300 group-hover:scale-110`}>
            <Icon size={20} strokeWidth={2} />
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">
              {label}
            </p>
            <p className="text-xl font-bold text-slate-900 leading-none">
              {displayValue}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-emerald-500 bg-emerald-50 px-1.5 py-0.5 rounded-full">
            +0%
          </span>
          <span className="text-[10px] font-medium text-slate-400">from last month</span>
        </div>
      </div>
    </div>
  );
};
