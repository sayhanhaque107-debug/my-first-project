import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export function Landing() {
  return (
    <>
      <section className="hero hero-studio">
        <div className="hero-media" aria-hidden>
          <img
            src="/guide/demo-cooking-stove.jpg"
            alt=""
            className="hero-still"
          />
          <div className="hero-veil" />
        </div>
        <div className="hero-content">
          <motion.h1
            className="hero-brand"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            Helper
          </motion.h1>
          <motion.p
            className="hero-headline"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08 }}
          >
            Real how-to videos. Real human voice.
          </motion.p>
          <motion.p
            className="hero-sub"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16 }}
          >
            Crafts, cooking, first aid demos, internet basics — wholesome only.
            Free videos run 1–20 minutes.
          </motion.p>
          <motion.div
            className="hero-cta"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24 }}
          >
            <Link to="/create" className="btn btn-primary">
              Make a video
            </Link>
          </motion.div>
        </div>
      </section>

      <div className="page">
        <section className="section">
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Create → watch
          </motion.h2>
          <p className="lead">
            Pick a topic, choose a human voice language, hit play. Fullscreen with{" "}
            <kbd>F</kbd>. Captions stay off unless you want them.
          </p>
          <div className="flow-list">
            {[
              {
                n: "1",
                title: "Name a wholesome topic",
                body: "CPR demo, pasta, paper star, internet — anything appropriate.",
              },
              {
                n: "2",
                title: "Male, female, or random voice",
                body: "Neural human speech in English, Spanish, French, and more.",
              },
              {
                n: "3",
                title: "Watch full-screen",
                body: "Photoreal instructors when a person helps; hands for crafts.",
              },
            ].map((item, i) => (
              <motion.div
                key={item.n}
                className="flow-item"
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <div className="flow-num">{item.n}</div>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
