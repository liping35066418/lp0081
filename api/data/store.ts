import type { Lab, Device, Material, Booking, Experiment, User } from '../types.js';
import { labs, devices, materials, bookings, experiments, currentUser } from './mockData.js';

class DataStore {
  private labs: Lab[] = [...labs];
  private devices: Device[] = [...devices];
  private materials: Material[] = [...materials];
  private bookings: Booking[] = [...bookings];
  private experiments: Experiment[] = [...experiments];
  private currentUser: User = currentUser;

  getLabs(floor?: number): Lab[] {
    if (floor !== undefined) {
      return this.labs.filter(l => l.floor === floor);
    }
    return this.labs;
  }

  getLabById(id: string): Lab | undefined {
    return this.labs.find(l => l.id === id);
  }

  getDevices(labId?: string): Device[] {
    if (labId) {
      return this.devices.filter(d => d.labId === labId);
    }
    return this.devices;
  }

  getDeviceById(id: string): Device | undefined {
    return this.devices.find(d => d.id === id);
  }

  updateDevice(id: string, updates: Partial<Device>): Device | undefined {
    const index = this.devices.findIndex(d => d.id === id);
    if (index !== -1) {
      this.devices[index] = { ...this.devices[index], ...updates };
      return this.devices[index];
    }
    return undefined;
  }

  getMaterials(): Material[] {
    return this.materials;
  }

  getMaterialById(id: string): Material | undefined {
    return this.materials.find(m => m.id === id);
  }

  updateMaterial(id: string, updates: Partial<Material>): Material | undefined {
    const index = this.materials.findIndex(m => m.id === id);
    if (index !== -1) {
      this.materials[index] = { ...this.materials[index], ...updates };
      return this.materials[index];
    }
    return undefined;
  }

  getBookings(params?: { date?: string; deviceId?: string; groupId?: string }): Booking[] {
    let result = [...this.bookings];
    
    if (params?.date) {
      const dateStr = params.date.split('T')[0];
      result = result.filter(b => b.startTime.split('T')[0] === dateStr);
    }
    
    if (params?.deviceId) {
      result = result.filter(b => b.deviceId === params.deviceId);
    }
    
    if (params?.groupId) {
      result = result.filter(b => b.groupId === params.groupId);
    }
    
    return result.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }

  getBookingById(id: string): Booking | undefined {
    return this.bookings.find(b => b.id === id);
  }

  createBooking(booking: Omit<Booking, 'id' | 'createdAt' | 'status'>): Booking {
    const newBooking: Booking = {
      ...booking,
      id: `b${Date.now()}`,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };
    this.bookings.push(newBooking);
    return newBooking;
  }

  updateBooking(id: string, updates: Partial<Booking>): Booking | undefined {
    const index = this.bookings.findIndex(b => b.id === id);
    if (index !== -1) {
      this.bookings[index] = { ...this.bookings[index], ...updates };
      return this.bookings[index];
    }
    return undefined;
  }

  deleteBooking(id: string): boolean {
    const index = this.bookings.findIndex(b => b.id === id);
    if (index !== -1) {
      this.bookings[index] = { ...this.bookings[index], status: 'cancelled' };
      return true;
    }
    return false;
  }

  getTodayExperiments(): Experiment[] {
    const today = new Date().toISOString().split('T')[0];
    return this.experiments
      .filter(e => e.startTime.split('T')[0] === today)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }

  getExperiments(): Experiment[] {
    return this.experiments;
  }

  getCurrentUser(): User {
    return this.currentUser;
  }

  hasTimeConflict(
    deviceId: string,
    startTime: Date,
    endTime: Date,
    excludeBookingId?: string
  ): boolean {
    const deviceBookings = this.bookings.filter(
      b => b.deviceId === deviceId && b.status !== 'cancelled' && b.id !== excludeBookingId
    );
    
    return deviceBookings.some(booking => {
      const bStart = new Date(booking.startTime);
      const bEnd = new Date(booking.endTime);
      return !(endTime <= bStart || startTime >= bEnd);
    });
  }

  checkMaterialAvailability(
    deviceId: string,
    startTime: Date,
    endTime: Date
  ): { sufficient: boolean; warnings: string[] } {
    const warnings: string[] = [];
    const device = this.getDeviceById(deviceId);
    if (!device) return { sufficient: false, warnings: ['设备不存在'] };

    const durationHours = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);
    
    const concurrentBookings = this.bookings.filter(b => {
      if (b.status === 'cancelled') return false;
      const bStart = new Date(b.startTime);
      const bEnd = new Date(b.endTime);
      return !(endTime <= bStart || startTime >= bEnd);
    });

    for (const req of device.requiredMaterials) {
      const material = this.getMaterialById(req.materialId);
      if (!material) {
        warnings.push(`耗材 ${req.materialName} 不存在`);
        continue;
      }

      const usedAmount = concurrentBookings.reduce((sum, b) => {
        const bMaterial = b.materials.find(m => m.materialId === req.materialId);
        return sum + (bMaterial?.amount || 0);
      }, 0);

      const neededAmount = req.amountPerHour * durationHours;
      const totalNeeded = usedAmount + neededAmount;

      if (totalNeeded > material.stock) {
        warnings.push(
          `耗材 ${material.name} 库存不足，需要 ${neededAmount.toFixed(1)}${material.unit}，` +
          `当前可用 ${(material.stock - usedAmount).toFixed(1)}${material.unit}`
        );
      } else if (material.stock - totalNeeded < material.warningThreshold) {
        warnings.push(
          `耗材 ${material.name} 库存即将耗尽，剩余 ${(material.stock - totalNeeded).toFixed(1)}${material.unit}`
        );
      }
    }

    return { sufficient: warnings.length === 0, warnings };
  }

  getMaintenanceWarnings(daysThreshold: number = 7): Device[] {
    const now = new Date();
    const thresholdDate = new Date(now.getTime() + daysThreshold * 24 * 60 * 60 * 1000);
    
    return this.devices
      .filter(d => {
        const nextMaint = new Date(d.nextMaintenanceDate);
        return nextMaint <= thresholdDate;
      })
      .sort((a, b) => new Date(a.nextMaintenanceDate).getTime() - new Date(b.nextMaintenanceDate).getTime());
  }

  getStats() {
    const totalDevices = this.devices.length;
    const idleDevices = this.devices.filter(d => d.status === 'available').length;
    const occupiedDevices = this.devices.filter(d => d.status === 'occupied').length;
    const maintenanceDevices = this.devices.filter(d => d.status === 'maintenance').length;
    
    const today = new Date().toISOString().split('T')[0];
    const todayBookings = this.bookings.filter(b => b.startTime.split('T')[0] === today && b.status !== 'cancelled').length;
    
    const utilizationRate = totalDevices > 0 ? Math.round((occupiedDevices / totalDevices) * 100) : 0;
    
    const pendingMaintenance = this.getMaintenanceWarnings(7).length;
    
    const materialWarnings = this.materials.filter(m => m.stock <= m.warningThreshold).length;
    
    const runningExperiments = this.experiments.filter(e => e.status === 'running').length;

    return {
      totalDevices,
      idleDevices,
      occupiedDevices,
      maintenanceDevices,
      todayBookings,
      utilizationRate,
      pendingMaintenance,
      materialWarnings,
      runningExperiments,
    };
  }
}

export const store = new DataStore();
