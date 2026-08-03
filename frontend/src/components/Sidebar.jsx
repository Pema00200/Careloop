const TABS = [
  { id: 'intake', label: 'Prescription intake', icon: '📷' },
  { id: 'interactions', label: 'Interaction checker', icon: '⚠️' },
  { id: 'checkin', label: 'Daily check-in', icon: '✅' },
  { id: 'chatbot', label: 'Caregiver chatbot', icon: '💬' },
  { id: 'patterns', label: 'Missed-dose patterns', icon: '📊' },
  { id: 'coordination', label: 'Coordination log', icon: '👨‍👩‍👧' },
  { id: 'appointments', label: 'Hospital visits', icon: '🏥' },
  { id: 'doctorchat', label: 'Chat with doctor', icon: '🩺' }
  ,{ id: 'snowflake', label: 'Snowflake demo', icon: '❄️' }
];

export default function Sidebar({ active, onChange, patient }) {
  return (
    <div className="w-[230px] shrink-0 bg-brown-4 text-brown-1 flex flex-col py-6">
      <div className="px-5 pb-5 border-b border-white/15 mb-3">
        <h1 className="text-white text-xl font-serif flex items-center gap-2">🌿 CareLoop</h1>
        <p className="text-xs text-brown-2 mt-1.5">Elder care medication &amp; wellness copilot</p>
      </div>

      {TABS.map((tab) => (
        <div
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`px-5 py-3 cursor-pointer text-sm flex items-center gap-2.5 border-l-[3px] ${
            active === tab.id
              ? 'bg-green-4 border-green-2 font-semibold opacity-100'
              : 'border-transparent opacity-85 hover:bg-white/5'
          }`}
        >
          <span>{tab.icon}</span> {tab.label}
        </div>
      ))}

      {patient && (
        <div className="mt-auto mx-4 bg-white/10 rounded-xl p-3.5 text-xs">
          <b className="block text-sm text-white mb-0.5">
            {patient.name}, {patient.age}
          </b>
          Doctors: {patient.doctors?.map((d) => d.name).join(', ')}
        </div>
      )}
    </div>
  );
}
