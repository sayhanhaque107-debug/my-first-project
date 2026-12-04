import type { CraftTypeId } from "./craftTypes";

/** Within-topic subtypes only — never cross-craft (no CPR under cooking, etc.). */
export type VarietyOption = {
  id: string;
  label: string;
  blurb: string;
  /** Appended into the locked topic string for unique scripts/visuals */
  topicHint: string;
};

export const VARIETY_BY_CRAFT: Partial<Record<CraftTypeId, VarietyOption[]>> = {
  cooking: [
    {
      id: "pasta-spaghetti",
      label: "Spaghetti",
      blurb: "Long strands · boil → sauce → toss",
      topicHint: "spaghetti pasta with tomato sauce",
    },
    {
      id: "pasta-penne",
      label: "Penne",
      blurb: "Tube pasta · al dente · toss in pan",
      topicHint: "penne pasta simmered in skillet sauce",
    },
    {
      id: "pasta-fettuccine",
      label: "Fettuccine",
      blurb: "Wide ribbons · cream or oil finish",
      topicHint: "fettuccine pasta with cream sauce",
    },
    {
      id: "pasta-macaroni",
      label: "Macaroni",
      blurb: "Elbows · cheese sauce bake option",
      topicHint: "macaroni pasta with cheese sauce",
    },
    {
      id: "bake-choc-chip",
      label: "Chocolate chip cookies",
      blurb: "Cream butter · scoop · bake golden",
      topicHint: "baking chocolate chip cookies from scratch",
    },
    {
      id: "bake-sugar",
      label: "Sugar cookies",
      blurb: "Roll · cut · bake · cool",
      topicHint: "baking classic sugar cookies",
    },
    {
      id: "bake-oatmeal",
      label: "Oatmeal cookies",
      blurb: "Oats · mix · scoop · bake",
      topicHint: "baking oatmeal cookies",
    },
    {
      id: "cook-custom",
      label: "Custom kitchen topic",
      blurb: "Use your freeform prompt as written",
      topicHint: "",
    },
  ],
  "paper-star": [
    {
      id: "star-classic",
      label: "Classic transform star",
      blurb: "Two modules · star ↔ frame",
      topicHint: "classic transforming paper star",
    },
    {
      id: "star-mini",
      label: "Mini desk star",
      blurb: "Smaller squares · sharper creases",
      topicHint: "mini transforming paper star",
    },
  ],
  "origami-ring": [
    {
      id: "ring-six",
      label: "6-module ring",
      blurb: "Snug everyday band",
      topicHint: "six-module modular origami ring",
    },
    {
      id: "ring-eight",
      label: "8-module ring",
      blurb: "Larger fit · more links",
      topicHint: "eight-module modular origami ring",
    },
  ],
  flower: [
    {
      id: "flower-rose",
      label: "Paper rose",
      blurb: "Spiral petals · stem",
      topicHint: "paper rose flower craft",
    },
    {
      id: "flower-daisy",
      label: "Paper daisy",
      blurb: "Flat petals · bright center",
      topicHint: "paper daisy flower craft",
    },
  ],
  "paper-plane": [
    {
      id: "plane-dart",
      label: "Distance dart",
      blurb: "Long glide folds",
      topicHint: "distance dart paper airplane",
    },
    {
      id: "plane-glider",
      label: "Wide glider",
      blurb: "Broad wings · soft landing",
      topicHint: "wide-wing paper airplane glider",
    },
  ],
  "first-aid": [
    {
      id: "aid-cpr",
      label: "CPR demo",
      blurb: "Compressions on a training mannequin",
      topicHint: "CPR compressions on a training mannequin",
    },
    {
      id: "aid-choking",
      label: "Choking response",
      blurb: "Heimlich overview (demo)",
      topicHint: "choking Heimlich maneuver training demo",
    },
    {
      id: "aid-bandage",
      label: "Basic bandage",
      blurb: "Clean · wrap · secure",
      topicHint: "basic first aid bandage wrap",
    },
  ],
  internet: [
    {
      id: "net-search",
      label: "Search well",
      blurb: "Queries · trustworthy results",
      topicHint: "how to search the internet safely",
    },
    {
      id: "net-email",
      label: "Email basics",
      blurb: "Compose · send · attachments",
      topicHint: "how to send email with attachments",
    },
  ],
  "tech-fix": [
    {
      id: "tech-wifi",
      label: "Wi‑Fi fix",
      blurb: "Router · reconnect · test",
      topicHint: "fix Wi-Fi connection step by step",
    },
    {
      id: "tech-gpu",
      label: "Graphics / drivers",
      blurb: "GPU driver update walkthrough",
      topicHint: "update graphics card drivers safely",
    },
    {
      id: "tech-printer",
      label: "Printer",
      blurb: "Queue · reconnect · test page",
      topicHint: "fix a printer that will not print",
    },
  ],
  custom: [
    {
      id: "custom-freeform",
      label: "Use my prompt",
      blurb: "Keep your freeform wording",
      topicHint: "",
    },
  ],
};

export function varietiesFor(craft: CraftTypeId): VarietyOption[] {
  return VARIETY_BY_CRAFT[craft] ?? VARIETY_BY_CRAFT.custom ?? [];
}

export function lockTopicWithVariety(
  baseTopic: string,
  craft: CraftTypeId,
  variety: VarietyOption | null,
): string {
  const base = baseTopic.trim();
  const hint = variety?.topicHint?.trim() ?? "";
  if (!hint) return base || craft;
  // Keep subtype inside the same topic family — never invent a cross-craft phrase.
  if (!base) return hint;
  if (base.toLowerCase().includes(hint.toLowerCase().slice(0, 12))) return base;
  return `${base} — focusing on ${hint}`;
}
