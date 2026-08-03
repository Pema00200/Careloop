import { Router } from 'express';
import { readData } from '../services/store.js';

const router = Router();

router.get('/timeline', (req, res) => res.json(readData('timeline.json')));
router.get('/patient', (req, res) => res.json(readData('patient.json')));
router.get('/caregivers', (req, res) => res.json(readData('caregivers.json')));

export default router;
