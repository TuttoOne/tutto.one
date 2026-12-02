#!/usr/bin/env node
// Copies the finished private-investigator videos from ~/video-studio into
// client/public/pi-videos/<slug>/ (video.mp4, poster.jpg and an index.html with
// the player and the transcript), then lists them in shared/pi-videos-available.ts
// and puts their transcripts in scripts/learn-index-extra.json for the Library search.
//
//   node scripts/sync-pi-videos.mjs            # every video that's ready
//   node scripts/sync-pi-videos.mjs browser    # just one
//
// Then run node scripts/build-learn-index.mjs. The course order, titles and
// sessions are in shared/pi-videos.ts.

import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, statSync } from "fs";
import { execFileSync } from "child_process";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const studio = path.join(os.homedir(), "video-studio");
const outRoot = path.join(root, "client/public/pi-videos");

// The course list, read from the TypeScript source so there's one copy of it.
const src = readFileSync(path.join(root, "shared/pi-videos.ts"), "utf-8");
const VIDEOS = [...src.matchAll(/\{ slug: "([^"]+)", title: "([^"]+)", module: (\d+), topic: "[^"]+", summary: "([^"]+)" \}/g)]
  .map(([, slug, title, module, summary]) => ({ slug, title, module: +module, summary }));

// Where each video's deck folder is. Lab to live was made first, in its own folder.
function source(slug) {
  if (slug === "lab-to-live") {
    const d = path.join(studio, "pi-en");
    return { dir: d, mp4: path.join(d, "out/pi-en-daniel-fast.mp4"), order: JSON.parse(readFileSync(path.join(d, "narration-daniel.json"), "utf-8")).scenes.map((s) => s.id) };
  }
  const d = path.join(studio, "pi-handouts", slug);
  const deck = path.join(d, "deck.json");
  return { dir: d, mp4: path.join(d, "out/video-fast.mp4"), order: existsSync(deck) ? JSON.parse(readFileSync(deck, "utf-8")).order : [] };
}

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", middot: "·" };
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&(\w+);/g, (m, e) => ENT[e] ?? m).replace(/\s+/g, " ").trim();
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function transcript(src) {
  return src.order.map((id) => {
    const html = readFileSync(path.join(src.dir, "slides", `${id}.html`), "utf-8");
    const heads = [...html.matchAll(/<h[12]\b[^>]*>([\s\S]*?)<\/h[12]>/gi)].map((m) => text(m[1]));
    const notes = text(html.match(/<aside>([\s\S]*?)<\/aside>/i)?.[1] ?? "");
    return { heading: heads.join(" ") || id, notes };
  }).filter((s) => s.notes);
}

function page(v, parts, prev, next) {
  const nav = (o, label) => (o ? `<a href="/pi-videos/${o.slug}">${label}: ${esc(o.title)}</a>` : "<span></span>");
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(v.title)} | Video | Tutto</title>
<link rel="icon" href="/favicon.png">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Roboto:wght@700&display=swap">
<style>
:root { --ink: #1F1F1F; --ink-2: #4A4F57; --paper: #FAF9F6; --rule: #E4E0D7; --accent: #DB7400; --accent-ink: #A35600; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--paper); color: var(--ink); font: 17px/1.55 Inter, Arial, sans-serif; }
.wrap { max-width: 980px; margin: 0 auto; padding: 28px max(5vw, 16px) 64px; }
.top { display: flex; justify-content: space-between; gap: 16px; font-size: 14px; margin-bottom: 28px; }
.top a { color: var(--ink-2); }
.eyebrow { font-size: 13px; font-weight: 600; letter-spacing: 2px; text-transform: uppercase; color: var(--accent-ink); margin: 0 0 8px; }
h1 { font: 700 clamp(32px, 5vw, 48px)/1.05 Roboto, Arial, sans-serif; letter-spacing: -.02em; margin: 0 0 10px; }
.lead { color: var(--ink-2); margin: 0 0 24px; max-width: 60ch; }
video { display: block; width: 100%; aspect-ratio: 16 / 9; background: #1F1F1F; border-radius: 14px; }
.nav { display: flex; justify-content: space-between; gap: 16px; margin: 18px 0 40px; font-size: 15px; }
.nav a { color: var(--accent-ink); }
h2 { font: 700 24px/1.2 Roboto, Arial, sans-serif; margin: 0 0 16px; padding-top: 24px; border-top: 1px solid var(--rule); }
h3 { font-size: 16px; margin: 22px 0 4px; }
.t p { margin: 0; color: var(--ink-2); max-width: 70ch; }
</style>
</head>
<body>
<div class="wrap">
<div class="top"><a href="/learn">Your dashboard</a><a href="/learn/library">Library</a></div>
<p class="eyebrow">Video course for investigators · ${VIDEOS.findIndex((x) => x.slug === v.slug) + 1} of ${VIDEOS.length}</p>
<h1>${esc(v.title)}</h1>
<p class="lead">${esc(v.summary)}</p>
<video controls preload="metadata" playsinline poster="/pi-videos/${v.slug}/poster.jpg" src="/pi-videos/${v.slug}/video.mp4"></video>
<div class="nav">${nav(prev, "Previous")}${nav(next, "Next")}</div>
<h2>Transcript</h2>
<div class="t">
${parts.map((p) => `<h3>${esc(p.heading)}</h3>\n<p>${esc(p.notes)}</p>`).join("\n")}
</div>
</div>
</body>
</html>
`;
}

const only = process.argv.slice(2);
// Ready = the .mp4 exists and opens (one still being written doesn't).
function playable(file) {
  if (!existsSync(file)) return false;
  try {
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]);
    return true;
  } catch {
    return false;
  }
}
const ready = VIDEOS.filter((v) => playable(source(v.slug).mp4));
const extraPath = path.join(root, "scripts/learn-index-extra.json");
const extra = JSON.parse(readFileSync(extraPath, "utf-8"));

for (const [i, v] of ready.entries()) {
  if (only.length && !only.includes(v.slug)) continue;
  const s = source(v.slug);
  const dir = path.join(outRoot, v.slug);
  mkdirSync(dir, { recursive: true });
  copyFileSync(s.mp4, path.join(dir, "video.mp4"));
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", "4", "-i", s.mp4, "-frames:v", "1", "-vf", "scale=1280:-1", "-q:v", "4", path.join(dir, "poster.jpg")]);
  const parts = transcript(s);
  writeFileSync(path.join(dir, "index.html"), page(v, parts, ready[i - 1], ready[i + 1]));
  extra[`/pi-videos/${v.slug}`] = parts.map((p) => ({ h: p.heading, id: "", t: p.notes }));
  console.log(v.slug, `${(statSync(s.mp4).size / 1e6).toFixed(1)} MB`, `${parts.length} slides`);
}

writeFileSync(extraPath, JSON.stringify(extra, null, 2) + "\n");
writeFileSync(path.join(root, "shared/pi-videos-available.ts"),
  `// Written by scripts/sync-pi-videos.mjs: the videos whose page and .mp4 are in client/public/pi-videos/.\nexport const AVAILABLE: string[] = ${JSON.stringify(ready.map((v) => v.slug))};\n`);
console.log(`${ready.length} of ${VIDEOS.length} videos ready`);
