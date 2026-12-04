const STEPS = [
  { key: "create", label: "Brief" },
  { key: "analysis", label: "Analysis" },
  { key: "video", label: "Video" },
  { key: "assist", label: "Screen Helper" },
] as const;

type StepKey = (typeof STEPS)[number]["key"];

export function StepIndicator({ current }: { current: StepKey }) {
  const idx = STEPS.findIndex((s) => s.key === current);
  return (
    <nav className="steps" aria-label="Progress">
      {STEPS.map((step, i) => {
        const cls = i === idx ? "active" : i < idx ? "done" : "";
        return (
          <span key={step.key} className={`step-chip ${cls}`.trim()}>
            {i + 1}. {step.label}
          </span>
        );
      })}
    </nav>
  );
}
