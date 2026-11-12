#!/usr/bin/env node
// B.apres · 08.11.2026 — LES PORTES PIXEL MA ET KOMM, EN UNE COMMANDE, SUR UN ARBRE DONNÉ (LOCAL SEULEMENT).
//
//   node scripts/portes.mjs <ref git | chemin d'un arbre> [--nur ma|komm] [--sans-build] [--sortie <dossier>]
//
// Ne réécrit aucun banc : il appelle ceux de l'arbre mesuré.
//  · capture MA   : scripts/maquette/captures/app-uhr.cjs (monde palette ?dev=ma&welt=palette&mid=ma-13,
//                   horloge figée lundi 09.11.2026 10:00 Berlin, police Inter vérifiée, page entière) ;
//  · capture KOMM : scripts/maquette/team-palette-porte.mjs (?dev=dispo&welt=komm, 16 vues, triptyque image|app|diff) ;
//  · mesure       : scripts/maquette/ecart-bandes.cjs, bandes 120 px recalées (fenêtre 60), --tolerance 3.
// Horloge MA : celle de CHAQUE image, par écran ET par vue (uhrFuer de portes-geometrie.mjs, sources nommées) — AVANT : 10:00 pour toutes.
// Règle MA brute : < 5 %, et DEUX captures doivent donner le même chiffre (sinon ROUGE « instable »).
// Règle KOMM : les seuils de sa porte (team-palette-porte.mjs : < 6 % bureau, < 11 % téléphone), même mesure par bandes.
// Viewports : 390 (dpr 530/390, l'échelle des images), bureau (FIX-TEAM, ordre de A 17:26Z : 1285 CSS × DPR = largeur de
// dk-*.png / 1285, fenêtre = hauteur du PNG / DPR — scripts/maquette/portes-geometrie.mjs ; AVANT : 1440 × DPR 1, l'app ~7 %
// plus petite que l'image), sombre 390 (aucune image sombre dans la palette :
// la colonne dit seulement si les deux captures sombres sont stables, avec le % contre l'image claire, pour info).
// Références : coord/uebergabe maquettes/palette/ecrans/*.png (MA) et maquettes/palette-team/img (KOMM).
// Réseau : le serveur vite reçoit une adresse et une clé Supabase INVENTÉES (porte-erfunden.supabase.co) — sans .env,
// src/supabase.js retomberait sur l'adresse de production. Jamais staging, jamais prod.
// « build » : `vite build` de l'arbre (compile-t-il ?), puis les mesures sur `vite` dev de ce même arbre — le monde
// palette et le monde komm n'existent qu'en DEV (0 trace dans dist). --sans-build saute la compilation.
// Sortie : un tableau markdown écran × viewport → % / VERT / ROUGE (et <sortie>/portes.md). Code 0 = tout VERT.
import { execFileSync, spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { PNG } from "pngjs";
import { UHR, uhrFuer, bureauGeometrie, maskeAnwenden, pruefeMaske, LOGO_MASKE } from "./maquette/portes-geometrie.mjs";   // FIX-TEAM : horloge par écran, bureau au protocole des images
import { menage, groupeTuer } from "./maquette/portes-menage.mjs";   // FIX-TEAM (FIX-TANK) : vite (groupe), worktree et tmp nettoyés à toute sortie

const ICI = fileURLToPath(new URL("..", import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const flag = (k) => { const i = args.indexOf(k); if (i < 0) return false; args.splice(i, 1); return true; };
const NUR = opt("--nur", "");
const SANS_BUILD = flag("--sans-build");
const cible = args[0];
if (!cible) { console.error("usage : node scripts/portes.mjs <ref|chemin> [--nur ma|komm] [--sans-build] [--sortie <dossier>]"); process.exit(2); }
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "portes-"));
const SORTIE = path.resolve(opt("--sortie", path.join(tmp, "sortie")));
fs.mkdirSync(SORTIE, { recursive: true });
// FIX-TEAM : le ménage à TOUTE sortie (verdict, process.exit(2), exception, Ctrl-C) — vite (son groupe), worktree, tmp sauf la sortie.
const MENAGE = { vite: null, worktree: null, ici: ICI, tmp, sortie: SORTIE };
process.on("exit", () => menage(MENAGE));
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => process.exit(130));

const git = (...a) => execFileSync("git", ["-C", ICI, ...a], { encoding: "utf8" }).trim();
const ENV = {
  ...process.env, CI: "1",
  VITE_SUPABASE_URL_PRODUKTION: "https://porte-erfunden.supabase.co", VITE_SUPABASE_KEY_PRODUKTION: "sb_publishable_porte_erfunden",
  VITE_SUPABASE_URL_STAGING: "", VITE_SUPABASE_KEY_STAGING: "", VITE_UMGEBUNG: "",
};

// ── l'arbre : un chemin tel quel, ou une ref dans un worktree jetable ─────────────────────────────
let ARBRE, worktree = null;
if (fs.existsSync(cible) && fs.statSync(cible).isDirectory()) ARBRE = path.resolve(cible);
else {
  worktree = path.join(tmp, "arbre"); MENAGE.worktree = worktree;
  execFileSync("git", ["-C", ICI, "worktree", "add", "-q", "--detach", worktree, cible], { stdio: "ignore" });
  fs.symlinkSync(path.join(ICI, "node_modules"), path.join(worktree, "node_modules"));
  ARBRE = worktree;
}
const kopf = (() => { try { return execFileSync("git", ["-C", ARBRE, "rev-parse", "--short=10", "HEAD"], { encoding: "utf8" }).trim(); } catch { return "?"; } })();
const OUTIL = (p) => path.join(ARBRE, p);
for (const p of ["scripts/maquette/captures/app-uhr.cjs", "scripts/maquette/team-palette-porte.mjs", "scripts/maquette/ecart-bandes.cjs"])
  if (!fs.existsSync(OUTIL(p))) { console.error(`outil absent de l'arbre : ${p}`); process.exit(2); }
// FIX-TEAM : un app-uhr.cjs d'avant ignorerait l'horloge et la hauteur passées (capture à 10:00, sans le dire) — refusé.
if (NUR !== "komm" && !/uhr = "2026-11-09T09:00:00Z", hauteur = "900"/.test(fs.readFileSync(OUTIL("scripts/maquette/captures/app-uhr.cjs"), "utf8"))) {
  console.error("app-uhr.cjs de l'arbre ne prend ni horloge ni hauteur (antérieur à FIX-TEAM) : fusionner coord/fix-team"); process.exit(2);
}

// ── les références ──────────────────────────────────────────────────────────────────────────────
const REF = path.join(tmp, "ref");
fs.mkdirSync(REF);
execFileSync("bash", ["-c", `git -C "${ICI}" archive origin/coord/uebergabe maquettes/palette/ecrans maquettes/palette-team | tar -x -C "${REF}"`]);

const lauf = (cmd, a, o = {}) => spawnSync(cmd, a, { cwd: ARBRE, encoding: "utf8", env: ENV, maxBuffer: 64 << 20, ...o });
const bandes = (ref, app, diff, seuil) => {
  const r = lauf("node", [OUTIL("scripts/maquette/ecart-bandes.cjs"), ref, app, diff, String(seuil), "120", "60", "24", "--tolerance", "3"]);
  const m = /ECART_BANDES\s+([0-9.]+)/.exec(r.stdout + r.stderr);
  return m ? Number(m[1]) : NaN;
};
const zellen = [];   // { porte, ecran, vp, txt }
const fmt = (v) => (Number.isFinite(v) ? v.toFixed(2).replace(".", ",") + " %" : "—");
let rouge = 0;

// ── build ───────────────────────────────────────────────────────────────────────────────────────
let build = "sauté";
if (!SANS_BUILD) {
  const r = lauf("npx", ["vite", "build", "--outDir", path.join(tmp, "dist"), "--emptyOutDir"]);
  build = r.status === 0 ? "EXIT 0" : `EXIT ${r.status}`;
  if (r.status !== 0) { rouge++; console.error((r.stdout + r.stderr).split("\n").slice(-15).join("\n")); }
}

// ── MA ──────────────────────────────────────────────────────────────────────────────────────────
const MA = [["Heute", "heute-waehrend"], ["Plan", "plan"], ["Stunden", "stunden"], ["Team", "team"], ["Tank", "tank"], ["Material", "material"]];
const VP = [["390", "390", String(530 / 390), "hell", ""], ["bureau", "bureau", "", "hell", "dk-"], ["sombre 390", "390", String(530 / 390), "dunkel", ""]];
if (NUR !== "komm") {
  const PORT = 5179;
  const vite = spawn("npx", ["vite", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ARBRE, env: ENV, stdio: "ignore", detached: true });
  MENAGE.vite = vite;
  try {
    let up = false;
    for (let i = 0; i < 240 && !up; i++) { try { up = (await fetch(`http://127.0.0.1:${PORT}/`)).ok; } catch { /* pas encore */ } if (!up) await new Promise((r) => setTimeout(r, 500)); }
    if (!up) throw new Error("vite ne répond pas");
    for (const [reiter, bild] of MA) for (const [vpName, w0, dpr0, thema, pre] of VP) {
      const ref = path.join(REF, "maquettes/palette/ecrans", (pre === "dk-" ? "dk-" + bild.replace("heute-waehrend", "heute") : bild) + ".png");
      const geo = pre === "dk-" ? bureauGeometrie(ref) : { w: +w0, dpr: +dpr0, h: 900 };
      const w = String(geo.w), dpr = String(geo.dpr), uhr = uhrFuer(reiter, vpName).iso;
      const nom = `ma-${reiter}-${vpName.replace(" ", "-")}`.toLowerCase();
      const pct = [], mas = [];   // brut ; masqué (T-LOGO, bureau seulement)
      const refM = pre === "dk-" ? maskeAnwenden(PNG, ref, path.join(SORTIE, `${nom}-ref-maske.png`), pruefeMaske(LOGO_MASKE)) : null;
      for (const n of [1, 2]) {
        const png = path.join(SORTIE, `${nom}-${n}.png`);
        const r = lauf("node", [OUTIL("scripts/maquette/captures/app-uhr.cjs"), reiter, png, String(PORT), w, dpr, thema, "", uhr, String(geo.h)]);
        const ok = r.status === 0 && fs.existsSync(png);
        pct.push(ok ? bandes(ref, png, path.join(SORTIE, `${nom}-${n}-diff.png`), 5) : NaN);
        if (refM) mas.push(ok ? bandes(refM, maskeAnwenden(PNG, png, path.join(SORTIE, `${nom}-${n}-maske.png`)), path.join(SORTIE, `${nom}-${n}-maske-diff.png`), 5) : NaN);
      }
      const stabil = Number.isFinite(pct[0]) && pct[0] === pct[1] && (!refM || (Number.isFinite(mas[0]) && mas[0] === mas[1]));
      let txt;
      if (thema === "dunkel") { txt = stabil ? `stable (${fmt(pct[0])} vs claire) · VERT` : `ROUGE (instable ${fmt(pct[0])} / ${fmt(pct[1])})`; if (!stabil) rouge++; }
      else if (!stabil) { txt = `ROUGE (instable ${fmt(pct[0])} / ${fmt(pct[1])})`; rouge++; }
      else if (refM) { const v = mas[0] < 5; txt = `brut ${fmt(pct[0])} · masqué T-LOGO ${fmt(mas[0])} · ${v ? "VERT" : "ROUGE"}`; if (!v) rouge++; }
      else if (pct[0] < 5) txt = `${fmt(pct[0])} · VERT`;
      else { txt = `${fmt(pct[0])} · ROUGE`; rouge++; }
      zellen.push({ porte: "MA", ecran: reiter, vp: vpName, txt });
    }
  } finally { groupeTuer(vite); }
}

// ── KOMM ────────────────────────────────────────────────────────────────────────────────────────
if (NUR !== "ma") {
  const dossier = path.join(REF, "maquettes/palette-team"), aus = path.join(SORTIE, "komm");
  lauf("node", [OUTIL("scripts/maquette/team-palette-porte.mjs"), dossier, aus]);
  const vues = fs.existsSync(aus) ? fs.readdirSync(aus).filter((f) => /^(dk|ph)-.*\.png$/.test(f)) : [];
  if (!vues.length) { rouge++; zellen.push({ porte: "KOMM", ecran: "(aucune vue)", vp: "—", txt: "ROUGE (team-palette-porte n'a rien écrit)" }); }
  for (const f of vues.sort()) {
    const vue = f.replace(/\.png$/, ""), seuil = vue.startsWith("dk-") ? 6 : 11;
    const tri = PNG.sync.read(fs.readFileSync(path.join(aus, f))), w = tri.width / 3;
    const tiers = (k) => { const o = new PNG({ width: w, height: tri.height }); PNG.bitblt(tri, o, k * w, 0, w, tri.height, 0, 0); const p = path.join(aus, `${vue}.${k ? "app" : "ref"}.png`); fs.writeFileSync(p, PNG.sync.write(o)); return p; };
    const v = bandes(tiers(0), tiers(1), path.join(aus, `${vue}.bandes.png`), seuil);
    const ok = Number.isFinite(v) && v < seuil; if (!ok) rouge++;
    zellen.push({ porte: "KOMM", ecran: vue.replace(/^(dk|ph)-/, ""), vp: vue.startsWith("dk-") ? "1440" : "390", txt: `${fmt(v)} · ${ok ? "VERT" : "ROUGE"} (< ${seuil} %)` });
  }
  zellen.push({ porte: "KOMM", ecran: "(toutes)", vp: "sombre 390", txt: "— (pas d'image sombre dans la palette Team)" });
}

// ── le tableau ──────────────────────────────────────────────────────────────────────────────────
const md = [`# Portes pixel MA + KOMM · arbre ${kopf} (${cible})`, "",
  `build : ${build} · mesure : ecart-bandes 120/60 --tolerance 3 · horloge MA : celle de chaque image, téléphone / bureau (${Object.entries(UHR).map(([k, v]) => `${k} ${v["390"].berlin.slice(-5)}/${v.bureau.berlin.slice(-5)}`).join(", ")}, lun. 09.11, Berlin) · bureau : 1285 CSS × largeur dk/1285, verdict sur le chiffre masqué T-LOGO (logo de la barre, x ${LOGO_MASKE.x}–${LOGO_MASKE.x + LOGO_MASKE.w} y ${LOGO_MASKE.y}–${LOGO_MASKE.y + LOGO_MASKE.h} px de dk-*.png, décision de le propriétaire 18:07Z), brut affiché · deux captures par case MA`, ""];
for (const porte of ["MA", "KOMM"]) {
  const z = zellen.filter((c) => c.porte === porte); if (!z.length) continue;
  const vps = [...new Set(z.map((c) => c.vp))], ecrans = [...new Set(z.map((c) => c.ecran))];
  md.push(`## ${porte}`, "", `| écran | ${vps.join(" | ")} |`, `|---|${vps.map(() => "---").join("|")}|`);
  for (const e of ecrans) md.push(`| ${e} | ${vps.map((v) => (z.find((c) => c.ecran === e && c.vp === v) || { txt: "—" }).txt).join(" | ")} |`);
  md.push("");
}
md.push(`VERDICT ${rouge ? `ROUGE (${rouge})` : "VERT"} · images : ${SORTIE}`);
fs.writeFileSync(path.join(SORTIE, "portes.md"), md.join("\n") + "\n");
console.log(md.join("\n"));
process.exit(rouge ? 1 : 0);
