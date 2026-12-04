import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Captions,
  Maximize,
  Minimize,
  MonitorSmartphone,
  Pause,
  Play,
  Settings2,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { ProblemAnalysis } from "../lib/types";
import { chapterAt, formatClock } from "../lib/mockPipeline";
import {
  cookingActionLabel,
  cookingActionSrc,
  frameAt,
  framePoolFor,
  promptSalt,
  studioBackground,
  uniquePool,
  usesCookingActionVideo,
} from "../lib/demoFrames";
import {
  humanVoiceLabel,
  resetSessionGender,
  speakHuman,
  stopHumanVoice,
} from "../lib/humanVoice";
import {
  LANGUAGE_OPTIONS,
  savePrefs,
  type VoiceGender,
  type VoiceLanguage,
} from "../lib/userPrefs";

type Props = {
  analysis: ProblemAnalysis;
  initialCaptions?: boolean;
  initialGender?: VoiceGender;
  initialLanguage?: VoiceLanguage;
};

export function LongFormPlayer({
  analysis,
  initialCaptions = false,
  initialGender,
  initialLanguage,
}: Props) {
  const {
    chapters,
    totalSec,
    targetMinutes,
    topicMode,
    category,
    title,
    craftType,
  } = analysis;
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [voiceOn, setVoiceOn] = useState(true);
  const [captionsOn, setCaptionsOn] = useState(initialCaptions);
  const [gender, setGender] = useState<VoiceGender>(
    initialGender ?? analysis.voiceGender,
  );
  const [language, setLanguage] = useState<VoiceLanguage>(
    initialLanguage ?? analysis.voiceLanguage,
  );
  const [fullscreen, setFullscreen] = useState(false);
  const [chromeVisible, setChromeVisible] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [started, setStarted] = useState(false);
  const [cutTick, setCutTick] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastTs = useRef<number | null>(null);
  const raf = useRef<number | null>(null);
  const lastBeatKey = useRef<string>("");
  const hideTimer = useRef<number | null>(null);

  const pos = chapterAt(chapters, elapsed);
  const pct = totalSec ? (elapsed / totalSec) * 100 : 0;
  const salt = useMemo(() => promptSalt(title + category), [title, category]);
  const pool = useMemo(
    () =>
      uniquePool(
        framePoolFor(topicMode, category, title, craftType),
        salt,
      ),
    [topicMode, category, title, craftType, salt],
  );
  const frame = frameAt(pool, pos.index, pos.beatIndex + cutTick, salt);
  const bg = studioBackground(topicMode, craftType, title);
  const cookingVideo = usesCookingActionVideo(craftType, title);
  const actionSrc = cookingActionSrc(title);
  // Alternate action video with face stills so faces stay visible + motion unique
  const showActionClip = cookingVideo && cutTick % 2 === 1;
  const actionChip = cookingActionLabel(
    pos.chapter.title,
    pos.beat.annotation,
    title,
  );

  useEffect(() => {
    resetSessionGender();
    return () => stopHumanVoice();
  }, []);

  useEffect(() => {
    const onFs = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  // Cooking: keep motion alive with timed still cuts + looping action video
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setCutTick((t) => t + 1), 2200);
    return () => window.clearInterval(id);
  }, [playing]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !cookingVideo) return;
    v.src = actionSrc;
    v.load();
    if (playing && showActionClip) {
      void v.play().catch(() => undefined);
    } else {
      v.pause();
    }
  }, [playing, cookingVideo, actionSrc, showActionClip]);

  useEffect(() => {
    if (!playing) {
      lastTs.current = null;
      return;
    }
    const tick = (ts: number) => {
      if (lastTs.current == null) lastTs.current = ts;
      const delta = (ts - lastTs.current) / 1000;
      lastTs.current = ts;
      setElapsed((prev) => {
        const next = Math.min(totalSec, prev + delta);
        if (next >= totalSec) {
          setPlaying(false);
          stopHumanVoice();
        }
        return next;
      });
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [playing, totalSec]);

  useEffect(() => {
    const key = `${pos.chapter.id}:${pos.beatIndex}`;
    if (!playing || !voiceOn) return;
    if (key === lastBeatKey.current) return;
    lastBeatKey.current = key;
    void speakHuman(pos.beat.text, { gender, language });
  }, [playing, voiceOn, pos.chapter.id, pos.beatIndex, pos.beat.text, gender, language]);

  const bumpChrome = () => {
    setChromeVisible(true);
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      if (playing) setChromeVisible(false);
    }, 2600);
  };

  useEffect(() => {
    if (!playing) setChromeVisible(true);
    else bumpChrome();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  const seek = (ratio: number) => {
    const next = Math.max(0, Math.min(totalSec, ratio * totalSec));
    setElapsed(next);
    lastBeatKey.current = "";
    stopHumanVoice();
  };

  const jumpChapter = (dir: -1 | 1) => {
    const nextIdx = Math.max(0, Math.min(chapters.length - 1, pos.index + dir));
    setElapsed(chapters[nextIdx].startSec);
    lastBeatKey.current = "";
    stopHumanVoice();
  };

  const toggleFullscreen = async () => {
    const el = rootRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      await el.requestFullscreen?.();
    } else {
      await document.exitFullscreen?.();
    }
  };

  const togglePlay = () => {
    setStarted(true);
    if (elapsed >= totalSec) {
      setElapsed(0);
      lastBeatKey.current = "";
      resetSessionGender();
    }
    setPlaying((p) => {
      if (p) stopHumanVoice();
      return !p;
    });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === " " || e.key === "k" || e.key === "K") {
        e.preventDefault();
        togglePlay();
      }
      if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        void toggleFullscreen();
      }
      if (e.key === "m" || e.key === "M") {
        setVoiceOn((v) => {
          if (v) stopHumanVoice();
          return !v;
        });
      }
      if (e.key === "c" || e.key === "C") {
        setCaptionsOn((c) => {
          const next = !c;
          savePrefs({ captionsOn: next });
          return next;
        });
      }
      if (e.key === "ArrowRight") seek((elapsed + 5) / totalSec);
      if (e.key === "ArrowLeft") seek((elapsed - 5) / totalSec);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed, totalSec, playing]);

  return (
    <div
      ref={rootRef}
      className={`theater${fullscreen ? " is-fullscreen" : ""}${chromeVisible ? "" : " chrome-hidden"}${started ? " has-started" : " prestart"}`}
      role="region"
      aria-label="How-to video player"
      onMouseMove={bumpChrome}
      onClick={bumpChrome}
    >
      <div className="theater-stage" style={{ backgroundImage: `url(${bg})` }}>
        {cookingVideo && (
          <video
            ref={videoRef}
            className={`theater-action-video${showActionClip ? " is-on" : " is-off"}`}
            src={actionSrc}
            muted
            loop
            playsInline
            poster={frame}
          />
        )}
        <AnimatePresence mode="wait">
          {(!cookingVideo || !showActionClip) && (
            <motion.img
              key={`${frame}-${cutTick}`}
              className={`theater-frame mode-${topicMode}${cookingVideo ? " face-forward" : ""}`}
              src={frame}
              alt=""
              initial={{ opacity: 0.35, scale: 1.04 }}
              animate={{
                opacity: 1,
                scale: playing ? 1.06 : 1,
                x: playing ? [0, -5, 4, 0] : 0,
                y: playing ? [0, 3, -3, 0] : 0,
              }}
              exit={{ opacity: 0 }}
              transition={{
                opacity: { duration: 0.35 },
                scale: {
                  duration: 2.0,
                  repeat: playing ? Infinity : 0,
                  repeatType: "mirror",
                },
                x: { duration: 2.8, repeat: playing ? Infinity : 0, ease: "easeInOut" },
                y: { duration: 2.4, repeat: playing ? Infinity : 0, ease: "easeInOut" },
              }}
              draggable={false}
            />
          )}
        </AnimatePresence>

        {(cookingVideo || craftType === "cooking") && (
          <div className="action-chip" aria-live="polite">
            {actionChip}
          </div>
        )}

        {!started && (
          <button
            type="button"
            className="big-play"
            onClick={(e) => {
              e.stopPropagation();
              togglePlay();
            }}
          >
            <Play size={36} fill="currentColor" />
            <span>
              Play · {targetMinutes} min · {humanVoiceLabel(gender, language)}
            </span>
          </button>
        )}

        {captionsOn && (
          <div className="caption-bar" aria-live="polite">
            {pos.beat.text}
          </div>
        )}

        <div className={`theater-chrome${chromeVisible && started ? " show" : ""}`}>
          <div className="theater-top">
            <div>
              <p className="badge">{pos.chapter.visualHint}</p>
              <h3>{pos.chapter.title}</h3>
            </div>
            <div className="theater-top-actions">
              <Link
                to="/assist"
                className="fs-btn take-control-btn"
                onClick={(e) => e.stopPropagation()}
                title="Screen Helper"
              >
                <MonitorSmartphone size={16} />
                <span>Take Control</span>
              </Link>
              <button
                type="button"
                className="fs-btn"
                onClick={() => void toggleFullscreen()}
                aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
                title="Fullscreen (F)"
              >
                {fullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
                <span>{fullscreen ? "Exit" : "Fullscreen"}</span>
              </button>
            </div>
          </div>

          <div className="player-controls">
            <div
              className="progress-track"
              role="slider"
              tabIndex={0}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(pct)}
              aria-label="Playback position"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                seek((e.clientX - rect.left) / rect.width);
              }}
            >
              <span style={{ width: `${pct}%` }} />
            </div>
            <div className="control-bar">
              <div className="left">
                <button type="button" aria-label="Previous chapter" onClick={() => jumpChapter(-1)}>
                  <SkipBack size={18} />
                </button>
                <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={togglePlay}>
                  {playing ? <Pause size={22} /> : <Play size={22} />}
                </button>
                <button type="button" aria-label="Next chapter" onClick={() => jumpChapter(1)}>
                  <SkipForward size={18} />
                </button>
                <button
                  type="button"
                  className={`voice-pill${voiceOn ? "" : " off"}`}
                  onClick={() => {
                    setVoiceOn((v) => {
                      if (v) stopHumanVoice();
                      return !v;
                    });
                  }}
                  aria-pressed={voiceOn}
                >
                  {voiceOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
                  {voiceOn ? " Human voice" : " Muted"}
                </button>
                <button
                  type="button"
                  className={`voice-pill${captionsOn ? "" : " off"}`}
                  onClick={() => {
                    setCaptionsOn((c) => {
                      const next = !c;
                      savePrefs({ captionsOn: next });
                      return next;
                    });
                  }}
                  aria-pressed={captionsOn}
                  title="Captions (C)"
                >
                  <Captions size={14} />
                  {captionsOn ? " CC on" : " CC off"}
                </button>
              </div>
              <div className="right-controls">
                <span className="timeline-meta">
                  {formatClock(elapsed)} / {formatClock(totalSec)}
                </span>
                <button
                  type="button"
                  className="fs-btn compact"
                  onClick={() => setSettingsOpen((s) => !s)}
                  aria-expanded={settingsOpen}
                >
                  <Settings2 size={16} />
                </button>
                <button
                  type="button"
                  className="fs-btn"
                  onClick={() => void toggleFullscreen()}
                  title="Fullscreen (F)"
                >
                  {fullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
                  <span className="fs-label">Fullscreen</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {settingsOpen && (
          <div className="theater-settings">
            <p className="badge">Playback</p>
            <label>
              Voice
              <select
                value={gender}
                onChange={(e) => {
                  const g = e.target.value as VoiceGender;
                  setGender(g);
                  resetSessionGender();
                  lastBeatKey.current = "";
                  savePrefs({ voiceGender: g });
                }}
              >
                <option value="female">Female (neural)</option>
                <option value="male">Male (neural)</option>
                <option value="random">Random (neural)</option>
              </select>
            </label>
            <label>
              Language
              <select
                value={language}
                onChange={(e) => {
                  const l = e.target.value as VoiceLanguage;
                  setLanguage(l);
                  lastBeatKey.current = "";
                  savePrefs({ voiceLanguage: l });
                }}
              >
                {LANGUAGE_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <p className="hint">
              Neural human voice only — no robot TTS. Shortcuts: Space · F · C · M
            </p>
          </div>
        )}
      </div>
      <p className="tier-note">
        Photoreal how-to · {humanVoiceLabel(gender, language)} · captions{" "}
        {captionsOn ? "on" : "off"} · press <kbd>F</kbd> for fullscreen
      </p>
    </div>
  );
}
