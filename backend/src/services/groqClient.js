import 'dotenv/config';
import fetch from 'node-fetch';

const GROQ_ENDPOINT = process.env.GROQ_ENDPOINT || 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
// Vision-capable Groq model used to read the actual prescription image/PDF page
// and correct plain-OCR misreads. Update this if Groq renames/retires the model.
const GROQ_VISION_MODEL = process.env.GROQ_VISION_MODEL || 'meta-llama/llama-4-scout-17b-16e-instruct';
const GROQ_API_KEY = process.env.GROQ_API_KEY;

/**
 * Calls the Groq chat completions endpoint.
 * @param {Array<{role:string, content:string}>} messages
 * @param {object} opts
 * @returns {Promise<string>} the model's text reply
 */
export async function callGroq(messages, opts = {}) {
  if (!GROQ_API_KEY || GROQ_API_KEY.startsWith('gsk_replace')) {
    throw new Error(
      'GROQ_API_KEY is not configured. Set a real key in backend/.env to enable live LLM calls.'
    );
  }

  const res = await fetch(GROQ_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model: opts.model || GROQ_MODEL,
      messages,
      temperature: opts.temperature ?? 0.2,
      max_tokens: opts.maxTokens ?? 500
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Groq API error ${res.status}: ${errText}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? '';
}

/**
 * Calls a Groq vision-capable model with an image + text prompt, so the model
 * looks at the actual document pixels (not just a prior OCR pass) to correct
 * misreads before structuring the medication schedule.
 */
export async function callGroqVision({ imageDataUrl, prompt, draftText }) {
  if (!GROQ_API_KEY || GROQ_API_KEY.startsWith('gsk_replace')) {
    throw new Error(
      'GROQ_API_KEY is not configured. Set a real key in backend/.env to enable live vision calls.'
    );
  }

  const userContent = [
    {
      type: 'text',
      text: draftText
        ? `${prompt}\n\nA rough first-pass OCR of this image produced the following text, which may contain errors — use it only as a hint, and rely on the image itself as ground truth:\n"""\n${draftText}\n"""`
        : prompt
    },
    { type: 'image_url', image_url: { url: imageDataUrl } }
  ];

  const res = await fetch(GROQ_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model: GROQ_VISION_MODEL,
      messages: [{ role: 'user', content: userContent }],
      temperature: 0.1,
      max_tokens: 800
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Groq vision API error ${res.status}: ${errText}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? '';
}

export const groqConfigured = () =>
  Boolean(GROQ_API_KEY && !GROQ_API_KEY.startsWith('gsk_replace'));
