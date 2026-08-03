// Lightweight Snowflake demo service — safe for local dev (no SDK required)
const SAMPLE_ROWS = [
  {
    id: 1,
    patient: 'Elena Ramirez',
    medication: 'Warfarin',
    dosage: '5mg',
    last_seen: '2026-07-30'
  }
];

export async function runDemoQuery() {
  const enabled = process.env.SNOWFLAKE_ENABLED === 'true';
  const dsn = process.env.SNOWFLAKE_DSN || '';

  // If not explicitly enabled or missing DSN, return a simulated demo response.
  if (!enabled || !dsn) {
    return {
      enabled: !!enabled,
      simulated: true,
      note:
        'Snowflake integration not enabled or not configured. Returning simulated demo rows.',
      rows: SAMPLE_ROWS
    };
  }

  // If the project included the Snowflake SDK, we could perform a real query here.
  // For a demo that must not affect local runs, we prefer to avoid making network
  // calls. If the SDK is installed, surface that fact but still return simulated
  // data unless you change the implementation to perform a live query.
  try {
    // dynamic import to avoid hard dependency
    // eslint-disable-next-line no-unused-vars
    const mod = await import('snowflake-sdk');
    return {
      enabled: true,
      simulated: true,
      note:
        'snowflake-sdk is installed but live queries are disabled in this demo. Returning simulated rows.',
      rows: SAMPLE_ROWS
    };
  } catch (err) {
    return {
      enabled: true,
      simulated: true,
      note:
        'snowflake-sdk not installed (or failed to import). Returning simulated demo rows.',
      rows: SAMPLE_ROWS
    };
  }
}

export default { runDemoQuery };
