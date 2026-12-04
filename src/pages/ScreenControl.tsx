import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  FileCode2,
  MonitorSmartphone,
  ShieldAlert,
  ShieldCheck,
  Timer,
} from "lucide-react";
import { StepIndicator } from "../components/StepIndicator";
import { checkContentSafety } from "../lib/contentSafety";
import { formatClock } from "../lib/mockPipeline";
import { loadPrefs, savePrefs } from "../lib/userPrefs";

const DURATIONS = [
  { sec: 30, label: "30 sec", demo: true },
  { sec: 60, label: "1 min", demo: true },
  { sec: 180, label: "3 min", demo: true },
  { sec: 900, label: "15 min", demo: false },
] as const;

type GuideKind = "gpu" | "roblox" | "generic";

type Phase = "terms" | "goal" | "consent" | "active" | "ended";

const GPU_STEPS = [
  "Open Device Manager / Settings → Display / Graphics",
  "Identify your GPU (NVIDIA / AMD / Intel)",
  "Download the official driver package (sandbox demo)",
  "Run the installer · reboot when prompted",
  "Verify in Settings that the new driver version shows",
];

const ROBLOX_GAMES = [
  { id: "obby", label: "Obby / parkour", scaffold: "ObbyStarter" },
  { id: "tycoon", label: "Tycoon", scaffold: "TycoonStarter" },
  { id: "rpg", label: "Simple RPG", scaffold: "RpgStarter" },
  { id: "simulator", label: "Simulator", scaffold: "SimulatorStarter" },
];

export function ScreenControl() {
  const prefs = loadPrefs();
  const [phase, setPhase] = useState<Phase>(
    prefs.screenTermsAccepted ? "goal" : "terms",
  );
  const [liabilityAck, setLiabilityAck] = useState(false);
  const [ageAck, setAgeAck] = useState(false);
  const [shareAck, setShareAck] = useState(false);
  const [controlAck, setControlAck] = useState(false);
  const [duration, setDuration] = useState(60);
  const [remaining, setRemaining] = useState(60);
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState("");
  const [guideKind, setGuideKind] = useState<GuideKind>("generic");
  const [robloxGame, setRobloxGame] = useState(ROBLOX_GAMES[0].id);
  const [error, setError] = useState<string | null>(null);
  const [scaffoldLog, setScaffoldLog] = useState<string[]>([]);

  const canAcceptTerms = liabilityAck && ageAck;
  const canStart = shareAck && controlAck;
  const selected = DURATIONS.find((d) => d.sec === duration) ?? DURATIONS[0];
  const roblox = ROBLOX_GAMES.find((g) => g.id === robloxGame) ?? ROBLOX_GAMES[0];

  const progressPct = useMemo(() => {
    if (phase !== "active") return phase === "ended" ? 100 : 0;
    return ((duration - remaining) / duration) * 100;
  }, [phase, duration, remaining]);

  const guidance = useMemo(() => {
    if (guideKind === "gpu") {
      return GPU_STEPS.map((text, i) => ({
        text,
        cursor: { left: `${18 + (i % 4) * 14}%`, top: `${36 + (i % 3) * 12}%` },
        bubble: { left: `${28 + (i % 3) * 10}%`, top: `${24 + (i % 4) * 10}%` },
        windowShift: `translate(${(i % 3) * 4}px, ${(i % 2) * -4}px)`,
      }));
    }
    if (guideKind === "roblox") {
      return [
        `Create place · game type: ${roblox.label}`,
        `Scaffold folder: /sandbox/${roblox.scaffold}/`,
        `Add StarterPlayerScripts · ServerScriptService stubs`,
        `Write README with build steps for ${roblox.label}`,
        "Open the project checklist and verify scripts compile (demo)",
      ].map((text, i) => ({
        text,
        cursor: { left: `${22 + i * 8}%`, top: `${40 + (i % 3) * 8}%` },
        bubble: { left: `${30 + (i % 2) * 12}%`, top: `${26 + i * 6}%` },
        windowShift: `translate(${i % 2 ? 8 : -6}px, ${i % 3}px)`,
      }));
    }
    return [
      "Opening the next step…",
      "Highlighting the control to click…",
      "Confirming the action…",
      "Checking the result…",
    ].map((text, i) => ({
      text,
      cursor: { left: `${18 + i * 12}%`, top: `${42 + (i % 2) * 10}%` },
      bubble: { left: `${28 + i * 6}%`, top: `${28 + i * 8}%` },
      windowShift: `translate(${i * 3}px, ${i % 2 ? -4 : 4}px)`,
    }));
  }, [guideKind, roblox.label, roblox.scaffold]);

  useEffect(() => {
    if (phase !== "active") return;
    const id = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          window.clearInterval(id);
          setPhase("ended");
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase !== "active") return;
    const id = window.setInterval(() => {
      setStep((s) => (s + 1) % guidance.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, [phase, guidance.length]);

  const acceptTerms = () => {
    if (!canAcceptTerms) return;
    savePrefs({ screenTermsAccepted: true });
    setPhase("goal");
  };

  const continueFromGoal = () => {
    const safety = checkContentSafety(goal);
    if (!safety.ok) {
      setError(safety.reason);
      return;
    }
    setError(null);
    const blob = goal.toLowerCase();
    let kind: GuideKind = "generic";
    if (/gpu|graphics|driver|nvidia|amd|video\s*card/i.test(blob)) kind = "gpu";
    else if (/roblox|luau|game\s*studio/i.test(blob)) kind = "roblox";
    else if (/wifi|printer|dns|troubleshoot|fix/i.test(blob)) kind = "generic";
    setGuideKind(kind);

    if (kind === "roblox") {
      setScaffoldLog([
        `mkdir -p /sandbox/${roblox.scaffold}/{ServerScriptService,StarterPlayerScripts,ReplicatedStorage}`,
        `write /sandbox/${roblox.scaffold}/README.md — ${roblox.label} starter`,
        `write /sandbox/${roblox.scaffold}/ServerScriptService/Bootstrap.server.lua`,
        `write /sandbox/${roblox.scaffold}/StarterPlayerScripts/ClientBoot.client.lua`,
      ]);
    } else if (kind === "gpu") {
      setScaffoldLog([
        "Saved: /sandbox/gpu-fix/driver-checklist.md",
        "Saved: /sandbox/gpu-fix/safe-install-notes.txt",
      ]);
    } else {
      setScaffoldLog(["Saved: /sandbox/howto/session-notes.md"]);
    }
    setPhase("consent");
  };

  const guide = guidance[step % guidance.length];

  return (
    <div className="page">
      <StepIndicator current="assist" />
      <header className="page-header">
        <h1>Screen Helper</h1>
        <p>
          Guided desktop how-tos in a sandbox — GPU drivers, Roblox Studio
          scaffolding, and more. Terms required before any control simulation.
        </p>
      </header>

      {phase === "terms" && (
        <div className="analysis-grid">
          <div className="panel terms-panel">
            <p className="badge">
              <ShieldAlert size={14} /> Liability &amp; terms
            </p>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "1.45rem",
                margin: "0.45rem 0 0.7rem",
              }}
            >
              Agree &amp; Accept before Screen Helper
            </h2>
            <div className="terms-scroll">
              <p>
                <strong>Helper.AI Screen Helper</strong> is a <em>simulated</em>{" "}
                in-browser guide. It does <strong>not</strong> take real operating-system
                control, install real drivers, escalate privileges, or access files outside
                this app’s demo sandbox.
              </p>
              <p>
                You remain responsible for actions you take on your own device. Helper.AI,
                its operators, and affiliates are <strong>not liable</strong> for data loss,
                hardware damage, account bans, third-party software issues, or any claim
                arising from following demo guidance. You may be asked to confirm this again
                before a live assist product ships — without acceptance, screen control is
                unavailable.
              </p>
              <ul>
                <li>Ages 9+ only. No sexual, harmful, or illegal requests.</li>
                <li>No malware, ransomware, credential theft, or privilege-escalation tooling.</li>
                <li>Roblox / GPU flows scaffold <em>demo project files</em> in-app only.</li>
                <li>You can end a session anytime; the timer also auto-releases control.</li>
              </ul>
            </div>
            <div className="consent-box" style={{ marginTop: "1rem" }}>
              <label className="consent-check">
                <input
                  type="checkbox"
                  checked={liabilityAck}
                  onChange={(e) => setLiabilityAck(e.target.checked)}
                />
                <span>
                  I have read these terms and <strong>Agree &amp; Accept</strong> full
                  liability limitations for Screen Helper.
                </span>
              </label>
              <label className="consent-check">
                <input
                  type="checkbox"
                  checked={ageAck}
                  onChange={(e) => setAgeAck(e.target.checked)}
                />
                <span>I confirm I am 9 or older and will keep requests wholesome.</span>
              </label>
            </div>
            <div className="actions-row">
              <button
                type="button"
                className="btn btn-primary"
                disabled={!canAcceptTerms}
                onClick={acceptTerms}
              >
                <ShieldCheck size={18} />
                Agree &amp; Accept
              </button>
              <Link to="/video" className="btn btn-ghost">
                Back to video
              </Link>
            </div>
          </div>
          <div className="panel">
            <p className="badge">Why this gate</p>
            <p style={{ color: "var(--mist-dim)", lineHeight: 1.55, margin: "0.6rem 0 0" }}>
              Screen control products need explicit consent. We show clear terms up front so
              you understand the demo is sandboxed — and so you are not surprised by what
              “Take Control” means.
            </p>
          </div>
        </div>
      )}

      {phase === "goal" && (
        <div className="panel">
          <p className="badge">
            <MonitorSmartphone size={14} /> What should Helper guide?
          </p>
          <div className="field" style={{ marginTop: "0.75rem" }}>
            <label htmlFor="assist-goal">Describe the task</label>
            <textarea
              id="assist-goal"
              rows={3}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g. fix my graphics card drivers · build a Roblox obby in Studio · reconnect Wi‑Fi"
            />
          </div>
          <div className="chip-row" style={{ marginTop: "0.75rem" }}>
            {[
              "Update graphics card drivers",
              "Roblox Studio — new game",
              "Fix Wi‑Fi that keeps dropping",
            ].map((ex) => (
              <button key={ex} type="button" className="chip" onClick={() => setGoal(ex)}>
                {ex}
              </button>
            ))}
          </div>

          {/roblox/i.test(goal) && (
            <div className="field">
              <label>What game are you building?</label>
              <div className="type-grid">
                {ROBLOX_GAMES.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className={`type-card${robloxGame === g.id ? " selected" : ""}`}
                    onClick={() => setRobloxGame(g.id)}
                  >
                    <strong>{g.label}</strong>
                    <span>Scaffold {g.scaffold}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <p role="alert" className="error-banner">
              {error}
            </p>
          )}
          <div className="actions-row">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                savePrefs({ screenTermsAccepted: false });
                setPhase("terms");
                setLiabilityAck(false);
                setAgeAck(false);
              }}
            >
              Review terms
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!goal.trim()}
              onClick={continueFromGoal}
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {phase === "consent" && (
        <div className="analysis-grid">
          <div className="panel">
            <p className="badge">
              <ShieldCheck size={14} /> Session consent
            </p>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "1.35rem",
                margin: "0.45rem 0 0.7rem",
              }}
            >
              Duration + explicit control
            </h2>
            <p style={{ color: "var(--mist-dim)", margin: 0, lineHeight: 1.5 }}>
              Guide: <strong style={{ color: "var(--mist)" }}>{goal || "general assist"}</strong>
              {guideKind === "roblox" ? ` · ${roblox.label}` : ""}
            </p>

            <div
              className="duration-grid"
              style={{ marginTop: "1rem" }}
              role="radiogroup"
              aria-label="Session duration"
            >
              {DURATIONS.map((d) => (
                <button
                  key={d.sec}
                  type="button"
                  role="radio"
                  aria-checked={duration === d.sec}
                  className={`duration-option${duration === d.sec ? " selected" : ""}`}
                  onClick={() => setDuration(d.sec)}
                >
                  <strong>{d.label}</strong>
                  <span style={{ fontSize: "0.72rem", color: "var(--mist-dim)" }}>
                    {d.demo ? "demo-friendly" : "full length"}
                  </span>
                </button>
              ))}
            </div>

            {scaffoldLog.length > 0 && (
              <div className="scaffold-box">
                <p className="badge">
                  <FileCode2 size={14} /> Sandbox files
                </p>
                <ul>
                  {scaffoldLog.map((line) => (
                    <li key={line}>
                      <code>{line}</code>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="consent-box" style={{ marginTop: "1rem" }}>
              <label className="consent-check">
                <input
                  type="checkbox"
                  checked={shareAck}
                  onChange={(e) => setShareAck(e.target.checked)}
                />
                <span>
                  I agree to <strong style={{ color: "var(--mist)" }}>share my screen</strong>{" "}
                  (simulated) for the selected duration.
                </span>
              </label>
              <label className="consent-check">
                <input
                  type="checkbox"
                  checked={controlAck}
                  onChange={(e) => setControlAck(e.target.checked)}
                />
                <span>
                  I grant{" "}
                  <strong style={{ color: "var(--mist)" }}>temporary control</strong> until
                  the timer ends. I can stop early anytime.
                </span>
              </label>
            </div>

            <div className="actions-row">
              <button
                type="button"
                className="btn btn-primary"
                disabled={!canStart}
                onClick={() => {
                  setRemaining(duration);
                  setStep(0);
                  setPhase("active");
                }}
              >
                <MonitorSmartphone size={18} />
                Start {selected.label} session
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setPhase("goal")}>
                Back
              </button>
            </div>
          </div>

          <div className="panel">
            <p className="badge">
              <Timer size={14} /> What you’ll see
            </p>
            <ul
              style={{
                margin: "0.75rem 0 0",
                paddingLeft: "1.1rem",
                color: "var(--mist-dim)",
                lineHeight: 1.6,
              }}
            >
              <li>Live countdown for the duration you picked</li>
              <li>“Agent driving” cursor on a mock desktop</li>
              <li>Guidance bubbles for each simulated action</li>
              <li>Sandbox file scaffolding for Roblox / GPU demos</li>
              <li>Automatic stop when time is up</li>
            </ul>
          </div>
        </div>
      )}

      {(phase === "active" || phase === "ended") && (
        <div style={{ display: "grid", gap: "1rem" }}>
          <div className="panel" style={{ textAlign: "center" }}>
            <p className="badge">
              {phase === "active" ? "Session live" : "Session ended"}
            </p>
            <div
              className="timer-ring"
              style={{ ["--progress" as string]: `${progressPct}%` }}
              aria-live="polite"
            >
              <div>
                <strong>{formatClock(remaining)}</strong>
                <div style={{ color: "var(--mist-dim)", fontSize: "0.85rem" }}>
                  {phase === "active" ? "remaining" : "control released"}
                </div>
              </div>
            </div>
            <div className="actions-row" style={{ justifyContent: "center" }}>
              {phase === "active" ? (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setPhase("ended");
                    setRemaining(0);
                  }}
                >
                  End control now
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      setPhase("goal");
                      setShareAck(false);
                      setControlAck(false);
                      setRemaining(duration);
                      setStep(0);
                    }}
                  >
                    New session
                  </button>
                  <Link to="/" className="btn btn-ghost">
                    Home
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="demo-desktop" aria-label="Simulated remote assist desktop">
            {phase === "active" && <div className="agent-banner">Helper.AI is driving</div>}
            <div className="demo-desktop-bar">
              <i />
              <i />
              <i />
              <span
                style={{
                  marginLeft: "0.5rem",
                  fontSize: "0.8rem",
                  color: "var(--mist-dim)",
                }}
              >
                Shared desktop (demo) · {guideKind}
              </span>
            </div>
            <div className="demo-canvas">
              <div
                className="demo-window"
                style={{
                  transform: phase === "active" ? guide.windowShift : undefined,
                }}
              >
                <h4 style={{ margin: "0 0 0.45rem" }}>
                  {guideKind === "roblox"
                    ? `Roblox · ${roblox.label}`
                    : guideKind === "gpu"
                      ? "GPU / drivers"
                      : "Guided workspace"}
                </h4>
                <p style={{ margin: 0, color: "var(--mist-dim)", fontSize: "0.9rem" }}>
                  {goal || "Step checklist · live assist"}
                </p>
                <div
                  style={{
                    marginTop: "0.85rem",
                    height: 8,
                    borderRadius: 999,
                    background: "rgba(232,168,124,0.2)",
                    overflow: "hidden",
                  }}
                >
                  <motion.div
                    style={{ height: "100%", background: "var(--teal)" }}
                    animate={
                      phase === "active"
                        ? { width: ["20%", "55%", "78%", "92%"] }
                        : { width: "100%" }
                    }
                    transition={
                      phase === "active"
                        ? { duration: 10, repeat: Infinity, ease: "easeInOut" }
                        : { duration: 0.4 }
                    }
                  />
                </div>
                {scaffoldLog.length > 0 && (
                  <ul className="scaffold-live">
                    {scaffoldLog.slice(0, 3).map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                )}
              </div>

              <AnimatePresence>
                {phase === "active" && (
                  <>
                    <motion.div
                      className="agent-cursor"
                      animate={{ left: guide.cursor.left, top: guide.cursor.top }}
                      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                      style={{ left: guide.cursor.left, top: guide.cursor.top }}
                    />
                    <motion.div
                      key={guide.text}
                      className="guidance-bubble"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      style={{ left: guide.bubble.left, top: guide.bubble.top }}
                    >
                      {guide.text}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>

              {phase === "ended" && (
                <div
                  className="guidance-bubble"
                  style={{ left: "20%", top: "40%", maxWidth: 280 }}
                >
                  Timer ended. Screen control has been released.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
