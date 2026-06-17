import express from 'express';
import type { Request, Response } from 'express';
import { store } from '../data/store.js';

const router = express.Router();

router.get('/current', (_req: Request, res: Response) => {
  const user = store.getCurrentUser();
  res.json({ success: true, data: user });
});

export default router;
