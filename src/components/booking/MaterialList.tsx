import { Package, AlertTriangle, Check } from 'lucide-react';
import type { MaterialRequirement, Material } from '../../types';
import { cn } from '../../lib/utils';

interface MaterialListProps {
  requirements: MaterialRequirement[];
  materials: Material[];
  durationHours: number;
  existingBookingsAmount?: Record<string, number>;
}

export function MaterialList({
  requirements,
  materials,
  durationHours,
  existingBookingsAmount = {},
}: MaterialListProps) {
  if (requirements.length === 0) {
    return (
      <div className="text-center py-6 text-slate-500">
        <Package className="w-10 h-10 mx-auto mb-2 opacity-50" />
        <p className="text-sm">该设备无需耗材</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Package className="w-4 h-4 text-slate-400" />
        <span className="text-sm font-medium text-white">所需耗材</span>
        {durationHours > 0 && (
          <span className="text-xs text-slate-500">
            （按 {durationHours.toFixed(1)} 小时计算）
          </span>
        )}
      </div>

      <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700">
              <th className="text-left p-3 font-medium text-slate-400">耗材名称</th>
              <th className="text-right p-3 font-medium text-slate-400">需要量</th>
              <th className="text-right p-3 font-medium text-slate-400">库存</th>
              <th className="text-right p-3 font-medium text-slate-400">状态</th>
            </tr>
          </thead>
          <tbody>
            {requirements.map((req) => {
              const material = materials.find((m) => m.id === req.materialId);
              const needed = req.amountPerHour * Math.max(1, durationHours);
              const used = existingBookingsAmount[req.materialId] || 0;
              const available = material ? material.stock - used : 0;
              const sufficient = material && available >= needed;
              const warning = material && available <= material.warningThreshold;

              return (
                <tr
                  key={req.materialId}
                  className={cn(
                    'border-b border-slate-700/50 last:border-b-0 transition-colors',
                    !sufficient && 'bg-red-500/10',
                    warning && sufficient && 'bg-amber-500/10'
                  )}
                >
                  <td className="p-3 text-white">{req.materialName}</td>
                  <td className="p-3 text-right text-white tabular-nums">
                    {needed.toFixed(1)} {material?.unit}
                  </td>
                  <td className="p-3 text-right text-slate-300 tabular-nums">
                    {material?.stock.toFixed(1) || '-'} {material?.unit}
                    {used > 0 && (
                      <span className="text-xs text-slate-500 ml-1">
                        (-{used.toFixed(1)})
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-right">
                    {sufficient ? (
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium',
                          warning
                            ? 'bg-amber-500/20 text-amber-400'
                            : 'bg-green-500/20 text-green-400'
                        )}
                      >
                        <Check className="w-3 h-3" />
                        {warning ? '库存紧张' : '充足'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-red-500/20 text-red-400">
                        <AlertTriangle className="w-3 h-3" />
                        不足
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
