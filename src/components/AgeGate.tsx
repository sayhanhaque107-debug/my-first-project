import { motion } from "framer-motion";
import { savePrefs } from "../lib/userPrefs";

export function AgeGate({ onConfirm }: { onConfirm: () => void }) {
  return (
    <div className="age-gate" role="dialog" aria-modal="true" aria-labelledby="age-title">
      <motion.div
        className="age-gate-card"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <p className="badge">Helper</p>
        <h1 id="age-title">Made for ages 9 and up</h1>
        <p>
          Wholesome how-to videos only — crafts, cooking, first aid demos, internet
          basics. No inappropriate content.
        </p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            savePrefs({ ageConfirmed: true });
            onConfirm();
          }}
        >
          I’m 9 or older — continue
        </button>
      </motion.div>
    </div>
  );
}
