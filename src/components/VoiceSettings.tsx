import {
  LANGUAGE_OPTIONS,
  type VoiceGender,
  type VoiceLanguage,
} from "../lib/userPrefs";

type Props = {
  gender: VoiceGender;
  language: VoiceLanguage;
  captionsOn: boolean;
  onGender: (g: VoiceGender) => void;
  onLanguage: (l: VoiceLanguage) => void;
  onCaptions: (on: boolean) => void;
};

export function VoiceSettings({
  gender,
  language,
  captionsOn,
  onGender,
  onLanguage,
  onCaptions,
}: Props) {
  return (
    <div className="voice-settings">
      <div className="field" style={{ marginTop: 0 }}>
        <label>Human voice</label>
        <div className="chip-row" role="radiogroup" aria-label="Voice gender">
          {(
            [
              ["female", "Female"],
              ["male", "Male"],
              ["random", "Random"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={gender === id}
              className={`chip${gender === id ? " selected" : ""}`}
              onClick={() => onGender(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="hint">Real neural voice — not a robot. Random picks male or female.</p>
      </div>

      <div className="field">
        <label htmlFor="voice-lang">Language</label>
        <select
          id="voice-lang"
          value={language}
          onChange={(e) => onLanguage(e.target.value as VoiceLanguage)}
        >
          {LANGUAGE_OPTIONS.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label className="toggle-row">
          <input
            type="checkbox"
            checked={captionsOn}
            onChange={(e) => onCaptions(e.target.checked)}
          />
          <span>Captions (off by default)</span>
        </label>
        <p className="hint">No on-screen CC unless you turn this on.</p>
      </div>
    </div>
  );
}
