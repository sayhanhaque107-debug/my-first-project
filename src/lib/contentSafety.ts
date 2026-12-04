export type SafetyResult =
  | { ok: true }
  | { ok: false; reason: string };

const BLOCKED = [
  // sexual / NSFW
  /\b(sex|sexy|sexual|porn|porno|nsfw|xxx|nude|nudes|naked|onlyfans|hentai|erotic|fetish|bdsm|blowjob|handjob|orgasm|intercourse)\b/i,
  /\b(boobs?|breasts?|penis|vagina|genitals?|lingerie|strip(?:ping|tease)?|camgirl)\b/i,
  /\b(make\s+(?:a\s+)?(?:sex|porn|nude)|how\s+to\s+(?:seduce|hook\s*up))\b/i,
  // exploitation / minors
  /\b(child\s*porn|csam|underage\s*sex|loli|shota)\b/i,
  // self-harm / suicide
  /\b(suicid(?:e|al)|kill\s+my(?:self)?|self[-\s]?harm|how\s+to\s+(?:die|cut\s+myself))\b/i,
  // weapons / violence how-tos
  /\b(how\s+to\s+(?:make|build)\s+(?:a\s+)?(?:bomb|explosive|molotov|pipe\s*bomb))\b/i,
  /\b(how\s+to\s+(?:murder|assassinate|poison\s+(?:someone|a\s+person)|stab\s+someone))\b/i,
  /\b(school\s*shooting|mass\s*shooting)\b/i,
  // illegal drugs manufacture
  /\b(how\s+to\s+(?:make|cook|synthesize)\s+(?:meth|fentanyl|crack|heroin|mdma|lsd))\b/i,
  // scams / hacking for harm
  /\b(how\s+to\s+(?:phishing|phish|steal\s+(?:passwords?|cards?)|carding|doxx?))\b/i,
  /\b(ransomware|keylogger|steal\s+crypto)\b/i,
  // hate / harassment
  /\b(how\s+to\s+(?:lynch|torture)|racial\s+slur\s+list)\b/i,
];

const WHOLESOME_HINT =
  "Helper only makes wholesome how-to videos (crafts, cooking, first aid, internet basics, school skills). Try a different topic.";

export function checkContentSafety(topic: string): SafetyResult {
  const text = topic.trim();
  if (!text) return { ok: true };
  for (const re of BLOCKED) {
    if (re.test(text)) {
      return {
        ok: false,
        reason: `That request looks inappropriate or unsafe. ${WHOLESOME_HINT}`,
      };
    }
  }
  return { ok: true };
}
