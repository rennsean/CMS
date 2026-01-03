import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");

// Simple in-process write queue to prevent clobbering JSON on rapid saves.
let writeLock = Promise.resolve();

export function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

export function readJson(fileName, fallback) {
  ensureDataDir();
  const p = path.join(DATA_DIR, fileName);
  if (!fs.existsSync(p)) return fallback;
  try {
    const raw = fs.readFileSync(p, "utf-8");
    return JSON.parse(raw || "null") ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(fileName, data) {
  ensureDataDir();
  const p = path.join(DATA_DIR, fileName);

  writeLock = writeLock.then(() => {
    fs.writeFileSync(p, JSON.stringify(data, null, 2) + "\n", "utf-8");
  });
  return writeLock;
}
