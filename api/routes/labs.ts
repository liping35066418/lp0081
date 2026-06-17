import express from 'express';
import type { Request, Response } from 'express';
import { store } from '../data/store.js';

const router = express.Router();

router.get('/', (req: Request, res: Response) => {
  const floor = req.query.floor ? parseInt(req.query.floor as string) : undefined;
  const labs = store.getLabs(floor);
  res.json({ success: true, data: labs });
});

router.get('/:floor', (req: Request, res: Response) => {
  const floor = parseInt(req.params.floor);
  const labs = store.getLabs(floor);
  res.json({ success: true, data: labs });
});

export default router;
