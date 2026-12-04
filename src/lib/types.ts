import type { CraftTypeId } from "./craftTypes";
import type { VoiceGender, VoiceLanguage } from "./userPrefs";
import type { TopicMode } from "./topicMode";

export const VIDEO_DURATIONS = [1, 5, 10, 15, 20] as const;
export type VideoDurationMin = (typeof VIDEO_DURATIONS)[number];

export type Beat = {
  id: string;
  text: string;
  annotation: string;
  /** Offset within the chapter, 0–1 */
  at: number;
};

export type Chapter = {
  id: string;
  title: string;
  visualHint: string;
  /** Relative weight used to distribute selected duration */
  weight: number;
  /** Seed narration lines; expanded to fill chapter length */
  scriptLines: string[];
  annotations: string[];
  durationSec: number;
  startSec: number;
  beats: Beat[];
};

export type ProblemAnalysis = {
  id: string;
  title: string;
  summary: string;
  confidence: number;
  category: string;
  tags: string[];
  targetMinutes: VideoDurationMin;
  chapters: Chapter[];
  totalSec: number;
  craftType: CraftTypeId;
  topicMode: TopicMode;
  voiceGender: VoiceGender;
  voiceLanguage: VoiceLanguage;
};

export type SessionState = {
  imageDataUrl: string | null;
  imageName: string | null;
  topic: string;
  targetMinutes: VideoDurationMin;
  craftType: CraftTypeId;
  voiceGender: VoiceGender;
  voiceLanguage: VoiceLanguage;
  captionsOn: boolean;
  /** Within-topic subtype id (pasta shape, cookie type, etc.) */
  varietyId: string | null;
  analysis: ProblemAnalysis | null;
  videoReady: boolean;
};
