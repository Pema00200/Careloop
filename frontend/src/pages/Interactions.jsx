import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Card, Cite, Disclaimer } from '../components/Common.jsx';

export default function Interactions() {
  const [interactions, setInteractions] = useState([]);

  useEffect(() => {
    api.getInteractions().then(setInteractions);
  }, []);

  const risky = interactions.filter((i) => i.severity !== 'none');
  const safe = interactions.filter((i) => i.severity === 'none' || i.severity === 'moderate');

  return (
    <div>
      <h2 className="text-2xl font-serif text-brown-4 mb-1">Drug interaction &amp; timing checker</h2>
      <p className="text-sm text-inkSoft mb-4">
        Every medication is cross-checked against a curated interaction reference dataset. The
        assistant only explains what the dataset already says — it never originates a medical claim.
      </p>

      {risky.map((i) => (
        <Card key={i.id} title="⚠️ Flagged interaction">
          <div className="bg-warnBg border border-[#E0BCAF] rounded-xl p-3.5 text-sm">
            <b className="text-warn">
              {i.medAName} ({i.medA}) + {i.medBName} ({i.medB})
            </b>
            <Cite>Reference dataset entry #{i.id}</Cite>
            <p className="mt-2">{i.explanation}</p>
          </div>
          <Disclaimer>
            This is decision support only, not a diagnosis. Please confirm any change with the
            prescribing doctor before adjusting either medication.
          </Disclaimer>
        </Card>
      ))}

      <Card title="✅ Other pairs checked">
        <table className="w-full text-[13.5px]">
          <thead>
            <tr className="text-inkSoft text-xs uppercase">
              <th className="text-left py-1.5 border-b-2 border-green-1">Pair checked</th>
              <th className="text-left py-1.5 border-b-2 border-green-1">Result</th>
              <th className="text-left py-1.5 border-b-2 border-green-1">Source</th>
            </tr>
          </thead>
          <tbody>
            {safe.map((i) => (
              <tr key={i.id} className="border-b border-brown-1">
                <td className="py-2 px-1">
                  {i.medAName} + {i.medBName}
                </td>
                <td className="py-2 px-1">
                  <span className={i.severity === 'none' ? 'text-ok' : 'text-brown-3'}>
                    {i.severity === 'none' ? 'No known interaction' : i.summary}
                  </span>
                </td>
                <td className="py-2 px-1">
                  <Cite>Dataset #{i.id}</Cite>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
