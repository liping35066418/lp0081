import express from 'express';
import type { Request, Response } from 'express';
import { store } from '../data/store.js';

const router = express.Router();

router.get('/', (req: Request, res: Response) => {
  const labId = req.query.labId as string | undefined;
  const devices = store.getDevices(labId);
  res.json({ success: true, data: devices });
});

router.get('/:id', (req: Request, res: Response) => {
  const device = store.getDeviceById(req.params.id);
  if (!device) {
    return res.status(404).json({ success: false, error: '设备不存在' });
  }
  const lab = store.getLabById(device.labId);
  res.json({ success: true, data: { ...device, lab } });
});

router.get('/:id/availability', (req: Request, res: Response) => {
  const deviceId = req.params.id;
  const date = req.query.date as string || new Date().toISOString().split('T')[0];
  
  const device = store.getDeviceById(deviceId);
  if (!device) {
    return res.status(404).json({ success: false, error: '设备不存在' });
  }
  
  const booked = store.getBookings({ date, deviceId })
    .filter(b => b.status !== 'cancelled');
  
  res.json({ success: true, data: { device, booked } });
});

router.put('/:id/position', (req: Request, res: Response) => {
  const { x, y } = req.body;
  const device = store.updateDevice(req.params.id, { position: { x, y } });
  if (!device) {
    return res.status(404).json({ success: false, error: '设备不存在' });
  }
  res.json({ success: true, data: device });
});

export default router;
