import { Router } from 'express';
import { readData, writeData } from '../services/store.js';

const router = Router();

router.get('/', (req, res) => {
  res.json(readData('medications.json'));
});

router.patch('/:id/confirm', (req, res) => {
  const meds = readData('medications.json');
  const med = meds.find((m) => m.id === req.params.id);
  if (!med) return res.status(404).json({ error: 'Medication not found' });
  med.confirmed = true;
  med.confidence = 'high';
  writeData('medications.json', meds);
  res.json(med);
});

// Persist medications extracted by the OCR/vision pipeline into the store.
router.post('/from-ocr', (req, res) => {
  const incoming = Array.isArray(req.body?.medications) ? req.body.medications : null;
  if (!incoming) {
    return res.status(400).json({ error: 'Request body must include a "medications" array' });
  }

  const meds = readData('medications.json');

  const maxNum = meds.reduce((max, m) => {
    const n = parseInt(String(m.id).replace(/\D/g, ''), 10);
    return Number.isFinite(n) ? Math.max(max, n) : max;
  }, 0);

  const added = incoming.map((m, i) => {
    const num = maxNum + i + 1;
    const confidence = m.confidence === 'low' ? 'low' : 'high';
    const record = {
      id: `MED-${String(num).padStart(2, '0')}`,
      name: m.name ?? null,
      dosage: m.dosage ?? null,
      frequency: m.frequency ?? null,
      doctor: m.doctor ?? null,
      confidence,
      confirmed: false,
      source: req.body?.source || 'ocr-upload'
    };
    if (confidence === 'low') {
      record.confidenceNote =
        m.confidenceNote || 'This field could not be read with certainty. Confirm against the original document before relying on it.';
    }
    return record;
  });

  const updated = [...meds, ...added];
  writeData('medications.json', updated);
  res.json({ medications: updated, added });
});

export default router;
