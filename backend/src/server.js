import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import medicationsRouter from './routes/medications.js';
import interactionsRouter from './routes/interactions.js';
import checkinsRouter from './routes/checkins.js';
import chatRouter from './routes/chat.js';
import patternsRouter from './routes/patterns.js';
import appointmentsRouter from './routes/appointments.js';
import doctorChatRouter from './routes/doctorChat.js';
import ocrRouter from './routes/ocr.js';
import miscRouter from './routes/misc.js';
import snowflakeRouter from './routes/snowflake.js';

// Defense-in-depth: some dependencies (notably worker-thread based libraries)
// can throw outside the normal promise chain, which Node treats as a fatal
// uncaught exception and kills the whole process. Log it and keep the server
// alive rather than taking down every in-flight request.
process.on('uncaughtException', (err) => {
  console.error('Uncaught exception (server staying up):', err);
});
process.on('unhandledRejection', (err) => {
  console.error('Unhandled rejection (server staying up):', err);
});

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api/medications', medicationsRouter);
app.use('/api/interactions', interactionsRouter);
app.use('/api/checkins', checkinsRouter);
app.use('/api/chat', chatRouter);
app.use('/api/patterns', patternsRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/doctor-chat', doctorChatRouter);
app.use('/api/ocr', ocrRouter);
app.use('/api', miscRouter);

// Snowflake demo endpoint: lightweight and safe for local dev.
// - If `SNOWFLAKE_ENABLED=true` and `SNOWFLAKE_DSN` are set we report enabled,
//   but live queries remain disabled by default for this demo.
// - When not enabled we return a small informational response so local runs
//   don't error when frontends probe `/api/snowflake`.
if (process.env.SNOWFLAKE_ENABLED === 'true') {
  app.use('/api/snowflake', snowflakeRouter);
} else {
  app.get('/api/snowflake', (req, res) =>
    res.json({ enabled: false, message: 'Snowflake demo not enabled. Set SNOWFLAKE_ENABLED=true to enable.' })
  );
}

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`CareLoop backend running on http://localhost:${PORT}`);
});
