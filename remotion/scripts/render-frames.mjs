// Resilient per-frame render (resilient_long_renders skill).
// Renders a frame range to individual JPEGs, one file per frame, as soon as
// each frame finishes — so a restart resumes from the last saved frame
// instead of redoing a whole chunk. Frames already on disk are NEVER
// re-rendered: only missing frames are rendered, in sub-batches of at most
// 10 frames, so a kill loses at most 10 frames of work.
// GH Actions mode: node scripts/render-frames.mjs with CHUNK_START/CHUNK_END/SCALE env and no args renders PNG frames to out/frames/%05d.png (copies the jpeg renders to padded png names for the stitch step).
// Local mode unchanged: SERVE_URL=http://127.0.0.1:PORT node scripts/render-frames.mjs <framesDir> <frames "a-b"> [compId] renders JPEG element-*.jpeg frames.
// Scale is fixed at 1.3333 (1440x2560), concurrency 1, jpeg quality default.
// CHROME_BIN: optional path to chrome-headless-shell; if unset, Remotion
// uses its own installed browser (GitHub Actions: `npx remotion browser ensure`).
// Progress is written to <framesDir>/progress.json after every sub-batch.
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { execSync } from "node:child_process";
import { bundle } from "@remotion/bundler";
import { renderFrames, selectComposition } from "@remotion/renderer";

// --- GH Actions env mode (no CLI args) -------------------------------------
const envMode = !process.argv[2] && process.env.CHUNK_START !== undefined;
let framesDir;
let range;
let compId = "BaderShort";
let serveUrl = process.env.SERVE_URL;
if (envMode) {
  const start = Number(process.env.CHUNK_START);
  const end = Number(process.env.CHUNK_END);
  framesDir = "out/frames-raw";
  range = `${start}-${end}`;
  if (!serveUrl) {
    const bundleLocation = await bundle({
      entryPoint: path.resolve("src/index.ts"),
      publicDir: path.resolve("public"),
      webpackOverride: (config) => config,
    });
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      let filePath = path.join(bundleLocation, urlPath === "/" ? "index.html" : urlPath);
      if (!filePath.startsWith(bundleLocation)) { res.writeHead(403); res.end(); return; }
      fs.readFile(filePath, (err, data) => {
        if (err) { res.writeHead(404); res.end("not found"); return; }
        const ext = path.extname(filePath);
        const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".wav": "audio/wav", ".mp3": "audio/mpeg", ".svg": "image/svg+xml", ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf" };
        res.writeHead(200, { "Content-Type": types[ext] || "application/octet-stream" });
        res.end(data);
      });
    });
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    serveUrl = `http://127.0.0.1:${server.address().port}`;
    console.log(`Bundled and serving at ${serveUrl}`);
  }
} else {
  [framesDir, range, compId = "BaderShort"] = process.argv.slice(2);
}
if (!framesDir || !range) throw new Error("usage: render-frames.mjs <framesDir> <a-b> [compId]");
if (!serveUrl) throw new Error("SERVE_URL env required");

// Copy element-*.jpeg renders to out/frames/%05d.png for the ffmpeg stitch.
function finishEnvMode() {
  if (!envMode) return;
  const outDir = "out/frames";
  fs.mkdirSync(outDir, { recursive: true });
  let copied = 0;
  for (const f of fs.readdirSync(framesDir)) {
    const m = f.match(/^element-(\d+)\.jpeg$/);
    if (!m) continue;
    fs.copyFileSync(path.join(framesDir, f), path.join(outDir, `${m[1].padStart(5, "0")}.png`));
    copied++;
  }
  console.log(`env mode: copied ${copied} frames to ${outDir}/%05d.png`);
}

// Find Remotion's Chrome Headless Shell (downloaded by `remotion browser ensure`
// or a previous render) so the SwiftShader wrapper below can wrap it.
function findChrome() {
  if (process.env.CHROME_BIN) return process.env.CHROME_BIN;
  const cacheDir = path.join(os.homedir(), ".cache", "remotion");
  try {
    const found = execSync(
      `find "${cacheDir}" -type f \( -name "chrome-headless-shell" -o -name "headless_shell" -o -name "chrome" \) 2>/dev/null | head -n 1`,
      { encoding: "utf8" }
    ).trim();
    if (found) return found;
  } catch {}
  return undefined;
}
const rawBrowserExecutable = findChrome();
// Chrome 139+ blocks software WebGL without --enable-unsafe-swiftshader,
// and Remotion 4.0.340 ChromiumOptions has no `args` field to pass it.
// Wrap the Chrome binary so every launch gets the flag.
let browserExecutable = rawBrowserExecutable;
if (rawBrowserExecutable) {
  const wrapper = "/tmp/chrome-swiftshader.sh";
  fs.writeFileSync(wrapper, `#!/bin/sh\nexec "${rawBrowserExecutable.replace(/"/g, "")}" --enable-unsafe-swiftshader "$@"\n`);
  fs.chmodSync(wrapper, 0o755);
  browserExecutable = wrapper;
  console.log(`Chrome wrapped for SwiftShader: ${wrapper}`);
}
const [A, B] = range.split("-").map(Number);
const TOTAL = B - A + 1;
fs.mkdirSync(framesDir, { recursive: true });

const existing = new Set(
  fs.readdirSync(framesDir).filter((f) => /^element-\d+\.jpeg$/.test(f)).map((f) => Number(f.match(/(\d+)\.jpeg$/)[1])),
);
const missing = [];
for (let f = A; f <= B; f++) if (!existing.has(f)) missing.push(f);
console.log(`frames ${A}-${B}: ${TOTAL - missing.length}/${TOTAL} already on disk, ${missing.length} to render`);
const progressPath = path.join(framesDir, "progress.json");
const writeProgress = () => {
  const done = fs.readdirSync(framesDir).filter((f) => /^element-\d+\.jpeg$/.test(f)).length;
  fs.writeFileSync(progressPath, JSON.stringify({ range: [A, B], total: TOTAL, done, lastFrame: Math.max(A, ...[...existing]), updatedAt: new Date().toISOString() }, null, 1));
};
if (missing.length === 0) { writeProgress(); console.log("all frames already saved — nothing to render"); finishEnvMode(); process.exit(0); }

const composition = await selectComposition({ serveUrl, id: compId, ...(browserExecutable ? { browserExecutable } : {}), chromiumOptions: { gl: "swangle" } });
const t0 = Date.now();
// Sub-batches of <=10 consecutive missing frames: a kill mid-batch loses
// at most that batch, never the whole range.
const batches = [];
let cur = [missing[0]];
for (const f of missing.slice(1)) {
  if (f === cur[cur.length - 1] + 1 && cur.length < 10) cur.push(f);
  else { batches.push(cur); cur = [f]; }
}
batches.push(cur);
for (const batch of batches) {
  const [a, b] = [batch[0], batch[batch.length - 1]];
  await renderFrames({
    composition, serveUrl, outputDir: framesDir, imageFormat: "jpeg",
    scale: 1.3333, concurrency: 1, frameRange: [a, b],
    timeoutInMilliseconds: 180000,
    ...(browserExecutable ? { browserExecutable } : {}),
    chromiumOptions: { gl: "swangle" },
    onFrameUpdate: (frame) => process.stdout.write(`\r  frame ${frame}`),
  });
  for (const f of batch) existing.add(f);
  writeProgress();
  console.log(`\nbatch ${a}-${b} saved (${existing.size}/${TOTAL} frames on disk)`);
}
const secs = (Date.now() - t0) / 1000;
console.log(`\nFRAMES done ${framesDir} range=${range} rendered=${missing.length} seconds=${secs.toFixed(1)} sec_per_frame=${(secs / Math.max(1, missing.length)).toFixed(2)}`);
finishEnvMode();
process.exit(0);
