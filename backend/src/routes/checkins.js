import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import { readData, writeData } from '../services/store.js';

const router = Router();

router.get('/', (req, res) => {
  res.json(readData('checkins.json'));
});

router.post('/', (req, res) => {
  const { medId, slot, status, loggedBy, date, day, time, note } = req.body;
  if (!medId || !slot || !status || !loggedBy) {
    return res.status(400).json({ error: 'medId, slot, status, loggedBy are required' });
  }
  const checkins = readData('checkins.json');
  const entry = {
    id: `CI-${uuid().slice(0, 8)}`,
    date: date || new Date().toISOString().slice(0, 10),
    day: day || new Date().toLocaleDateString('en-US', { weekday: 'short' }),
    medId,
    slot,
    status,
    loggedBy,
    time: time || null,
    note: note || undefined
  };
  checkins.push(entry);
  writeData('checkins.json', checkins);

  const timeline = readData('timeline.json');
  timeline.push({
    id: `TL-${uuid().slice(0, 8)}`,
    actor: loggedBy,
    action: `logged ${medId} ${slot} dose as ${status}.`,
    time: 'just now'
  });
  writeData('timeline.json', timeline);

  res.status(201).json(entry);
});

export default router;
