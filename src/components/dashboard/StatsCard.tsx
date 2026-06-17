import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '../../lib/utils';

interface StatsCardProps {
  title: string;
  value: number;
  unit?: string;
  icon: React.ReactNode;
  gradient: string;
  trend?: { value: number; isUp: boolean };
  delay?: number;
}

export function StatsCard({ title, value, unit, icon, gradient, trend, delay = 0 }: StatsCardProps) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl p-6 bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-all duration-500 hover:scale-[1.02] hover:shadow-xl hover:shadow-blue-500/5 animate-fadeInUp"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={`absolute inset-0 opacity-10 bg-gradient-to-br ${gradient}`} />
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
            {icon}
          </div>
          {trend && (
            <div
              className={cn(
                'flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium',
                trend.isUp ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
              )}
            >
              {trend.isUp ? (
                <TrendingUp className="w-3 h-3" />
              ) : (
                <TrendingDown className="w-3 h-3" />
              )}
              {trend.value}%
            </div>
          )}
        </div>

        <p className="text-sm text-slate-400 mb-1">{title}</p>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold text-white tabular-nums">{value}</span>
          {unit && <span className="text-sm text-slate-400">{unit}</span>}
        </div>
      </div>
    </div>
  );
}
