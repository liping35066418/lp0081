import { AlertTriangle, Clock, Wrench } from 'lucide-react';
import type { Device } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { cn } from '../../lib/utils';

interface MaintenanceAlertProps {
  devices: Device[];
}

export function MaintenanceAlert({ devices }: MaintenanceAlertProps) {
  const { selectDevice, setShowBookingModal } = useAppStore();

  const getDaysRemaining = (dateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(dateStr);
    target.setHours(0, 0, 0, 0);
    return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  const getUrgencyColor = (days: number) => {
    if (days <= 0) return 'bg-red-500 border-red-500';
    if (days <= 2) return 'bg-red-500/80 border-red-400';
    if (days <= 3) return 'bg-orange-500 border-orange-400';
    return 'bg-amber-500 border-amber-400';
  };

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 animate-fadeInUp" style={{ animationDelay: '400ms' }}>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
          <AlertTriangle className="w-5 h-5 text-amber-400" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white">设备检修提醒</h2>
          <p className="text-sm text-slate-400">未来7天内需要检修的设备</p>
        </div>
      </div>

      <div className="space-y-3">
        {devices.map((device, index) => {
          const days = getDaysRemaining(device.nextMaintenanceDate);
          const urgency = getUrgencyColor(days);
          return (
            <div
              key={device.id}
              className={cn(
                'relative overflow-hidden rounded-xl p-4 border transition-all duration-300',
                'bg-slate-800/50 border-slate-700 hover:border-slate-600',
                'animate-fadeInUp cursor-pointer group'
              )}
              style={{ animationDelay: `${500 + index * 100}ms` }}
              onClick={() => {
                selectDevice(device);
                setShowBookingModal(true);
              }}
            >
              <div
                className={cn(
                  'absolute left-0 top-0 bottom-0 w-1',
                  urgency,
                  days <= 2 ? 'animate-pulse' : ''
                )}
              />

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'w-10 h-10 rounded-lg flex items-center justify-center',
                      'bg-slate-700 group-hover:bg-slate-600 transition-colors'
                    )}
                  >
                    <Wrench className="w-5 h-5 text-slate-300" />
                  </div>
                  <div>
                    <h3 className="font-medium text-white group-hover:text-blue-400 transition-colors">
                      {device.name}
                    </h3>
                    <p className="text-xs text-slate-400">{device.model}</p>
                  </div>
                </div>

                <div className="text-right">
                  <div
                    className={cn(
                      'inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold',
                      days <= 0
                        ? 'bg-red-500/20 text-red-400'
                        : days <= 3
                        ? 'bg-orange-500/20 text-orange-400'
                        : 'bg-amber-500/20 text-amber-400'
                    )}
                  >
                    <Clock className="w-3 h-3" />
                    {days <= 0 ? '今日到期' : `剩余 ${days} 天`}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    下次检修：{device.nextMaintenanceDate}
                  </p>
                </div>
              </div>

              {days <= 2 && (
                <div className="mt-2 text-xs text-red-400 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  请尽快安排检修
                </div>
              )}
            </div>
          );
        })}

        {devices.length === 0 && (
          <div className="text-center py-8 text-slate-500">
            <Wrench className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm">暂无待检修设备</p>
          </div>
        )}
      </div>
    </div>
  );
}
