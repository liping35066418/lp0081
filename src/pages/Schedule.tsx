import { useEffect, useState } from 'react';
import { Calendar, RefreshCw, Filter } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { ScheduleTimeline } from '../components/schedule/ScheduleTimeline';
import { cn } from '../lib/utils';

export default function Schedule() {
  const {
    bookings,
    devices,
    labs,
    fetchAllData,
    updateBooking,
    cancelBooking,
    refreshBookings,
    loading,
  } = useAppStore();

  const [selectedLabType, setSelectedLabType] = useState<string>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const filteredDevices = devices.filter((d) => {
    if (selectedLabType === 'all') return true;
    const lab = labs.find((l) => l.id === d.labId);
    return lab?.type === selectedLabType;
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshBookings();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const handleBookingMove = async (bookingId: string, newStart: string, newEnd: string) => {
    await updateBooking(bookingId, {
      startTime: newStart,
      endTime: newEnd,
    });
  };

  const handleBookingCancel = async (bookingId: string) => {
    if (window.confirm('确定要取消这个预约吗？')) {
      await cancelBooking(bookingId);
    }
  };

  const labTypes = [
    { value: 'all', label: '全部' },
    { value: 'physics', label: '物理实验室' },
    { value: 'chemistry', label: '化学实验室' },
    { value: 'biology', label: '生物实验室' },
    { value: 'computing', label: '算力实验室' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Calendar className="w-8 h-8 text-blue-400" />
          <div>
            <h1 className="text-2xl font-bold text-white">排班管理</h1>
            <p className="text-sm text-slate-400">拖拽调整预约时段，实时检测冲突</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-800/50 rounded-lg p-1">
            {labTypes.map((type) => (
              <button
                key={type.value}
                onClick={() => setSelectedLabType(type.value)}
                className={cn(
                  'px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200',
                  selectedLabType === type.value
                    ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                    : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                )}
              >
                {type.label}
              </button>
            ))}
          </div>
          <button
            onClick={handleRefresh}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-all duration-200"
          >
            <RefreshCw className={cn('w-4 h-4', isRefreshing && 'animate-spin')} />
            <span className="text-sm">刷新</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-white">{bookings.filter((b) => b.status !== 'cancelled').length}</div>
          <div className="text-sm text-slate-400">今日预约总数</div>
        </div>
        <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-white">{bookings.filter((b) => b.status === 'confirmed').length}</div>
          <div className="text-sm text-slate-400">已确认</div>
        </div>
        <div className="bg-gradient-to-br from-yellow-500/10 to-amber-500/10 border border-yellow-500/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-white">{bookings.filter((b) => b.status === 'pending').length}</div>
          <div className="text-sm text-slate-400">待审批</div>
        </div>
        <div className="bg-gradient-to-br from-slate-500/10 to-slate-600/10 border border-slate-500/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-white">{filteredDevices.length}</div>
          <div className="text-sm text-slate-400">设备数量</div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-96">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <ScheduleTimeline
          bookings={bookings}
          devices={filteredDevices}
          onBookingMove={handleBookingMove}
          onBookingCancel={handleBookingCancel}
        />
      )}
    </div>
  );
}
