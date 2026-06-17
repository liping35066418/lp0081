import { useState, useCallback, useMemo } from 'react';
import { Clock, Users, Scissors, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import type { Booking, Device } from '../../types';
import { cn } from '../../lib/utils';

interface ScheduleTimelineProps {
  bookings: Booking[];
  devices: Device[];
  onBookingMove: (bookingId: string, newStart: string, newEnd: string) => void;
  onBookingCancel: (bookingId: string) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const DATE = new Date();

export function ScheduleTimeline({ bookings, devices, onBookingMove, onBookingCancel }: ScheduleTimelineProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<number>(0);
  const [conflictId, setConflictId] = useState<string | null>(null);

  const activeBookings = useMemo(() => {
    return bookings
      .filter((b) => b.status !== 'cancelled')
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }, [bookings]);

  const getDevice = useCallback(
    (deviceId: string) => devices.find((d) => d.id === deviceId),
    [devices]
  );

  const hasTimeConflict = useCallback(
    (bookingId: string, newStart: Date, newEnd: Date) => {
      return activeBookings.some((b) => {
        if (b.id === bookingId) return false;
        const bStart = new Date(b.startTime);
        const bEnd = new Date(b.endTime);
        return !(newEnd <= bStart || newStart >= bEnd);
      });
    },
    [activeBookings]
  );

  const getHourFromClientX = useCallback(
    (clientX: number, container: HTMLElement) => {
      const rect = container.getBoundingClientRect();
      const x = clientX - rect.left;
      const hourWidth = rect.width / 24;
      return Math.max(0, Math.min(23, x / hourWidth));
    },
    []
  );

  const handleDragStart = (e: React.MouseEvent, booking: Booking) => {
    e.preventDefault();
    const container = (e.currentTarget as HTMLElement).closest('.timeline-container') as HTMLElement;
    if (!container) return;

    const startHour = new Date(booking.startTime).getHours() + new Date(booking.startTime).getMinutes() / 60;
    const mouseHour = getHourFromClientX(e.clientX, container);
    setDragOffset(mouseHour - startHour);
    setDraggingId(booking.id);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggingId) return;
    const container = e.currentTarget as HTMLElement;
    if (!container) return;

    const currentHour = getHourFromClientX(e.clientX, container);
    const booking = activeBookings.find((b) => b.id === draggingId);
    if (!booking) return;

    const duration = (new Date(booking.endTime).getTime() - new Date(booking.startTime).getTime()) / (1000 * 60 * 60);
    const newStartHour = Math.max(0, Math.min(24 - duration, currentHour - dragOffset));
    const newEndHour = newStartHour + duration;

    const newStart = new Date(DATE);
    newStart.setHours(Math.floor(newStartHour), (newStartHour % 1) * 60, 0, 0);
    const newEnd = new Date(DATE);
    newEnd.setHours(Math.floor(newEndHour), (newEndHour % 1) * 60, 0, 0);

    if (hasTimeConflict(draggingId, newStart, newEnd)) {
      setConflictId(draggingId);
    } else {
      setConflictId(null);
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!draggingId) return;
    const container = e.currentTarget as HTMLElement;
    if (!container) return;

    const currentHour = getHourFromClientX(e.clientX, container);
    const booking = activeBookings.find((b) => b.id === draggingId);
    if (!booking) return;

    const duration = (new Date(booking.endTime).getTime() - new Date(booking.startTime).getTime()) / (1000 * 60 * 60);
    const newStartHour = Math.max(0, Math.min(24 - duration, currentHour - dragOffset));
    const newEndHour = newStartHour + duration;

    const newStart = new Date(DATE);
    newStart.setHours(Math.floor(newStartHour), (newStartHour % 1) * 60, 0, 0);
    const newEnd = new Date(DATE);
    newEnd.setHours(Math.floor(newEndHour), (newEndHour % 1) * 60, 0, 0);

    if (!hasTimeConflict(draggingId, newStart, newEnd)) {
      onBookingMove(draggingId, newStart.toISOString(), newEnd.toISOString());
    }

    setDraggingId(null);
    setConflictId(null);
    setDragOffset(0);
  };

  const getBookingPosition = (booking: Booking) => {
    const startHour = new Date(booking.startTime).getHours() + new Date(booking.startTime).getMinutes() / 60;
    const endHour = new Date(booking.endTime).getHours() + new Date(booking.endTime).getMinutes() / 60;
    const left = (startHour / 24) * 100;
    const width = ((endHour - startHour) / 24) * 100;
    return { left, width };
  };

  const getStatusColor = (status: Booking['status']) => {
    switch (status) {
      case 'confirmed':
        return 'from-green-500/80 to-emerald-600/80 border-green-500/50';
      case 'pending':
        return 'from-yellow-500/80 to-amber-600/80 border-yellow-500/50';
      case 'completed':
        return 'from-blue-500/80 to-cyan-600/80 border-blue-500/50';
      default:
        return 'from-slate-500/80 to-slate-600/80 border-slate-500/50';
    }
  };

  const getStatusIcon = (status: Booking['status']) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle2 className="w-3 h-3" />;
      case 'pending':
        return <AlertTriangle className="w-3 h-3" />;
      case 'completed':
        return <CheckCircle2 className="w-3 h-3" />;
      default:
        return <XCircle className="w-3 h-3" />;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-slate-400" />
          <h3 className="text-lg font-semibold text-white">今日排班表</h3>
        </div>
        <div className="text-sm text-slate-400">
          {DATE.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
        </div>
      </div>

      <div
        className="timeline-container relative bg-slate-900/50 rounded-xl border border-slate-700/50 overflow-hidden"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div className="sticky top-0 bg-slate-900/90 backdrop-blur border-b border-slate-700/50 z-10">
          <div className="flex">
            <div className="w-48 flex-shrink-0 p-3 border-r border-slate-700/50">
              <span className="text-xs font-medium text-slate-400">设备 / 课题组</span>
            </div>
            <div className="flex-1 flex">
              {HOURS.filter((h) => h % 3 === 0).map((hour) => (
                <div key={hour} className="flex-1 text-center py-3 text-xs text-slate-500 font-medium">
                  {hour.toString().padStart(2, '0')}:00
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="absolute left-48 top-0 bottom-0 right-0">
            <div className="absolute inset-0 flex">
              {HOURS.map((hour) => (
                <div
                  key={hour}
                  className={cn(
                    'flex-1 border-r border-slate-700/30',
                    hour % 3 === 0 && 'border-slate-600/50'
                  )}
                />
              ))}
            </div>
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-red-500/50 z-20"
              style={{
                left: `${((DATE.getHours() + DATE.getMinutes() / 60) / 24) * 100}%`,
              }}
            >
              <div className="absolute -top-1 -left-1 w-2 h-2 bg-red-500 rounded-full" />
            </div>
          </div>

          {devices.map((device) => {
            const deviceBookings = activeBookings.filter((b) => b.deviceId === device.id);
            return (
              <div key={device.id} className="flex border-b border-slate-700/30 hover:bg-slate-800/30 transition-colors">
                <div className="w-48 flex-shrink-0 p-3 border-r border-slate-700/50">
                  <div className="flex flex-col gap-1">
                    <div className="text-sm font-medium text-white truncate">{device.name}</div>
                    <div className="text-xs text-slate-400 truncate">{device.model}</div>
                  </div>
                </div>
                <div className="flex-1 relative h-16">
                  {deviceBookings.map((booking) => {
                    const { left, width } = getBookingPosition(booking);
                    const isDragging = draggingId === booking.id;
                    const hasConflict = conflictId === booking.id;
                    return (
                      <div
                        key={booking.id}
                        draggable
                        onMouseDown={(e) => handleDragStart(e, booking)}
                        className={cn(
                          'absolute top-2 bottom-2 rounded-lg border bg-gradient-to-r cursor-move transition-all duration-150',
                          getStatusColor(booking.status),
                          isDragging && 'ring-2 ring-white/50 scale-[1.02] z-30 opacity-90',
                          hasConflict && 'ring-2 ring-red-500 animate-pulse',
                          width < 10 && 'justify-center'
                        )}
                        style={{ left: `${left}%`, width: `${width}%` }}
                      >
                        <div className="absolute inset-0 p-2 overflow-hidden">
                          <div className="flex items-center gap-1 text-white text-xs font-medium">
                            {getStatusIcon(booking.status)}
                            {width > 15 && <span className="truncate">{booking.groupName}</span>}
                          </div>
                          {width > 20 && (
                            <div className="flex items-center gap-1 text-white/70 text-[10px] mt-0.5">
                              <Users className="w-2.5 h-2.5" />
                              <span className="truncate">{booking.userName}</span>
                            </div>
                          )}
                          {width > 30 && (
                            <div className="text-white/60 text-[10px] mt-0.5 truncate">
                              {booking.experimentName}
                            </div>
                          )}
                        </div>
                        {booking.status !== 'completed' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onBookingCancel(booking.id);
                            }}
                            className="absolute top-1 right-1 w-4 h-4 flex items-center justify-center rounded bg-black/20 hover:bg-red-500/50 transition-colors opacity-0 hover:opacity-100"
                            title="取消预约"
                          >
                            <Scissors className="w-2.5 h-2.5 text-white" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-6 text-xs text-slate-400">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-gradient-to-r from-green-500/80 to-emerald-600/80" />
          已确认
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-gradient-to-r from-yellow-500/80 to-amber-600/80" />
          待审批
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-gradient-to-r from-blue-500/80 to-cyan-600/80" />
          已完成
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-red-500/50" />
          当前时间
        </div>
        <span className="ml-auto">拖拽预约块可调整时段，实时检测冲突</span>
      </div>
    </div>
  );
}
