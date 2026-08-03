import { useState, useRef, useEffect } from 'react';
import { api } from '../api.js';
import { Card, Btn } from '../components/Common.jsx';

const SAMPLES = [
  'Did Mom take her evening meds?',
  'Any missed doses this week?',
  'Is there a drug interaction risk?',
  'What is her metformin dosage?',
  "What's her next appointment?"
];

export default function Chatbot() {
  const [messages, setMessages] = useState([
    {
      from: 'bot',
      text: "Hi, I'm CareLoop's assistant for Mrs. Ramirez's care team. Ask me about her medications, check-ins, interactions, or appointments."
    }
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function send(text) {
    const q = text ?? input;
    if (!q.trim()) return;
    setMessages((prev) => [...prev, { from: 'user', text: q }]);
    setInput('');
    setBusy(true);
    try {
      const { answer } = await api.askChatbot(q);
      setMessages((prev) => [...prev, { from: 'bot', text: answer }]);
    } catch (e) {
      setMessages((prev) => [...prev, { from: 'bot', text: `Error: ${e.message}` }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-serif text-brown-4 mb-1">Grounded caregiver chatbot</h2>
      <p className="text-sm text-inkSoft mb-4">
        Answers only from Mrs. Ramirez's real logged data and uploaded prescriptions — every answer
        cites the exact record it's based on. It never fabricates a dose or status.
      </p>

      <Card>
        <div className="h-[340px] overflow-y-auto bg-cream rounded-xl p-3.5 flex flex-col gap-2.5 mb-3 border border-brown-1">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`max-w-[78%] px-3.5 py-2 rounded-2xl text-[13.5px] leading-relaxed ${
                m.from === 'user'
                  ? 'self-end bg-green-3 text-white rounded-br-sm'
                  : 'self-start bg-white border border-brown-1 rounded-bl-sm'
              }`}
            >
              {m.text}
            </div>
          ))}
          {busy && <div className="self-start text-xs text-inkSoft">Thinking…</div>}
          <div ref={endRef} />
        </div>

        <div className="flex gap-2 flex-wrap mb-2.5">
          {SAMPLES.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              className="text-xs bg-green-1 text-green-4 px-2.5 py-1.5 rounded-lg hover:bg-green-2"
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="Ask about medications or check-ins..."
            className="flex-1 px-3 py-2 rounded-lg border border-brown-2 text-[13.5px]"
          />
          <Btn onClick={() => send()}>Send</Btn>
        </div>
      </Card>
    </div>
  );
}
