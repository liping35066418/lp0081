export type LabType = 'physics' | 'chemistry' | 'biology' | 'computing';

export type DeviceStatus = 'available' | 'occupied' | 'maintenance';

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export type ExperimentStatus = 'waiting' | 'running' | 'paused' | 'completed';

export interface Position {
  x: number;
  y: number;
}

export interface LabPosition extends Position {
  width: number;
  height: number;
}

export interface Lab {
  id: string;
  name: string;
  type: LabType;
  floor: number;
  roomNumber: string;
  position: LabPosition;
  devices: string[];
}

export interface MaterialRequirement {
  materialId: string;
  materialName: string;
  amountPerHour: number;
}

export interface Device {
  id: string;
  name: string;
  model: string;
  labId: string;
  status: DeviceStatus;
  position: Position;
  precision?: string;
  description?: string;
  maintenanceCycle: number;
  lastMaintenanceDate: string;
  nextMaintenanceDate: string;
  requiredMaterials: MaterialRequirement[];
  lab?: Lab;
}

export interface Material {
  id: string;
  name: string;
  stock: number;
  unit: string;
  warningThreshold: number;
}

export interface BookingMaterial {
  materialId: string;
  amount: number;
}

export interface Booking {
  id: string;
  deviceId: string;
  userId: string;
  userName: string;
  groupId: string;
  groupName: string;
  experimentName: string;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  materials: BookingMaterial[];
  createdAt: string;
}

export interface Experiment {
  id: string;
  name: string;
  groupId: string;
  groupName: string;
  leader: string;
  deviceId: string;
  deviceName: string;
  startTime: string;
  endTime: string;
  status: ExperimentStatus;
  progress: number;
}

export interface User {
  id: string;
  name: string;
  role: 'researcher' | 'admin' | 'groupLeader';
  groupId?: string;
}

export interface StatsResponse {
  totalDevices: number;
  idleDevices: number;
  occupiedDevices: number;
  maintenanceDevices: number;
  todayBookings: number;
  utilizationRate: number;
  pendingMaintenance: number;
  materialWarnings: number;
  runningExperiments: number;
}

export interface BookingConflict {
  type: 'time' | 'material';
  message: string;
}

export interface BookingCheckResponse {
  available: boolean;
  conflicts: BookingConflict[];
  suggestedSlots?: {
    startTime: string;
    endTime: string;
  }[];
}

export interface BookingCreateRequest {
  deviceId: string;
  userId: string;
  userName: string;
  groupId: string;
  groupName: string;
  experimentName: string;
  startTime: string;
  endTime: string;
  materials: BookingMaterial[];
}

export interface BookingUpdateRequest {
  startTime?: string;
  endTime?: string;
  status?: BookingStatus;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  details?: string[];
}

export const LAB_TYPE_COLORS: Record<LabType, { bg: string; text: string; border: string; label: string }> = {
  physics: { bg: 'bg-blue-500', text: 'text-blue-400', border: 'border-blue-500', label: '物理' },
  chemistry: { bg: 'bg-emerald-500', text: 'text-emerald-400', border: 'border-emerald-500', label: '化学' },
  biology: { bg: 'bg-red-500', text: 'text-red-400', border: 'border-red-500', label: '生物' },
  computing: { bg: 'bg-purple-500', text: 'text-purple-400', border: 'border-purple-500', label: '算力' },
};

export const DEVICE_STATUS_COLORS: Record<DeviceStatus, { bg: string; text: string; ring: string; label: string }> = {
  available: { bg: 'bg-green-500', text: 'text-green-400', ring: 'ring-green-500/20', label: '空闲' },
  occupied: { bg: 'bg-blue-500', text: 'text-blue-400', ring: 'ring-blue-500/20', label: '占用' },
  maintenance: { bg: 'bg-amber-500', text: 'text-amber-400', ring: 'ring-amber-500/20', label: '检修' },
};

export const EXPERIMENT_STATUS_COLORS: Record<ExperimentStatus, { bg: string; text: string; ring: string; label: string }> = {
  waiting: { bg: 'bg-slate-500', text: 'text-slate-300', ring: 'ring-slate-500/20', label: '等待中' },
  running: { bg: 'bg-blue-500', text: 'text-blue-400', ring: 'ring-blue-500/20', label: '进行中' },
  paused: { bg: 'bg-amber-500', text: 'text-amber-400', ring: 'ring-amber-500/20', label: '已暂停' },
  completed: { bg: 'bg-green-500', text: 'text-green-400', ring: 'ring-green-500/20', label: '已完成' },
};

export const BOOKING_STATUS_COLORS: Record<BookingStatus, { bg: string; text: string; ring: string; label: string }> = {
  pending: { bg: 'bg-amber-500', text: 'text-amber-400', ring: 'ring-amber-500/20', label: '待审批' },
  confirmed: { bg: 'bg-green-500', text: 'text-green-400', ring: 'ring-green-500/20', label: '已确认' },
  cancelled: { bg: 'bg-slate-500', text: 'text-slate-400', ring: 'ring-slate-500/20', label: '已取消' },
  completed: { bg: 'bg-blue-500', text: 'text-blue-400', ring: 'ring-blue-500/20', label: '已完成' },
};
