import { useEffect, useState } from 'react';
import { Cpu, AlertTriangle, Wrench, Clock, Search, Filter } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { DEVICE_STATUS_COLORS, LAB_TYPE_COLORS, type LabType, type DeviceStatus } from '../types';
import { cn } from '../lib/utils';

const labTypeLabels: Record<LabType, string> = {
  physics: '物理实验室',
  chemistry: '化学实验室',
  biology: '生物实验室',
  computing: '算力实验室',
};

export default function Devices() {
  const { devices, labs, maintenanceWarnings, fetchAllData } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<DeviceStatus | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<LabType | 'all'>('all');

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const getLab = (labId: string) => labs.find((l) => l.id === labId);

  const isMaintenanceSoon = (deviceId: string) => {
    return maintenanceWarnings.some((d) => d.id === deviceId);
  };

  const getDaysUntilMaintenance = (deviceId: string) => {
    const device = maintenanceWarnings.find((d) => d.id === deviceId);
    if (!device) return null;
    const days = Math.ceil(
      (new Date(device.nextMaintenanceDate!).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );
    return days;
  };

  const filteredDevices = devices.filter((d) => {
    const lab = getLab(d.labId);
    const matchesSearch =
      d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.model.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
    const matchesType = typeFilter === 'all' || lab?.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const stats = {
    total: devices.length,
    available: devices.filter((d) => d.status === 'available').length,
    occupied: devices.filter((d) => d.status === 'occupied').length,
    maintenance: devices.filter((d) => d.status === 'maintenance').length,
    warning: maintenanceWarnings.length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Cpu className="w-8 h-8 text-purple-400" />
          <div>
            <h1 className="text-2xl font-bold text-white">设备管理</h1>
            <p className="text-sm text-slate-400">查看和管理所有高精度仪器设备</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-4">
        <div className="bg-gradient-to-br from-slate-500/10 to-slate-600/10 border border-slate-500/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-white">{stats.total}</div>
          <div className="text-sm text-slate-400">设备总数</div>
        </div>
        <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-green-400">{stats.available}</div>
          <div className="text-sm text-slate-400">空闲</div>
        </div>
        <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-blue-400">{stats.occupied}</div>
          <div className="text-sm text-slate-400">占用</div>
        </div>
        <div className="bg-gradient-to-br from-yellow-500/10 to-amber-500/10 border border-yellow-500/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-yellow-400">{stats.maintenance}</div>
          <div className="text-sm text-slate-400">检修中</div>
        </div>
        <div className="bg-gradient-to-br from-red-500/10 to-orange-500/10 border border-red-500/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-red-400">{stats.warning}</div>
          <div className="text-sm text-slate-400">待检修</div>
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDevices.map((device) => {
          const lab = getLab(device.labId);
          const needsMaintenance = isMaintenanceSoon(device.id);
          const daysLeft = getDaysUntilMaintenance(device.id);
          const statusColor = DEVICE_STATUS_COLORS[device.status];
          const labColor = lab ? LAB_TYPE_COLORS[lab.type] : null;

          return (
            <div
              key={device.id}
              className={cn(
                'bg-slate-800/30 border rounded-xl p-5 transition-all duration-300 hover:bg-slate-800/50 hover:scale-[1.02]',
                needsMaintenance && daysLeft !== null && daysLeft <= 3
                  ? 'border-red-500/50 ring-2 ring-red-500/20'
                  : 'border-slate-700/50'
              )}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', labColor?.bg || 'bg-slate-500', 'bg-opacity-20')}>
                    <Cpu className={cn('w-6 h-6', labColor?.text || 'text-slate-400')} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{device.name}</h3>
                    <p className="text-xs text-slate-400">{device.model}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span
                    className={cn(
                      'px-2.5 py-1 rounded-full text-xs font-medium',
                      statusColor.bg,
                      'bg-opacity-20',
                      statusColor.text
                    )}
                  >
                    {statusColor.label}
                  </span>
                  {needsMaintenance && daysLeft !== null && (
                    <span
                      className={cn(
                        'flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium',
                        daysLeft <= 3
                          ? 'bg-red-500/20 text-red-400 animate-pulse'
                          : 'bg-yellow-500/20 text-yellow-400'
                      )}
                    >
                      <AlertTriangle className="w-3 h-3" />
                      {daysLeft}天后检修
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">所属实验室</span>
                  <span className="text-white">{lab?.name || '-'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">实验室类型</span>
                  <span className="text-white">
                    {lab ? labTypeLabels[lab.type] : '-'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">位置</span>
                  <span className="text-white">
                    {lab ? `${lab.floor}楼 ${lab.roomNumber}` : '-'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">精度等级</span>
                  <span className="text-white">{device.precision || '-'}</span>
                </div>
                {device.lastMaintenanceDate && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Wrench className="w-3 h-3" /> 上次检修
                    </span>
                    <span className="text-white">
                      {new Date(device.lastMaintenanceDate).toLocaleDateString('zh-CN')}
                    </span>
                  </div>
                )}
                {device.nextMaintenanceDate && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> 下次检修
                    </span>
                    <span className={cn(
                      daysLeft !== null && daysLeft <= 7 ? 'text-red-400 font-medium' : 'text-white'
                    )}>
                      {new Date(device.nextMaintenanceDate).toLocaleDateString('zh-CN')}
                    </span>
                  </div>
                )}
              </div>

              {device.requiredMaterials && device.requiredMaterials.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-700/50">
                  <p className="text-xs text-slate-400 mb-2">所需耗材（每小时）</p>
                  <div className="flex flex-wrap gap-1.5">
                    {device.requiredMaterials.map((req, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 bg-slate-700/50 rounded text-[10px] text-slate-300"
                      >
                        {req.materialId}: {req.amountPerHour}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-slate-700/50">
                <p className="text-xs text-slate-400">设备描述</p>
                <p className="text-sm text-slate-300 mt-1 line-clamp-2">
                  {device.description || '暂无描述'}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {filteredDevices.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-slate-400">
          <Cpu className="w-16 h-16 mb-4 opacity-20" />
          <p className="text-lg">没有找到匹配的设备</p>
          <p className="text-sm">请尝试调整搜索条件</p>
        </div>
      )}
    </div>
  );
}
