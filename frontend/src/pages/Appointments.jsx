import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Card, Pill, Btn, Flag } from '../components/Common.jsx';

export default function Appointments() {
  const [appts, setAppts] = useState([]);

  useEffect(() => {
    api.getAppointments().then(setAppts);
  }, []);

  const next = appts.find((a) => a.status === 'upcoming');
  const lastCompleted = appts.filter((a) => a.status === 'completed')[0];

  return (
    <div>
      <h2 className="text-2xl font-serif text-brown-4 mb-1">Upcoming hospital visits</h2>
      <p className="text-sm text-inkSoft mb-4">
        Every scheduled appointment in one place, visible to all caregivers.
      </p>

      {next && (
        <Card title="📅 Next appointment">
          <Flag tone="ok">
            <span>🏥</span>
            <div>
              <b>
                {next.reason} with {next.doctor}
              </b>
              <div className="mt-1">
                {new Date(next.date).toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                })}{' '}
                · {next.time} · {next.location}
              </div>
              <div className="text-inkSoft mt-1">{next.prep}</div>
            </div>
          </Flag>
          <div className="flex gap-2 mt-2.5">
            <Btn className="!px-3 !py-1.5 !text-xs" onClick={() => alert('Reminder set for all caregivers.')}>
              Set reminder for caregivers
            </Btn>
            <Btn variant="outline" className="!px-3 !py-1.5 !text-xs" onClick={() => alert('Added to shared calendar.')}>
              Add to calendar
            </Btn>
          </div>
        </Card>
      )}

      <Card title="Appointment history & schedule">
        <table className="w-full text-[13.5px]">
          <thead>
            <tr className="text-inkSoft text-xs uppercase">
              <th className="text-left py-1.5 border-b-2 border-green-1">Date</th>
              <th className="text-left py-1.5 border-b-2 border-green-1">Doctor</th>
              <th className="text-left py-1.5 border-b-2 border-green-1">Reason</th>
              <th className="text-left py-1.5 border-b-2 border-green-1">Status</th>
            </tr>
          </thead>
          <tbody>
            {appts.map((a) => (
              <tr key={a.id} className="border-b border-brown-1">
                <td className="py-2 px-1">{a.date}</td>
                <td className="py-2 px-1">{a.doctor}</td>
                <td className="py-2 px-1">{a.reason}</td>
                <td className="py-2 px-1">
                  <Pill status={a.status}>{a.status === 'upcoming' ? 'Upcoming' : 'Completed'}</Pill>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {lastCompleted && (
        <Card title={`Notes from last visit — ${lastCompleted.doctor}, ${lastCompleted.date}`}>
          <p className="text-[13.5px] text-inkSoft">{lastCompleted.notes}</p>
        </Card>
      )}
    </div>
  );
}
