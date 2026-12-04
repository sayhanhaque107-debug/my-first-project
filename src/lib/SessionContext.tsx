import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CraftTypeId } from "./craftTypes";
import { loadPrefs } from "./userPrefs";
import type { VoiceGender, VoiceLanguage } from "./userPrefs";
import type { ProblemAnalysis, SessionState, VideoDurationMin } from "./types";

type SessionApi = SessionState & {
  setBrief: (opts: {
    imageDataUrl: string | null;
    imageName: string | null;
    topic: string;
    targetMinutes: VideoDurationMin;
    craftType: CraftTypeId;
    voiceGender: VoiceGender;
    voiceLanguage: VoiceLanguage;
    captionsOn: boolean;
    varietyId?: string | null;
  }) => void;
  setAnalysis: (analysis: ProblemAnalysis) => void;
  setVideoReady: (ready: boolean) => void;
  reset: () => void;
};

function initialState(): SessionState {
  const prefs = loadPrefs();
  return {
    imageDataUrl: null,
    imageName: null,
    topic: "",
    targetMinutes: 5,
    craftType: "custom",
    voiceGender: prefs.voiceGender,
    voiceLanguage: prefs.voiceLanguage,
    captionsOn: prefs.captionsOn,
    varietyId: null,
    analysis: null,
    videoReady: false,
  };
}

const SessionContext = createContext<SessionApi | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>(initialState);

  const api = useMemo<SessionApi>(
    () => ({
      ...state,
      setBrief: (opts) =>
        setState({
          imageDataUrl: opts.imageDataUrl,
          imageName: opts.imageName,
          topic: opts.topic,
          targetMinutes: opts.targetMinutes,
          craftType: opts.craftType,
          voiceGender: opts.voiceGender,
          voiceLanguage: opts.voiceLanguage,
          captionsOn: opts.captionsOn,
          varietyId: opts.varietyId ?? null,
          analysis: null,
          videoReady: false,
        }),
      setAnalysis: (analysis) =>
        setState((s) => ({ ...s, analysis, videoReady: false })),
      setVideoReady: (videoReady) => setState((s) => ({ ...s, videoReady })),
      reset: () => setState(initialState()),
    }),
    [state],
  );

  return (
    <SessionContext.Provider value={api}>{children}</SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within SessionProvider");
  return ctx;
}
