import type { CraftTypeId } from "./craftTypes";
import { craftTypeById } from "./craftTypes";

export type TemplateChapter = {
  id: string;
  title: string;
  visualHint: string;
  weight: number;
  scriptLines: string[];
  annotations: string[];
};

export type ContentTemplate = {
  id: string;
  title: string;
  summary: string;
  category: string;
  tags: string[];
  match: RegExp;
  confidence: number;
  chapters: TemplateChapter[];
};

export const TEMPLATES: ContentTemplate[] = [
  {
    id: "paper-star",
    title: "How to make a transforming paper star",
    summary:
      "A step-by-step origami transformable paper star from two modules — folds, lock, transform, and finishing tips for this craft only.",
    category: "Crafts & origami",
    tags: ["origami", "paper star", "transforming", "craft"],
    match:
      /paper\s*star|transforming\s*(ninja|star)|origami.*star|ninja\s*star|shuriken|fold.*star/i,
    confidence: 0.94,
    chapters: [
      {
        id: "prep",
        title: "Paper, size, and setup",
        visualHint: "Two squares · desk setup",
        weight: 1.2,
        scriptLines: [
          "You need two identical square sheets — kami or printer paper cut into squares works.",
          "For a crisp transform, aim for six to eight inch squares. Thinner paper transforms easier.",
          "Orient both sheets the same way, color-side down if your paper is two-toned.",
          "Clear a flat surface. Soft folds first, then crease firmly with a fingernail or bone folder.",
          "We will build two mirror modules, nest them, then lock the star so it can transform.",
        ],
        annotations: ["2 identical squares", "Color-side down", "Firm creases", "Mirror modules next"],
      },
      {
        id: "module-a",
        title: "Fold module A",
        visualHint: "Valley folds · rectangle",
        weight: 2.2,
        scriptLines: [
          "Take the first square. Fold in half horizontally, crease, and unfold.",
          "Fold in half vertically, crease, and unfold so you have a plus of center lines.",
          "Fold the top and bottom edges to the horizontal center line — a skinny rectangle.",
          "Flip the packet. Fold left and right ends in to meet at the middle.",
          "Unfold those end flaps. You should see square pockets forming at each end.",
          "Valley-fold the upper-left corner of the left flap down into a triangle point.",
          "Valley-fold the lower-right corner of the right flap up into a matching triangle.",
          "You now have module A: a band with opposite triangular tips.",
        ],
        annotations: ["Halve both ways", "Edges to center", "Ends to middle", "Opposite triangles"],
      },
      {
        id: "module-b",
        title: "Fold module B (mirror)",
        visualHint: "Mirror triangles",
        weight: 2,
        scriptLines: [
          "Repeat the same band folds on the second square.",
          "This time mirror the triangles: upper-right corner down, lower-left corner up.",
          "Module B must be the mirror of A or the pieces will not nest.",
          "Check both modules side by side — tips should point opposite directions.",
          "Sharpen every crease before assembly. Soft paper here is the number-one fail.",
        ],
        annotations: ["Same band folds", "Mirror the tips", "Compare modules", "Sharpen creases"],
      },
      {
        id: "assemble",
        title: "Nest and weave the star",
        visualHint: "Interlock · weave flaps",
        weight: 2.4,
        scriptLines: [
          "Lay module A horizontally. Slide module B vertically through its center band.",
          "Tuck each triangular tip into the nearest pocket on the other module.",
          "Work around the star: tip into pocket, tip into pocket, until all four points seat.",
          "If a tip fights you, gently open the pocket with a fingernail — do not force tears.",
          "Press the center flat. You should see a four-pointed star that still flexes.",
          "Flip and check the back weave. Loose flaps mean a tip missed its pocket.",
        ],
        annotations: ["Cross the modules", "Tuck tips in pockets", "Four points seated", "Check the back"],
      },
      {
        id: "transform",
        title: "Lock, transform, and finish",
        visualHint: "Push · spin · flatten",
        weight: 2,
        scriptLines: [
          "To transform: pinch opposite points and push the center so the star flips into a framed square.",
          "Push again from the square frame to reopen the star. Practice slowly until the hinge feels smooth.",
          "If it sticks, one pocket is shallow — retuck that tip deeper and crease the hinge fold.",
          "Skip glue if you want it to keep transforming. You are done when both shapes hold cleanly.",
        ],
        annotations: ["Pinch opposite points", "Star ↔ frame", "Retuck if sticky", "Final shape check"],
      },
    ],
  },
  {
    id: "origami-ring",
    title: "How to make a modular origami ring",
    summary: "Linked paper modules assembled into a snug wearable ring — copyright-safe original sequence.",
    category: "Crafts & origami",
    tags: ["origami", "ring", "modular"],
    match: /origami\s*ring|modular\s*(origami\s*)?ring|paper\s*ring/i,
    confidence: 0.93,
    chapters: [
      {
        id: "prep",
        title: "Cut modules and size the band",
        visualHint: "Equal rectangles",
        weight: 1.2,
        scriptLines: [
          "Cut six to eight identical rectangles from thin paper — about one by two inches works for most fingers.",
          "Make one practice module first so you learn the pocket before you commit the set.",
        ],
        annotations: ["Equal rectangles", "Practice module"],
      },
      {
        id: "module",
        title: "Fold a single ring module",
        visualHint: "Valley · pocket",
        weight: 2,
        scriptLines: [
          "Fold the rectangle in half lengthwise, crease, and unfold.",
          "Fold both long edges to the center line, then fold the strip in half the short way to mark the middle.",
          "Tuck one end into a triangular pocket so the module can lock with its neighbor.",
        ],
        annotations: ["Center crease", "Edges in", "Pocket tuck"],
      },
      {
        id: "link",
        title: "Link modules into a band",
        visualHint: "Chain · lock",
        weight: 2.2,
        scriptLines: [
          "Slide the pointed tip of module two into the pocket of module one until it seats.",
          "Keep adding modules, checking that the band curves gently instead of buckling.",
          "When the band nearly fits your finger, leave one open pocket for the closing link.",
        ],
        annotations: ["Tip into pocket", "Gentle curve", "Leave closing pocket"],
      },
      {
        id: "finish",
        title: "Close and wear",
        visualHint: "Final lock",
        weight: 1.4,
        scriptLines: [
          "Join the last tip into the first pocket to close the ring.",
          "Press every seam flat. If it slips, add one more module or tighten the pockets.",
        ],
        annotations: ["Close the loop", "Press seams"],
      },
    ],
  },
  {
    id: "flower-craft",
    title: "How to make a paper flower",
    summary: "Petals, center, stem, and assembly for a bright paper bloom — flower-locked steps only.",
    category: "Crafts",
    tags: ["flower", "paper craft", "petals"],
    match: /flower|petal|paper\s*rose|bouquet|bloom/i,
    confidence: 0.92,
    chapters: [
      {
        id: "petals",
        title: "Cut and shape petals",
        visualHint: "Petal stack",
        weight: 1.8,
        scriptLines: [
          "Cut five to seven petal shapes from colored paper. Soften the edges by curling each petal over a pencil.",
          "Stack petals from largest to smallest so the bloom has depth.",
        ],
        annotations: ["Cut petals", "Curl edges", "Stack sizes"],
      },
      {
        id: "center",
        title: "Build the flower center",
        visualHint: "Coil · glue",
        weight: 1.4,
        scriptLines: [
          "Roll a thin strip into a tight coil for the center, or crumple a small tissue ball.",
          "Glue the center onto the petal stack and hold until it grips.",
        ],
        annotations: ["Coil center", "Glue to petals"],
      },
      {
        id: "stem",
        title: "Attach stem and leaf",
        visualHint: "Wire · wrap",
        weight: 1.5,
        scriptLines: [
          "Tape or glue a thin stick or floral wire to the back of the bloom.",
          "Add one paper leaf halfway down the stem and wrap with green strip if you have it.",
        ],
        annotations: ["Attach stem", "Add leaf"],
      },
      {
        id: "finish",
        title: "Fluff and display",
        visualHint: "Open bloom",
        weight: 1.2,
        scriptLines: [
          "Gently separate the petals so the flower opens. Adjust curl until it looks natural.",
          "Stand it in a cup or vase — you are done when the bloom faces forward without drooping.",
        ],
        annotations: ["Open petals", "Display check"],
      },
    ],
  },
  {
    id: "cooking-basics",
    title: "Cooking basics with a real kitchen demo",
    summary:
      "Photoreal kitchen ACTION — chop, boil, stir, simmer, plate — locked to your cooking or baking topic. Never first-aid visuals.",
    category: "Cooking",
    tags: ["cooking", "kitchen", "recipe", "pasta", "baking"],
    match:
      /cook|recipe|kitchen|pasta|chop|bake|cookie|fry|saute|meal|stir\s*fry|simmer|boil/i,
    confidence: 0.95,
    chapters: [
      {
        id: "ingredients",
        title: "Pick ingredients for this dish",
        visualHint: "Board · ingredients",
        weight: 1.3,
        scriptLines: [
          "Wash your hands. Lay out every ingredient for this exact dish before any heat.",
          "For pasta: noodles, salt, oil, sauce base, and a finish herb. For cookies: flour, sugar, butter, eggs, and mix-ins.",
          "Chop or measure into even portions so everything cooks or bakes together.",
        ],
        annotations: ["Clear counter", "Even chops", "Measure mix-ins"],
      },
      {
        id: "boil",
        title: "Boil water or prep the oven",
        visualHint: "Pot · boil · oven",
        weight: 1.5,
        scriptLines: [
          "Pasta path: fill a pot with water, salt it generously, and bring to a rolling boil.",
          "Baking path: preheat the oven to the recipe temperature and line a sheet with parchment.",
          "Keep kids a step back from steam and hot surfaces.",
        ],
        annotations: ["Rolling boil", "Preheat oven", "Steam safety"],
      },
      {
        id: "cook-action",
        title: "Cook — stir, simmer, or scoop",
        visualHint: "Pan · stir · scoop",
        weight: 2.4,
        scriptLines: [
          "Drop pasta into boiling water and stir so strands do not clump. Start tasting two minutes before the package time.",
          "For skillet sauce: warm oil, add aromatics, then sauce. Simmer while the pasta finishes.",
          "For cookies: cream butter and sugar, mix dry ingredients, scoop even mounds onto the sheet.",
          "Keep motion going — stir the pot, toss the pan, or rotate the sheet — never leave heat unattended.",
        ],
        annotations: ["STIR", "SIMMER SAUCE", "SCOOP DOUGH", "Watch the heat"],
      },
      {
        id: "finish",
        title: "Toss, bake finish, and plate",
        visualHint: "Toss · plate · cool",
        weight: 1.6,
        scriptLines: [
          "Pasta: reserve a splash of pasta water, drain, then toss noodles in the sauce until glossy.",
          "Cookies: bake until edges are golden, cool on the sheet two minutes, then move to a rack.",
          "Plate or stack neatly and serve while hot — or once cookies are cool enough to handle.",
        ],
        annotations: ["TOSS", "BAKE", "PLATE", "Cool briefly"],
      },
    ],
  },
  {
    id: "first-aid",
    title: "First aid & CPR basics (training demo)",
    summary:
      "Real-instructor style demo of emergency basics on a training mannequin — call for help, compressions, recovery position. Not a substitute for certified training.",
    category: "First aid",
    tags: ["CPR", "first aid", "emergency"],
    match: /cpr|first\s*aid|heimlich|bandage|recovery\s*position|choking|aed|compressions?/i,
    confidence: 0.95,
    chapters: [
      {
        id: "scene",
        title: "Check the scene and call for help",
        visualHint: "Scene safe · phone",
        weight: 1.3,
        scriptLines: [
          "Make sure the area is safe for you before you approach.",
          "Tap and shout to check responsiveness. If there is no response, call emergency services and send someone for an AED if available.",
        ],
        annotations: ["Scene safe", "Call emergency"],
      },
      {
        id: "cpr",
        title: "Chest compressions on a training mannequin",
        visualHint: "Hands interlocked · center chest",
        weight: 2.4,
        scriptLines: [
          "Kneel beside the training mannequin. Place the heel of one hand on the center of the chest; interlock the other hand on top.",
          "Keep arms straight and push hard and fast — about two inches deep at one hundred to one hundred twenty compressions per minute.",
          "Let the chest rise fully between compressions. Count out loud to keep a steady rhythm.",
        ],
        annotations: ["Center of chest", "Hard and fast", "Full recoil"],
      },
      {
        id: "recovery",
        title: "Recovery position overview",
        visualHint: "Side-lying support",
        weight: 1.5,
        scriptLines: [
          "If the person is breathing normally but unresponsive, roll them carefully into the recovery position.",
          "Tilt the head slightly back to keep the airway open and stay with them until help arrives.",
          "This video is a demo — take a certified first-aid class for hands-on practice.",
        ],
        annotations: ["Side-lying", "Open airway", "Get certified"],
      },
    ],
  },
  {
    id: "internet-basics",
    title: "How to use the internet",
    summary: "Browser, search, trustworthy sites, and email basics — with an on-screen notes stage.",
    category: "Internet",
    tags: ["internet", "browser", "search", "email"],
    match: /internet|browser|search\s*engine|email|website|chrome|safari|how\s+to\s+use\s+the\s+web/i,
    confidence: 0.92,
    chapters: [
      {
        id: "browser",
        title: "Open a browser and go somewhere",
        visualHint: "Address bar",
        weight: 1.3,
        scriptLines: [
          "Open your browser. Tap the address bar at the top.",
          "Type a site you know, or start a search, then press Enter or Go.",
        ],
        annotations: ["Open browser", "Address bar"],
      },
      {
        id: "search",
        title: "Search well",
        visualHint: "Query · results",
        weight: 1.6,
        scriptLines: [
          "Type a short clear question. Add important words like the product name or the error you see.",
          "Open results from known organizations first. Skim the snippet before you click.",
        ],
        annotations: ["Clear query", "Trusted sources"],
      },
      {
        id: "email",
        title: "Email basics",
        visualHint: "Compose · send",
        weight: 1.5,
        scriptLines: [
          "Open your mail app. Tap Compose, add the address, a short subject, then your message.",
          "Double-check the recipient before you hit Send. Attach files only when needed.",
        ],
        annotations: ["Compose", "Check recipient"],
      },
      {
        id: "safety",
        title: "Stay safe online",
        visualHint: "Padlock · caution",
        weight: 1.3,
        scriptLines: [
          "Look for https and a padlock on login pages. Never share passwords in email or chat.",
          "If something feels like a scam, close it and ask a trusted adult or friend.",
        ],
        annotations: ["https padlock", "No password sharing"],
      },
    ],
  },
  {
    id: "wifi",
    title: "Wi‑Fi connected but no internet",
    summary:
      "Fix the exact failure where Wi‑Fi shows connected while pages will not load — gateway, DNS, and ordered reboot only.",
    category: "Home network",
    tags: ["Wi‑Fi", "DNS", "router", "no internet"],
    match: /wi-?fi.*(no\s*internet|offline)|connected.*no\s*internet|dns|router.*offline|err_internet/i,
    confidence: 0.92,
    chapters: [
      {
        id: "confirm",
        title: "Confirm the exact failure",
        visualHint: "Status · offline banner",
        weight: 1,
        scriptLines: [
          "You are on Wi‑Fi, but pages will not load. We verify path failure, not a single-site outage.",
          "Note whether the OS says Connected or Connected, no internet.",
          "Try two different sites before you change settings.",
        ],
        annotations: ["Wi‑Fi icon vs banner", "Two sites", "Path vs site"],
      },
      {
        id: "gateway",
        title: "Test gateway and DNS",
        visualHint: "Network diagnostics",
        weight: 1.4,
        scriptLines: [
          "Open network diagnostics. Ping your gateway first.",
          "If the gateway answers but names fail, DNS is the suspect.",
          "Temporarily set DNS to 1.1.1.1 or 8.8.8.8 and retry a page.",
        ],
        annotations: ["Ping gateway", "DNS swap", "Retry load"],
      },
      {
        id: "renew",
        title: "Renew DHCP and flush DNS",
        visualHint: "Network settings",
        weight: 1.5,
        scriptLines: [
          "Renew your DHCP lease and flush the local DNS cache.",
          "Toggle Wi‑Fi off and on, then reconnect to the same network.",
        ],
        annotations: ["Renew lease", "Flush DNS", "Reconnect"],
      },
      {
        id: "router",
        title: "Ordered router reboot",
        visualHint: "Modem · then Wi‑Fi",
        weight: 1.4,
        scriptLines: [
          "Power off modem and router. Wait a full minute.",
          "Power modem first. Wait for a steady WAN light, then power the router.",
          "Reconnect and confirm the offline banner is gone.",
        ],
        annotations: ["Modem first", "Wait for WAN", "Verify online"],
      },
    ],
  },
  {
    id: "printer",
    title: "Printer offline / won’t print",
    summary:
      "Recover an offline print queue with wake, path reconnect, and driver handshake — scoped to this printer failure.",
    category: "Devices",
    tags: ["printer", "offline", "queue"],
    match: /print|printer|queue|toner/i,
    confidence: 0.88,
    chapters: [
      {
        id: "read",
        title: "Read the offline signal",
        visualHint: "Queue status",
        weight: 1,
        scriptLines: [
          "The queue says offline. Separate a sleeping printer from a broken link.",
          "Check power LED and any paper or ink warnings on the device itself.",
        ],
        annotations: ["Queue status", "Power LED"],
      },
      {
        id: "wake",
        title: "Wake and clear the queue",
        visualHint: "Cancel jobs",
        weight: 1.3,
        scriptLines: [
          "Wake the printer, cancel stuck jobs, then reselect the exact printer.",
          "The OS needs a clean renegotiation before you chase drivers.",
        ],
        annotations: ["Cancel all", "Reselect printer"],
      },
      {
        id: "path",
        title: "Reconnect USB or Wi‑Fi path",
        visualHint: "Cable · SSID",
        weight: 1.4,
        scriptLines: [
          "USB: reseat both ends. Wi‑Fi: confirm the same SSID as your computer.",
          "Print a test page once the printer shows ready.",
        ],
        annotations: ["Same SSID", "Test page"],
      },
      {
        id: "driver",
        title: "Driver handshake if needed",
        visualHint: "Troubleshoot",
        weight: 1.2,
        scriptLines: [
          "Only if still offline: run the OS printer troubleshooter or reinstall the maker driver.",
          "Clear old queue history after a successful test page.",
        ],
        annotations: ["Troubleshoot", "Clear history"],
      },
    ],
  },
  {
    id: "paper-plane",
    title: "How to fold a distance paper airplane",
    summary:
      "A dart-style distance flyer: symmetry, hard creases, and trim throws — only this fold sequence.",
    category: "Crafts & origami",
    tags: ["paper airplane", "folding", "craft"],
    match: /paper\s*plane|airplane|aeroplane|dart\s*plane/i,
    confidence: 0.9,
    chapters: [
      {
        id: "sheet",
        title: "Choose and orient the sheet",
        visualHint: "Letter / A4 portrait",
        weight: 1,
        scriptLines: [
          "Use a clean letter or A4 sheet. Portrait orientation, lighter paper flies farther.",
          "Fold in half lengthwise, crease, unfold — that center line is your symmetry guide.",
        ],
        annotations: ["Portrait sheet", "Center crease"],
      },
      {
        id: "nose",
        title: "Form the nose darts",
        visualHint: "Top corners in",
        weight: 1.5,
        scriptLines: [
          "Fold the top corners down to the center line to make a point.",
          "Fold the new top edges to the center again for a sharper dart nose.",
          "Keep both sides identical — asymmetry is what makes planes spiral.",
        ],
        annotations: ["Corners to center", "Second dart fold"],
      },
      {
        id: "wings",
        title: "Lock and set the wings",
        visualHint: "Fold body · wings out",
        weight: 1.6,
        scriptLines: [
          "Fold the plane in half along the original center, point forward.",
          "Fold each wing down so the top edge aligns with the bottom of the fuselage.",
          "Aim for matching wing heights. Soften a tiny up-elevator on the trailing edge if it dives.",
        ],
        annotations: ["Halve the body", "Match wing height"],
      },
      {
        id: "trim",
        title: "Test throws and trim",
        visualHint: "Gentle level throws",
        weight: 1.3,
        scriptLines: [
          "Throw level and gentle first. Nose heavy? Add a tiny paperclip aft of the nose.",
          "If it rolls left, check the left wing crease — usually one wing is higher.",
        ],
        annotations: ["Level throw", "Trim roll"],
      },
    ],
  },
  {
    id: "generic-howto",
    title: "Focused how-to for your topic",
    summary:
      "Helper builds a chaptered explainer locked to the wholesome topic you described — with a real demonstrator style when a person helps.",
    category: "How-to",
    tags: ["how-to", "guided", "steps"],
    match: /.*/,
    confidence: 0.72,
    chapters: [
      {
        id: "frame",
        title: "Frame the exact goal",
        visualHint: "Goal · constraints",
        weight: 1,
        scriptLines: [
          "We restate your goal in one sentence so every later step stays on target.",
          "List what you already have on hand and what would block progress.",
        ],
        annotations: ["One-sentence goal", "Materials check"],
      },
      {
        id: "prep",
        title: "Prepare materials and space",
        visualHint: "Setup checklist",
        weight: 1.2,
        scriptLines: [
          "Stage tools and materials in order of use.",
          "Clear the workspace so you are not hunting mid-step.",
        ],
        annotations: ["Stage tools", "Clear space"],
      },
      {
        id: "core",
        title: "Core steps in order",
        visualHint: "Numbered actions",
        weight: 2.2,
        scriptLines: [
          "Execute the critical path one action at a time.",
          "After each action, verify the expected intermediate result before continuing.",
          "If a check fails, rewind one step — do not skip ahead.",
        ],
        annotations: ["One action", "Verify", "Rewind if needed"],
      },
      {
        id: "finish",
        title: "Finish and verify",
        visualHint: "Success criteria",
        weight: 1.2,
        scriptLines: [
          "Compare the result against your original success criteria.",
          "Note one adjustment you would make next time for a cleaner outcome.",
        ],
        annotations: ["Success check", "One improvement"],
      },
    ],
  },
];

export function selectTemplate(
  topic: string,
  imageHint = "",
  craftType?: CraftTypeId,
): ContentTemplate {
  const blob = `${topic} ${imageHint}`.trim();

  if (craftType && craftType !== "custom") {
    const prefer = craftTypeById(craftType).templatePrefer;
    for (const id of prefer) {
      const t = TEMPLATES.find((x) => x.id === id);
      if (t) return t;
    }
  }

  for (const t of TEMPLATES) {
    if (t.id === "generic-howto") continue;
    if (t.match.test(blob)) return t;
  }
  if (!blob) {
    return TEMPLATES.find((t) => t.id === "paper-star") ?? TEMPLATES[0];
  }
  return TEMPLATES.find((t) => t.id === "generic-howto") ?? TEMPLATES[0];
}
