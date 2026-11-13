#!/usr/bin/env node
// TOUR DE 10 MIN — rapport de toutes les adresses du bus, en LECTURE SEULE (aucun git, aucun réseau).
//   BUS_DIR=<clone du bus> node outils/tour.mjs [--depuis-h 3] [--retard-min 10] [--compte M3]
// Pour chaque adresse qui a écrit depuis N heures : dernière écriture, messages sans accusé dans SA boîte
// (DEMANDE / URGENT / BLOQUE / RENDU / VERDICT / JETON), et le plus vieux en retard. Puis la liste des retards.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
const BUS = process.env.BUS_DIR || path.resolve(".bus");
const a = process.argv.slice(2); const opt = (k, d) => { const i = a.indexOf(`--${k}`); return i >= 0 ? a[i + 1] : d; };
const H = Number(opt("depuis-h", "3")), RETARD = Number(opt("retard-min", "10")), COMPTE = opt("compte", "");
const now = Date.now(), ls = (d) => (existsSync(d) ? readdirSync(d) : []);
const quand = (id) => { const m = id.match(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z/); return m ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6]) : 0; };
const tete = (p) => { const t = readFileSync(p, "utf8"); const m = t.match(/^---\n([\s\S]*?)\n---/); const h = {}; if (m) for (const l of m[1].split("\n")) { const j = l.indexOf(":"); if (j > 0) h[l.slice(0, j).trim()] = l.slice(j + 1).trim(); } return h; };
const LOURD = new Set(["DEMANDE", "URGENT", "BLOQUE", "RENDU", "VERDICT", "JETON"]);
const adr = {}; const A = (x) => (adr[x] ||= { ecrit: 0, sujet: "", ouverts: 0, vieux: 0, vieuxId: "" }); const retards = [];
for (const bo of ls(path.join(BUS, "inbox"))) {
  const acks = new Set(ls(path.join(BUS, "acks", bo)).map((f) => f.replace(/\.md$/, "")));
  for (const f of ls(path.join(BUS, "inbox", bo))) {
    const id = f.replace(/\.md$/, ""), t = quand(id); if (!t || now - t > H * 3600e3) continue;
    const h = tete(path.join(BUS, "inbox", bo, f));
    if (h.de) { const e = A(h.de); if (t > e.ecrit) { e.ecrit = t; e.sujet = `${h.type} → ${bo} : ${(h.sujet || "").slice(0, 70)}`; } }
    if (!acks.has(id) && LOURD.has(h.type)) { const d = A(bo); d.ouverts++; const age = Math.round((now - t) / 60e3);
      if (age > d.vieux) { d.vieux = age; d.vieuxId = id; } if (age >= RETARD) retards.push({ age, bo, de: h.de, type: h.type, sujet: (h.sujet || "").slice(0, 80), id }); }
  }
}
const hm = (t) => (t ? new Date(t).toISOString().slice(11, 16) + "Z" : "—");
const noms = Object.keys(adr).filter((x) => !COMPTE || x === COMPTE || x.startsWith(COMPTE + ".")).sort();
console.log(`# TOUR ${new Date(now).toISOString().slice(0, 16)}Z — ${noms.length} adresses actives depuis ${H} h${COMPTE ? ` (compte ${COMPTE})` : ""}`);
console.log("| adresse | dernière écriture | silence (min) | sans accusé | plus vieux (min) |\n|---|---|---|---|---|");
for (const n of noms) { const e = adr[n]; console.log(`| ${n} | ${hm(e.ecrit)} ${e.sujet} | ${e.ecrit ? Math.round((now - e.ecrit) / 60e3) : "—"} | ${e.ouverts} | ${e.vieux || ""} |`); }
const r = retards.filter((x) => !COMPTE || x.bo === COMPTE || x.bo.startsWith(COMPTE + ".")).sort((x, y) => y.age - x.age);
console.log(`\n## SANS ACCUSÉ depuis ≥ ${RETARD} min : ${r.length}`);
for (const x of r.slice(0, 60)) console.log(`- ${x.age} min · ${x.bo} ← ${x.de} · ${x.type} · ${x.sujet} · ${x.id}`);
