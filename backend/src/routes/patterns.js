import { Router } from 'express';
import { readData } from '../services/store.js';
import { detectPatterns, adherenceByMedication } from '../services/patternService.js';

const router = Router();

router.get('/', (req, res) => {
  const checkins = readData('checkins.json');
  const medications = readData('medications.json');
  const patterns = detectPatterns(checkins, medications);
  const adherence = adherenceByMedication(checkins, medications);
  res.json({ ...patterns, adherence });
});

export default router;
