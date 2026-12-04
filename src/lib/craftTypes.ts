export type CraftTypeId =
  | "paper-star"
  | "origami-ring"
  | "flower"
  | "paper-plane"
  | "cooking"
  | "first-aid"
  | "internet"
  | "tech-fix"
  | "custom";

export type CraftType = {
  id: CraftTypeId;
  label: string;
  blurb: string;
  keywords: RegExp;
  templatePrefer: string[];
  visualMode: "hands" | "human-demo" | "internet" | "tech";
};

export const CRAFT_TYPES: CraftType[] = [
  {
    id: "paper-star",
    label: "Transforming paper star",
    blurb: "Two-module origami star that flips to a frame",
    keywords: /paper\s*star|transforming\s*star|origami\s*star|shuriken|ninja\s*star/i,
    templatePrefer: ["paper-star"],
    visualMode: "hands",
  },
  {
    id: "origami-ring",
    label: "Modular origami ring",
    blurb: "Linked paper modules into a wearable ring",
    keywords: /origami\s*ring|modular\s*ring|paper\s*ring/i,
    templatePrefer: ["origami-ring"],
    visualMode: "hands",
  },
  {
    id: "flower",
    label: "Paper flower craft",
    blurb: "Petals, stem, and assembly for a paper bloom",
    keywords: /flower|petal|paper\s*rose|bouquet/i,
    templatePrefer: ["flower-craft"],
    visualMode: "hands",
  },
  {
    id: "paper-plane",
    label: "Paper airplane",
    blurb: "Distance dart folds and trim throws",
    keywords: /paper\s*plane|airplane|aeroplane/i,
    templatePrefer: ["paper-plane"],
    visualMode: "hands",
  },
  {
    id: "cooking",
    label: "Cooking basics",
    blurb: "Real kitchen demos — chop, simmer, plate",
    keywords: /cook|recipe|kitchen|pasta|chop|bake|cookie|fry|saute|meal|simmer|boil/i,
    templatePrefer: ["cooking-basics"],
    visualMode: "human-demo",
  },
  {
    id: "first-aid",
    label: "First aid / CPR demo",
    blurb: "Real instructor demos for emergency basics",
    keywords: /cpr|first\s*aid|heimlich|bandage|recovery\s*position|choking|aed/i,
    templatePrefer: ["first-aid"],
    visualMode: "human-demo",
  },
  {
    id: "internet",
    label: "Internet basics",
    blurb: "Browser, search, email — notes on an iPad stage",
    keywords: /internet|browser|search\s*engine|email|website|chrome|safari/i,
    templatePrefer: ["internet-basics"],
    visualMode: "internet",
  },
  {
    id: "tech-fix",
    label: "Tech fix",
    blurb: "Wi‑Fi, printer, and device troubleshooting",
    keywords: /wi-?fi|printer|dns|router|offline|device|troubleshoot/i,
    templatePrefer: ["wifi", "printer"],
    visualMode: "tech",
  },
  {
    id: "custom",
    label: "Custom how-to",
    blurb: "Any wholesome topic — we’ll lock the script to it",
    keywords: /.*/,
    templatePrefer: ["generic-howto"],
    visualMode: "human-demo",
  },
];

export function inferCraftType(topic: string): CraftTypeId {
  const blob = topic.trim();
  for (const c of CRAFT_TYPES) {
    if (c.id === "custom") continue;
    if (c.keywords.test(blob)) return c.id;
  }
  return "custom";
}

export function craftTypeById(id: CraftTypeId): CraftType {
  return CRAFT_TYPES.find((c) => c.id === id) ?? CRAFT_TYPES[CRAFT_TYPES.length - 1];
}
