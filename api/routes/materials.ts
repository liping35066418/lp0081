import express from 'express';
import type { Request, Response } from 'express';
import { store } from '../data/store.js';

const router = express.Router();

router.get('/', (_req: Request, res: Response) => {
  const materials = store.getMaterials();
  res.json({ success: true, data: materials });
});

router.get('/:id', (req: Request, res: Response) => {
  const material = store.getMaterialById(req.params.id);
  if (!material) {
    return res.status(404).json({ success: false, error: '耗材不存在' });
  }
  res.json({ success: true, data: material });
});

router.put('/:id', (req: Request, res: Response) => {
  const material = store.updateMaterial(req.params.id, req.body);
  if (!material) {
    return res.status(404).json({ success: false, error: '耗材不存在' });
  }
  res.json({ success: true, data: material });
});

export default router;
