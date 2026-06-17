import { useState, useCallback, useMemo } from 'react';
import { Clock, AlertCircle } from 'lucide-react';
import type { Booking } from '../../types';
import { cn } from '../../lib/utils';

interface TimeSlotPickerProps {
  bookedSlots: Booking[];
  onTimeChange: (start: Date | null, end: Date | null) => void;
  selectedStart: Date | null;
  selectedEnd: Date | null;
  hasConflict: boolean;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const DATE = new Date();

export function TimeSlotPicker({
  bookedSlots,
  onTimeChange,
  selectedStart,
  selectedEnd,
  hasConflict,
}: TimeSlotPickerProps) {
  const [isDragging, setIsDragging] = useState(false);

  const bookedRanges = useMemo(() => {
    return bookedSlots
      .filter((b) => b.status !== 'cancelled')
      .map((b) => ({
        start: new Date(b.startTime),
        end: new Date(b.endTime),
      }));
  }, [bookedSlots]);

  const isHourBooked = useCallback(
    (hour: number) => {
      const hourStart = new Date(DATE);
      hourStart.setHours(hour, 0, 0, 0);
      const hourEnd = new Date(hourStart);
      hourEnd.setHours(hour + 1);

      return bookedRanges.some(
        (range) => !(hourEnd <= range.start || hourStart >= range.end)
      );
    },
    [bookedRanges]
  );

  const isInSelectedRange = useCallback(
    (hour: number) => {
      if (!selectedStart || !selectedEnd) return false;
      const hourTime = new Date(DATE);
      hourTime.setHours(hour, 0, 0, 0);
      const hourEnd = new Date(hourTime);
      hourEnd.setHours(hour + 1);
      return hourTime >= selectedStart && hourEnd <= selectedEnd;
    },
    [selectedStart, selectedEnd]
  );

  const getHourFromClientX = useCallback(
    (clientX: number, container: HTMLElement) => {
      const rect = container.getBoundingClientRect();
      const x = clientX - rect.left;
      const hourWidth = rect.width / 24;
      return Math.max(0, Math.min(23, Math.floor(x / hourWidth)));
    },
    []
  );

  const handleMouseDown = (e: React.MouseEvent, hour: number) => {
    if (isHourBooked(hour)) return;
    setIsDragging(true);
    const start = new Date(DATE);
    start.setHours(hour, 0, 0, 0);
    const end = new Date(start);
    end.setHours(hour + 1);
    onTimeChange(start, end);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !selectedStart) return;
    const container = e.currentTarget as HTMLElement;
    const hour = getHourFromClientX(e.clientX, container);
    
    if (isHourBooked(hour)) return;
    
    const end = new Date(DATE);
    end.setHours(hour + 1, 0, 0, 0);
    
    if (end > selectedStart) {
      onTimeChange(selectedStart, end);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const formatDuration = () => {
    if (!selectedStart || !selectedEnd) return '请选择时段';
    const hours = (selectedEnd.getTime() - selectedStart.getTime()) / (1000 * 60 * 60);
    return `${selectedStart.getHours().toString().padStart(2, '0')}:00 - ${selectedEnd.getHours().toString().padStart(2, '0')}:00 · ${hours}小时`;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-400" />
          <span className="text-sm font-medium text-white">选择使用时段</span>
        </div>
        <div
          className={cn(
            'px-3 py-1 rounded-lg text-sm font-medium',
            hasConflict
              ? 'bg-red-500/20 text-red-400'
              : selectedStart && selectedEnd
              ? 'bg-green-500/20 text-green-400'
              : 'bg-slate-700 text-slate-400'
          )}
        >
          {hasConflict && <AlertCircle className="w-3 h-3 inline mr-1" />}
          {formatDuration()}
        </div>
      </div>

      <div
        className="relative select-none"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div className="flex mb-2">
          {HOURS.filter((h) => h % 3 === 0).map((hour) => (
            <div
              key={hour}
              className="flex-1 text-center text-xs text-slate-500"
            >
              {hour.toString().padStart(2, '0')}:00
            </div>
          ))}
        </div>

        <div className="relative h-12 bg-slate-800 rounded-lg overflow-hidden border border-slate-700">
          <div className="absolute inset-0 flex">
            {HOURS.map((hour) => {
              const booked = isHourBooked(hour);
              const selected = isInSelectedRange(hour);
              const isStart = selectedStart && selectedStart.getHours() === hour;
              const isEnd = selectedEnd && selectedEnd.getHours() === hour + 1;

              return (
                <div
                  key={hour}
                  onMouseDown={(e) => handleMouseDown(e, hour)}
                  className={cn(
                    'flex-1 border-r border-slate-700/50 transition-all duration-150',
                    booked
                      ? 'bg-slate-700 cursor-not-allowed'
                      : selected
                      ? hasConflict
                        ? 'bg-red-500/40'
                        : 'bg-gradient-to-r from-blue-500/40 to-cyan-500/40'
                      : 'hover:bg-slate-700/50 cursor-pointer',
                    isStart && 'rounded-l-lg',
                    isEnd && 'rounded-r-lg'
                  )}
                />
              );
            })}
          </div>

          {bookedRanges.map((range, i) => {
            const startHour = range.start.getHours() + range.start.getMinutes() / 60;
            const endHour = range.end.getHours() + range.end.getMinutes() / 60;
            const left = (startHour / 24) * 100;
            const width = ((endHour - startHour) / 24) * 100;

            return (
              <div
                key={i}
                className="absolute top-2 bottom-2 bg-red-500/60 rounded border border-red-500/50"
                style={{ left: `${left}%`, width: `${width}%` }}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[10px] text-white font-medium">
                    已预约
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex mt-2 text-xs text-slate-500">
          <span className="flex items-center gap-1 mr-4">
            <span className="w-3 h-3 bg-slate-700 rounded" /> 已预约
          </span>
          <span className="flex items-center gap-1 mr-4">
            <span className="w-3 h-3 bg-blue-500/40 rounded" /> 已选择
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 bg-slate-800 border border-slate-700 rounded" /> 可预约
          </span>
        </div>
      </div>

      <p className="text-xs text-slate-500">
        拖拽选择时段，支持跨小时连续选择。最短预约时长 1 小时。
      </p>
    </div>
  );
}
