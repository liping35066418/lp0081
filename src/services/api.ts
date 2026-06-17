import type {
  Lab,
  Device,
  Material,
  Booking,
  Experiment,
  User,
  StatsResponse,
  BookingCheckResponse,
  BookingCreateRequest,
  BookingUpdateRequest,
  ApiResponse,
} from '../types';

const API_BASE = '/api';

async function request<T>(url: string, options?: RequestInit): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`${API_BASE}${url}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });
    const data = await response.json();
    return data as ApiResponse<T>;
  } catch (error) {
    console.error(`API Error [${url}]:`, error);
    return {
      success: false,
      error: error instanceof Error ? error.message : '请求失败',
    };
  }
}

export const api = {
  labs: {
    getAll: (floor?: number) =>
      request<Lab[]>(`/labs${floor ? `?floor=${floor}` : ''}`),
    getByFloor: (floor: number) =>
      request<Lab[]>(`/labs/${floor}`),
  },

  devices: {
    getAll: (labId?: string) =>
      request<Device[]>(`/devices${labId ? `?labId=${labId}` : ''}`),
    getById: (id: string) =>
      request<Device & { lab: Lab }>(`/devices/${id}`),
    getAvailability: (id: string, date?: string) =>
      request<{ device: Device; booked: Booking[] }>(
        `/devices/${id}/availability${date ? `?date=${date}` : ''}`
      ),
    updatePosition: (id: string, x: number, y: number) =>
      request<Device>(`/devices/${id}/position`, {
        method: 'PUT',
        body: JSON.stringify({ x, y }),
      }),
  },

  bookings: {
    getAll: (params?: { date?: string; deviceId?: string; groupId?: string }) => {
      const query = new URLSearchParams();
      if (params?.date) query.set('date', params.date);
      if (params?.deviceId) query.set('deviceId', params.deviceId);
      if (params?.groupId) query.set('groupId', params.groupId);
      const queryStr = query.toString();
      return request<Booking[]>(`/bookings${queryStr ? `?${queryStr}` : ''}`);
    },
    getById: (id: string) =>
      request<Booking>(`/bookings/${id}`),
    check: (data: {
      deviceId: string;
      startTime: string;
      endTime: string;
      excludeBookingId?: string;
    }) =>
      request<BookingCheckResponse>('/bookings/check', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    create: (data: BookingCreateRequest) =>
      request<Booking>('/bookings', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: string, data: BookingUpdateRequest) =>
      request<Booking>(`/bookings/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    cancel: (id: string) =>
      request<void>(`/bookings/${id}`, {
        method: 'DELETE',
      }),
  },

  experiments: {
    getToday: () =>
      request<Experiment[]>('/experiments/today'),
    getAll: () =>
      request<Experiment[]>('/experiments'),
  },

  materials: {
    getAll: () =>
      request<Material[]>('/materials'),
    getById: (id: string) =>
      request<Material>(`/materials/${id}`),
  },

  stats: {
    get: () =>
      request<StatsResponse>('/stats'),
    getMaintenanceWarnings: (days?: number) =>
      request<Device[]>(`/stats/maintenance/warnings${days ? `?days=${days}` : ''}`),
  },

  users: {
    getCurrent: () =>
      request<User>('/users/current'),
  },
};
