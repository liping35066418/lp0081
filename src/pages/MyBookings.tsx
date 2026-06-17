import { useEffect, useState, useMemo } from 'react';
import {
  ClipboardList,
  Calendar,
  Clock,
  Cpu,
  Filter,
  XCircle,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import {
  BOOKING_STATUS_COLORS,
  type BookingStatus,
  type Booking,
} from '../types';
import { cn } from '../lib/utils';

type StatusFilter = BookingStatus | 'all';

export default function MyBookings() {
  const {
    bookings,
    devices,
    labs,
    currentUser,
    fetchAllData,
    cancelBooking,
    refreshBookings,
  } = useAppStore();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const myBookings = useMemo(() => {
    if (!currentUser) return [];
    return bookings.filter((b) => b.userId === currentUser.id);
  }, [bookings, currentUser]);

  const filteredBookings = useMemo(() => {
    const list = statusFilter === 'all' ? myBookings : myBookings.filter((b) => b.status === statusFilter);
    return [...list].sort(
      (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
    );
  }, [myBookings, statusFilter]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshBookings();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const isBookingStarted = (booking: Booking) => {
    return new Date(booking.startTime).getTime() <= Date.now();
  };

  const canCancel = (booking: Booking) => {
    return (booking.status === 'pending' || booking.status === 'confirmed') && !isBookingStarted(booking);
  };

  const handleCancel = async (bookingId: string) => {
    if (!window.confirm('确定要取消这个预约吗？取消后不可恢复。')) return;
    setCancellingId(bookingId);
    await cancelBooking(bookingId);
    setCancellingId(null);
  };

  const getDeviceInfo = (deviceId: string) => {
    const device = devices.find((d) => d.id === deviceId);
    const lab = device ? labs.find((l) => l.id === device.labId) : null;
    return { device, lab };
  };

  const formatDateTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (start: string, end: string) => {
    const ms = new Date(end).getTime() - new Date(start).getTime();
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    if (hours === 0) return `${minutes}分钟`;
    if (minutes === 0) return `${hours}小时`;
    return `${hours}小时${minutes}分钟`;
  };

  const statusFilters: { value: StatusFilter; label: string }[] = [
    { value: 'all', label: '全部' },
    { value: 'pending', label: '待审批' },
    { value: 'confirmed', label: '已确认' },
    { value: 'cancelled', label: '已取消' },
    { value: 'completed', label: '已完成' },
  ];

  const stats = {
    total: myBookings.length,
    pending: myBookings.filter((b) => b.status === 'pending').length,
    confirmed: myBookings.filter((b) => b.status === 'confirmed').length,
    cancelled: myBookings.filter((b) => b.status === 'cancelled').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ClipboardList className="w-8 h-8 text-purple-400" />
          <div>
            <h1 className="text-2xl font-bold text-white">我的预约</h1>
            <p className="text-sm text-slate-400">查看和管理您提交的所有预约记录</p>
          </div>
        </div>
        <button
          onClick={handleRefresh}
          className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-all duration-200"
        >
          <RefreshCw className={cn('w-4 h-4', isRefreshing && 'animate-spin')} />
          <span className="text-sm">刷新</span>
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-white">{stats.total}</div>
          <div className="text-sm text-slate-400">全部预约</div>
        </div>
        <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-white">{stats.pending}</div>
          <div className="text-sm text-slate-400">待审批</div>
        </div>
        <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-white">{stats.confirmed}</div>
          <div className="text-sm text-slate-400">已确认</div>
        </div>
        <div className="bg-gradient-to-br from-slate-500/10 to-slate-600/10 border border-slate-500/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-white">{stats.cancelled}</div>
          <div className="text-sm text-slate-400">已取消</div>
        </div>
      </div>

      <div className="flex items-center gap-2 bg-slate-800/50 rounded-lg p-1 w-fit">
        <Filter className="w-4 h-4 text-slate-400 ml-2" />
        {statusFilters.map((f) => (
          <button
            key={f.value}
            onClick={() => setStatusFilter(f.value)}
            className={cn(
              'px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200',
              statusFilter === f.value
                ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/25'
                : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filteredBookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400 bg-slate-800/20 rounded-xl border border-slate-700/30">
          <ClipboardList className="w-16 h-16 mb-4 opacity-20" />
          <p className="text-lg">暂无预约记录</p>
          <p className="text-sm">
            {statusFilter === 'all' ? '您还没有提交过预约' : '当前筛选条件下没有记录'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredBookings.map((booking) => {
            const { device, lab } = getDeviceInfo(booking.deviceId);
            const statusColor = BOOKING_STATUS_COLORS[booking.status];
            const cancelable = canCancel(booking);
            const isCancelling = cancellingId === booking.id;

            return (
              <div
                key={booking.id}
                className={cn(
                  'bg-slate-800/30 border rounded-xl p-5 transition-all duration-200',
                  booking.status === 'cancelled'
                    ? 'border-slate-700/30 opacity-75'
                    : 'border-slate-700/50 hover:border-slate-600'
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <div
                      className={cn(
                        'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0',
                        statusColor.bg,
                        'bg-opacity-15'
                      )}
                    >
                      <Cpu className={cn('w-6 h-6', statusColor.text)} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-white text-base truncate">
                          {booking.experimentName}
                        </h3>
                        <span
                          className={cn(
                            'px-2.5 py-0.5 rounded-full text-[11px] font-medium flex-shrink-0',
                            statusColor.bg,
                            'bg-opacity-20',
                            statusColor.text
                          )}
                        >
                          {statusColor.label}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                        <div className="flex items-center gap-2 text-slate-300">
                          <Cpu className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                          <span className="truncate">
                            {device?.name || '未知设备'}
                            {device?.model && (
                              <span className="text-slate-500 ml-1">({device.model})</span>
                            )}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-300">
                          <AlertCircle className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                          <span className="truncate">{lab?.name || '未知实验室'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-300">
                          <Calendar className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                          <span>
                            {formatDateTime(booking.startTime)} ~{' '}
                            {formatDateTime(booking.endTime)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-300">
                          <Clock className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                          <span>
                            时长 {formatDuration(booking.startTime, booking.endTime)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {cancelable && (
                      <button
                        onClick={() => handleCancel(booking.id)}
                        disabled={isCancelling}
                        className={cn(
                          'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                          isCancelling
                            ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                            : 'bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20'
                        )}
                      >
                        <XCircle className="w-4 h-4" />
                        {isCancelling ? '取消中...' : '取消预约'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
