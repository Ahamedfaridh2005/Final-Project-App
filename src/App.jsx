import { useEffect, useState } from "react";

// Simple demo component without Supabase
function App() {
  const [instruments, setInstruments] = useState([
    { name: "Guitar" },
    { name: "Piano" },
    { name: "Violin" },
  ]);

  useEffect(() => {
    // In a real app, replace this with your own API or data source.
  }, []);

  return (
    <ul>
      {instruments.map((instrument) => (
        <li key={instrument.name}>{instrument.name}</li>
      ))}
    </ul>
  );
}

export default App;