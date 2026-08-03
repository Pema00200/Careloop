import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import { Card, Btn, Disclaimer } from '../components/Common.jsx';

const DOCTORS = [
  { id: 'DOC-KIM', label: '🩺 Dr. Kim — Cardiology' },
  { id: 'DOC-PATEL', label: '🩺 Dr. Patel — Primary care' }
];

function Thread({ doctor }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    api.getDoctorThread(doctor.id).then(setMessages);
  }, [doctor.id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function send(text) {
    const t = text ?? input;
    if (!t.trim()) return;
    setInput('');
    const [userMsg, ack] = await api.sendDoctorMessage(doctor.id, t, 'Maria Ramirez');
    setMessages((prev) => [...prev, userMsg, ack]);
  }

  return (
    <Card title={doctor.label}>
      <div className="h-[260px] overflow-y-auto bg-cream rounded-xl p-3.5 flex flex-col gap-2.5 mb-3 border border-brown-1">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`max-w-[78%] px-3.5 py-2 rounded-2xl text-[13.5px] leading-relaxed ${
              m.from === 'caregiver'
                ? 'self-end bg-green-3 text-white rounded-br-sm'
                : 'self-start bg-white border border-brown-1 rounded-bl-sm'
            }`}
          >
            {m.from === 'doctor' && <b className="block text-xs mb-0.5">{m.sender}</b>}
            {m.text}
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder={`Message ${doctor.label.split('—')[0].replace('🩺', '').trim()}'s office...`}
          className="flex-1 px-3 py-2 rounded-lg border border-brown-2 text-[13.5px]"
        />
        <Btn onClick={() => send()}>Send</Btn>
      </div>
      <Disclaimer>
        Messages are reviewed by clinic staff, typically within 1 business day. Not for emergencies.
      </Disclaimer>
    </Card>
  );
}

export default function DoctorChat() {
  return (
    <div>
      <h2 className="text-2xl font-serif text-brown-4 mb-1">Chat with doctor</h2>
      <p className="text-sm text-inkSoft mb-4">
        A direct message thread with Mrs. Ramirez's care team. For non-urgent questions only — call
        the clinic or emergency services for anything urgent.
      </p>
      {DOCTORS.map((d) => (
        <Thread key={d.id} doctor={d} />
      ))}
    </div>
  );
}
