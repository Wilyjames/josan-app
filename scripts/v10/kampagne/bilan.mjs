// ============================================================
//  VT2609 · LE BILAN DE LA CAMPAGNE (11.09.2026).
//
//  Relit tous les registres `BEWEIS-<jour>.jsonl`, le registre des défauts
//  `BEFUNDE.jsonl` et le Drehbuch, et rend l'état de la campagne : ce qui a
//  été joué, ce qui a passé, ce qui a bloqué, ce qui reste.
//
//  DEUX RÈGLES DE LECTURE, et elles comptent :
//   · un geste rejoué garde son DERNIER verdict (un rouge réparé est vert) ;
//   · un geste jamais tenté n'est pas un vert : il est compté « pas joué »,
//     séparément, parce qu'un test qui ne dit rien d'une famille ne prouve
//     rien d'elle (« un banc n'est pas un navigateur »).
//
//    node scripts/v10/kampagne/bilan.mjs               (tous les jours)
//    node scripts/v10/kampagne/bilan.mjs --tag 2026-09-24
//    node scripts/v10/kampagne/bilan.mjs --md docs/AUTOPILOT/VT2609/BILAN.md
// ============================================================
import { readFileSync, readdirSync, existsSync, writeFileSync } from "node:fs";
import { gestenDesTages, pasId } from "./spielen.mjs";
import { REPO_WURZEL } from "../repo-wurzel.mjs";

// 24.09.2026 : la racine se TROUVE (scripts/v10/repo-wurzel.mjs) — elle ne
// s'écrit plus en dur, sinon l'outil ne tourne que sur un seul poste.
const REPO = REPO_WURZEL;
const DOSSIER = REPO + "/docs/AUTOPILOT/VT2609";
const arg = (n, d) => { const i = process.argv.indexOf(n); return i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : d; };
const TAG = arg("--tag", "");
const MD = arg("--md", "");

const DREHBUCH = JSON.parse(readFileSync(DOSSIER + "/DREHBUCH-14-TAGE.json", "utf8"));
const JOURS = DREHBUCH.tage.map((t) => t.datum).filter((t) => !TAG || t === TAG);

function registre(tag) {
  const f = `${DOSSIER}/BEWEIS-${tag}.jsonl`;
  if (!existsSync(f)) return new Map();
  const dernier = new Map();
  for (const ligne of readFileSync(f, "utf8").split("\n").filter(Boolean)) {
    let l; try { l = JSON.parse(ligne); } catch { continue; }
    dernier.set(`${l.id}|${l.rezept || ""}|${l.spieler || ""}`, l);   // le dernier verdict gagne, par joueur
  }
  return dernier;
}

function befunde() {
  const f = `${DOSSIER}/BEFUNDE.jsonl`;
  if (!existsSync(f)) return [];
  return readFileSync(f, "utf8").split("\n").filter(Boolean)
    .map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
}

const total = { PASS: 0, FAIL: 0, BLOCKED: 0, OHNE: 0, FREI: 0, NICHT_GESPIELT: 0 };
const parFamille = {};
const parJour = [];
const rouges = [];

for (const tag of JOURS) {
  const reg = registre(tag);
  const attendus = gestenDesTages(tag);
  const compte = { PASS: 0, FAIL: 0, BLOCKED: 0, OHNE: 0, FREI: 0, NICHT_GESPIELT: 0 };
  // Les PAS attendus : un geste peut en porter deux (la journée du Mitarbeiter
  // puis le constat de l'Einsatzleitung). On compte les pas, pas les phrases.
  for (const g of attendus) {
    const pas = g.familie === "frei" ? [{ rezept: "" }] : g.pas;
    for (const p of pas) {
      const l = reg.get(`${pasId(g.id, p)}|${p.rezept || ""}|${p.profil || ""}`);
      const statut = l ? l.statut : "NICHT_GESPIELT";
      compte[statut] = (compte[statut] || 0) + 1;
      total[statut] = (total[statut] || 0) + 1;
      const fam = g.familie;
      (parFamille[fam] ||= { PASS: 0, FAIL: 0, BLOCKED: 0, OHNE: 0, FREI: 0, NICHT_GESPIELT: 0 });
      parFamille[fam][statut] = (parFamille[fam][statut] || 0) + 1;
      if (l && (statut === "FAIL" || statut === "BLOCKED" || statut === "OHNE")) {
        rouges.push({ tag, id: g.id, familie: fam, rezept: p.rezept, statut, text: g.text, grund: l.grund });
      }
    }
  }
  parJour.push({ tag, compte });
}

// 08.10.2026 (LAUF 3, §4 point 4 de l'orchestre) — LE VOLUME, UNE LIGNE PAR
// JOUR. `tag.mjs` écrit `LAUF/VOLUMEN-<jour>.json` (début et fin, lus en
// lecture seule sur le staging). Un fichier absent se dit « non mesuré », pas
// zéro ; une mesure en erreur se dit « erreur », pas zéro non plus.
function volumes() {
  const out = [];
  for (const tag of JOURS) {
    const f = `${DOSSIER}/LAUF/VOLUMEN-${tag}.json`;
    if (!existsSync(f)) { out.push({ tag, mesure: "non mesuré" }); continue; }
    let v; try { v = JSON.parse(readFileSync(f, "utf8")); } catch { out.push({ tag, mesure: "fichier illisible" }); continue; }
    const debut = v.debut && (v.debut.erreur ? "erreur : " + v.debut.erreur : v.debut.octets_total);
    const fin = v.fin && (v.fin.erreur ? "erreur : " + v.fin.erreur : v.fin.octets_total);
    out.push({ tag, debut: debut ?? "non mesuré", fin: fin ?? "non mesuré" });
  }
  return out;
}
const VOL = volumes();

const B = befunde();
const parClasse = {};
for (const b of B) parClasse[b.klasse || "?"] = (parClasse[b.klasse || "?"] || 0) + 1;

const joues = total.PASS + total.FAIL + total.BLOCKED + total.OHNE;
const lignes = [];
const L = (s) => { lignes.push(s); console.log(s); };

L(`VT2609 · bilan au ${new Date().toISOString().slice(0, 16).replace("T", " ")}${TAG ? ` (jour ${TAG})` : ""}`);
L("");
L(`Pas joués : ${joues} · PASS ${total.PASS} · FAIL ${total.FAIL} · BLOCKED ${total.BLOCKED} · sans verdict ${total.OHNE}`);
L(`Pas non joués : ${total.NICHT_GESPIELT} · gestes libres (à la main) : ${total.FREI}`);
L(`Défauts consignés : ${B.length} ${JSON.stringify(parClasse)}`);
L("");
L("Par jour :");
for (const j of parJour) {
  const c = j.compte;
  const fait = c.PASS + c.FAIL + c.BLOCKED + c.OHNE;
  L(`  ${j.tag}  joués ${String(fait).padStart(3)}  PASS ${String(c.PASS).padStart(3)}  FAIL ${String(c.FAIL).padStart(2)}  BLOCKED ${String(c.BLOCKED).padStart(2)}  reste ${String(c.NICHT_GESPIELT).padStart(3)}  libres ${String(c.FREI).padStart(2)}`);
}
L("");
L("Par famille :");
for (const [f, c] of Object.entries(parFamille).sort((a, b) => (b[1].PASS + b[1].FAIL + b[1].BLOCKED) - (a[1].PASS + a[1].FAIL + a[1].BLOCKED))) {
  const fait = c.PASS + c.FAIL + c.BLOCKED + c.OHNE;
  L(`  ${f.padEnd(20)} joués ${String(fait).padStart(3)}  PASS ${String(c.PASS).padStart(3)}  FAIL ${String(c.FAIL).padStart(2)}  BLOCKED ${String(c.BLOCKED).padStart(2)}  reste ${String(c.NICHT_GESPIELT).padStart(3)}`);
}
if (rouges.length) {
  L("");
  L(`Les ${rouges.length} pas non verts :`);
  for (const r of rouges.slice(0, 60)) L(`  ${r.statut.padEnd(7)} ${r.tag} ${(r.rezept || "").padEnd(24)} ${String(r.text).slice(0, 50)} | ${String(r.grund).slice(0, 120)}`);
  if (rouges.length > 60) L(`  … ${rouges.length - 60} de plus`);
}
if (B.length) {
  L("");
  L("Les défauts :");
  for (const b of B) L(`  [${b.klasse || "?"}] ${String(b.modul || "?").slice(0, 40)} : ${String(b.befund || "").slice(0, 140)}`);
}
L("");
L("Volume de public.app_state, par jour (début puis fin, en octets, lecture seule sur le staging) :");
let totalDebutConnu = null, totalFinConnu = null;
for (const v of VOL) {
  L(`  ${v.tag}  début ${String(v.debut)}  fin ${String(v.fin)}`);
  if (typeof v.debut === "number" && totalDebutConnu === null) totalDebutConnu = v.debut;
  if (typeof v.fin === "number") totalFinConnu = v.fin;
}
L(totalDebutConnu !== null && totalFinConnu !== null
  ? `  total des quatorze jours : ${totalDebutConnu} octets au premier jour mesuré, ${totalFinConnu} octets au dernier, soit ${totalFinConnu - totalDebutConnu} octets de plus`
  : "  total des quatorze jours : non mesuré (aucun jour mesuré au début et à la fin)");

if (MD) {
  writeFileSync(MD, "# VT2609 : bilan de la campagne\n\n```\n" + lignes.join("\n") + "\n```\n");
  console.log(`\nécrit : ${MD}`);
}
process.exit(total.FAIL > 0 ? 1 : 0);
