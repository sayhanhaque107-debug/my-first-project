import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { StepIndicator } from "../components/StepIndicator";
import { useSession } from "../lib/SessionContext";
import { analyzeProblem, formatClock } from "../lib/mockPipeline";

export function Analysis() {
  const session = useSession();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(!session.analysis);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session.topic.trim() && !session.imageDataUrl) {
      navigate("/create", { replace: true });
      return;
    }
    if (session.analysis) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    analyzeProblem({
      topic: session.topic,
      imageDataUrl: session.imageDataUrl,
      targetMinutes: session.targetMinutes,
      craftType: session.craftType,
      voiceGender: session.voiceGender,
      voiceLanguage: session.voiceLanguage,
    })
      .then((result) => {
        if (cancelled) return;
        session.setAnalysis(result);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError("Analysis failed. Try another topic.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const analysis = session.analysis;

  return (
    <div className="page">
      <StepIndicator current="analysis" />
      <header className="page-header">
        <h1>Problem analysis</h1>
        <p>
          Helper.AI identifies what you asked for, then plans a{" "}
          {session.targetMinutes}-minute video that stays on that craft or
          failure — nothing else.
        </p>
      </header>

      {loading && (
        <div className="panel">
          <p className="badge">Vision + topic pipeline</p>
          <motion.p
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            style={{ margin: "0.75rem 0 0", color: "var(--mist-dim)" }}
          >
            Matching a focused outline and timing chapters to{" "}
            {session.targetMinutes} minutes…
          </motion.p>
        </div>
      )}

      {error && (
        <div className="panel">
          <p role="alert" style={{ color: "var(--coral)", margin: 0 }}>
            {error}
          </p>
          <div className="actions-row">
            <Link to="/create" className="btn btn-ghost">
              Back
            </Link>
          </div>
        </div>
      )}

      {!loading && analysis && (
        <div className="analysis-grid">
          <div className="panel">
            {session.imageDataUrl && (
              <div className="preview-frame" style={{ marginBottom: "1rem" }}>
                <img src={session.imageDataUrl} alt="Reference" />
              </div>
            )}
            <p className="badge">{analysis.category}</p>
            <h2 className="problem-title">{analysis.title}</h2>
            <p style={{ margin: 0, color: "var(--mist-dim)", lineHeight: 1.55 }}>
              {analysis.summary}
            </p>
            <div style={{ marginTop: "1rem" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "0.85rem",
                  color: "var(--mist-dim)",
                }}
              >
                <span>Confidence</span>
                <span>{Math.round(analysis.confidence * 100)}%</span>
              </div>
              <div className="confidence">
                <span style={{ width: `${analysis.confidence * 100}%` }} />
              </div>
            </div>
            <div className="tag-row">
              {analysis.tags.map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
            </div>
            <p className="tier-note" style={{ marginTop: "1rem" }}>
              Planned runtime:{" "}
              <strong>
                {analysis.targetMinutes} min ({formatClock(analysis.totalSec)})
              </strong>{" "}
              · free range 1–20 min
            </p>
          </div>

          <div className="panel">
            <p className="badge">Timed chapters</p>
            <h3
              style={{
                fontFamily: "var(--font-display)",
                margin: "0.35rem 0 1rem",
                fontSize: "1.3rem",
              }}
            >
              {analysis.chapters.length} chapters · full {analysis.targetMinutes}
              -min arc
            </h3>
            <ol className="chapter-list">
              {analysis.chapters.map((ch) => (
                <li key={ch.id}>
                  <span className="chapter-time">{formatClock(ch.startSec)}</span>
                  <div>
                    <strong style={{ display: "block", marginBottom: 2 }}>
                      {ch.title}
                    </strong>
                    <span style={{ color: "var(--mist-dim)", fontSize: "0.88rem" }}>
                      {ch.beats.length} narration beats · {formatClock(ch.durationSec)}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
            <div className="actions-row">
              <Link to="/video" className="btn btn-primary">
                Generate {analysis.targetMinutes}-min video
              </Link>
              <Link to="/create" className="btn btn-ghost">
                Change brief
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
