const BASE = import.meta.env.VITE_API_BASE || '/api';

async function req(path, opts) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opts
  });
  if (!res.ok) throw new Error(`API error ${res.status} on ${path}`);
  return res.json();
}

export const api = {
  getPatient: () => req('/patient'),
  getCaregivers: () => req('/caregivers'),
  getMedications: () => req('/medications'),
  confirmMedication: (id) => req(`/medications/${id}/confirm`, { method: 'PATCH' }),
  addMedicationsFromOcr: (medications, source) =>
    req('/medications/from-ocr', { method: 'POST', body: JSON.stringify({ medications, source }) }),
  getInteractions: () => req('/interactions'),
  getCheckins: () => req('/checkins'),
  logCheckin: (payload) => req('/checkins', { method: 'POST', body: JSON.stringify(payload) }),
  getPatterns: () => req('/patterns'),
  askChatbot: (question) => req('/chat', { method: 'POST', body: JSON.stringify({ question }) }),
  getAppointments: () => req('/appointments'),
  getDoctorThread: (doctorId) => req(`/doctor-chat/${doctorId}`),
  sendDoctorMessage: (doctorId, text, sender) =>
    req(`/doctor-chat/${doctorId}`, { method: 'POST', body: JSON.stringify({ text, sender }) }),
  getTimeline: () => req('/timeline'),
  getSnowflakeDemo: async () => {
    // Try the detailed demo endpoint first; fall back to the informational
    // `/snowflake` endpoint when `/snowflake/demo` isn't mounted (common in
    // local runs where SNOWFLAKE_ENABLED is false).
    try {
      return await req('/snowflake/demo');
    } catch (err) {
      // fallback to `/snowflake` which returns a short info payload when disabled
      const res = await fetch(`${BASE}/snowflake`, { headers: { 'Content-Type': 'application/json' } });
      if (!res.ok) throw err;
      return res.json();
    }
  },
  uploadPrescription: async (file) => {
    const form = new FormData();
    form.append('image', file);
    const res = await fetch(`${BASE}/ocr`, { method: 'POST', body: form });
    if (!res.ok) {
      let detail = `status ${res.status}`;
      try {
        const body = await res.json();
        if (body?.error) detail = body.error;
      } catch {
        // response wasn't JSON (e.g. server crashed / proxy error page) — keep the status code
      }
      throw new Error(`OCR upload failed: ${detail}`);
    }
    return res.json();
  }
};
