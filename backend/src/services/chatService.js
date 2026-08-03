import { callGroq, groqConfigured } from './groqClient.js';

const SYSTEM_PROMPT = `You are CareLoop's caregiver assistant. You answer ONLY using the CONTEXT
block provided below, which contains the patient's real medication schedule and check-in log.

Rules:
- Never invent a dose, status, timestamp, or medication that is not in the CONTEXT.
- Every factual claim in your answer must cite the specific record it came from, in the form
  [source: <record id or description>].
- If the CONTEXT does not contain the answer, say so plainly instead of guessing.
- Keep answers short (1-3 sentences) and caregiver-friendly.
- Never give new medical advice beyond what is explicitly in the CONTEXT.`;

function buildContext({ medications, checkins, interactions, appointments }) {
  const medLines = medications
    .map((m) => `- ${m.id}: ${m.name}, ${m.dosage}, ${m.frequency}, prescribed by ${m.doctor}`)
    .join('\n');

  const checkinLines = checkins
    .map(
      (c) =>
        `- ${c.id}: ${c.date} (${c.day}) ${c.medId} ${c.slot} — ${c.status}${c.time ? ` at ${c.time}` : ''}, logged by ${c.loggedBy}`
    )
    .join('\n');

  const interactionLines = interactions
    .map((i) => `- ${i.id}: ${i.medAName} + ${i.medBName} — ${i.summary}`)
    .join('\n');

  const apptLines = appointments
    .map((a) => `- ${a.id}: ${a.date} ${a.time} with ${a.doctor} — ${a.reason} (${a.status})`)
    .join('\n');

  return `MEDICATIONS:\n${medLines}\n\nCHECK-IN LOG:\n${checkinLines}\n\nINTERACTIONS:\n${interactionLines}\n\nAPPOINTMENTS:\n${apptLines}`;
}

/**
 * Very small rule-based fallback used only when GROQ_API_KEY isn't configured,
 * so the prototype is testable without a live key. Still strictly grounded —
 * it just uses simple keyword matching instead of an LLM call.
 */
function fallbackAnswer(question, data) {
  const q = question.toLowerCase();

  if (q.includes('evening')) {
    const evening = data.checkins.filter((c) => c.slot === 'evening').slice(-1)[0];
    if (evening) {
      return `${evening.status === 'taken' ? 'Yes' : 'No'} — the evening dose (${evening.medId}) was logged as ${evening.status} on ${evening.date}. [source: ${evening.id}]`;
    }
  }
  if (q.includes('missed')) {
    const missed = data.checkins.filter((c) => c.status === 'missed');
    if (missed.length) {
      return `Yes, ${missed.length} missed dose(s) logged, most recently ${missed[missed.length - 1].medId} on ${missed[missed.length - 1].date}. [source: ${missed[missed.length - 1].id}]`;
    }
    return 'No missed doses found in the logged check-in history.';
  }
  if (q.includes('interaction')) {
    const risky = data.interactions.find((i) => i.severity !== 'none');
    if (risky) {
      return `Yes — ${risky.medAName} + ${risky.medBName} is flagged: ${risky.summary} [source: ${risky.id}]`;
    }
    return 'No flagged interactions found in the reference dataset for the current medications.';
  }
  if (q.includes('appointment') || q.includes('visit')) {
    const next = data.appointments.find((a) => a.status === 'upcoming');
    if (next) {
      return `Next appointment: ${next.reason} with ${next.doctor} on ${next.date} at ${next.time}. [source: ${next.id}]`;
    }
  }
  const med = data.medications.find((m) => q.includes(m.name.toLowerCase().split(' ')[0]));
  if (med) {
    return `${med.name} (${med.id}) is prescribed at ${med.dosage}, ${med.frequency}, by ${med.doctor}. [source: ${med.id}]`;
  }

  return "I can only answer from Mrs. Ramirez's logged data and uploaded prescriptions — I don't have a record matching that yet. Try asking about a specific medication, check-in, interaction, or appointment.";
}

export async function answerCaregiverQuestion(question, data) {
  if (!groqConfigured()) {
    return fallbackAnswer(question, data);
  }
  const context = buildContext(data);
  return callGroq([
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: `CONTEXT:\n${context}\n\nQUESTION: ${question}` }
  ]);
}
