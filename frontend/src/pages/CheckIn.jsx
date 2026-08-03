import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Card, Pill, Btn } from '../components/Common.jsx';

export default function CheckIn() {
  const [checkins, setCheckins] = useState([]);

  useEffect(() => {
    api.getCheckins().then(setCheckins);
  }, []);

  async function markTaken() {
    const entry = await api.logCheckin({
      medId: 'MED-03',
      slot: 'evening',
      status: 'taken',
      loggedBy: 'Maria Ramirez',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    setCheckins((prev) => [...prev, entry]);
  }

  const total = checkins.length;
  const missed = checkins.filter((c) => c.status === 'missed').length;
  const adherence = total ? Math.round(((total - missed) / total) * 100) : 0;
  const pendingLogged = checkins.some(
    (c) => c.medId === 'MED-03' && c.date === new Date().toISOString().slice(0, 10)
  );

  return (
    <div>
      <h2 className="text-2xl font-serif text-brown-4 mb-1">Daily check-in tracker</h2>
      <p className="text-sm text-inkSoft mb-4">
        Log each dose as taken or missed. Visible to every family member with caregiving access.
      </p>

      <div className="flex gap-3.5 mb-4">
        <div className="flex-1 bg-green-1 rounded-xl p-3.5 text-center">
          <b className="block text-2xl text-green-4">{adherence}%</b>
          <span className="text-xs text-inkSoft">Overall adherence</span>
        </div>
        <div className="flex-1 bg-green-1 rounded-xl p-3.5 text-center">
          <b className="block text-2xl text-green-4">{missed}</b>
          <span className="text-xs text-inkSoft">Missed doses logged</span>
        </div>
        <div className="flex-1 bg-green-1 rounded-xl p-3.5 text-center">
          <b className="block text-2xl text-green-4">3</b>
          <span className="text-xs text-inkSoft">Caregivers active</span>
        </div>
      </div>

      <Card title="Today">
        <table className="w-full text-[13.5px]">
          <thead>
            <tr className="text-inkSoft text-xs uppercase">
              <th className="text-left py-1.5 border-b-2 border-green-1">Medication</th>
              <th className="text-left py-1.5 border-b-2 border-green-1">Slot</th>
              <th className="text-left py-1.5 border-b-2 border-green-1">Status</th>
              <th className="text-left py-1.5 border-b-2 border-green-1">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-brown-1">
              <td className="py-2 px-1">MED-03 (Warfarin)</td>
              <td className="py-2 px-1">Evening</td>
              <td className="py-2 px-1">
                {pendingLogged ? <Pill status="taken">Taken</Pill> : <Pill status="pending">Pending</Pill>}
              </td>
              <td className="py-2 px-1">
                {!pendingLogged && (
                  <Btn className="!px-3 !py-1 !text-xs" onClick={markTaken}>
                    Mark taken
                  </Btn>
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </Card>

      <Card title="Recent log">
        <table className="w-full text-[13.5px]">
          <thead>
            <tr className="text-inkSoft text-xs uppercase">
              <th className="text-left py-1.5 border-b-2 border-green-1">Date</th>
              <th className="text-left py-1.5 border-b-2 border-green-1">Medication / slot</th>
              <th className="text-left py-1.5 border-b-2 border-green-1">Status</th>
              <th className="text-left py-1.5 border-b-2 border-green-1">Logged by</th>
            </tr>
          </thead>
          <tbody>
            {checkins
              .slice(-10)
              .reverse()
              .map((c) => (
                <tr key={c.id} className="border-b border-brown-1">
                  <td className="py-2 px-1">
                    {c.date} ({c.day})
                  </td>
                  <td className="py-2 px-1">
                    {c.medId} {c.slot}
                  </td>
                  <td className="py-2 px-1">
                    <Pill status={c.status}>{c.status === 'taken' ? 'Taken' : 'Missed'}</Pill>
                  </td>
                  <td className="py-2 px-1">{c.loggedBy}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
