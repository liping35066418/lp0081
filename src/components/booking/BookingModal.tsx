import { useState, useEffect } from 'react';
import { X, Calendar, User, Users, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { TimeSlotPicker } from './TimeSlotPicker';
import { MaterialList } from './MaterialList';
import { DEVICE_STATUS_COLORS, LAB_TYPE_COLORS } from '../../types';
import type { BookingConflict, BookingMaterial } from '../../types';
import { cn } from '../../lib/utils';

export function BookingModal() {
  const {
    selectedDevice,
    showBookingModal,
    setShowBookingModal,
    selectDevice,
    bookings,
    materials,
    checkBooking,
    createBooking,
    currentUser,
    refreshBookings,
  } = useAppStore();

  const [selectedStart, setSelectedStart] = useState<Date | null>(null);
  const [selectedEnd, setSelectedEnd] = useState<Date | null>(null);
  const [experimentName, setExperimentName] = useState('');
  const [conflicts, setConflicts] = useState<BookingConflict[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const deviceBookings = bookings.filter(
    (b) => b.deviceId === selectedDevice?.id && b.status !== 'cancelled'
  );

  const hasConflict = conflicts.length > 0;
  const hasTimeConflict = conflicts.some((c) => c.type === 'time');
  const hasMaterialConflict = conflicts.some((c) => c.type === 'material');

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
  }, [selectedDevice, showBookingModal]);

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

  const handleClose = () => {
    setShowBookingModal(false);
    selectDevice(null);
  };

  const handleSubmit = async () => {
    if (!selectedDevice || !selectedStart || !selectedEnd || !experimentName) return;
    if (hasConflict) return;

    setIsSubmitting(true);

    const bookingMaterials: BookingMaterial[] = selectedDevice.requiredMaterials.map(
      (req) => ({
        materialId: req.materialId,
        amount: req.amountPerHour * durationHours,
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
      setTimeout(() => {
        handleClose();
      }, 1500);
    }
  };

  if (!showBookingModal || !selectedDevice) return null;

  const statusColor = DEVICE_STATUS_COLORS[selectedDevice.status];
  const labTypeColor = selectedDevice.lab
    ? LAB_TYPE_COLORS[selectedDevice.lab.type]
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fadeIn"
        onClick={handleClose}
      />

      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden animate-scaleIn">
        <div className="flex items-start justify-between p-6 border-b border-slate-800">
          <div className="flex items-start gap-4">
            <div
              className={cn(
                'w-14 h-14 rounded-xl flex items-center justify-center',
                statusColor.bg,
                'bg-opacity-20'
              )}
            >
              <div
                className={cn(
                  'w-6 h-6 rounded-full',
                  statusColor.bg
                )}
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
              <h2 className="text-xl font-bold text-white">{selectedDevice.name}</h2>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-sm text-slate-400">{selectedDevice.model}</span>
                {selectedDevice.lab && (
                  <span
                    className={cn(
                      'px-2 py-0.5 rounded text-xs font-medium',
                      labTypeColor?.bg,
                      labTypeColor?.text
                    )}
                  >
                    {selectedDevice.lab.name}
                  </span>
                )}
                <span
                  className={cn(
                    'px-2 py-0.5 rounded text-xs font-medium',
                    statusColor.bg,
                    'bg-opacity-20',
                    statusColor.text
                  )}
                >
                  {statusColor.label}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {success ? (
          <div className="p-12 text-center">
            <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-10 h-10 text-green-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">预约成功！</h3>
            <p className="text-slate-400">系统已记录您的预约，祝您实验顺利</p>
          </div>
        ) : (
          <>
            <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
              {selectedDevice.status === 'maintenance' && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-amber-400">设备检修中</h4>
                      <p className="text-sm text-amber-300/80">
                        该设备当前处于检修状态，预计 {selectedDevice.nextMaintenanceDate} 后可预约
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {hasConflict && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
                  <h4 className="font-medium text-red-400 mb-2 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    存在预约冲突
                  </h4>
                  <ul className="space-y-1">
                    {conflicts.map((c, i) => (
                      <li key={i} className="text-sm text-red-300/80">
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

              <div className="space-y-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-white mb-2">
                    <FileText className="w-4 h-4 text-slate-400" />
                    实验名称
                  </label>
                  <input
                    type="text"
                    value={experimentName}
                    onChange={(e) => setExperimentName(e.target.value)}
                    placeholder="请输入实验名称"
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-slate-400 mb-1">
                      <User className="w-4 h-4" />
                      预约人
                    </label>
                    <p className="text-white">{currentUser?.name || '用户'}</p>
                  </div>
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-slate-400 mb-1">
                      <Users className="w-4 h-4" />
                      课题组
                    </label>
                    <p className="text-white">
                      {currentUser?.groupId ? '所属课题组' : '默认课题组'}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-400 mb-1">
                    <Calendar className="w-4 h-4" />
                    预约日期
                  </label>
                  <p className="text-white">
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

            <div className="flex items-center justify-end gap-3 p-6 border-t border-slate-800 bg-slate-900/50">
              <button
                onClick={handleClose}
                className="px-5 py-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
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
                  'px-6 py-2.5 rounded-xl font-medium transition-all duration-200',
                  !selectedStart ||
                  !selectedEnd ||
                  !experimentName ||
                  hasConflict ||
                  isSubmitting ||
                  selectedDevice.status === 'maintenance'
                    ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:shadow-lg hover:shadow-blue-500/25 hover:scale-105'
                )}
              >
                {isSubmitting ? '提交中...' : '确认预约'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
