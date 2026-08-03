import { Router } from 'express';
import { readData } from '../services/store.js';
import { answerCaregiverQuestion } from '../services/chatService.js';
import { checkInteractions } from '../services/interactionService.js';

const router = Router();

router.post('/', async (req, res) => {
  const { question } = req.body;
  if (!question) return res.status(400).json({ error: 'question is required' });

  const medications = readData('medications.json');
  const checkins = readData('checkins.json');
  const appointments = readData('appointments.json');
  const interactionDataset = readData('interactions.json');
  const interactions = checkInteractions(medications, interactionDataset);

  try {
    const answer = await answerCaregiverQuestion(question, {
      medications,
      checkins,
      interactions,
      appointments
    });
    res.json({ answer });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
