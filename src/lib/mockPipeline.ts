import { selectTemplate } from "./contentLibrary";
import type { CraftTypeId } from "./craftTypes";
import { topicModeFor } from "./topicMode";
import type { VoiceGender, VoiceLanguage } from "./userPrefs";
import type {
  Beat,
  Chapter,
  ProblemAnalysis,
  VideoDurationMin,
} from "./types";

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function expandBeats(
  scriptLines: string[],
  annotations: string[],
  durationSec: number,
): Beat[] {
  const beats: Beat[] = [];
  const targetBeatSec = durationSec <= 90 ? 10 : durationSec <= 400 ? 14 : 18;
  const needed = Math.max(scriptLines.length, Math.ceil(durationSec / targetBeatSec));

  for (let i = 0; i < needed; i++) {
    const line = scriptLines[i % scriptLines.length];
    const extra =
      i >= scriptLines.length
        ? expandLine(line, Math.floor(i / scriptLines.length))
        : line;
    const annotation =
      annotations[i % annotations.length] ??
      annotations[annotations.length - 1] ??
      "Follow on-screen mark";
    beats.push({
      id: `b${i}`,
      text: extra,
      annotation,
      at: needed === 1 ? 0 : i / needed,
    });
  }
  return beats;
}

function expandLine(line: string, cycle: number): string {
  const pads = [
    " Slow down here and double-check alignment before you continue.",
    " Pause and compare both sides — symmetry matters more than speed.",
    " If anything feels loose, rewind one step and try again firmly.",
    " Keep your focus on the demonstrator’s hands and timing.",
    " Recheck the previous step, then proceed when it matches the guide.",
  ];
  return `${line}${pads[cycle % pads.length]}`;
}

function buildChapters(
  templateChapters: ReturnType<typeof selectTemplate>["chapters"],
  targetMinutes: VideoDurationMin,
): Chapter[] {
  const totalSec = targetMinutes * 60;
  const weightSum = templateChapters.reduce((s, c) => s + c.weight, 0);
  let cursor = 0;
  const chapters: Chapter[] = [];

  templateChapters.forEach((tc, index) => {
    const isLast = index === templateChapters.length - 1;
    const raw = (tc.weight / weightSum) * totalSec;
    const durationSec = isLast
      ? Math.max(8, totalSec - cursor)
      : Math.max(8, Math.round(raw));
    const beats = expandBeats(tc.scriptLines, tc.annotations, durationSec);
    chapters.push({
      id: tc.id,
      title: tc.title,
      visualHint: tc.visualHint,
      weight: tc.weight,
      scriptLines: tc.scriptLines,
      annotations: tc.annotations,
      durationSec,
      startSec: cursor,
      beats,
    });
    cursor += durationSec;
  });

  const sum = chapters.reduce((s, c) => s + c.durationSec, 0);
  if (chapters.length && sum !== totalSec) {
    chapters[chapters.length - 1].durationSec += totalSec - sum;
  }
  return chapters;
}

export async function analyzeProblem(opts: {
  topic: string;
  imageDataUrl: string | null;
  targetMinutes: VideoDurationMin;
  craftType: CraftTypeId;
  voiceGender: VoiceGender;
  voiceLanguage: VoiceLanguage;
}): Promise<ProblemAnalysis> {
  await delay(900 + Math.random() * 500);
  const template = selectTemplate(
    opts.topic,
    opts.imageDataUrl?.slice(0, 80) ?? "",
    opts.craftType,
  );
  const chapters = buildChapters(template.chapters, opts.targetMinutes);
  const totalSec = chapters.reduce((s, c) => s + c.durationSec, 0);
  const noteBoost = opts.topic.trim().length > 8;
  const mode = topicModeFor(opts.craftType, opts.topic);

  const topicClean = opts.topic.trim().replace(/^how to\s+/i, "");
  const title =
    template.id === "cooking-basics" && topicClean
      ? topicClean.match(/cookie|bake/i)
        ? `Baking: ${topicClean}`
        : topicClean.match(/pasta|spaghetti|penne|fettuccine|macaroni/i)
          ? `Cooking: ${topicClean}`
          : `Kitchen how-to: ${topicClean}`
      : template.id === "generic-howto" && topicClean
        ? `How to: ${topicClean}`
        : topicClean && template.id !== "generic-howto"
          ? `${template.title.replace(/ with a real kitchen demo$/i, "")} — ${topicClean.slice(0, 48)}`
          : template.title;

  return {
    id: `vid_${template.id}_${opts.craftType}_${opts.targetMinutes}m_${Date.now().toString(36)}`,
    title,
    summary: noteBoost
      ? `${template.summary} Type-locked to ${opts.craftType}. Request: “${opts.topic.trim().slice(0, 100)}${opts.topic.length > 100 ? "…" : ""}”.`
      : template.summary,
    confidence: Math.min(
      0.97,
      template.confidence + (noteBoost ? 0.02 : 0) + (opts.imageDataUrl ? 0.02 : 0),
    ),
    category: template.category,
    tags: template.tags,
    targetMinutes: opts.targetMinutes,
    chapters,
    totalSec,
    craftType: opts.craftType,
    topicMode: mode,
    voiceGender: opts.voiceGender,
    voiceLanguage: opts.voiceLanguage,
  };
}

export async function generateVideoPipeline(
  analysis: ProblemAnalysis,
  onProgress: (pct: number, label: string) => void,
): Promise<void> {
  const stages = [
    { pct: 12, label: "Locking your topic to a focused outline…" },
    { pct: 30, label: `Writing ${analysis.targetMinutes}-minute human narration…` },
    { pct: 52, label: "Cueing photoreal demo frames…" },
    { pct: 74, label: "Preparing neural human voice…" },
    { pct: 100, label: "Ready — press play" },
  ];
  for (const stage of stages) {
    await delay(320 + Math.random() * 280);
    onProgress(stage.pct, stage.label);
  }
}

export function formatClock(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h > 0) return `${h}:${m.toString().padStart(2, "0")}:${r.toString().padStart(2, "0")}`;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

export function chapterAt(
  chapters: Chapter[],
  elapsed: number,
): {
  chapter: Chapter;
  index: number;
  local: number;
  beat: Beat;
  beatIndex: number;
} {
  let idx = 0;
  for (let i = 0; i < chapters.length; i++) {
    const c = chapters[i];
    if (elapsed < c.startSec + c.durationSec) {
      idx = i;
      break;
    }
    idx = i;
  }
  const chapter = chapters[idx];
  const local = Math.max(0, elapsed - chapter.startSec);
  const ratio = chapter.durationSec ? local / chapter.durationSec : 0;
  let beatIndex = 0;
  for (let i = 0; i < chapter.beats.length; i++) {
    if (ratio >= chapter.beats[i].at) beatIndex = i;
  }
  return {
    chapter,
    index: idx,
    local,
    beat: chapter.beats[beatIndex],
    beatIndex,
  };
}
