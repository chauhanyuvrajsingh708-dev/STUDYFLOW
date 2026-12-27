// Copies the live web app files from the Git repo root into ./www
// so Capacitor / Android Studio always bundles the exact latest Git files
// without duplicating source code inside the repository.

import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const outDir = path.join(root, "www");

const WEB_EXTENSIONS = new Set([".html", ".css", ".js", ".json", ".png", ".svg", ".webp", ".ico", ".webmanifest"]);
const EXCLUDE_FILES = new Set([
  "package.json",
  "package-lock.json",
  "capacitor.config.json",
  "firebase.json",
  ".firebaserc",
  "firestore.rules",
  "storage.rules",
  "cloudflare.config.ts",
  "_headers",
  ".assetsignore",
  ".gitignore"
]);

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

let count = 0;
for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const name = entry.name;
  if (EXCLUDE_FILES.has(name)) continue;
  const ext = path.extname(name).toLowerCase();
  if (!WEB_EXTENSIONS.has(ext)) continue;
  fs.copyFileSync(path.join(root, name), path.join(outDir, name));
  count++;
}

console.log(`[sync-android] Copied ${count} web assets into ./www (ready for npx cap sync android).`);
