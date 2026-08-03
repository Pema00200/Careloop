import pdfParse from 'pdf-parse';
import { callGroq, callGroqVision, groqConfigured } from './groqClient.js';

const STRUCTURE_INSTRUCTIONS = `Read this prescription / pharmacy printout carefully and correct any
OCR misreads by looking directly at the image. Then return ONLY a JSON array where each item has:
name, dosage, frequency, doctor, confidence ("high" or "low").

Rules:
- Set confidence to "low" for ANY field you are not clearly certain about, even after re-reading the image.
- NEVER invent a dosage, frequency, or doctor name that is not visibly supported by the document.
- If a field is unreadable or ambiguous, set its value to null and confidence to "low" rather than guessing.
- Return ONLY the JSON array, no commentary, no markdown fences.`;

const TEXT_STRUCTURE_PROMPT = `You are extracting a medication schedule from the text below (extracted
from a PDF prescription document). Return ONLY a JSON array where each item has: name, dosage,
frequency, doctor, confidence ("high" or "low").

Rules:
- Set confidence to "low" for ANY field you are not clearly certain about from the text.
- NEVER invent a dosage, frequency, or doctor name that is not supported by the text.
- If a field is unreadable, set its value to null and confidence to "low" rather than guessing.

TEXT:
"""
{{TEXT}}
"""

Return ONLY the JSON array, no commentary.`;

function safeParseJsonArray(raw) {
  try {
    return JSON.parse(raw.replace(/```json|```/g, '').trim());
  } catch {
    return null;
  }
}

async function extractFromImage(buffer, mimeType) {
  if (!groqConfigured()) {
    return {
      ocrText: '',
      medications: [],
      note: 'GROQ_API_KEY not configured — please enter medications manually.'
    };
  }

  const imageDataUrl = `data:${mimeType};base64,${buffer.toString('base64')}`;

  let corrected;
  try {
    corrected = await callGroqVision({
      imageDataUrl,
      prompt: STRUCTURE_INSTRUCTIONS
    });
  } catch (e) {
    return {
      ocrText: '',
      medications: [],
      note: `Vision model call failed (${e.message}) — please review the image and enter medications manually.`
    };
  }

  const medications = safeParseJsonArray(corrected);
  if (!medications) {
    return {
      ocrText: corrected,
      medications: [],
      note: 'Vision model response could not be parsed — please review the raw response and enter medications manually.'
    };
  }

  return { ocrText: corrected, medications, correctedByVisionModel: true };
}

async function extractFromPdf(buffer) {
  const parsed = await pdfParse(buffer);
  const text = parsed.text.trim();

  if (!text) {
    return {
      ocrText: '',
      medications: [],
      note: 'This PDF has no extractable text layer (likely a scanned image). Please upload it as a JPG/PNG instead so the vision model can read it directly.'
    };
  }

  if (!groqConfigured()) {
    return {
      ocrText: text,
      medications: [],
      note: 'GROQ_API_KEY not configured — raw PDF text returned for manual entry instead of auto-structuring.'
    };
  }

  const reply = await callGroq([
    { role: 'user', content: TEXT_STRUCTURE_PROMPT.replace('{{TEXT}}', text) }
  ]);
  const medications = safeParseJsonArray(reply);
  if (!medications) {
    return {
      ocrText: text,
      medications: [],
      note: 'Could not parse structured output — please review the raw PDF text and enter medications manually.'
    };
  }

  return { ocrText: text, medications };
}

export async function extractMedicationsFromFile(buffer, mimeType) {
  if (mimeType === 'application/pdf') {
    return extractFromPdf(buffer);
  }
  if (mimeType.startsWith('image/')) {
    return extractFromImage(buffer, mimeType);
  }
  throw new Error(`Unsupported file type: ${mimeType}. Upload a JPG, PNG, or PDF.`);
}
