import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { StepIndicator } from "../components/StepIndicator";
import { LongFormPlayer } from "../components/LongFormPlayer";
import { useSession } from "../lib/SessionContext";
import { formatClock, generateVideoPipeline } from "../lib/mockPipeline";

export function Video() {
  const session = useSession();
  const navigate = useNavigate();
  const analysis = session.analysis;
  const [generating, setGenerating] = useState(!session.videoReady);
  const [progress, setProgress] = useState(session.videoReady ? 100 : 0);
  const [label, setLabel] = useState(
    session.videoReady ? "Video ready" : "Starting…",
  );

  useEffect(() => {
    if (!analysis) {
      navigate(session.topic || session.imageDataUrl ? "/analysis" : "/create", {
        replace: true,
      });
    }
  }, [analysis, session.topic, session.imageDataUrl, navigate]);

  useEffect(() => {
    if (!analysis || session.videoReady) {
      setGenerating(false);
      return;
    }
    let cancelled = false;
    setGenerating(true);
    generateVideoPipeline(analysis, (pct, nextLabel) => {
      if (cancelled) return;
      setProgress(pct);
      setLabel(nextLabel);
    }).then(() => {
      if (cancelled) return;
      session.setVideoReady(true);
      setGenerating(false);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!analysis) return null;

  return (
    <div className="page video-page">
      <StepIndicator current="video" />
      <header className="page-header theater-header">
        <h1>{analysis.title}</h1>
        <p>
          {analysis.targetMinutes}-minute how-to · photoreal demo · human voice ·
          press <kbd>F</kbd> for fullscreen
        </p>
      </header>

      {generating ? (
        <div className="panel">
          <p className="badge">Building your video</p>
          <h2 className="gen-title">{label}</h2>
          <div className="confidence" style={{ height: 10 }}>
            <motion.span
              animate={{ width: `${progress}%` }}
              transition={{ ease: "easeOut", duration: 0.3 }}
              style={{ width: `${progress}%` }}
            />
          </div>
          <p style={{ color: "var(--mist-dim)", margin: "0.7rem 0 0" }}>
            {progress}% — {formatClock(analysis.totalSec)} runtime
          </p>
        </div>
      ) : (
        <>
          <LongFormPlayer
            analysis={analysis}
            initialCaptions={session.captionsOn}
            initialGender={session.voiceGender}
            initialLanguage={session.voiceLanguage}
          />
          <div className="actions-row">
            <Link to="/create" className="btn btn-primary">
              New video
            </Link>
            <Link to="/assist" className="btn btn-ghost">
              Take Control · Screen Helper
            </Link>
          </div>
          <details className="chapter-drawer">
            <summary>Chapters ({analysis.chapters.length})</summary>
            <ul className="chapter-list">
              {analysis.chapters.map((ch, i) => (
                <li key={ch.id}>
                  <span className="chapter-time">{formatClock(ch.startSec)}</span>
                  <div>
                    <strong>
                      {i + 1}. {ch.title}
                    </strong>
                  </div>
                  <span style={{ color: "var(--mist-dim)", fontSize: "0.8rem" }}>
                    {formatClock(ch.durationSec)}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        </>
      )}
    </div>
  );
}
