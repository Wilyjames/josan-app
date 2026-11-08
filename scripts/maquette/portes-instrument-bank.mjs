#!/usr/bin/env node
// FIX-TEAM (ordre de A, 08.11 17:26Z) · BANC DE L'INSTRUMENT des portes MA : sur une référence connue, l'ANCIENNE géométrie
//  (bureau 1440 × DPR 1, horloge 10:00 pour tous) doit donner un % NETTEMENT plus haut que la nouvelle (portes-geometrie.mjs :
//  1285 × largeur/1285, fenêtre = hauteur/DPR, horloge de l'image). Même capture (app-uhr.cjs), même mesure (ecart-bandes 120/60
//  --tolerance 3). Serveur de dev LOCAL déjà lancé (monde palette, jamais prod).
//  Usage : node scripts/maquette/portes-instrument-bank.mjs <dossier des images ecrans> [port=5173] [ecart_min=3]
//  → EXIT 0 si Team au bureau (la GÉOMÉTRIE change) gagne ≥ ecart_min points, et si Team à 390 (seule l'HORLOGE change,
//    même géométrie) baisse strictement ; EXIT 1 sinon.
import { spawnSync } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { uhrFuer, bureauGeometrie } from "./portes-geometrie.mjs";
const [ecrans, port = "5173", min = "3"] = process.argv.slice(2);
if (!ecrans) { console.error("usage : portes-instrument-bank.mjs <dossier ecrans> [port] [ecart_min]"); process.exit(2); }
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "portes-bank-"));
const cap = (png, w, dpr, uhr, h) => spawnSync("node", ["scripts/maquette/captures/app-uhr.cjs", "Team", png, port, String(w), String(dpr), "hell", "", uhr, String(h)], { encoding: "utf8" }).status;
const mess = (ref, png) => { const r = spawnSync("node", ["scripts/maquette/ecart-bandes.cjs", ref, png, png + ".diff.png", "5", "120", "60", "24", "--tolerance", "3"], { encoding: "utf8" }); const m = /ECART_BANDES\s+([0-9.]+)/.exec(r.stdout + r.stderr); return m ? +m[1] : NaN; };
const ALT_UHR = "2026-11-09T09:00:00Z";
const faelle = [];
{ const ref = path.join(ecrans, "dk-team.png"), g = bureauGeometrie(ref);
  const a = path.join(tmp, "alt-bureau.png"), n = path.join(tmp, "neu-bureau.png");
  if (cap(a, 1440, 1, ALT_UHR, 900) || cap(n, g.w, g.dpr, uhrFuer("Team", "bureau").iso, g.h)) { console.error("capture en échec"); process.exit(1); }
  faelle.push(["Team bureau", +min, mess(ref, a), mess(ref, n), `1440×1 10:00 → ${g.w}×${g.dpr.toFixed(4)} h${g.h} ${uhrFuer("Team", "bureau").berlin}`]); }
{ const ref = path.join(ecrans, "team.png"), d = 530 / 390;
  const a = path.join(tmp, "alt-390.png"), n = path.join(tmp, "neu-390.png");
  if (cap(a, 390, d, ALT_UHR, 900) || cap(n, 390, d, uhrFuer("Team", "390").iso, 900)) { console.error("capture en échec"); process.exit(1); }
  faelle.push(["Team 390", 0.01, mess(ref, a), mess(ref, n), `horloge 10:00 → ${uhrFuer("Team", "390").berlin}`]); }
let rot = 0;
for (const [name, schwelle, alt, neu, wie] of faelle) {
  const ok = Number.isFinite(alt) && Number.isFinite(neu) && alt - neu >= schwelle;
  if (!ok) rot++;
  console.log(`${name} : ancien ${alt.toFixed(2)} % · nouveau ${neu.toFixed(2)} % · écart ${(alt - neu).toFixed(2)} pt, exigé ≥ ${schwelle} (${wie}) · ${ok ? "OK" : "ROUGE"}`);
}
process.exitCode = rot ? 1 : 0;
