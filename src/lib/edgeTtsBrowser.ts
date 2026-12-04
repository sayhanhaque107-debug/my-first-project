/**
 * Browser Edge Neural TTS (same Ava/Andrew family as ChatGPT-adjacent neural speech).
 * Works on the published static host — no /__voice server required.
 */

const TRUSTED_CLIENT_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";

const cache = new Map<string, string>();
let lastCallAt = 0;
const MIN_GAP_MS = 350;
const MAX_CHARS = 420;

function uuid(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID().replace(/-/g, "");
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`;
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wsUrl(connectionId: string): string {
  return (
    "wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1" +
    `?TrustedClientToken=${TRUSTED_CLIENT_TOKEN}&ConnectionId=${connectionId}`
  );
}

function parseAudioMessage(data: ArrayBuffer): Uint8Array {
  const bytes = new Uint8Array(data);
  // Binary messages: 2-byte header length (big-endian) then headers then body
  if (bytes.length < 2) return bytes;
  const headerLen = (bytes[0] << 8) | bytes[1];
  const start = 2 + headerLen;
  if (start >= bytes.length) return new Uint8Array(0);
  return bytes.slice(start);
}

export async function synthesizeEdgeNeural(
  text: string,
  voice: string,
): Promise<string | null> {
  const clipped = text.trim().slice(0, MAX_CHARS);
  if (!clipped) return null;

  const key = `${voice}::${clipped}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const now = Date.now();
  const wait = Math.max(0, MIN_GAP_MS - (now - lastCallAt));
  if (wait) await new Promise((r) => setTimeout(r, wait));
  lastCallAt = Date.now();

  const connectionId = uuid();
  const requestId = uuid();

  return await new Promise<string | null>((resolve) => {
    let settled = false;
    const chunks: Uint8Array[] = [];
    const finish = (url: string | null) => {
      if (settled) return;
      settled = true;
      try {
        ws.close();
      } catch {
        /* ignore */
      }
      resolve(url);
    };

    let ws: WebSocket;
    try {
      ws = new WebSocket(wsUrl(connectionId));
    } catch {
      resolve(null);
      return;
    }
    ws.binaryType = "arraybuffer";

    const timer = window.setTimeout(() => finish(null), 18000);

    ws.onopen = () => {
      const config = {
        context: {
          synthesis: {
            audio: {
              metadataoptions: {
                sentenceBoundaryEnabled: false,
                wordBoundaryEnabled: false,
              },
              outputFormat: "audio-24khz-48kbitrate-mono-mp3",
            },
          },
        },
      };
      ws.send(
        `X-Timestamp:${new Date().toISOString()}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n${JSON.stringify(config)}`,
      );

      const lang = voice.split("-").slice(0, 2).join("-") || "en-US";
      const ssml =
        `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${lang}'>` +
        `<voice name='${voice}'>` +
        `<prosody rate='-8%' pitch='+1Hz'>${escapeXml(clipped)}</prosody>` +
        `</voice></speak>`;

      ws.send(
        `X-RequestId:${requestId}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${new Date().toISOString()}\r\nPath:ssml\r\n\r\n${ssml}`,
      );
    };

    ws.onmessage = (ev) => {
      if (typeof ev.data === "string") {
        if (ev.data.includes("Path:turn.end")) {
          window.clearTimeout(timer);
          if (!chunks.length) {
            finish(null);
            return;
          }
          const total = chunks.reduce((n, c) => n + c.length, 0);
          const merged = new Uint8Array(total);
          let off = 0;
          for (const c of chunks) {
            merged.set(c, off);
            off += c.length;
          }
          const blob = new Blob([merged], { type: "audio/mpeg" });
          const url = URL.createObjectURL(blob);
          if (cache.size > 40) {
            const first = cache.keys().next().value;
            if (first) {
              const old = cache.get(first);
              if (old) URL.revokeObjectURL(old);
              cache.delete(first);
            }
          }
          cache.set(key, url);
          finish(url);
        }
        return;
      }
      if (ev.data instanceof ArrayBuffer) {
        const part = parseAudioMessage(ev.data);
        if (part.length) chunks.push(part);
      }
    };

    ws.onerror = () => {
      window.clearTimeout(timer);
      finish(null);
    };
  });
}
