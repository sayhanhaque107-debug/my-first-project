import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import os from "node:os";

const CACHE = path.resolve("public/voice/cache");

function ensureCache() {
  fs.mkdirSync(CACHE, { recursive: true });
}

function hashKey(text, voice) {
  return createHash("sha1").update(`${voice}::${text}`).digest("hex").slice(0, 16);
}

function edgeBin() {
  if (process.env.EDGE_TTS_BIN) return process.env.EDGE_TTS_BIN;
  const home = os.homedir();
  const candidates = [
    path.join(home, ".local/bin/edge-tts"),
    "/usr/local/bin/edge-tts",
    "edge-tts",
  ];
  for (const c of candidates) {
    if (c === "edge-tts") return c;
    if (fs.existsSync(c)) return c;
  }
  return "edge-tts";
}

function runEdgeTts(text, voice, outFile) {
  return new Promise((resolve, reject) => {
    const bin = edgeBin();
    // equals-form rate/pitch so edge-tts CLI does not 500
    const args = [
      "--voice",
      voice,
      "--rate=-14%",
      "--pitch=+2Hz",
      "--text",
      text,
      "--write-media",
      outFile,
    ];
    const child = spawn(bin, args, {
      stdio: ["ignore", "pipe", "pipe"],
      env: {
        ...process.env,
        PATH: `${path.join(os.homedir(), ".local/bin")}:${process.env.PATH || ""}`,
      },
    });
    let err = "";
    child.stderr.on("data", (d) => {
      err += d.toString();
    });
    child.on("close", (code) => {
      if (code === 0 && fs.existsSync(outFile)) resolve(outFile);
      else reject(new Error(err || `edge-tts exit ${code}`));
    });
  });
}

export function voicePlugin() {
  return {
    name: "helper-voice-plugin",
    configureServer(server) {
      ensureCache();
      server.middlewares.use(async (req, res, next) => {
        if (req.method !== "POST" || req.url !== "/__voice") return next();
        let body = "";
        req.on("data", (c) => {
          body += c;
        });
        req.on("end", async () => {
          try {
            const { text, voice } = JSON.parse(body || "{}");
            if (!text || !voice) {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: "text and voice required" }));
              return;
            }
            const key = hashKey(String(text), String(voice));
            const file = path.join(CACHE, `${key}.mp3`);
            if (!fs.existsSync(file)) {
              await runEdgeTts(String(text).slice(0, 500), String(voice), file);
            }
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ url: `/voice/cache/${key}.mp3`, voice }));
          } catch (e) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: String(e?.message || e) }));
          }
        });
      });
    },
  };
}
