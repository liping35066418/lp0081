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

export interface BookingCheckRequest {
  deviceId: string;
  startTime: string;
  endTime: string;
  materials?: BookingMaterial[];
  excludeBookingId?: string;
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
