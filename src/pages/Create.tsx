import { useCallback, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Clapperboard, ImagePlus } from "lucide-react";
import { StepIndicator } from "../components/StepIndicator";
import { VoiceSettings } from "../components/VoiceSettings";
import { CRAFT_TYPES, inferCraftType, type CraftTypeId } from "../lib/craftTypes";
import { checkContentSafety } from "../lib/contentSafety";
import { useSession } from "../lib/SessionContext";
import { VIDEO_DURATIONS, type VideoDurationMin } from "../lib/types";
import {
  loadPrefs,
  savePrefs,
  type VoiceGender,
  type VoiceLanguage,
} from "../lib/userPrefs";
import {
  lockTopicWithVariety,
  varietiesFor,
  type VarietyOption,
} from "../lib/varietyOptions";

const EXAMPLES = [
  "how to cook simple pasta",
  "how to bake chocolate chip cookies",
  "how to make a transforming paper star",
  "how to use the internet safely",
];

type Step = "brief" | "type" | "variety" | "voice";

export function Create() {
  const navigate = useNavigate();
  const session = useSession();
  const prefs = useMemo(() => loadPrefs(), []);
  const inputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<Step>("brief");
  const [preview, setPreview] = useState<string | null>(session.imageDataUrl);
  const [name, setName] = useState(session.imageName ?? "");
  const [topic, setTopic] = useState(session.topic || "");
  const [minutes, setMinutes] = useState<VideoDurationMin>(session.targetMinutes || 5);
  const [craftType, setCraftType] = useState<CraftTypeId>(
    session.craftType || "custom",
  );
  const [varietyId, setVarietyId] = useState<string | null>(null);
  const [gender, setGender] = useState<VoiceGender>(prefs.voiceGender);
  const [language, setLanguage] = useState<VoiceLanguage>(prefs.voiceLanguage);
  const [captionsOn, setCaptionsOn] = useState(prefs.captionsOn);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const varieties = useMemo(
    () => varietiesFor(craftType, topic),
    [craftType, topic],
  );
  const selectedVariety: VarietyOption | null =
    varieties.find((v) => v.id === varietyId) ?? varieties[0] ?? null;

  const readFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/") && !file.name.endsWith(".svg")) {
      setError("Please upload an image (PNG, JPG, WEBP, SVG).");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError("Keep images under 12MB.");
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(String(reader.result));
      setName(file.name);
    };
    reader.readAsDataURL(file);
  }, []);

  const goType = () => {
    if (!topic.trim() && !preview) {
      setError("Add a topic or a photo so we know what video to make.");
      return;
    }
    const safety = checkContentSafety(topic);
    if (!safety.ok) {
      setError(safety.reason);
      return;
    }
    setError(null);
    const inferred = inferCraftType(topic);
    setCraftType(inferred);
    setVarietyId(null);
    setStep("type");
  };

  const goVariety = () => {
    const opts = varietiesFor(craftType, topic);
    setVarietyId(opts[0]?.id ?? null);
    if (opts.length > 1) setStep("variety");
    else setStep("voice");
  };

  const submit = () => {
    const safety = checkContentSafety(topic);
    if (!safety.ok) {
      setError(safety.reason);
      setStep("brief");
      return;
    }
    const locked = lockTopicWithVariety(topic, craftType, selectedVariety);
    savePrefs({ voiceGender: gender, voiceLanguage: language, captionsOn });
    session.setBrief({
      imageDataUrl: preview,
      imageName: name || null,
      topic: locked,
      targetMinutes: minutes,
      craftType,
      voiceGender: gender,
      voiceLanguage: language,
      captionsOn,
      varietyId: selectedVariety?.id ?? null,
    });
    navigate("/analysis");
  };

  return (
    <div className="page create-page">
      <StepIndicator current="create" />
      <header className="page-header">
        <h1>Make a how-to video</h1>
        <p>
          Freeform prompt or pick a type. Variety stays inside that topic (pasta
          shapes, cookie types) — never mixes crafts.
        </p>
        <div className="wizard-tabs" role="tablist">
          {(
            [
              ["brief", "1 · Brief"],
              ["type", "2 · Type"],
              ["variety", "3 · Variety"],
              ["voice", "4 · Voice"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={step === id}
              className={step === id ? "active" : ""}
              onClick={() => {
                if (id === "brief") setStep("brief");
                else if (id === "type" && (topic.trim() || preview)) setStep("type");
                else if (id === "variety" && (topic.trim() || preview)) setStep("variety");
                else if (id === "voice" && (topic.trim() || preview)) setStep("voice");
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {step === "brief" && (
        <>
          <div className="panel">
            <div className="field" style={{ marginTop: 0 }}>
              <label htmlFor="topic">What should we teach? (freeform OK)</label>
              <textarea
                id="topic"
                rows={3}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. bake chocolate chip cookies, cook penne pasta, fold a paper star…"
              />
              <div className="examples">
                {EXAMPLES.map((ex) => (
                  <button key={ex} type="button" onClick={() => setTopic(ex)}>
                    {ex}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label>Length</label>
              <div className="duration-grid" role="radiogroup" aria-label="Video duration">
                {VIDEO_DURATIONS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={minutes === m}
                    className={`duration-option${minutes === m ? " selected" : ""}`}
                    onClick={() => setMinutes(m)}
                  >
                    <strong>{m} min</strong>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div
            className={`dropzone${dragging ? " dragging" : ""}${preview ? " has-preview" : ""}`}
            style={{ marginTop: "1.15rem" }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) readFile(file);
            }}
            onClick={() => inputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
            }}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/*,.svg"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) readFile(file);
              }}
            />
            {preview ? (
              <div className="preview-frame">
                <img src={preview} alt="Reference" />
              </div>
            ) : (
              <>
                <ImagePlus size={34} style={{ margin: "0 auto 0.85rem", opacity: 0.8 }} />
                <p style={{ margin: "0 0 0.3rem", fontWeight: 600 }}>
                  Optional photo
                </p>
                <p style={{ margin: 0, color: "var(--mist-dim)", fontSize: "0.9rem" }}>
                  Drop a reference — not required
                </p>
              </>
            )}
          </div>
        </>
      )}

      {step === "type" && (
        <div className="panel">
          <p className="badge">Locked type</p>
          <p className="hint" style={{ marginTop: 0 }}>
            Changing type swaps the whole family. Variety (next) stays inside this type.
          </p>
          <div className="type-grid">
            {CRAFT_TYPES.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`type-card${craftType === c.id ? " selected" : ""}`}
                onClick={() => {
                  setCraftType(c.id);
                  setVarietyId(null);
                }}
              >
                <strong>{c.label}</strong>
                <span>{c.blurb}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === "variety" && (
        <div className="panel">
          <p className="badge">Within-topic variety</p>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.35rem",
              margin: "0.4rem 0 0.55rem",
            }}
          >
            Pick a subtype for {CRAFT_TYPES.find((c) => c.id === craftType)?.label}
          </h2>
          <p style={{ color: "var(--mist-dim)", margin: "0 0 1rem", lineHeight: 1.5 }}>
            Same topic family only — e.g. cookie types under baking, pasta shapes under
            cooking. Never mixes first aid into kitchen how-tos.
          </p>
          <div className="type-grid">
            {varieties.map((v) => (
              <button
                key={v.id}
                type="button"
                className={`type-card${varietyId === v.id ? " selected" : ""}`}
                onClick={() => setVarietyId(v.id)}
              >
                <strong>{v.label}</strong>
                <span>{v.blurb}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === "voice" && (
        <div className="panel">
          <VoiceSettings
            gender={gender}
            language={language}
            captionsOn={captionsOn}
            onGender={setGender}
            onLanguage={setLanguage}
            onCaptions={setCaptionsOn}
          />
        </div>
      )}

      {error && (
        <p role="alert" className="error-banner">
          {error}
        </p>
      )}

      <div className="actions-row">
        {step === "brief" && (
          <button type="button" className="btn btn-primary" onClick={goType}>
            Next · pick type
          </button>
        )}
        {step === "type" && (
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setStep("brief")}>
              Back
            </button>
            <button type="button" className="btn btn-primary" onClick={goVariety}>
              Next · variety
            </button>
          </>
        )}
        {step === "variety" && (
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setStep("type")}>
              Back
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!varietyId && varieties.length > 0}
              onClick={() => setStep("voice")}
            >
              Next · voice
            </button>
          </>
        )}
        {step === "voice" && (
          <>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setStep(varieties.length > 1 ? "variety" : "type")}
            >
              Back
            </button>
            <button type="button" className="btn btn-primary" onClick={submit}>
              <Clapperboard size={18} />
              Generate {minutes}-min video
            </button>
          </>
        )}
        {preview && step === "brief" && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setPreview(null);
              setName("");
            }}
          >
            Clear photo
          </button>
        )}
      </div>
    </div>
  );
}
