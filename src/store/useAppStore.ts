import { create } from 'zustand';
import type {
  Lab,
  Device,
  Booking,
  Experiment,
  Material,
  User,
  StatsResponse,
  BookingCreateRequest,
  BookingUpdateRequest,
  BookingCheckResponse,
} from '../types';
import { api } from '../services/api';

interface AppState {
  labs: Lab[];
  devices: Device[];
  bookings: Booking[];
  experiments: Experiment[];
  materials: Material[];
  maintenanceWarnings: Device[];
  currentUser: User | null;
  currentFloor: number;
  selectedDevice: Device | null;
  showBookingModal: boolean;
  stats: StatsResponse | null;
  loading: boolean;
  error: string | null;

  fetchAllData: () => Promise<void>;
  setCurrentFloor: (floor: number) => void;
  selectDevice: (device: Device | null) => void;
  setShowBookingModal: (show: boolean) => void;
  createBooking: (data: BookingCreateRequest) => Promise<Booking | null>;
  updateBooking: (id: string, data: BookingUpdateRequest) => Promise<Booking | null>;
  cancelBooking: (id: string) => Promise<boolean>;
  checkBooking: (data: {
    deviceId: string;
    startTime: string;
    endTime: string;
    excludeBookingId?: string;
  }) => Promise<BookingCheckResponse | null>;
  loadTodayExperiments: () => Promise<void>;
  loadStats: () => Promise<void>;
  loadMaintenanceWarnings: () => Promise<void>;
  updateDevicePosition: (id: string, x: number, y: number) => Promise<void>;
  refreshBookings: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  labs: [],
  devices: [],
  bookings: [],
  experiments: [],
  materials: [],
  maintenanceWarnings: [],
  currentUser: null,
  currentFloor: 1,
  selectedDevice: null,
  showBookingModal: false,
  stats: null,
  loading: false,
  error: null,

  fetchAllData: async () => {
    set({ loading: true, error: null });
    try {
      const [
        labsRes,
        devicesRes,
        materialsRes,
        userRes,
        statsRes,
        experimentsRes,
        warningsRes,
        bookingsRes,
      ] = await Promise.all([
        api.labs.getAll(),
        api.devices.getAll(),
        api.materials.getAll(),
        api.users.getCurrent(),
        api.stats.get(),
        api.experiments.getToday(),
        api.stats.getMaintenanceWarnings(7),
        api.bookings.getAll(),
      ]);

      set({
        labs: labsRes.data || [],
        devices: devicesRes.data || [],
        materials: materialsRes.data || [],
        currentUser: userRes.data || null,
        stats: statsRes.data || null,
        experiments: experimentsRes.data || [],
        maintenanceWarnings: warningsRes.data || [],
        bookings: bookingsRes.data || [],
        loading: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : '加载数据失败',
        loading: false,
      });
    }
  },

  setCurrentFloor: (floor) => set({ currentFloor: floor }),

  selectDevice: (device) => set({ selectedDevice: device }),

  setShowBookingModal: (show) => set({ showBookingModal: show }),

  createBooking: async (data) => {
    const res = await api.bookings.create(data);
    if (res.success && res.data) {
      set((state) => ({
        bookings: [...state.bookings, res.data!],
      }));
      await get().loadStats();
      return res.data;
    }
    return null;
  },

  updateBooking: async (id, data) => {
    const res = await api.bookings.update(id, data);
    if (res.success && res.data) {
      set((state) => ({
        bookings: state.bookings.map((b) =>
          b.id === id ? res.data! : b
        ),
      }));
      return res.data;
    }
    return null;
  },

  cancelBooking: async (id) => {
    const res = await api.bookings.cancel(id);
    if (res.success) {
      set((state) => ({
        bookings: state.bookings.map((b) =>
          b.id === id ? { ...b, status: 'cancelled' } : b
        ),
      }));
      await get().loadStats();
      return true;
    }
    return false;
  },

  checkBooking: async (data) => {
    const res = await api.bookings.check(data);
    if (res.success && res.data) {
      return res.data;
    }
    return null;
  },

  loadTodayExperiments: async () => {
    const res = await api.experiments.getToday();
    if (res.success) {
      set({ experiments: res.data || [] });
    }
  },

  loadStats: async () => {
    const res = await api.stats.get();
    if (res.success) {
      set({ stats: res.data || null });
    }
  },

  loadMaintenanceWarnings: async () => {
    const res = await api.stats.getMaintenanceWarnings(7);
    if (res.success) {
      set({ maintenanceWarnings: res.data || [] });
    }
  },

  updateDevicePosition: async (id, x, y) => {
    const res = await api.devices.updatePosition(id, x, y);
    if (res.success && res.data) {
      set((state) => ({
        devices: state.devices.map((d) =>
          d.id === id ? res.data! : d
        ),
      }));
    }
  },

  refreshBookings: async () => {
    const res = await api.bookings.getAll();
    if (res.success) {
      set({ bookings: res.data || [] });
    }
  },
}));
