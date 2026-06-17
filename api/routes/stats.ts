import express from 'express';
import type { Request, Response } from 'express';
import { store } from '../data/store.js';

const router = express.Router();

router.get('/', (_req: Request, res: Response) => {
  const stats = store.getStats();
  res.json({ success: true, data: stats });
});

router.get('/maintenance/warnings', (req: Request, res: Response) => {
  const days = req.query.days ? parseInt(req.query.days as string) : 7;
  const warnings = store.getMaintenanceWarnings(days);
  res.json({ success: true, data: warnings });
});

export default router;
