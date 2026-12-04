import type { CraftTypeId } from "./craftTypes";
import type { TopicMode } from "./topicMode";

const HANDS = [
  "/guide/step-hands-fold.jpg",
  "/guide/step-hands-modules.jpg",
  "/guide/demo-craft-hands.jpg",
  "/guide/gesture-fold.jpg",
  "/guide/gesture-press.jpg",
];

const FIRST_AID = [
  "/guide/demo-cpr-instructor.jpg",
  "/guide/demo-firstaid-male.jpg",
  "/guide/step-firstaid-1.jpg",
  "/guide/step-firstaid-2.jpg",
  "/guide/step-firstaid-3.jpg",
];

/** Kitchen ACTION stills only — never CPR / medical. */
const COOKING = [
  "/guide/demo-cooking-stove.jpg",
  "/guide/step-cooking-1.jpg",
  "/guide/step-cooking-2.jpg",
  "/guide/step-cooking-3.jpg",
  "/guide/demo-cooking-instructor.jpg",
];

const TECH = ["/guide/tech-browser.jpg", "/guide/ipad-notes-stage.jpg"];
const INTERNET = ["/guide/ipad-notes-stage.jpg", "/guide/tech-browser.jpg"];

export const COOKING_ACTION_VIDEO = "/guide/cooking-action.webm";

function isCookingTopic(blob: string, craftType?: CraftTypeId): boolean {
  if (craftType === "cooking") return true;
  return /cook|kitchen|recipe|pasta|chef|bake|cookie|fry|saute|chop|simmer|boil|meal/i.test(
    blob,
  );
}

function isFirstAidTopic(blob: string, craftType?: CraftTypeId): boolean {
  if (craftType === "first-aid") return true;
  return /cpr|first\s*aid|bandage|choking|aed|heimlich|mannequin|compressions?/i.test(
    blob,
  );
}

/**
 * Strict type-lock: cooking never gets first-aid frames (and vice versa).
 * Freeform topics still resolve via craftType + keyword blob.
 */
export function framePoolFor(
  mode: TopicMode,
  category?: string,
  topic?: string,
  craftType?: CraftTypeId,
): string[] {
  const blob = `${category ?? ""} ${topic ?? ""} ${craftType ?? ""}`;

  if (craftType === "cooking" || isCookingTopic(blob, craftType)) {
    return [...COOKING];
  }
  if (craftType === "first-aid" || (mode === "human-demo" && isFirstAidTopic(blob, craftType))) {
    return [...FIRST_AID];
  }
  if (craftType === "internet" || mode === "internet") return [...INTERNET];
  if (craftType === "tech-fix" || mode === "tech") return [...TECH];
  if (
    craftType === "paper-star" ||
    craftType === "origami-ring" ||
    craftType === "flower" ||
    craftType === "paper-plane" ||
    mode === "craft"
  ) {
    return [...HANDS];
  }

  // custom human-demo without medical/cooking cues: hands + kitchen, NEVER first-aid bleed
  if (mode === "human-demo") {
    return [...COOKING.slice(0, 2), ...HANDS.slice(0, 2)];
  }
  return [...HANDS];
}

export function frameAt(
  pool: string[],
  chapterIndex: number,
  beatIndex: number,
  uniqueSalt = 0,
): string {
  if (!pool.length) return "/guide/hands-studio-bg.jpg";
  const i = (chapterIndex * 3 + beatIndex + uniqueSalt) % pool.length;
  return pool[i];
}

/** Studio wash must match the locked craft — cooking ≠ CPR. */
export function studioBackground(
  mode: TopicMode,
  craftType?: CraftTypeId,
  topic?: string,
): string {
  const blob = `${topic ?? ""} ${craftType ?? ""}`;
  if (craftType === "cooking" || isCookingTopic(blob, craftType)) {
    return "/guide/demo-cooking-stove.jpg";
  }
  if (craftType === "first-aid" || isFirstAidTopic(blob, craftType)) {
    return "/guide/demo-cpr-instructor.jpg";
  }
  if (mode === "internet" || craftType === "internet") return "/guide/ipad-notes-stage.jpg";
  if (mode === "tech" || craftType === "tech-fix") return "/guide/tech-browser.jpg";
  if (mode === "human-demo") return "/guide/demo-cooking-stove.jpg";
  return "/guide/hands-studio-bg.jpg";
}

export function usesCookingActionVideo(craftType?: CraftTypeId, topic?: string): boolean {
  return isCookingTopic(`${topic ?? ""}`, craftType);
}

/** Stable per-prompt salt so freeform clips cycle uniquely. */
export function promptSalt(topic: string): number {
  let h = 0;
  for (let i = 0; i < topic.length; i++) h = (h * 31 + topic.charCodeAt(i)) >>> 0;
  return h % 97;
}

export function cookingActionLabel(
  chapterTitle: string,
  annotation: string,
): string {
  const blob = `${chapterTitle} ${annotation}`.toLowerCase();
  if (/boil|water|pot/.test(blob)) return "BOIL";
  if (/stir|toss|mix/.test(blob)) return "STIR";
  if (/simmer|sauce|heat|pan|skillet/.test(blob)) return "SIMMER";
  if (/chop|cut|dice|board|mise/.test(blob)) return "CHOP";
  if (/bake|oven|cookie/.test(blob)) return "BAKE";
  if (/plate|serve|garnish|finish/.test(blob)) return "PLATE";
  return "COOK";
}
