import { Router } from 'express';
import { readData } from '../services/store.js';
import { checkInteractions, explainInteraction } from '../services/interactionService.js';

const router = Router();

router.get('/', async (req, res) => {
  const medications = readData('medications.json');
  const dataset = readData('interactions.json');
  const found = checkInteractions(medications, dataset);

  const withExplanations = await Promise.all(
    found.map(async (i) => ({ ...i, explanation: await explainInteraction(i) }))
  );

  res.json(withExplanations);
});

export default router;
