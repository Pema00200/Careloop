import { Router } from 'express';
import { readData } from '../services/store.js';

const router = Router();

router.get('/', (req, res) => {
  res.json(readData('appointments.json'));
});

export default router;
