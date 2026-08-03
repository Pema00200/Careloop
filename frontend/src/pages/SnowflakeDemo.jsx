import { useEffect, useState } from 'react';
import { api } from '../api.js';

const SAMPLE_SQL = `SELECT
  medication,
  COUNT(*) AS mentions
FROM analytics.prescriptions
WHERE last_seen >= '2026-07-01'
GROUP BY medication
ORDER BY mentions DESC
LIMIT 5;`;

export default function SnowflakeDemo() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getSnowflakeDemo();
      setData(res);
    } catch (err) {
      setError(String(err));
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const rows = data?.rows || null;
  const simulated = data?.simulated === true;

  return (
    <div>
      <h2 className="text-lg font-semibold mb-3">Snowflake demo</h2>

      <p className="mb-4 text-sm text-brown-2">
        A compact demo showing how an analytics query (Snowflake) could surface
        medication-level insights. The backend returns a small, safe sample set
        when no real Snowflake is configured.
      </p>

      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={load}
          className="px-3 py-2 rounded bg-green-3 text-white text-sm"
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Refresh'}
        </button>
        <div className="text-sm text-brown-2">
          {data ? (
            <span>
              Status: <b className="text-white">{data.enabled ? 'enabled' : 'disabled'}</b>
              {simulated ? ' (simulated)' : ' (live)'}
            </span>
          ) : (
            <span className="italic">No data loaded yet</span>
          )}
        </div>
      </div>

      {error && <div className="text-red-500 mb-3">{error}</div>}

      {rows ? (
        <div className="bg-white/5 p-4 rounded mb-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-brown-2">
                <th className="pb-2">Medication</th>
                <th className="pb-2">Mentions / Dosage</th>
                <th className="pb-2">Last Seen</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-white/5">
                  <td className="py-2">{r.medication || r.med}</td>
                  <td className="py-2">{r.dosage || r.mentions || '-'}</td>
                  <td className="py-2">{r.last_seen || r.lastSeen || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        data && (
          <div className="bg-white/5 p-4 rounded mb-4 text-sm">
            <pre className="whitespace-pre-wrap">{JSON.stringify(data, null, 2)}</pre>
          </div>
        )
      )}

      <div className="mb-3">
        <h3 className="text-sm font-semibold mb-1">Example SQL</h3>
        <pre className="bg-brown-6 p-3 rounded text-xs overflow-x-auto">{SAMPLE_SQL}</pre>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-1">Demo talking points</h3>
        <ul className="list-disc ml-5 text-sm text-brown-2">
          <li>Shows how an analytics query can summarize prescriptions by medication.</li>
          <li>Default response is simulated so local runs are safe and reproducible.</li>
          <li>When wired to Snowflake, the same query can power dashboards or alerts.</li>
          <li>Easy to extend: change the SQL to filter dates, doctors, or patient cohorts.</li>
        </ul>
      </div>
    </div>
  );
}
