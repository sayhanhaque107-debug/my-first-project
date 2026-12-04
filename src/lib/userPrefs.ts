export type VoiceGender = "male" | "female" | "random";
export type VoiceLanguage =
  | "en-US"
  | "en-GB"
  | "en-AU"
  | "es-ES"
  | "es-MX"
  | "fr-FR"
  | "de-DE"
  | "it-IT"
  | "pt-BR"
  | "pt-PT"
  | "ja-JP"
  | "ko-KR"
  | "zh-CN"
  | "hi-IN"
  | "nl-NL"
  | "pl-PL"
  | "sv-SE"
  | "tr-TR";

export type UserPrefs = {
  ageConfirmed: boolean;
  voiceGender: VoiceGender;
  voiceLanguage: VoiceLanguage;
  captionsOn: boolean;
  screenTermsAccepted: boolean;
};

const KEY = "helper.ai.prefs.v3";

const DEFAULTS: UserPrefs = {
  ageConfirmed: false,
  voiceGender: "female",
  voiceLanguage: "en-US",
  captionsOn: false,
  screenTermsAccepted: false,
};

export const LANGUAGE_OPTIONS: { id: VoiceLanguage; label: string }[] = [
  { id: "en-US", label: "English (US)" },
  { id: "en-GB", label: "English (UK)" },
  { id: "en-AU", label: "English (Australia)" },
  { id: "es-ES", label: "Español (España)" },
  { id: "es-MX", label: "Español (México)" },
  { id: "fr-FR", label: "Français" },
  { id: "de-DE", label: "Deutsch" },
  { id: "it-IT", label: "Italiano" },
  { id: "pt-BR", label: "Português (Brasil)" },
  { id: "pt-PT", label: "Português (Portugal)" },
  { id: "ja-JP", label: "日本語" },
  { id: "ko-KR", label: "한국어" },
  { id: "zh-CN", label: "中文 (简体)" },
  { id: "hi-IN", label: "हिन्दी" },
  { id: "nl-NL", label: "Nederlands" },
  { id: "pl-PL", label: "Polski" },
  { id: "sv-SE", label: "Svenska" },
  { id: "tr-TR", label: "Türkçe" },
];

export function loadPrefs(): UserPrefs {
  if (typeof window === "undefined") return { ...DEFAULTS };
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem("helper.ai.prefs.v2");
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw) as Partial<UserPrefs>;
    return {
      ...DEFAULTS,
      ...parsed,
      captionsOn: parsed.captionsOn ?? false,
      screenTermsAccepted: parsed.screenTermsAccepted ?? false,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export function savePrefs(patch: Partial<UserPrefs>): UserPrefs {
  const next = { ...loadPrefs(), ...patch };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

/** Resolve random to a concrete male/female for this session/video. */
export function resolveGender(g: VoiceGender): "male" | "female" {
  if (g === "random") return Math.random() < 0.5 ? "male" : "female";
  return g;
}
