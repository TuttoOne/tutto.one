#!/usr/bin/env node
// The video libraries per industry and language (link only, noindex), from the course
// streams in ~/video-studio/courses. For each course in courses/library.json it copies the
// rendered videos into client/public/course-videos/<course>/<dept>/<module>/ (video.mp4,
// poster.jpg and an index.html with the player and the transcript), writes the library page
// with a department picker at client/public/course-videos/<course>/index.html and lists every
// page in shared/course-videos-available.ts for the route in server/routes.ts.
//
//   node scripts/sync-course-videos.mjs                  # every course
//   node scripts/sync-course-videos.mjs agroalimentaire  # one
//
// A module not rendered yet shows as "à venir" on the library page. A department shows its
// own version of a module when streams.json plans one, otherwise the general version.
// Run it again whenever a stream finishes: only new or re-rendered videos are copied.

import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, readdirSync, rmSync } from "fs";
import { execFileSync } from "child_process";
import os from "os";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const studio = path.join(os.homedir(), "video-studio", "courses");
const outRoot = path.join(root, "client/public/course-videos");
const { loadSheet } = await import(pathToFileURL(path.join(studio, "lib.mjs")).href);

const library = JSON.parse(readFileSync(path.join(studio, "library.json"), "utf-8")).courses;
const streams = JSON.parse(readFileSync(path.join(studio, "streams.json"), "utf-8")).streams;
const only = process.argv.slice(2);

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", middot: "·", laquo: "«", raquo: "»" };
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&(\w+);/g, (m, e) => ENT[e] ?? m).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/\s+/g, " ").trim();
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const dur = (f) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());
function playable(f) {
  if (!existsSync(f)) return false;
  try { return dur(f) > 0; } catch { return false; }
}

const STYLE = `:root { --ink: #1F1F1F; --ink-2: #4A4F57; --paper: #FAF9F6; --card: #FFFFFF; --rule: #E4E0D7; --accent: #DB7400; --accent-ink: #A35600; --soft: #FFF4E5; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--paper); color: var(--ink); font: 17px/1.55 Inter, Arial, sans-serif; }
.wrap { max-width: 1080px; margin: 0 auto; padding: 28px max(5vw, 16px) 64px; }
.top { display: flex; justify-content: space-between; gap: 16px; font-size: 14px; margin-bottom: 28px; color: var(--ink-2); }
.top a { color: var(--ink-2); }
.eyebrow { font-size: 13px; font-weight: 600; letter-spacing: 2px; text-transform: uppercase; color: var(--accent-ink); margin: 0 0 8px; }
h1 { font: 700 clamp(32px, 5vw, 48px)/1.05 Roboto, Arial, sans-serif; letter-spacing: -.02em; margin: 0 0 12px; }
.lead { color: var(--ink-2); margin: 0 0 24px; max-width: 62ch; }
h2 { font: 700 24px/1.2 Roboto, Arial, sans-serif; margin: 0 0 16px; padding-top: 24px; border-top: 1px solid var(--rule); }
a { color: var(--accent-ink); }`;

function head(title) {
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(title)}</title>
<link rel="icon" href="/favicon.png">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Roboto:wght@700&display=swap">`;
}

function videoPage(course, v, prev, next) {
  const base = `/course-videos/${course.slug}`;
  const back = v.dept.slug === "general" ? base : `${base}?service=${v.dept.slug}`;
  const nav = (o, label) => (o ? `<a href="${base}/${o.page}">${label} : ${esc(o.title)}</a>` : "<span></span>");
  return `${head(`${v.title} | Vidéo | Tutto`)}
<style>
${STYLE}
video { display: block; width: 100%; aspect-ratio: 16 / 9; background: #1F1F1F; border-radius: 14px; }
.nav { display: flex; justify-content: space-between; gap: 16px; margin: 18px 0 40px; font-size: 15px; }
h3 { font-size: 16px; margin: 22px 0 4px; }
.t p { margin: 0; color: var(--ink-2); max-width: 70ch; }
</style>
</head>
<body>
<div class="wrap">
<div class="top"><a href="${back}">← La bibliothèque</a><span>Tutto</span></div>
<p class="eyebrow">${esc(course.name)}${v.dept.slug === "general" ? "" : ` · ${esc(v.dept.label)}`} · ${esc(v.group)}</p>
<h1>${esc(v.title)}</h1>
<p class="lead">${esc(v.summary)}</p>
<video controls preload="metadata" playsinline poster="${base}/${v.page}/poster.jpg" src="${base}/${v.page}/video.mp4"></video>
<div class="nav">${nav(prev, "Précédente")}${nav(next, "Suivante")}</div>
<h2>Transcription</h2>
<div class="t">
${v.parts.map((p) => `<h3>${esc(p.heading)}</h3>\n<p>${esc(p.notes)}</p>`).join("\n")}
</div>
</div>
</body>
</html>
`;
}

function libraryPage(course, views, total, ready) {
  const base = `/course-videos/${course.slug}`;
  const card = (c) => c.ready
    ? `<a class="card" href="${base}/${c.page}"><img src="${base}/${c.page}/poster.jpg" alt="" loading="lazy"><span class="body">${c.own ? `<span class="tag">Version ${esc(c.dept.label)}</span>` : ""}<strong>${esc(c.title)}</strong><span class="sum">${esc(c.summary)}</span><span class="meta">${c.minutes} min · transcription</span></span></a>`
    : `<div class="card soon"><span class="ph">À venir</span><span class="body">${c.own ? `<span class="tag">Version ${esc(c.dept.label)}</span>` : ""}<strong>${esc(c.title)}</strong></span></div>`;
  const sections = views.map((v) => `<section data-service="${v.dept.slug}"${v.dept.slug === "general" ? "" : " hidden"}>
${v.groups.map((g) => `<h2>${esc(g.label)}</h2>\n<div class="grid">\n${g.cards.map(card).join("\n")}\n</div>`).join("\n")}
</section>`).join("\n");
  return `${head(`${course.name} | Bibliothèque vidéo | Tutto`)}
<style>
${STYLE}
.picker { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 8px; }
.picker button { font: 600 15px Inter, Arial, sans-serif; padding: 9px 16px; border-radius: 999px; border: 1px solid var(--rule); background: var(--card); color: var(--ink); cursor: pointer; }
.picker button[aria-pressed="true"] { background: var(--ink); color: #fff; border-color: var(--ink); }
.hint { font-size: 14px; color: var(--ink-2); margin: 0 0 28px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 18px; margin-bottom: 36px; }
.card { display: flex; flex-direction: column; background: var(--card); border: 1px solid var(--rule); border-radius: 14px; overflow: hidden; color: inherit; text-decoration: none; }
a.card:hover { border-color: var(--accent); }
.card img, .card .ph { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; background: #EEE9DF; }
.card .ph { display: flex; align-items: center; justify-content: center; font-weight: 600; color: var(--ink-2); font-size: 14px; letter-spacing: 1px; text-transform: uppercase; }
.card .body { display: flex; flex-direction: column; gap: 6px; padding: 14px 16px 16px; }
.card strong { font: 700 18px/1.25 Roboto, Arial, sans-serif; }
.card .sum { font-size: 15px; color: var(--ink-2); line-height: 1.45; }
.card .meta { font-size: 13px; color: var(--ink-2); margin-top: auto; }
.card .tag { align-self: flex-start; font-size: 12px; font-weight: 600; background: var(--soft); color: var(--accent-ink); border-radius: 6px; padding: 2px 8px; }
.soon { opacity: .7; }
.foot { font-size: 14px; color: var(--ink-2); border-top: 1px solid var(--rule); padding-top: 20px; max-width: 70ch; }
</style>
</head>
<body>
<div class="wrap">
<div class="top"><span>Tutto · Bibliothèque vidéo</span><span>${ready} vidéos en ligne sur ${total} prévues</span></div>
<p class="eyebrow">${esc(course.name)}</p>
<h1>${esc(course.heading)}</h1>
<p class="lead">${esc(course.lead)}</p>
<div class="picker" role="group" aria-label="Votre service">
${views.map((v) => `<button type="button" data-service="${v.dept.slug}" aria-pressed="${v.dept.slug === "general"}">${esc(v.dept.label)}</button>`).join("\n")}
</div>
<p class="hint">${esc(course.hint)}</p>
${sections}
<p class="foot">${esc(course.foot)}</p>
</div>
<script>
const show = (s) => {
  if (!document.querySelector('section[data-service="' + s + '"]')) s = "general";
  document.querySelectorAll("section[data-service]").forEach((el) => { el.hidden = el.dataset.service !== s; });
  document.querySelectorAll(".picker button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.service === s)));
  const u = new URL(location.href);
  if (s === "general") u.searchParams.delete("service"); else u.searchParams.set("service", s);
  history.replaceState(null, "", u);
};
document.querySelectorAll(".picker button").forEach((b) => b.addEventListener("click", () => show(b.dataset.service)));
show(new URLSearchParams(location.search).get("service") || "general");
</script>
</body>
</html>
`;
}

// Slide headings and spoken notes, in slide order, from the built deck.
function transcript(dir) {
  const order = JSON.parse(readFileSync(path.join(dir, "deck.json"), "utf-8")).order;
  return order.map((id) => {
    const html = readFileSync(path.join(dir, "slides", `${id}.html`), "utf-8");
    const heads = [...html.matchAll(/<h[12]\b[^>]*>([\s\S]*?)<\/h[12]>/gi)].map((m) => text(m[1]));
    const notes = text(html.match(/<aside>([\s\S]*?)<\/aside>/i)?.[1] ?? "");
    return { heading: heads.join(" ") || id, notes };
  }).filter((s) => s.notes);
}

const pages = [];
for (const course of library) {
  if (only.length && !only.includes(course.slug)) {
    // Keep the other courses' pages listed.
    const dir = path.join(outRoot, course.slug);
    if (existsSync(dir)) pages.push(...readFileSync(path.join(dir, "pages.txt"), "utf-8").split("\n").filter(Boolean));
    continue;
  }
  const profile = JSON.parse(readFileSync(path.join(studio, "profiles", `${course.industry}.json`), "utf-8"));
  const speed = profile.voices?.[course.lang]?.speed ?? 1.15;
  const final = speed === 1 ? "video.mp4" : "video-fast.mp4";
  const planned = (dept) => new Set(streams.filter((s) => s.industry === course.industry && s.lang === course.lang && s.depts?.includes(dept)).flatMap((s) => s.modules ?? []));
  const general = course.depts.find((d) => d.id === "-");
  const cache = new Map();

  // One video: which stream it comes from, whether it is rendered, and its page.
  function entry(dept, m, group) {
    const own = dept.id !== "-" && planned(dept.id).has(m);
    const d = own ? dept : general;
    const key = `${d.slug}/${m}`;
    if (cache.has(key)) return { ...cache.get(key), own, dept: d };
    const stream = `${course.industry}-${course.lang}${d.id === "-" ? "" : "-" + d.id}`;
    const dir = path.join(studio, "out", stream, m);
    const src = path.join(dir, "out", final);
    const e = { page: `${d.slug}/${m}`, group, title: course.titles[m] ?? m, summary: "", ready: playable(src), src, dir, m, d };
    if (e.ready) {
      try {
        const cover = loadSheet(course.industry, course.lang, d.id === "-" ? null : d.id, m).cover;
        e.title = text(cover.t2 ?? e.title);
        e.summary = text(cover.t3 ?? "");
      } catch {}
      e.minutes = Math.max(1, Math.round(dur(src) / 60));
    }
    cache.set(key, e);
    return { ...e, own, dept: d };
  }

  const views = course.depts.map((dept) => ({
    dept,
    groups: course.groups.map((g) => ({ label: g.label, cards: g.modules.map((m) => entry(dept, m, g.label)) })),
  }));
  // A department with nothing of its own yet stays off the picker.
  const shown = views.filter((v) => v.dept.id === "-" || v.groups.some((g) => g.cards.some((c) => c.own && c.ready)));

  const cdir = path.join(outRoot, course.slug);
  mkdirSync(cdir, { recursive: true });
  const coursePages = [course.slug];
  const all = [...cache.values()];
  for (const v of all.filter((e) => e.ready)) {
    const dir = path.join(cdir, v.page);
    mkdirSync(dir, { recursive: true });
    const dest = path.join(dir, "video.mp4");
    if (!existsSync(dest) || statSync(dest).mtimeMs < statSync(v.src).mtimeMs) {
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", v.src, "-c", "copy", "-movflags", "+faststart", dest]);
      console.log(v.page, `${(statSync(dest).size / 1e6).toFixed(1)} MB`);
    }
    // The card image is the module's core idea: the still of the slide named in
    // library.json "posters" (falls back to a frame of the video).
    const poster = path.join(dir, "poster.jpg");
    const slide = course.posters?.[v.m];
    const still = slide && path.join(v.dir, "stills", `${slide}.png`);
    const from = still && existsSync(still) ? still : v.src;
    const mark = path.join(studio, "out", ".posters", course.slug, v.page.replace("/", "__"));
    const was = existsSync(mark) ? readFileSync(mark, "utf-8") : "";
    if (!existsSync(poster) || was !== from || statSync(poster).mtimeMs < statSync(from).mtimeMs) {
      const args = from === v.src ? ["-ss", "4", "-i", v.src, "-frames:v", "1"] : ["-i", from];
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args, "-vf", "scale=1280:-1", "-q:v", "4", poster]);
      mkdirSync(path.dirname(mark), { recursive: true });
      writeFileSync(mark, from);
    }
    v.parts = transcript(v.dir);
    coursePages.push(`${course.slug}/${v.page}`);
  }
  // Previous and next follow the department's own order.
  for (const v of all.filter((e) => e.ready)) {
    const seq = (views.find((x) => x.dept.slug === v.d.slug) ?? views[0]).groups.flatMap((g) => g.cards).filter((c) => c.ready);
    const i = seq.findIndex((c) => c.page === v.page);
    writeFileSync(path.join(cdir, v.page, "index.html"), videoPage(course, { ...v, dept: v.d }, seq[i - 1], seq[i + 1]));
  }
  // Pages for videos that are no longer in the plan go.
  for (const d of readdirSync(cdir, { withFileTypes: true }).filter((x) => x.isDirectory())) {
    for (const m of readdirSync(path.join(cdir, d.name))) {
      if (!coursePages.includes(`${course.slug}/${d.name}/${m}`)) rmSync(path.join(cdir, d.name, m), { recursive: true, force: true });
    }
  }
  const total = new Set(views.flatMap((v) => v.groups.flatMap((g) => g.cards.map((c) => c.page)))).size;
  const ready = all.filter((e) => e.ready).length;
  writeFileSync(path.join(cdir, "index.html"), libraryPage(course, shown, total, ready));
  writeFileSync(path.join(cdir, "pages.txt"), coursePages.join("\n") + "\n");
  pages.push(...coursePages);
  console.log(`${course.slug}: ${ready} of ${total} videos, ${shown.length} departments on the picker`);
}

writeFileSync(path.join(root, "shared/course-videos-available.ts"),
  `// Written by scripts/sync-course-videos.mjs: every page under /course-videos (library pages and\n// video pages), served by server/routes.ts. Link only, not indexed.\nexport const COURSE_VIDEO_PAGES: string[] = ${JSON.stringify(pages, null, 2)};\n`);
