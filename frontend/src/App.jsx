import { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Intake from './pages/Intake.jsx';
import Interactions from './pages/Interactions.jsx';
import CheckIn from './pages/CheckIn.jsx';
import Chatbot from './pages/Chatbot.jsx';
import Patterns from './pages/Patterns.jsx';
import Coordination from './pages/Coordination.jsx';
import Appointments from './pages/Appointments.jsx';
import DoctorChat from './pages/DoctorChat.jsx';
import SnowflakeDemo from './pages/SnowflakeDemo.jsx';
import { api } from './api.js';

const PAGES = {
  intake: Intake,
  interactions: Interactions,
  checkin: CheckIn,
  chatbot: Chatbot,
  patterns: Patterns,
  coordination: Coordination,
  appointments: Appointments,
  doctorchat: DoctorChat
  ,
  snowflake: SnowflakeDemo
};

export default function App() {
  const [active, setActive] = useState('intake');
  const [patient, setPatient] = useState(null);

  useEffect(() => {
    api.getPatient().then(setPatient).catch(() => {});
  }, []);

  const Page = PAGES[active];

  return (
    <div className="flex min-h-screen bg-cream">
      <Sidebar active={active} onChange={setActive} patient={patient} />
      <div className="flex-1 p-8 max-w-[980px]">
        <Page />
      </div>
    </div>
  );
}
