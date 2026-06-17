import express from 'express';
import type { Request, Response } from 'express';
import { store } from '../data/store.js';
import type { BookingCheckRequest, BookingCreateRequest, BookingUpdateRequest } from '../types.js';

const router = express.Router();

router.get('/', (req: Request, res: Response) => {
  const date = req.query.date as string | undefined;
  const deviceId = req.query.deviceId as string | undefined;
  const groupId = req.query.groupId as string | undefined;
  
  const bookings = store.getBookings({ date, deviceId, groupId });
  res.json({ success: true, data: bookings });
});

router.get('/:id', (req: Request, res: Response) => {
  const booking = store.getBookingById(req.params.id);
  if (!booking) {
    return res.status(404).json({ success: false, error: '预约不存在' });
  }
  res.json({ success: true, data: booking });
});

router.post('/check', (req: Request<unknown, unknown, BookingCheckRequest>, res: Response) => {
  const { deviceId, startTime, endTime, excludeBookingId } = req.body;
  
  if (!deviceId || !startTime || !endTime) {
    return res.status(400).json({ 
      success: false, 
      error: '缺少必要参数' 
    });
  }
  
  const startDate = new Date(startTime);
  const endDate = new Date(endTime);
  
  if (startDate >= endDate) {
    return res.status(400).json({ 
      success: false, 
      error: '结束时间必须晚于开始时间' 
    });
  }
  
  const conflicts = [];
  
  if (store.hasTimeConflict(deviceId, startDate, endDate, excludeBookingId)) {
    conflicts.push({
      type: 'time' as const,
      message: '该时段与其他预约冲突',
    });
  }
  
  const materialCheck = store.checkMaterialAvailability(deviceId, startDate, endDate);
  if (!materialCheck.sufficient) {
    conflicts.push(...materialCheck.warnings.map(w => ({
      type: 'material' as const,
      message: w,
    })));
  }
  
  res.json({
    success: true,
    data: {
      available: conflicts.length === 0,
      conflicts,
    },
  });
});

router.post('/', (req: Request<unknown, unknown, BookingCreateRequest>, res: Response) => {
  const { deviceId, startTime, endTime } = req.body;
  
  const startDate = new Date(startTime);
  const endDate = new Date(endTime);
  
  if (store.hasTimeConflict(deviceId, startDate, endDate)) {
    return res.status(400).json({ 
      success: false, 
      error: '该时段与其他预约冲突' 
    });
  }
  
  const materialCheck = store.checkMaterialAvailability(deviceId, startDate, endDate);
  if (!materialCheck.sufficient) {
    return res.status(400).json({ 
      success: false, 
      error: '耗材不足',
      details: materialCheck.warnings,
    });
  }
  
  const booking = store.createBooking(req.body);
  
  const device = store.getDeviceById(deviceId);
  if (device && device.status === 'available') {
    const now = new Date();
    if (startDate <= now && endDate >= now) {
      store.updateDevice(deviceId, { status: 'occupied' });
    }
  }
  
  res.json({ success: true, data: booking });
});

router.put('/:id', (req: Request<{ id: string }, unknown, BookingUpdateRequest>, res: Response) => {
  const { startTime, endTime, status } = req.body;
  const bookingId = req.params.id;
  
  const existingBooking = store.getBookingById(bookingId);
  if (!existingBooking) {
    return res.status(404).json({ success: false, error: '预约不存在' });
  }
  
  if (startTime && endTime) {
    const startDate = new Date(startTime);
    const endDate = new Date(endTime);
    
    if (store.hasTimeConflict(existingBooking.deviceId, startDate, endDate, bookingId)) {
      return res.status(400).json({ 
        success: false, 
        error: '该时段与其他预约冲突' 
      });
    }
    
    const materialCheck = store.checkMaterialAvailability(
      existingBooking.deviceId, 
      startDate, 
      endDate
    );
    if (!materialCheck.sufficient) {
      return res.status(400).json({ 
        success: false, 
        error: '耗材不足',
        details: materialCheck.warnings,
      });
    }
  }
  
  const updated = store.updateBooking(bookingId, req.body);
  res.json({ success: true, data: updated });
});

router.delete('/:id', (req: Request, res: Response) => {
  const success = store.deleteBooking(req.params.id);
  if (!success) {
    return res.status(404).json({ success: false, error: '预约不存在' });
  }
  
  const booking = store.getBookingById(req.params.id);
  if (booking) {
    const device = store.getDeviceById(booking.deviceId);
    if (device && device.status === 'occupied') {
      store.updateDevice(booking.deviceId, { status: 'available' });
    }
  }
  
  res.json({ success: true });
});

export default router;
