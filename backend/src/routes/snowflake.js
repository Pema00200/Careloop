import express from 'express';
import { runDemoQuery } from '../services/snowflakeService.js';

const router = express.Router();

// GET /api/snowflake/demo — returns demo rows or a note explaining the disabled state
router.get('/demo', async (req, res) => {
  try {
    const result = await runDemoQuery();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Snowflake demo error', details: String(err) });
  }
});

export default router;
