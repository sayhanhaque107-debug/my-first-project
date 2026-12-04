#!/usr/bin/env bash
# Keep Vite reliably on 0.0.0.0:5173; auto-restart if down.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
export PATH="$HOME/.local/bin:$PATH"
PORT=5173
HOST=0.0.0.0
LOG="$ROOT/.vite-dev.log"
PIDFILE="$ROOT/.vite-dev.pid"

is_up() {
  curl -sf "http://127.0.0.1:${PORT}/" >/dev/null 2>&1
}

start() {
  echo "[ensure-dev] starting Vite on ${HOST}:${PORT}"
  nohup npx vite --host "$HOST" --port "$PORT" --strictPort >"$LOG" 2>&1 &
  echo $! >"$PIDFILE"
  for i in $(seq 1 40); do
    if is_up; then
      echo "[ensure-dev] up (pid $(cat "$PIDFILE"))"
      return 0
    fi
    sleep 0.25
  done
  echo "[ensure-dev] failed to become ready; last log:" >&2
  tail -40 "$LOG" >&2 || true
  return 1
}

if is_up; then
  echo "[ensure-dev] already up on :${PORT}"
  exit 0
fi

if [[ -f "$PIDFILE" ]]; then
  old=$(cat "$PIDFILE" || true)
  if [[ -n "${old:-}" ]] && kill -0 "$old" 2>/dev/null; then
    kill "$old" 2>/dev/null || true
    sleep 0.5
  fi
fi

# free stale listeners
if command -v fuser >/dev/null 2>&1; then
  fuser -k "${PORT}/tcp" 2>/dev/null || true
fi

start
