import { craftTypeById, type CraftTypeId } from "./craftTypes";

export type TopicMode = "craft" | "human-demo" | "internet" | "tech";

export function topicModeFor(
  craftType: CraftTypeId,
  topic: string,
): TopicMode {
  const ct = craftTypeById(craftType);
  if (ct.visualMode === "hands") return "craft";
  if (ct.visualMode === "internet") return "internet";
  if (ct.visualMode === "tech") return "tech";
  // Type-lock: cooking craft always human-demo kitchen; first-aid stays medical.
  if (craftType === "cooking") return "human-demo";
  if (craftType === "first-aid") return "human-demo";
  // human-demo: prefer person when topic needs demonstrator
  if (/cpr|first\s*aid|cook|chef|bake|cookie|pasta|demo|stretch|yoga|workout|dance/i.test(topic)) {
    return "human-demo";
  }
  if (ct.id === "custom" && /fold|origami|paper|craft|knit|sew/i.test(topic)) {
    return "craft";
  }
  return ct.visualMode === "human-demo" ? "human-demo" : "craft";
}
