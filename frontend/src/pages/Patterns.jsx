import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Card, Flag, Disclaimer } from '../components/Common.jsx';

export default function Patterns() {
  const [data, setData] = useState({ recurring: [], isolated: [], adherence: [] });

  useEffect(() => {
    api.getPatterns().then(setData);
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-serif text-brown-4 mb-1">Missed-dose pattern detection</h2>
      <p className="text-sm text-inkSoft mb-4">
        CareLoop looks beyond isolated misses to flag recurring patterns worth watching.
      </p>

      <Card title="📊 Detected patterns">
        {data.recurring.map((p, i) => (
          <Flag key={i} tone="warn">
            <span>⚠️</span>
            <div>
              <b>
                {p.medName} ({p.medId}), {p.slot} dose
              </b>{' '}
              — missed on {p.day} for {p.count} of the last several weeks.
              <div className="text-inkSoft mt-1">This is a recurring pattern — worth flagging to the prescribing doctor.</div>
            </div>
          </Flag>
        ))}
        {data.isolated.map((p, i) => (
          <Flag key={i} tone="ok">
            <span>ℹ️</span>
            <div>
              <b>
                {p.medName} ({p.medId}), {p.slot} dose
              </b>{' '}
              — one isolated miss on {p.dates[0]}, no recurring pattern detected.
            </div>
          </Flag>
        ))}
        <Disclaimer>
          Pattern detection is based only on logged check-in data. It does not diagnose a cause —
          please discuss with the care team.
        </Disclaimer>
      </Card>

      <Card title="Adherence by medication">
        <table className="w-full text-[13.5px]">
          <thead>
            <tr className="text-inkSoft text-xs uppercase">
              <th className="text-left py-1.5 border-b-2 border-green-1">Medication</th>
              <th className="text-left py-1.5 border-b-2 border-green-1">Doses logged</th>
              <th className="text-left py-1.5 border-b-2 border-green-1">Missed</th>
              <th className="text-left py-1.5 border-b-2 border-green-1">Adherence</th>
            </tr>
          </thead>
          <tbody>
            {data.adherence.map((a) => (
              <tr key={a.medId} className="border-b border-brown-1">
                <td className="py-2 px-1">
                  {a.medName} ({a.medId})
                </td>
                <td className="py-2 px-1">{a.dosesLogged}</td>
                <td className="py-2 px-1">{a.missed}</td>
                <td className="py-2 px-1">{a.adherence != null ? `${a.adherence}%` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
