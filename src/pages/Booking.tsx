import { useEffect, useState, useMemo } from 'react';
import {
  CalendarCheck2,
  Building2,
  Cpu,
  AlertCircle,
  CheckCircle2,
  FileText,
  User,
  Users,
  Calendar,
  Search,
  Filter,
  ArrowRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { TimeSlotPicker } from '../components/booking/TimeSlotPicker';
import { MaterialList } from '../components/booking/MaterialList';
import {
  DEVICE_STATUS_COLORS,
  LAB_TYPE_COLORS,
  type LabType,
  type DeviceStatus,
  type Device,
  type BookingConflict,
  type BookingMaterial,
} from '../types';
import { cn } from '../lib/utils';

export default function Booking() {
  const navigate = useNavigate();
  const {
    labs,
    devices,
    bookings,
    materials,
    currentUser,
    fetchAllData,
    checkBooking,
    createBooking,
    refreshBookings,
  } = useAppStore();

  const [selectedLabId, setSelectedLabId] = useState<string | 'all'>('all');
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<DeviceStatus | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<LabType | 'all'>('all');

  const [selectedStart, setSelectedStart] = useState<Date | null>(null);
  const [selectedEnd, setSelectedEnd] = useState<Date | null>(null);
  const [experimentName, setExperimentName] = useState('');
  const [conflicts, setConflicts] = useState<BookingConflict[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const deviceBookings = useMemo(
    () =>
      selectedDevice
        ? bookings.filter(
            (b) => b.deviceId === selectedDevice.id && b.status !== 'cancelled'
          )
        : [],
    [selectedDevice, bookings]
  );

  const hasConflict = conflicts.length > 0;
  const hasTimeConflict = conflicts.some((c) => c.type === 'time');

  const durationHours =
    selectedStart && selectedEnd
      ? (selectedEnd.getTime() - selectedStart.getTime()) / (1000 * 60 * 60)
      : 0;

  useEffect(() => {
    setSelectedStart(null);
    setSelectedEnd(null);
    setExperimentName('');
    setConflicts([]);
    setSuccess(false);
  }, [selectedDevice]);

  useEffect(() => {
    if (selectedStart && selectedEnd && selectedDevice) {
      const check = async () => {
        const result = await checkBooking({
          deviceId: selectedDevice.id,
          startTime: selectedStart.toISOString(),
          endTime: selectedEnd.toISOString(),
        });
        if (result) {
          setConflicts(result.conflicts);
        }
      };
      check();
    } else {
      setConflicts([]);
    }
  }, [selectedStart, selectedEnd, selectedDevice, checkBooking]);

  const filteredDevices = devices.filter((d) => {
    const lab = labs.find((l) => l.id === d.labId);
    const matchesLab = selectedLabId === 'all' || d.labId === selectedLabId;
    const matchesSearch =
      d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.model.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
    const matchesType = typeFilter === 'all' || lab?.type === typeFilter;
    return matchesLab && matchesSearch && matchesStatus && matchesType;
  });

  const handleSubmit = async () => {
    if (!selectedDevice || !selectedStart || !selectedEnd || !experimentName) return;
    if (hasConflict) return;

    setIsSubmitting(true);

    const bookingMaterials: BookingMaterial[] = selectedDevice.requiredMaterials.map(
      (req) => ({
        materialId: req.materialId,
        amount: req.amountPerHour * Math.max(1, durationHours),
      })
    );

    const result = await createBooking({
      deviceId: selectedDevice.id,
      userId: currentUser?.id || 'u1',
      userName: currentUser?.name || '用户',
      groupId: currentUser?.groupId || 'g1',
      groupName: currentUser?.groupId ? '课题组' : '默认课题组',
      experimentName,
      startTime: selectedStart.toISOString(),
      endTime: selectedEnd.toISOString(),
      materials: bookingMaterials,
    });

    setIsSubmitting(false);

    if (result) {
      setSuccess(true);
      refreshBookings();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <CalendarCheck2 className="w-8 h-8 text-cyan-400" />
          <div>
            <h1 className="text-2xl font-bold text-white">设备预约</h1>
            <p className="text-sm text-slate-400">选择实验室、设备和时段，快速完成预约</p>
          </div>
        </div>
      </div>

      {success ? (
        <div className="bg-slate-800/30 border border-green-500/30 rounded-2xl p-12 text-center">
          <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-10 h-10 text-green-500" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">预约成功！</h3>
          <p className="text-slate-400 mb-6">系统已记录您的预约，祝您实验顺利</p>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => {
                setSuccess(false);
                setSelectedDevice(null);
              }}
              className="px-5 py-2.5 rounded-lg text-sm font-medium text-slate-300 bg-slate-700/50 hover:bg-slate-700 transition-colors"
            >
              继续预约
            </button>
            <button
              onClick={() => navigate('/my-bookings')}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-green-500 to-emerald-500 hover:shadow-lg hover:shadow-green-500/25 transition-all"
            >
              查看我的预约
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-4 space-y-4">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-medium text-white">选择实验室</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedLabId('all')}
                  className={cn(
                    'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                    selectedLabId === 'all'
                      ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                      : 'bg-slate-800/50 text-slate-300 border border-slate-700 hover:bg-slate-700/50'
                  )}
                >
                  全部实验室
                </button>
                {labs.map((lab) => {
                  const labColor = LAB_TYPE_COLORS[lab.type];
                  return (
                    <button
                      key={lab.id}
                      onClick={() => setSelectedLabId(lab.id)}
                      className={cn(
                        'px-4 py-2 rounded-lg text-sm font-medium transition-all border',
                        selectedLabId === lab.id
                          ? `${labColor.bg} bg-opacity-20 ${labColor.text} ${labColor.border} border-opacity-30`
                          : 'bg-slate-800/50 text-slate-300 border-slate-700 hover:bg-slate-700/50'
                      )}
                    >
                      {lab.name}
                      <span className="ml-1 text-xs opacity-70">
                        ({lab.floor}楼 {lab.roomNumber})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="搜索设备名称或型号..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-800/50 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as DeviceStatus | 'all')}
                  className="px-3 py-2 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                >
                  <option value="all">全部状态</option>
                  <option value="available">空闲</option>
                  <option value="occupied">占用</option>
                  <option value="maintenance">检修</option>
                </select>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value as LabType | 'all')}
                  className="px-3 py-2 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                >
                  <option value="all">全部类型</option>
                  <option value="physics">物理</option>
                  <option value="chemistry">化学</option>
                  <option value="biology">生物</option>
                  <option value="computing">算力</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredDevices.map((device) => {
                const lab = labs.find((l) => l.id === device.labId);
                const statusColor = DEVICE_STATUS_COLORS[device.status];
                const labColor = lab ? LAB_TYPE_COLORS[lab.type] : null;
                const isSelected = selectedDevice?.id === device.id;

                return (
                  <button
                    key={device.id}
                    onClick={() =>
                      setSelectedDevice(isSelected ? null : device)
                    }
                    disabled={device.status === 'maintenance'}
                    className={cn(
                      'text-left bg-slate-800/30 border rounded-xl p-4 transition-all duration-200',
                      isSelected
                        ? 'border-blue-500/50 bg-blue-500/10 ring-2 ring-blue-500/30 scale-[1.02]'
                        : device.status === 'maintenance'
                        ? 'border-slate-700/50 opacity-50 cursor-not-allowed'
                        : 'border-slate-700/50 hover:bg-slate-800/50 hover:border-slate-600'
                    )}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            'w-10 h-10 rounded-lg flex items-center justify-center',
                            labColor?.bg || 'bg-slate-500',
                            'bg-opacity-20'
                          )}
                        >
                          <Cpu className={cn('w-5 h-5', labColor?.text || 'text-slate-400')} />
                        </div>
                        <div>
                          <h3 className="font-semibold text-white text-sm">{device.name}</h3>
                          <p className="text-xs text-slate-400">{device.model}</p>
                        </div>
                      </div>
                      <span
                        className={cn(
                          'px-2 py-0.5 rounded-full text-[10px] font-medium',
                          statusColor.bg,
                          'bg-opacity-20',
                          statusColor.text
                        )}
                      >
                        {statusColor.label}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">{lab?.name || '-'}</span>
                      <span className="text-slate-500">
                        {lab ? `${lab.floor}楼 ${lab.roomNumber}` : '-'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {filteredDevices.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-slate-400 bg-slate-800/20 rounded-xl border border-slate-700/30">
                <Cpu className="w-16 h-16 mb-4 opacity-20" />
                <p className="text-lg">没有找到匹配的设备</p>
                <p className="text-sm">请尝试调整筛选条件</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-2 space-y-4">
            {selectedDevice ? (
              <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl overflow-hidden">
                <div className="p-4 border-b border-slate-700/50 bg-slate-800/30">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div
                        className={cn(
                          'w-12 h-12 rounded-xl flex items-center justify-center',
                          DEVICE_STATUS_COLORS[selectedDevice.status].bg,
                          'bg-opacity-20'
                        )}
                      >
                        <div
                          className="w-5 h-5 rounded-full"
                          style={{
                            backgroundColor:
                              selectedDevice.status === 'available'
                                ? '#22c55e'
                                : selectedDevice.status === 'occupied'
                                ? '#3b82f6'
                                : '#f59e0b',
                          }}
                        />
                      </div>
                      <div>
                        <h2 className="text-lg font-bold text-white">{selectedDevice.name}</h2>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-slate-400">{selectedDevice.model}</span>
                          {selectedDevice.labId && (() => {
                            const lab = labs.find((l) => l.id === selectedDevice.labId);
                            const labColor = lab ? LAB_TYPE_COLORS[lab.type] : null;
                            return lab ? (
                              <span
                                className={cn(
                                  'px-2 py-0.5 rounded text-[10px] font-medium',
                                  labColor?.bg,
                                  'bg-opacity-20',
                                  labColor?.text
                                )}
                              >
                                {lab.name}
                              </span>
                            ) : null;
                          })()}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedDevice(null)}
                      className="p-1.5 rounded-lg hover:bg-slate-700/50 text-slate-400 hover:text-white transition-colors"
                    >
                      <span className="text-sm">✕</span>
                    </button>
                  </div>
                </div>

                <div className="p-4 space-y-5 max-h-[calc(100vh-280px)] overflow-y-auto">
                  {selectedDevice.status === 'maintenance' && (
                    <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <h4 className="font-medium text-amber-400 text-sm">设备检修中</h4>
                          <p className="text-xs text-amber-300/80">
                            预计 {selectedDevice.nextMaintenanceDate} 后可预约
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {hasConflict && (
                    <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3">
                      <h4 className="font-medium text-red-400 mb-1 flex items-center gap-1 text-sm">
                        <AlertCircle className="w-3.5 h-3.5" />
                        存在预约冲突
                      </h4>
                      <ul className="space-y-0.5">
                        {conflicts.map((c, i) => (
                          <li key={i} className="text-xs text-red-300/80">
                            • {c.message}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <TimeSlotPicker
                    bookedSlots={deviceBookings}
                    onTimeChange={(start, end) => {
                      setSelectedStart(start);
                      setSelectedEnd(end);
                    }}
                    selectedStart={selectedStart}
                    selectedEnd={selectedEnd}
                    hasConflict={hasTimeConflict}
                  />

                  <MaterialList
                    requirements={selectedDevice.requiredMaterials}
                    materials={materials}
                    durationHours={durationHours}
                  />

                  <div className="space-y-3">
                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-medium text-white mb-1.5">
                        <FileText className="w-3.5 h-3.5 text-slate-400" />
                        实验名称
                      </label>
                      <input
                        type="text"
                        value={experimentName}
                        onChange={(e) => setExperimentName(e.target.value)}
                        placeholder="请输入实验名称"
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="flex items-center gap-1.5 text-xs font-medium text-slate-400 mb-1">
                          <User className="w-3.5 h-3.5" />
                          预约人
                        </label>
                        <p className="text-sm text-white">{currentUser?.name || '用户'}</p>
                      </div>
                      <div>
                        <label className="flex items-center gap-1.5 text-xs font-medium text-slate-400 mb-1">
                          <Users className="w-3.5 h-3.5" />
                          课题组
                        </label>
                        <p className="text-sm text-white">
                          {currentUser?.groupId ? '所属课题组' : '默认课题组'}
                        </p>
                      </div>
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-medium text-slate-400 mb-1">
                        <Calendar className="w-3.5 h-3.5" />
                        预约日期
                      </label>
                      <p className="text-sm text-white">
                        {new Date().toLocaleDateString('zh-CN', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          weekday: 'long',
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 p-4 border-t border-slate-700/50 bg-slate-800/30">
                  <button
                    onClick={() => setSelectedDevice(null)}
                    className="px-4 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-slate-700/50 transition-colors"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={
                      !selectedStart ||
                      !selectedEnd ||
                      !experimentName ||
                      hasConflict ||
                      isSubmitting ||
                      selectedDevice.status === 'maintenance'
                    }
                    className={cn(
                      'px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                      !selectedStart ||
                      !selectedEnd ||
                      !experimentName ||
                      hasConflict ||
                      isSubmitting ||
                      selectedDevice.status === 'maintenance'
                        ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                        : 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:shadow-lg hover:shadow-blue-500/25 hover:scale-[1.02]'
                    )}
                  >
                    {isSubmitting ? '提交中...' : '确认预约'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-slate-400 bg-slate-800/20 rounded-xl border border-slate-700/30 h-full">
                <CalendarCheck2 className="w-16 h-16 mb-4 opacity-20" />
                <p className="text-lg">请选择一台设备</p>
                <p className="text-sm">从左侧列表中选择要预约的设备</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
