import type { CraftTypeId } from "./craftTypes";
import type { TopicMode } from "./topicMode";
import { cookingFamilyFromTopic } from "./varietyOptions";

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

/** Pasta / stove cooking — faces first, then action plates. */
const COOKING_PASTA = [
  "/guide/demo-chef-face-female.jpg",
  "/guide/demo-chef-face-male.jpg",
  "/guide/demo-cooking-instructor.jpg",
  "/guide/demo-cooking-stove.jpg",
  "/guide/pasta/chef-stir.jpg",
  "/guide/pasta/spaghetti-plate.jpg",
  "/guide/pasta/pasta-bowl.jpg",
  "/guide/pasta/noodles-dish.jpg",
  "/guide/pasta/boil-pot.jpg",
  "/guide/step-cooking-1.jpg",
  "/guide/step-cooking-2.jpg",
];

/** Baking / cookies — faces + dough + trays (never pasta plates). */
const COOKING_BAKING = [
  "/guide/baking/baker-face.jpg",
  "/guide/demo-chef-face-female.jpg",
  "/guide/baking/hands-dough.jpg",
  "/guide/baking/cookies-tray.jpg",
  "/guide/baking/cookies-close.jpg",
  "/guide/baking/cupcakes-decorate.jpg",
  "/guide/demo-cooking-stove.jpg",
];

const COOKING_GENERIC = [
  "/guide/demo-chef-face-male.jpg",
  "/guide/demo-chef-face-female.jpg",
  "/guide/demo-cooking-instructor.jpg",
  "/guide/demo-cooking-stove.jpg",
  "/guide/step-cooking-1.jpg",
  "/guide/step-cooking-2.jpg",
  "/guide/step-cooking-3.jpg",
];

const TECH = ["/guide/tech-browser.jpg", "/guide/ipad-notes-stage.jpg"];
const INTERNET = ["/guide/ipad-notes-stage.jpg", "/guide/tech-browser.jpg"];

export const PASTA_ACTION_VIDEO = "/guide/pasta-action.webm";
export const BAKING_ACTION_VIDEO = "/guide/baking-action.webm";
export const CRAFT_ACTION_VIDEO = "/guide/craft-action.webm";
/** @deprecated prefer pasta/baking specific clips */
export const COOKING_ACTION_VIDEO = PASTA_ACTION_VIDEO;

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

function cookingPool(topic?: string): string[] {
  const family = cookingFamilyFromTopic(topic ?? "");
  if (family === "baking") return [...COOKING_BAKING];
  if (family === "pasta") return [...COOKING_PASTA];
  return [...COOKING_GENERIC];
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
    return cookingPool(topic);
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

  if (mode === "human-demo") {
    return [...COOKING_GENERIC.slice(0, 3), ...HANDS.slice(0, 2)];
  }
  return [...HANDS];
}

/** Rotate pool by prompt salt so every freeform topic gets a unique order. */
export function uniquePool(pool: string[], salt: number): string[] {
  if (pool.length < 2) return pool;
  const out = [...pool];
  const n = out.length;
  // deterministic shuffle
  let s = salt || 1;
  for (let i = n - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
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
    const family = cookingFamilyFromTopic(topic ?? "");
    if (family === "baking") return "/guide/baking/cookies-tray.jpg";
    if (family === "pasta") return "/guide/pasta/spaghetti-plate.jpg";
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

export function usesContinuousVideo(
  craftType?: CraftTypeId,
  topic?: string,
  mode?: TopicMode,
): boolean {
  if (usesCookingActionVideo(craftType, topic)) return true;
  if (
    craftType === "paper-star" ||
    craftType === "origami-ring" ||
    craftType === "flower" ||
    craftType === "paper-plane" ||
    mode === "craft"
  ) {
    return true;
  }
  return false;
}

/** One continuous clip per topic family — no still-jump slideshow. */
export function continuousActionSrc(
  craftType?: CraftTypeId,
  topic?: string,
  mode?: TopicMode,
): string {
  if (usesCookingActionVideo(craftType, topic)) {
    const family = cookingFamilyFromTopic(topic ?? "");
    if (family === "baking") return BAKING_ACTION_VIDEO;
    return PASTA_ACTION_VIDEO;
  }
  if (
    craftType === "paper-star" ||
    craftType === "origami-ring" ||
    craftType === "flower" ||
    craftType === "paper-plane" ||
    mode === "craft"
  ) {
    return CRAFT_ACTION_VIDEO;
  }
  return PASTA_ACTION_VIDEO;
}

/** @deprecated use continuousActionSrc */
export function cookingActionSrc(topic?: string): string {
  return continuousActionSrc("cooking", topic, "human-demo");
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
  topic?: string,
): string {
  const blob = `${chapterTitle} ${annotation} ${topic ?? ""}`.toLowerCase();
  if (/bake|oven|cookie|dough|scoop|tray|brownie/.test(blob)) return "BAKE";
  if (/boil|water|pot/.test(blob)) return "BOIL";
  if (/stir|toss|mix|cream/.test(blob)) return "STIR";
  if (/simmer|sauce|heat|pan|skillet/.test(blob)) return "SIMMER";
  if (/chop|cut|dice|board|mise/.test(blob)) return "CHOP";
  if (/plate|serve|garnish|finish|cool/.test(blob)) return "PLATE";
  const family = cookingFamilyFromTopic(topic ?? "");
  if (family === "baking") return "BAKE";
  return "COOK";
}
