/** Browser TTS fallback only — never when human neural audio owns the speaker. */

let currentUtterance: SpeechSynthesisUtterance | null = null;
let humanOwns = false;

export function setHumanOwnsSpeaker(owns: boolean) {
  humanOwns = owns;
  if (owns && canSpeak()) {
    window.speechSynthesis.cancel();
    currentUtterance = null;
  }
}

export function humanOwnsSpeaker() {
  return humanOwns;
}

export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function stopSpeaking() {
  if (!canSpeak()) return;
  window.speechSynthesis.cancel();
  currentUtterance = null;
}

export function speak(
  text: string,
  opts?: {
    rate?: number;
    lang?: string;
    gender?: "male" | "female";
    onEnd?: () => void;
  },
) {
  // Skip if neural audio currently owns the speaker (prevents echo).
  if (humanOwns) {
    opts?.onEnd?.();
    return;
  }
  if (!canSpeak() || !text.trim()) {
    opts?.onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = opts?.rate ?? 0.92;
  u.pitch = opts?.gender === "male" ? 0.95 : 1.02;
  u.lang = opts?.lang ?? "en-US";
  const voices = window.speechSynthesis.getVoices();
  const lang = opts?.lang ?? "en-US";
  const langBase = lang.slice(0, 2);
  const genderHint =
    opts?.gender === "male"
      ? /male|david|mark|guy|ryan|andrew|thomas|george|diego|henri|conrad|antonio|keita|injoon/i
      : /female|samantha|ava|sonia|jenny|aria|zira|elvira|dalia|denise|katja|elsa|francisca|nanami|sunhi|karen|moira/i;
  const preferred =
    voices.find(
      (v) =>
        v.lang.toLowerCase().startsWith(lang.toLowerCase()) &&
        /Google|Natural|Neural|Premium|Enhanced|Microsoft Ava|Microsoft Andrew|Samantha/i.test(
          v.name,
        ) &&
        genderHint.test(v.name),
    ) ||
    voices.find(
      (v) =>
        v.lang.toLowerCase().startsWith(lang.toLowerCase()) &&
        /Google|Natural|Neural|Premium|Enhanced/i.test(v.name),
    ) ||
    voices.find(
      (v) =>
        v.lang.toLowerCase().startsWith(langBase) && genderHint.test(v.name),
    ) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(lang.toLowerCase())) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(langBase));
  if (preferred) u.voice = preferred;
  u.onend = () => {
    if (currentUtterance === u) currentUtterance = null;
    opts?.onEnd?.();
  };
  currentUtterance = u;
  window.speechSynthesis.speak(u);
}

export function warmVoices() {
  if (!canSpeak()) return;
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };
}

export function humanoidVoiceNote() {
  return "Human neural voice (Edge/OpenAI). Browser TTS only if a clip is missing — never both.";
}
