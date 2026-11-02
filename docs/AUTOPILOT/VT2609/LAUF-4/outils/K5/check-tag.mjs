// K5 · contrôle d'UN fichier de jour converti, avec les règles du banc
// src/__tests__/lauf4/konversion-1-7.test.js.
// Usage : node check-tag.mjs /home/user/josan-app 2026-11-26
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
const [REPO, TAG] = process.argv.slice(2);
const { liesDrehbuch, DREHBUCH_DIR, PROFILE, KONTROLLEN } = await import(join(REPO, "scripts/v10/lauf4/geste-schema.mjs"));
const { ankerWelt } = await import(join(REPO, "src/__tests__/vt2609/welt/drehbuch-anker.mjs"));
const lies = (p) => JSON.parse(readFileSync(join(REPO, p), "utf8"));
const DATEI = `${TAG}.v3.json`;
const f = [];
if (!existsSync(join(DREHBUCH_DIR, DATEI))) { console.log(`absent : ${DATEI}`); process.exit(1); }
const inhalt = JSON.parse(readFileSync(join(DREHBUCH_DIR, DATEI), "utf8"));
const G = inhalt.gesten;
const ids = new Set(G.map((g) => g.id));
// ids des autres jours du lot (pour les `nach` qui traversent minuit)
const ALLE = new Set(ids);
for (const t of ["2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29", "2026-11-30", "2026-12-01", "2026-12-02"]) {
  try { for (const g of JSON.parse(readFileSync(join(DREHBUCH_DIR, `${t}.v3.json`), "utf8")).gesten) ALLE.add(g.id); } catch { /* en cours */ }
}
const { fehler } = liesDrehbuch();
for (const x of fehler) if (x.startsWith(DATEI) || G.some((g) => x.includes(`[${g.id}]`))) f.push(`schéma : ${x}`);

const Q = lies("docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.json").tage.find((t) => t.datum === TAG);
const PROSA = new Map();
for (const [p, l] of Object.entries(Q.profile)) l.forEach((g, i) => PROSA.set(`DREHBUCH-14-TAGE.json#${TAG}/${p}/${i}`, g));
const NH = new Map();
for (const g of G) { if (!NH.has(g.herkunft)) NH.set(g.herkunft, []); NH.get(g.herkunft).push(g); }
// les gestes structurés d'un autre jour qui désignent la prose de ce jour (nuit)
for (const t of ["2026-11-27", "2026-11-28", "2026-11-29", "2026-11-30", "2026-12-01", "2026-12-02"]) {
  if (t === TAG) continue;
  try { for (const g of JSON.parse(readFileSync(join(DREHBUCH_DIR, `${t}.v3.json`), "utf8")).gesten) if (PROSA.has(g.herkunft)) { if (!NH.has(g.herkunft)) NH.set(g.herkunft, []); NH.get(g.herkunft).push(g); } } catch { /* */ }
}
for (const [h, p] of PROSA) {
  const g = NH.get(h) || [];
  if (!g.length) { f.push(`perdu : ${h} « ${p.text.slice(0, 80)} »`); continue; }
  const deckt = new Set(g.flatMap((x) => x.deckt || []));
  for (const d of p.deckt || []) if (!deckt.has(d)) f.push(`${h} : deckt perdu ${d}`);
  if (p.kette && !g.some((x) => x.kette === p.kette && x.glied === p.maillon)) f.push(`${h} : chaîne perdue ${p.kette} maillon ${p.maillon}`);
  const an = new Set(g.flatMap((x) => [...((x.rezept && x.rezept.anker) || []), ...((x.rezept && x.rezept.ankerVorschlag) || []), ...(x.lesen || []).map((l) => l.anker)]));
  for (const a of [...(p.anker || []), ...(p.ankerVorschlag || [])]) if (!an.has(a)) f.push(`${h} : ancre perdue ${a}`);
}
for (const g of G) if (!PROSA.has(g.herkunft) && !String(g.herkunft).startsWith("DREHBUCH-14-TAGE.json#2026-")) f.push(`${g.id} : herkunft inconnue ${g.herkunft}`);
const { set } = ankerWelt(REPO);
const GS = lies("src/diagnose/gate-sweep.json");
const TORE = new Map(GS.tore.map((t) => [t.porte, t]));
for (const g of G) {
  if (!g.id.endsWith("#v3")) f.push(`${g.id} : l'id ne finit pas par #v3`);
  const k = g.akteur && g.akteur.konto;
  const ok = g.akteur && (g.akteur.profil === "mitarbeiter" ? /^p-vt2609-m(0[1-9]|1[0-5])$/.test(k) : k === `p-rolle-${g.akteur.profil}`);
  if (!ok) f.push(`${g.id} : compte ${k}`);
  for (const l of g.lesen || []) if (!set.has(l.anker)) f.push(`${g.id} : ancre de lecteur inconnue de l'app ${l.anker}`);
  for (const n of g.nach || []) if (!ALLE.has(n)) f.push(`${g.id} : nach hors du lot ${n}`);
  if (g.tor !== null && g.tor !== undefined) {
    if (g.torImSweep === false) { if (!/^src\/.+:\d+$/.test(g.torOrt || "")) f.push(`${g.id} : hors Sweep sans torOrt`); }
    else if (!TORE.has(g.tor)) f.push(`${g.id} : porte inconnue du Gate Sweep ${g.tor} (si elle n'y est pas, torImSweep: false et torOrt)`);
    else for (const c of g.kontrollen || []) { const t = TORE.get(g.tor); if (!KONTROLLEN.includes(c) || !t.kontrollen[c] || t.kontrollen[c].stand !== "gruen") f.push(`${g.id} : ${c} n'est pas un contrôle vert de ${g.tor}`); }
  }
  if (+g.uhr.slice(11, 13) < 4) f.push(`${g.id} : uhr avant 04:00`);
  for (const key of Object.keys(g)) if (key.startsWith("_")) f.push(`${g.id} : marqueur de travail ${key}`);
}
for (const x of f) console.log(x);
const proP = {};
for (const g of G) proP[g.akteur.profil] = (proP[g.akteur.profil] || 0) + 1;
console.log(`${DATEI} : ${G.length} gestes structurés, ${PROSA.size} gestes en prose, ${f.length} faute(s).`);
console.log(JSON.stringify(proP));
process.exit(f.length ? 1 : 0);
