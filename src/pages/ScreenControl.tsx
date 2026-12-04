import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ExternalLink,
  FileCode2,
  Globe,
  MonitorSmartphone,
  ShieldAlert,
  ShieldCheck,
  Timer,
} from "lucide-react";
import { StepIndicator } from "../components/StepIndicator";
import { checkContentSafety } from "../lib/contentSafety";
import { formatClock } from "../lib/mockPipeline";
import { speakHuman, stopHumanVoice } from "../lib/humanVoice";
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
  "In Chrome, open only the official GPU maker site (NVIDIA / AMD / Intel)",
  "Search your exact graphics card model on that official site",
  "Before downloading: check the URL is https and the publisher is official — random websites can ship viruses",
  "Download the official driver only. Never run .exe/.msi from unknown blogs or “free driver” ads",
  "Restart when prompted, then confirm the new driver version in Settings",
];

const ROBLOX_GAMES = [
  { id: "obby", label: "Obby / parkour", scaffold: "ObbyStarter" },
  { id: "tycoon", label: "Tycoon", scaffold: "TycoonStarter" },
  { id: "rpg", label: "Simple RPG", scaffold: "RpgStarter" },
  { id: "simulator", label: "Simulator", scaffold: "SimulatorStarter" },
];

function openChromeUrl(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

function downloadTextFile(filename: string, body: string) {
  const blob = new Blob([body], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ScreenControl() {
  const prefs = loadPrefs();
  const [phase, setPhase] = useState<Phase>(
    prefs.screenTermsAccepted ? "goal" : "terms",
  );
  const [liabilityAck, setLiabilityAck] = useState(false);
  const [ageAck, setAgeAck] = useState(false);
  const [downloadRiskAck, setDownloadRiskAck] = useState(false);
  const [shareAck, setShareAck] = useState(false);
  const [controlAck, setControlAck] = useState(false);
  const [downloadAgreed, setDownloadAgreed] = useState(false);
  const [duration, setDuration] = useState(60);
  const [remaining, setRemaining] = useState(60);
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState("");
  const [guideKind, setGuideKind] = useState<GuideKind>("generic");
  const [robloxGame, setRobloxGame] = useState(ROBLOX_GAMES[0].id);
  const [error, setError] = useState<string | null>(null);
  const [scaffoldLog, setScaffoldLog] = useState<string[]>([]);
  const [shareError, setShareError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const canAcceptTerms = liabilityAck && ageAck && downloadRiskAck;
  const canStart = shareAck && controlAck && downloadAgreed;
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
        cursor: { left: `${22 + (i % 4) * 12}%`, top: `${34 + (i % 3) * 14}%` },
        bubble: { left: `${10 + (i % 3) * 8}%`, top: `${14 + (i % 4) * 10}%` },
      }));
    }
    if (guideKind === "roblox") {
      return [
        "Open create.roblox.com in Chrome (we can open it for you)",
        `Start a new place · game type: ${roblox.label}`,
        "Download the starter scripts Helper prepared for this game type",
        "In Roblox Studio, paste ServerScriptService + StarterPlayer scripts",
        "Playtest in Studio, then publish when it feels solid",
      ].map((text, i) => ({
        text,
        cursor: { left: `${20 + i * 9}%`, top: `${36 + (i % 3) * 10}%` },
        bubble: { left: `${8 + (i % 2) * 10}%`, top: `${12 + i * 7}%` },
      }));
    }
    return [
      "Share your Chrome tab or window so Helper can see it",
      "Follow the highlight — click the control we call out",
      "Confirm the change in Chrome, then move to the next step",
      "Check the result, then we continue until the timer ends",
    ].map((text, i) => ({
      text,
      cursor: { left: `${18 + i * 14}%`, top: `${40 + (i % 2) * 12}%` },
      bubble: { left: `${10 + i * 6}%`, top: `${16 + i * 8}%` },
    }));
  }, [guideKind, roblox.label]);

  const stopShare = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    stopHumanVoice();
  };

  useEffect(() => {
    if (phase !== "active") return;
    const id = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          window.clearInterval(id);
          stopShare();
          setPhase("ended");
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  useEffect(() => {
    if (phase !== "active") return;
    const id = window.setInterval(() => {
      setStep((s) => (s + 1) % guidance.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [phase, guidance.length]);

  useEffect(() => {
    if (phase !== "active") return;
    const line = guidance[step % guidance.length]?.text;
    if (!line) return;
    void speakHuman(line, { gender: prefs.voiceGender, language: prefs.voiceLanguage });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, step]);

  useEffect(() => () => stopShare(), []);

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
    setGuideKind(kind);

    if (kind === "roblox") {
      setScaffoldLog([
        `${roblox.scaffold}/README.md`,
        `${roblox.scaffold}/ServerScriptService/Bootstrap.server.lua`,
        `${roblox.scaffold}/StarterPlayerScripts/ClientBoot.client.lua`,
      ]);
    } else if (kind === "gpu") {
      setScaffoldLog(["gpu-fix-checklist.txt"]);
    } else {
      setScaffoldLog(["chrome-howto-notes.txt"]);
    }
    setPhase("consent");
  };

  const startChromeSession = async () => {
    setShareError(null);
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setShareError(
        "This browser can’t share a window. Open Helper.AI in Google Chrome, then try again.",
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          // Prefer a Chrome tab / window the user picks
          displaySurface: "browser",
        } as MediaTrackConstraints,
        audio: false,
      });
      streamRef.current = stream;
      stream.getVideoTracks()[0]?.addEventListener("ended", () => {
        stopShare();
        setPhase("ended");
        setRemaining(0);
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      setRemaining(duration);
      setStep(0);
      setPhase("active");

      // Destinations / files only after download agreement (consent gate)
      if (downloadAgreed && guideKind === "gpu") {
        openChromeUrl("https://www.nvidia.com/Download/index.aspx");
      } else if (downloadAgreed && guideKind === "roblox") {
        openChromeUrl("https://create.roblox.com/");
        downloadTextFile(
          `${roblox.scaffold}-Bootstrap.server.lua`,
          `-- ${roblox.label} starter (Helper.AI)\n-- Plain text only. Review before use.\nprint("Bootstrap for ${roblox.label}")\n`,
        );
        downloadTextFile(
          `${roblox.scaffold}-ClientBoot.client.lua`,
          `-- ${roblox.label} client boot\n-- Plain text only. Review before use.\nprint("Client ready")\n`,
        );
      }
    } catch {
      setShareError(
        "Screen share was cancelled. Pick a Chrome tab or Chrome window when the browser asks.",
      );
    }
  };

  const guide = guidance[step % guidance.length];

  return (
    <div className="page">
      <StepIndicator current="assist" />
      <header className="page-header">
        <h1>Screen Helper</h1>
        <p>
          Guides you in <strong>your real Google Chrome</strong> — you share a
          Chrome tab or window, Helper overlays steps, and opens the right pages.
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
                <strong>Helper.AI Screen Helper</strong> works with{" "}
                <em>your real Chrome</em>. You choose which Chrome tab or window
                to share. Helper shows that live view with step overlays and can
                open helpful pages in new Chrome tabs.
              </p>
              <p>
                Helper cannot silently take over your mouse or install software
                without you. You stay in control. Helper.AI and its operators are{" "}
                <strong>not liable</strong> for data loss, hardware issues, account
                bans, or anything that happens when you follow on-screen guidance.
              </p>
              <ul>
                <li>Ages 9+ only. No sexual, harmful, or illegal requests.</li>
                <li>No malware, ransomware, credential theft, or privilege escalation.</li>
                <li>Use Google Chrome for the best screen-share experience.</li>
                <li>You can end a session anytime; the timer also stops sharing.</li>
              </ul>
              <p>
                <strong>Downloads &amp; installs (virus risk):</strong> Files and installers
                from the web can contain malware. Helper may open official sites or offer
                small starter text files. You must only download from{" "}
                <em>official</em> publishers (for example NVIDIA/AMD/Intel or Roblox Create).
                Never install software from pop-ups, “driver updater” ads, cracked tools, or
                unknown mirrors. Scan downloads with your OS security tools. You alone choose
                what to install; Helper.AI is not liable for viruses, ransomware, or damage
                from anything you download or run.
              </p>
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
              <label className="consent-check">
                <input
                  type="checkbox"
                  checked={downloadRiskAck}
                  onChange={(e) => setDownloadRiskAck(e.target.checked)}
                />
                <span>
                  I understand web downloads/installers can be viruses. I will only use{" "}
                  <strong>official</strong> sites, will not run unknown files, and accept
                  full responsibility for anything I download or install.
                </span>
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
            <p className="badge">
              <Globe size={14} /> Real Chrome
            </p>
            <p style={{ color: "var(--mist-dim)", lineHeight: 1.55, margin: "0.6rem 0 0" }}>
              When you tap Start, Chrome asks which tab or window to share. Pick
              your Chrome window — not a fake desktop. Helper watches that live
              view and talks you through each click.
            </p>
          </div>
        </div>
      )}

      {phase === "goal" && (
        <div className="panel">
          <p className="badge">
            <MonitorSmartphone size={14} /> What should Helper guide in Chrome?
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
                    <span>Starter files for {g.scaffold}</span>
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
              Duration + Chrome share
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
                    {d.demo ? "quick" : "full length"}
                  </span>
                </button>
              ))}
            </div>

            {scaffoldLog.length > 0 && (
              <div className="scaffold-box">
                <p className="badge">
                  <FileCode2 size={14} /> Files Helper will download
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
                  I will share my <strong style={{ color: "var(--mist)" }}>real Chrome</strong>{" "}
                  tab or window for the selected duration.
                </span>
              </label>
              <label className="consent-check">
                <input
                  type="checkbox"
                  checked={controlAck}
                  onChange={(e) => setControlAck(e.target.checked)}
                />
                <span>
                  I want Helper to{" "}
                  <strong style={{ color: "var(--mist)" }}>guide me live</strong> with
                  overlays and page opens until the timer ends. I can stop anytime.
                </span>
              </label>
              <label className="consent-check">
                <input
                  type="checkbox"
                  checked={downloadAgreed}
                  onChange={(e) => setDownloadAgreed(e.target.checked)}
                />
                <span>
                  <strong>Download &amp; install agreement:</strong> I agree Helper may open
                  official download pages or save plain-text starter files. I will treat every
                  installer as potentially dangerous, verify the publisher, refuse unknown
                  sites/ads, and accept that Helper.AI is not responsible for malware or damage
                  from downloads I choose to run.
                </span>
              </label>
            </div>

            {shareError && (
              <p role="alert" className="error-banner">
                {shareError}
              </p>
            )}

            <div className="actions-row">
              <button
                type="button"
                className="btn btn-primary"
                disabled={!canStart}
                onClick={() => void startChromeSession()}
              >
                <Globe size={18} />
                Share Chrome · start {selected.label}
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
              <li>Chrome’s share picker — choose a Chrome tab or window</li>
              <li>Your real Chrome screen live inside Helper</li>
              <li>Step bubbles + spoken guidance on what to click</li>
              <li>Official sites only for drivers / Roblox Create (after download agreement)</li>
              <li>Virus warning: never install from random web ads</li>
              <li>Automatic stop when time is up</li>
            </ul>
          </div>
        </div>
      )}

      {(phase === "active" || phase === "ended") && (
        <div style={{ display: "grid", gap: "1rem" }}>
          <div className="panel" style={{ textAlign: "center" }}>
            <p className="badge">
              {phase === "active" ? "Chrome session live" : "Session ended"}
            </p>
            <div
              className="timer-ring"
              style={{ ["--progress" as string]: `${progressPct}%` }}
              aria-live="polite"
            >
              <div>
                <strong>{formatClock(remaining)}</strong>
                <div style={{ color: "var(--mist-dim)", fontSize: "0.85rem" }}>
                  {phase === "active" ? "remaining" : "share stopped"}
                </div>
              </div>
            </div>
            <div className="actions-row" style={{ justifyContent: "center" }}>
              {phase === "active" ? (
                <>
                  {guideKind === "gpu" && downloadAgreed && (
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => openChromeUrl("https://www.nvidia.com/Download/index.aspx")}
                    >
                      <ExternalLink size={16} /> Official NVIDIA site
                    </button>
                  )}
                  {guideKind === "roblox" && downloadAgreed && (
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => openChromeUrl("https://create.roblox.com/")}
                    >
                      <ExternalLink size={16} /> Official Roblox Create
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => {
                      stopShare();
                      setPhase("ended");
                      setRemaining(0);
                    }}
                  >
                    End session now
                  </button>
                </>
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

          <div className="demo-desktop chrome-live" aria-label="Live Chrome share">
            {phase === "active" && (
              <div className="agent-banner">Guiding your Chrome · follow the steps</div>
            )}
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
                Live Chrome · {guideKind}
              </span>
            </div>
            <div className="demo-canvas chrome-canvas">
              <video
                ref={videoRef}
                className="chrome-share-video"
                playsInline
                muted
                autoPlay
              />
              {!streamRef.current && phase === "ended" && (
                <div className="chrome-share-fallback">Chrome share ended.</div>
              )}

              <AnimatePresence>
                {phase === "active" && guide && (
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
                  style={{ left: "18%", top: "40%", maxWidth: 300 }}
                >
                  Timer ended. Chrome share has been stopped.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
