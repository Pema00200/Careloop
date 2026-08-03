/**
 * Detects recurring missed-dose patterns (e.g. "every Tuesday evening")
 * from the check-in log. Pure data logic — never an LLM guess.
 */
export function detectPatterns(checkins, medications) {
  const missed = checkins.filter((c) => c.status === 'missed');

  // group by medId + slot + day-of-week
  const groups = {};
  for (const c of missed) {
    const key = `${c.medId}::${c.slot}::${c.day}`;
    groups[key] = groups[key] || [];
    groups[key].push(c);
  }

  const patterns = [];
  for (const [key, entries] of Object.entries(groups)) {
    const [medId, slot, day] = key.split('::');
    const med = medications.find((m) => m.id === medId);
    if (entries.length >= 2) {
      patterns.push({
        medId,
        medName: med?.name ?? medId,
        slot,
        day,
        count: entries.length,
        dates: entries.map((e) => e.date),
        recurring: true,
        summary: `${med?.name ?? medId} (${medId}), ${slot} dose — missed on ${day} for ${entries.length} of the last several weeks (${entries
          .map((e) => e.date)
          .join(', ')}).`
      });
    }
  }

  // isolated misses (not part of a recurring group)
  const isolated = missed.filter((c) => groups[`${c.medId}::${c.slot}::${c.day}`].length < 2);
  const isolatedSummaries = isolated.map((c) => {
    const med = medications.find((m) => m.id === c.medId);
    return {
      medId: c.medId,
      medName: med?.name ?? c.medId,
      slot: c.slot,
      day: c.day,
      count: 1,
      dates: [c.date],
      recurring: false,
      summary: `${med?.name ?? c.medId} (${c.medId}), ${c.slot} dose — one isolated miss on ${c.date}, no recurring pattern detected.`
    };
  });

  return { recurring: patterns, isolated: isolatedSummaries };
}

export function adherenceByMedication(checkins, medications) {
  return medications.map((m) => {
    const relevant = checkins.filter((c) => c.medId === m.id);
    const missedCount = relevant.filter((c) => c.status === 'missed').length;
    const total = relevant.length;
    const adherence = total > 0 ? Math.round(((total - missedCount) / total) * 100) : null;
    return { medId: m.id, medName: m.name, dosesLogged: total, missed: missedCount, adherence };
  });
}
