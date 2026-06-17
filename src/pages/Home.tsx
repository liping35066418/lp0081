import { useEffect } from 'react';
import { LayoutDashboard, Cpu, Users, Calendar, AlertTriangle, FlaskConical, Activity } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { StatsCard } from '../components/dashboard/StatsCard';
import { ExperimentTimeline } from '../components/dashboard/ExperimentTimeline';
import { MaintenanceAlert } from '../components/dashboard/MaintenanceAlert';
import { FloorSelector } from '../components/floorplan/FloorSelector';
import { FloorPlanSVG } from '../components/floorplan/FloorPlanSVG';
import { BookingModal } from '../components/booking/BookingModal';

export default function Home() {
  const {
    fetchAllData,
    stats,
    experiments,
    maintenanceWarnings,
    showBookingModal,
    selectedDevice,
    loading,
  } = useAppStore();

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <LayoutDashboard className="w-8 h-8 text-blue-400" />
          <div>
            <h1 className="text-2xl font-bold text-white">仪表盘</h1>
            <p className="text-sm text-slate-400">智慧实验室预约与排班管理系统</p>
          </div>
        </div>
        <div className="text-sm text-slate-400">
          {new Date().toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            weekday: 'long',
          })}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-96">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard
              title="设备总数"
              value={stats?.totalDevices || 0}
              unit="台"
              icon={<Cpu className="w-6 h-6 text-white" />}
              gradient="from-blue-500 to-cyan-500"
              trend={{ value: 5, isUp: true }}
              delay={0}
            />
            <StatsCard
              title="今日预约"
              value={stats?.todayBookings || 0}
              unit="个"
              icon={<Calendar className="w-6 h-6 text-white" />}
              gradient="from-purple-500 to-pink-500"
              trend={{ value: 12, isUp: true }}
              delay={100}
            />
            <StatsCard
              title="进行中实验"
              value={stats?.runningExperiments || 0}
              unit="组"
              icon={<FlaskConical className="w-6 h-6 text-white" />}
              gradient="from-green-500 to-emerald-500"
              trend={{ value: 3, isUp: true }}
              delay={200}
            />
            <StatsCard
              title="设备利用率"
              value={stats?.utilizationRate || 0}
              unit="%"
              icon={<Activity className="w-6 h-6 text-white" />}
              gradient="from-orange-500 to-amber-500"
              trend={{ value: 2, isUp: false }}
              delay={300}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid grid-cols-2 gap-4">
              <StatsCard
                title="空闲设备"
                value={stats?.idleDevices || 0}
                unit="台"
                icon={<Cpu className="w-5 h-5 text-white" />}
                gradient="from-green-500 to-emerald-500"
                delay={400}
              />
              <StatsCard
                title="占用设备"
                value={stats?.occupiedDevices || 0}
                unit="台"
                icon={<Users className="w-5 h-5 text-white" />}
                gradient="from-blue-500 to-cyan-500"
                delay={500}
              />
              <StatsCard
                title="检修中设备"
                value={stats?.maintenanceDevices || 0}
                unit="台"
                icon={<AlertTriangle className="w-5 h-5 text-white" />}
                gradient="from-amber-500 to-yellow-500"
                delay={600}
              />
              <StatsCard
                title="待检修提醒"
                value={stats?.pendingMaintenance || 0}
                unit="台"
                icon={<AlertTriangle className="w-5 h-5 text-white" />}
                gradient="from-red-500 to-orange-500"
                delay={700}
              />
            </div>

            <MaintenanceAlert devices={maintenanceWarnings} />
          </div>

          <ExperimentTimeline experiments={experiments} />

          <FloorSelector />
          <FloorPlanSVG />
        </>
      )}

      {showBookingModal && selectedDevice && <BookingModal />}
    </div>
  );
}
