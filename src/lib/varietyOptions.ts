import type { CraftTypeId } from "./craftTypes";

/** Within-topic subtypes only — never cross-craft (no CPR under cooking, etc.). */
export type VarietyOption = {
  id: string;
  label: string;
  blurb: string;
  /** Appended into the locked topic string for unique scripts/visuals */
  topicHint: string;
  /** Optional family tag for cooking: pasta | baking | other */
  family?: "pasta" | "baking" | "other";
};

const COOKING_PASTA: VarietyOption[] = [
  {
    id: "pasta-spaghetti",
    label: "Spaghetti",
    blurb: "Long strands · boil → sauce → toss",
    topicHint: "spaghetti pasta with tomato sauce",
    family: "pasta",
  },
  {
    id: "pasta-penne",
    label: "Penne",
    blurb: "Tube pasta · al dente · toss in pan",
    topicHint: "penne pasta simmered in skillet sauce",
    family: "pasta",
  },
  {
    id: "pasta-fettuccine",
    label: "Fettuccine",
    blurb: "Wide ribbons · cream or oil finish",
    topicHint: "fettuccine pasta with cream sauce",
    family: "pasta",
  },
  {
    id: "pasta-macaroni",
    label: "Macaroni",
    blurb: "Elbows · cheese sauce bake option",
    topicHint: "macaroni pasta with cheese sauce",
    family: "pasta",
  },
];

const COOKING_BAKING: VarietyOption[] = [
  {
    id: "bake-choc-chip",
    label: "Chocolate chip cookies",
    blurb: "Cream butter · scoop · bake golden",
    topicHint: "baking chocolate chip cookies from scratch",
    family: "baking",
  },
  {
    id: "bake-sugar",
    label: "Sugar cookies",
    blurb: "Roll · cut · bake · cool",
    topicHint: "baking classic sugar cookies",
    family: "baking",
  },
  {
    id: "bake-oatmeal",
    label: "Oatmeal cookies",
    blurb: "Oats · mix · scoop · bake",
    topicHint: "baking oatmeal cookies",
    family: "baking",
  },
  {
    id: "bake-brownies",
    label: "Brownies",
    blurb: "Melt · mix · bake squares",
    topicHint: "baking chocolate brownies",
    family: "baking",
  },
];

export const VARIETY_BY_CRAFT: Partial<Record<CraftTypeId, VarietyOption[]>> = {
  cooking: [
    ...COOKING_PASTA,
    ...COOKING_BAKING,
    {
      id: "cook-custom",
      label: "Custom kitchen topic",
      blurb: "Use your freeform prompt as written",
      topicHint: "",
      family: "other",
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

export function cookingFamilyFromTopic(
  topic: string,
): "pasta" | "baking" | "other" {
  const t = topic.toLowerCase();
  if (
    /cookie|bake|baking|brownie|dough|oven|pastry|muffin|cupcake|flour|sugar\s*cookie/i.test(
      t,
    )
  ) {
    return "baking";
  }
  if (
    /pasta|spaghetti|penne|fettuccine|macaroni|noodle|lasagna|ravioli|al\s*dente/i.test(
      t,
    )
  ) {
    return "pasta";
  }
  return "other";
}

/** Filter varieties by craft + freeform topic (cookies → baking only, etc.). */
export function varietiesFor(
  craft: CraftTypeId,
  topic = "",
): VarietyOption[] {
  const all = VARIETY_BY_CRAFT[craft] ?? VARIETY_BY_CRAFT.custom ?? [];
  if (craft !== "cooking") return all;

  const family = cookingFamilyFromTopic(topic);
  if (family === "baking") {
    return [
      ...COOKING_BAKING,
      {
        id: "cook-custom",
        label: "Custom baking topic",
        blurb: "Keep your freeform baking prompt",
        topicHint: "",
        family: "baking",
      },
    ];
  }
  if (family === "pasta") {
    return [
      ...COOKING_PASTA,
      {
        id: "cook-custom",
        label: "Custom pasta topic",
        blurb: "Keep your freeform pasta prompt",
        topicHint: "",
        family: "pasta",
      },
    ];
  }
  // Ambiguous cooking prompt: show both families, custom last
  return all;
}

export function lockTopicWithVariety(
  baseTopic: string,
  craft: CraftTypeId,
  variety: VarietyOption | null,
): string {
  const base = baseTopic.trim();
  const hint = variety?.topicHint?.trim() ?? "";
  if (!hint) return base || craft;
  if (!base) return hint;
  if (base.toLowerCase().includes(hint.toLowerCase().slice(0, 12))) return base;
  return `${base} — focusing on ${hint}`;
}
