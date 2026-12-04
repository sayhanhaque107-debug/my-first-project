import { useState } from "react";
import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { AgeGate } from "./components/AgeGate";
import { Atmosphere } from "./components/Atmosphere";
import { Nav } from "./components/Nav";
import { SessionProvider } from "./lib/SessionContext";
import { loadPrefs } from "./lib/userPrefs";
import { Landing } from "./pages/Landing";
import { Create } from "./pages/Create";
import { Analysis } from "./pages/Analysis";
import { Video } from "./pages/Video";
import { ScreenControl } from "./pages/ScreenControl";

export default function App() {
  const [ageOk, setAgeOk] = useState(() => loadPrefs().ageConfirmed);

  return (
    <SessionProvider>
      <HashRouter>
        <Atmosphere />
        {!ageOk ? (
          <AgeGate onConfirm={() => setAgeOk(true)} />
        ) : (
          <div className="app-shell">
            <Nav />
            <main className="main">
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/create" element={<Create />} />
                <Route path="/upload" element={<Navigate to="/create" replace />} />
                <Route path="/analysis" element={<Analysis />} />
                <Route path="/video" element={<Video />} />
                <Route path="/assist" element={<ScreenControl />} />
              </Routes>
            </main>
            <footer className="footer">
              <span>Helper — wholesome how-tos · human voice · 1–20 min</span>
            </footer>
          </div>
        )}
      </HashRouter>
    </SessionProvider>
  );
}
