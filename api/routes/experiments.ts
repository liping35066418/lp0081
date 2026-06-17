import express from 'express';
import type { Request, Response } from 'express';
import { store } from '../data/store.js';

const router = express.Router();

router.get('/today', (_req: Request, res: Response) => {
  const experiments = store.getTodayExperiments();
  res.json({ success: true, data: experiments });
});

router.get('/', (_req: Request, res: Response) => {
  const experiments = store.getExperiments();
  res.json({ success: true, data: experiments });
});

export default router;
