import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import { readData, writeData } from '../services/store.js';

const router = Router();

router.get('/:doctorId', (req, res) => {
  const threads = readData('doctorMessages.json');
  res.json(threads[req.params.doctorId] || []);
});

router.post('/:doctorId', (req, res) => {
  const { text, sender } = req.body;
  if (!text) return res.status(400).json({ error: 'text is required' });

  const threads = readData('doctorMessages.json');
  const thread = threads[req.params.doctorId] || [];

  const userMsg = { id: `MSG-${uuid().slice(0, 8)}`, from: 'caregiver', sender: sender || 'Caregiver', text, time: 'just now' };
  thread.push(userMsg);

  // This is a message queue to real clinic staff, not an LLM — auto-ack only.
  const ack = {
    id: `MSG-${uuid().slice(0, 8)}`,
    from: 'doctor',
    sender: `${req.params.doctorId === 'DOC-KIM' ? "Dr. Kim's office" : "Dr. Patel's office"}`,
    text: 'Thanks for the message — this has been added to the queue and a member of the care team will respond within 1 business day. For anything urgent, please call the clinic directly.',
    time: 'just now'
  };
  thread.push(ack);

  threads[req.params.doctorId] = thread;
  writeData('doctorMessages.json', threads);

  res.status(201).json([userMsg, ack]);
});

export default router;
