import type { VoiceGender, VoiceLanguage } from "./userPrefs";
import { resolveGender } from "./userPrefs";
import { setHumanOwnsSpeaker, speak as speakBrowser, stopSpeaking } from "./speech";

export type SpeakOpts = {
  gender: VoiceGender;
  language: VoiceLanguage;
  onEnd?: () => void;
};

type VoiceMap = Record<VoiceLanguage, { female: string; male: string }>;

/** Edge Neural voices — real human-sounding neural TTS only */
export const EDGE_VOICES: VoiceMap = {
  "en-US": { female: "en-US-AvaNeural", male: "en-US-AndrewNeural" },
  "en-GB": { female: "en-GB-SoniaNeural", male: "en-GB-RyanNeural" },
  "en-AU": { female: "en-AU-NatashaNeural", male: "en-AU-WilliamNeural" },
  "es-ES": { female: "es-ES-ElviraNeural", male: "es-ES-AlvaroNeural" },
  "es-MX": { female: "es-MX-DaliaNeural", male: "es-MX-JorgeNeural" },
  "fr-FR": { female: "fr-FR-DeniseNeural", male: "fr-FR-HenriNeural" },
  "de-DE": { female: "de-DE-KatjaNeural", male: "de-DE-ConradNeural" },
  "it-IT": { female: "it-IT-ElsaNeural", male: "it-IT-DiegoNeural" },
  "pt-BR": { female: "pt-BR-FranciscaNeural", male: "pt-BR-AntonioNeural" },
  "pt-PT": { female: "pt-PT-RaquelNeural", male: "pt-PT-DuarteNeural" },
  "ja-JP": { female: "ja-JP-NanamiNeural", male: "ja-JP-KeitaNeural" },
  "ko-KR": { female: "ko-KR-SunHiNeural", male: "ko-KR-InJoonNeural" },
  "zh-CN": { female: "zh-CN-XiaoxiaoNeural", male: "zh-CN-YunxiNeural" },
  "hi-IN": { female: "hi-IN-SwaraNeural", male: "hi-IN-MadhurNeural" },
  "nl-NL": { female: "nl-NL-FennaNeural", male: "nl-NL-MaartenNeural" },
  "pl-PL": { female: "pl-PL-AgnieszkaNeural", male: "pl-PL-MarekNeural" },
  "sv-SE": { female: "sv-SE-SofieNeural", male: "sv-SE-MattiasNeural" },
  "tr-TR": { female: "tr-TR-EmelNeural", male: "tr-TR-AhmetNeural" },
};

let currentAudio: HTMLAudioElement | null = null;
let sessionGender: "male" | "female" | null = null;

export function resetSessionGender() {
  sessionGender = null;
}

export function sessionResolvedGender(g: VoiceGender): "male" | "female" {
  if (!sessionGender) sessionGender = resolveGender(g);
  return sessionGender;
}

export function edgeVoiceName(
  language: VoiceLanguage,
  gender: "male" | "female",
): string {
  const pair = EDGE_VOICES[language] ?? EDGE_VOICES["en-US"];
  return pair[gender];
}

export function stopHumanVoice() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.src = "";
    currentAudio = null;
  }
  setHumanOwnsSpeaker(false);
  stopSpeaking();
}

async function fetchNeuralClip(
  text: string,
  voice: string,
): Promise<string | null> {
  try {
    const res = await fetch("/__voice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, voice }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { url?: string };
    return data.url ?? null;
  } catch {
    return null;
  }
}

function playUrl(url: string, onEnd?: () => void) {
  stopHumanVoice();
  setHumanOwnsSpeaker(true);
  const audio = new Audio(url);
  currentAudio = audio;
  audio.onended = () => {
    if (currentAudio === audio) currentAudio = null;
    setHumanOwnsSpeaker(false);
    onEnd?.();
  };
  audio.onerror = () => {
    setHumanOwnsSpeaker(false);
    onEnd?.();
  };
  void audio.play().catch(() => {
    setHumanOwnsSpeaker(false);
    onEnd?.();
  });
}

/**
 * Prefer Edge neural via /__voice (local Vite). On published hosting that
 * endpoint is missing — fall back to the best available browser voice so
 * playback is never silent.
 */
export async function speakHuman(text: string, opts: SpeakOpts) {
  const gender = sessionResolvedGender(opts.gender);
  const voice = edgeVoiceName(opts.language, gender);

  stopSpeaking();
  setHumanOwnsSpeaker(true);

  const url = await fetchNeuralClip(text, voice);
  if (url) {
    playUrl(url, opts.onEnd);
    return;
  }

  // Last resort: audible browser voice (published builds have no /__voice).
  setHumanOwnsSpeaker(false);
  speakBrowser(text, {
    gender,
    lang: opts.language,
    rate: 0.94,
    onEnd: opts.onEnd,
  });
}

export function humanVoiceLabel(
  gender: VoiceGender,
  language: VoiceLanguage,
): string {
  const g =
    gender === "random" ? "Random" : gender === "male" ? "Male" : "Female";
  const lang = language.split("-")[0].toUpperCase();
  return `Human · ${g} · ${lang}`;
}
