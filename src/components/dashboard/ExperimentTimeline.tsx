import { Clock, User, Cpu } from 'lucide-react';
import type { Experiment } from '../../types';
import { EXPERIMENT_STATUS_COLORS } from '../../types';
import { cn } from '../../lib/utils';

interface ExperimentTimelineProps {
  experiments: Experiment[];
}

export function ExperimentTimeline({ experiments }: ExperimentTimelineProps) {
  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 animate-fadeInUp" style={{ animationDelay: '300ms' }}>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-white">今日实验组进度</h2>
        <span className="text-sm text-slate-400">共 {experiments.length} 个实验</span>
      </div>

      <div className="space-y-4">
        {experiments.map((exp, index) => {
          const statusColor = EXPERIMENT_STATUS_COLORS[exp.status];
          return (
            <div
              key={exp.id}
              className="relative pl-8 pb-6 last:pb-0 animate-fadeInUp"
              style={{ animationDelay: `${400 + index * 100}ms` }}
            >
              <div className="absolute left-0 top-0 bottom-0 w-px bg-slate-700" />
              <div
                className={cn(
                  'absolute left-[-5px] top-1 w-2.5 h-2.5 rounded-full ring-4',
                  statusColor.bg,
                  statusColor.ring
                )}
              />

              <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50 hover:border-slate-600 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-white mb-1">{exp.name}</h3>
                    <div className="flex items-center gap-4 text-sm text-slate-400">
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5" />
                        {exp.leader}
                      </span>
                      <span className="flex items-center gap-1">
                        <Cpu className="w-3.5 h-3.5" />
                        {exp.deviceName}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {formatTime(exp.startTime)} - {formatTime(exp.endTime)}
                      </span>
                    </div>
                  </div>
                  <span
                    className={cn(
                      'px-3 py-1 rounded-full text-xs font-medium',
                      statusColor.bg,
                      'bg-opacity-20',
                      statusColor.text
                    )}
                  >
                    {statusColor.label}
                  </span>
                </div>

                <div className="relative">
                  <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all duration-1000 ease-out',
                        statusColor.bg
                      )}
                      style={{ width: `${exp.progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between mt-2 text-xs">
                    <span className="text-slate-500">0%</span>
                    <span className={cn('font-semibold', statusColor.text)}>
                      {exp.progress}%
                    </span>
                    <span className="text-slate-500">100%</span>
                  </div>
                </div>

                <div className="mt-3 text-xs text-slate-500">
                  课题组：{exp.groupName}
                </div>
              </div>
            </div>
          );
        })}

        {experiments.length === 0 && (
          <div className="text-center py-12 text-slate-500">
            <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>今日暂无实验安排</p>
          </div>
        )}
      </div>
    </div>
  );
}
