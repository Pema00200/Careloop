import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Card } from '../components/Common.jsx';

export default function Coordination() {
  const [timeline, setTimeline] = useState([]);
  const [caregivers, setCaregivers] = useState([]);

  useEffect(() => {
    api.getTimeline().then(setTimeline);
    api.getCaregivers().then(setCaregivers);
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-serif text-brown-4 mb-1">Multi-caregiver coordination log</h2>
      <p className="text-sm text-inkSoft mb-4">
        One shared timeline — every family member sees the same medication and check-in history in
        real time.
      </p>

      <Card title="Caregivers with access">
        <div className="flex gap-4 flex-wrap">
          {caregivers.map((c) => (
            <div key={c.id} className="flex items-center gap-2">
              <span className="w-[30px] h-[30px] rounded-full bg-brown-2 text-white flex items-center justify-center text-xs font-bold">
                {c.initials}
              </span>
              {c.name}
              <span className="text-[11px] px-2 py-0.5 rounded bg-brown-1 text-brown-4 font-semibold">
                {c.relation} · {c.role}
              </span>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Shared timeline">
        {timeline
          .slice()
          .reverse()
          .map((t) => (
            <div key={t.id} className="flex gap-3 py-2.5 border-b border-brown-1 last:border-none">
              <span className="w-[30px] h-[30px] rounded-full bg-brown-2 text-white flex items-center justify-center text-xs font-bold shrink-0">
                {t.actor
                  .split(' ')
                  .map((w) => w[0])
                  .join('')}
              </span>
              <div>
                <b>{t.actor}</b> {t.action}
                <div className="text-[11.5px] text-inkSoft">{t.time}</div>
              </div>
            </div>
          ))}
      </Card>
    </div>
  );
}
