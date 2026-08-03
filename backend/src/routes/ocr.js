import { Router } from 'express';
import multer from 'multer';
import { extractMedicationsFromFile } from '../services/ocrService.js';

const upload = multer({ storage: multer.memoryStorage() });
const router = Router();

router.post('/', upload.single('image'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'file is required (field name "image"), JPG/PNG/PDF' });
  }
  try {
    const result = await extractMedicationsFromFile(req.file.buffer, req.file.mimetype);
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
