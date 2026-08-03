import { callGroq, groqConfigured } from './groqClient.js';

/**
 * Cross-checks the medication list against the curated interaction reference
 * dataset (ground truth). The LLM is only ever used to explain/contextualize
 * an interaction that the dataset has already flagged — it never originates
 * a medical claim of its own.
 */
export function checkInteractions(medications, interactionDataset) {
  const medIds = medications.map((m) => m.id);
  return interactionDataset
    .filter((entry) => medIds.includes(entry.medA) && medIds.includes(entry.medB))
    .map((entry) => {
      const medA = medications.find((m) => m.id === entry.medA);
      const medB = medications.find((m) => m.id === entry.medB);
      return { ...entry, medAName: medA?.name, medBName: medB?.name };
    });
}

export async function explainInteraction(interaction) {
  if (!groqConfigured()) {
    return interaction.summary;
  }
  const prompt = `A curated drug-interaction reference dataset (ground truth, entry ${interaction.id})
states the following about combining ${interaction.medAName} and ${interaction.medBName}:
"${interaction.summary}"

Rephrase this for a family caregiver in one or two plain-language sentences. Do NOT add any new
medical claim, dosage advice, or information beyond what is stated above. Always note this is
decision support only and not a diagnosis, and to confirm with the prescribing doctor before any change.`;

  return callGroq([{ role: 'user', content: prompt }]);
}
