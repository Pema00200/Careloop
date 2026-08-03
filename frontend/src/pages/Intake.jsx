import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Card, Disclaimer, Btn } from '../components/Common.jsx';

export default function Intake() {
  const [meds, setMeds] = useState([]);
  const [uploaded, setUploaded] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.getMedications().then(setMeds);
  }, []);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const result = await api.uploadPrescription(file);
      setUploadResult(result);
      setUploaded(true);

      if (result?.medications?.length) {
        const { medications: updatedList } = await api.addMedicationsFromOcr(
          result.medications,
          file.name
        );
        setMeds(updatedList);
      }
    } catch (err) {
      setUploadResult({ note: err.message });
      setUploaded(true);
    } finally {
      setBusy(false);
    }
  }

  async function confirm(id) {
    const updated = await api.confirmMedication(id);
    setMeds((prev) => prev.map((m) => (m.id === id ? updated : m)));
  }

  const flagged = meds.find((m) => m.confidence === 'low' && !m.confirmed);

  return (
    <div>
      <h2 className="text-2xl font-serif text-brown-4 mb-1">Prescription OCR intake</h2>
      <p className="text-sm text-inkSoft mb-4">
        Upload a photo of a prescription or pharmacy printout — CareLoop reads it and builds the
        structured schedule below. Low-confidence fields are flagged for confirmation, never guessed.
      </p>

      <Card title="📤 Upload a document">
        <label className="block border-2 border-dashed border-green-2 rounded-xl p-6 text-center text-sm text-inkSoft cursor-pointer hover:border-green-3 hover:bg-green-1">
          <input type="file" accept="image/*,application/pdf" className="hidden" onChange={handleFile} />
          {busy ? 'Reading document — vision-model extraction…' : 'Drop a prescription photo or PDF here, or click to upload'}
          <div className="text-[11px] mt-1">Accepts JPG, PNG, or PDF · demo file: pharmacy_printout_ramirez_jul2026.jpg</div>
        </label>
        {uploaded && (
          <div className="mt-2.5 text-sm text-green-4">
            {uploadResult?.medications?.length
              ? `✅ ${uploadResult.correctedByVisionModel ? 'Vision model read and corrected the image' : 'OCR complete'} — ${uploadResult.medications.length} medication(s) extracted.`
              : uploadResult?.note || 'Upload processed.'}
          </div>
        )}
      </Card>

      <Card title="💊 Structured medication schedule">
        <table className="w-full text-[13.5px]">
          <thead>
            <tr className="text-inkSoft text-xs uppercase tracking-wide">
              <th className="text-left py-1.5 border-b-2 border-green-1">ID</th>
              <th className="text-left py-1.5 border-b-2 border-green-1">Medication</th>
              <th className="text-left py-1.5 border-b-2 border-green-1">Dosage</th>
              <th className="text-left py-1.5 border-b-2 border-green-1">Frequency</th>
              <th className="text-left py-1.5 border-b-2 border-green-1">Doctor</th>
              <th className="text-left py-1.5 border-b-2 border-green-1">Confidence</th>
            </tr>
          </thead>
          <tbody>
            {meds.map((m) => (
              <tr key={m.id} className="border-b border-brown-1">
                <td className="py-2 px-1">
                  <span className="bg-green-1 text-green-4 px-2 py-0.5 rounded text-xs font-semibold">{m.id}</span>
                </td>
                <td className="py-2 px-1">{m.name}</td>
                <td className="py-2 px-1">{m.dosage}</td>
                <td className="py-2 px-1">{m.frequency}</td>
                <td className="py-2 px-1">{m.doctor}</td>
                <td className="py-2 px-1">
                  {m.confidence === 'low' && !m.confirmed ? (
                    <span className="text-warn font-semibold">⚠ Low — confirm</span>
                  ) : (
                    <span className="text-ok">High</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {flagged && (
          <>
            <Disclaimer>
              {flagged.name} {flagged.confidenceNote} CareLoop never auto-fills a guessed value.
            </Disclaimer>
            <div className="mt-3">
              <Btn onClick={() => confirm(flagged.id)}>Confirm {flagged.id} dosage</Btn>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
