// ============================================================
//  VT2609 · L'INSCRIPTION DES GESTES LIBRES AU REGISTRE (contrat §8.3).
//
//  Le joueur officiel (spielen.mjs) écrit le registre pour les gestes qui
//  ont une famille et une recette. Un geste « frei » se joue à la main,
//  par une sonde jetable lancée par `rz-direkt.mjs` ; ce script relit le
//  rapport de ce lanceur (docs/AUTOPILOT/V10/<rapport>.json), y prend les
//  mesures `geste:<id>` et ajoute UNE ligne par geste au registre du jour
//  `docs/AUTOPILOT/VT2609/BEWEIS-<tag>.jsonl`, au format du contrat.
//
//    node scripts/v10/kampagne/beweis-frei.mjs --rapport VT2609-VW-XXX.json \
//      --spieler verwaltung [--profil-geste verwaltung] [--kurz]
//
//  `--kurz` tronque les longs textes de `lu` (le registre reste lisible).
//  Un geste déjà inscrit avec le MÊME identifiant et le MÊME statut n'est
//  pas réécrit : le registre est un journal, pas un compteur de relances.
// ============================================================
import { readFileSync, appendFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { REPO_WURZEL } from "../repo-wurzel.mjs";

// 24.09.2026 : la racine se TROUVE (scripts/v10/repo-wurzel.mjs) — elle ne
// s'écrit plus en dur, sinon l'outil ne tourne que sur un seul poste.
const REPO = REPO_WURZEL;
const REGISTRE = join(REPO, "docs/AUTOPILOT/VT2609");

const arg = (n, d) => { const i = process.argv.indexOf(n); return i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : d; };
const drapeau = (n) => process.argv.includes(n);

const RAPPORT = arg("--rapport", "");
const SPIELER = arg("--spieler", "");
const KURZ = drapeau("--kurz");
if (!RAPPORT || !SPIELER) { console.error("beweis-frei: --rapport et --spieler sont requis"); process.exit(2); }

const chemin = join(REPO, "docs/AUTOPILOT/V10", RAPPORT);
if (!existsSync(chemin)) { console.error(`beweis-frei: rapport introuvable — ${chemin}`); process.exit(2); }
const r = JSON.parse(readFileSync(chemin, "utf8"));
const mesures = ((r.sondes || [])[0] || {}).mesures || {};

/** Le texte du Drehbuch d'un geste, tel que le joueur le nomme. */
const DREHBUCH = JSON.parse(readFileSync(join(REGISTRE, "DREHBUCH-14-TAGE.json"), "utf8"));
function textVon(id) {
  const [tag, profil, idx] = String(id).split("|");
  if (!/^\d+$/.test(String(idx))) return null;
  const t = (DREHBUCH.tage || []).find((x) => x.datum === tag);
  const l = t && t.profile && t.profile[profil];
  return l && l[Number(idx)] ? l[Number(idx)].text : null;
}

/** Raccourcit les longues chaînes d'un objet mesuré. */
function kurz(v, max = 900) {
  if (typeof v === "string") return v.length > max ? v.slice(0, max) + " …" : v;
  if (Array.isArray(v)) return v.map((x) => kurz(x, max));
  if (v && typeof v === "object") { const o = {}; for (const [k, x] of Object.entries(v)) o[k] = kurz(x, max); return o; }
  return v;
}

// `--nur` / `--ohne` : un rapport peut porter plusieurs gestes dont certains
// ont été rejoués ailleurs ; on n'inscrit que ceux qu'on nomme.
const NUR = (arg("--nur", "") || "").split(",").map((s) => s.trim()).filter(Boolean);
const OHNE = (arg("--ohne", "") || "").split(",").map((s) => s.trim()).filter(Boolean);

const parJour = {};
for (const [cle, m] of Object.entries(mesures)) {
  if (!cle.startsWith("geste:")) continue;
  // ============================================================
  //  13.09.2026 — TOUTE CLE « geste: » N'EST PAS UN VERDICT.
  //
  //  Une recette pose son verdict sous `geste:<id>`, mais aussi ses PREUVES
  //  sous `geste:<id>:<quoi>` — `:sum_row`, `:periode_boutons`,
  //  `:finance_gate`… Ce filtre les prenait toutes pour des verdicts. Mesure
  //  du 13.09 sur rz-frei-statistiker-erloes : `finance_gate` valait `null`
  //  et l'outil est mort dessus (« Cannot read properties of null »), si bien
  //  que le geste rejoue n'a PAS ete inscrit et que le FAUX ROUGE du tour
  //  precedent est reste au registre — un rejeu qui ne remplace rien est pire
  //  qu'un rejeu qui n'a pas eu lieu. Et sans le plantage c'etait pire encore :
  //  `sum_row`, qui est un tableau, serait passe au travers et aurait inscrit
  //  une ligne au statut `undefined`.
  //
  //  Un verdict se reconnait a ce qu'il PORTE UN STATUT. Le reste est une
  //  mesure, et une mesure ne s'inscrit pas au registre.
  // ============================================================
  if (!m || typeof m !== "object" || Array.isArray(m) || !m.statut) continue;
  const id = cle.slice(6);
  if (NUR.length && !NUR.includes(id)) continue;
  if (OHNE.includes(id)) continue;
  const tag = String(id).split("|")[0];
  const profilGeste = arg("--profil-geste", String(id).split("|")[1]);
  const ligne = {
    id, tag, profil_geste: profilGeste, spieler: SPIELER,
    rezept: "manuell", familie: "frei",
    text: textVon(id) || (arg("--text", "") || ""),
    statut: m.statut, grund: m.grund || "",
    lu: KURZ ? kurz(m.lu) : m.lu,
    zeit: r.joue_le || new Date().toISOString(),
  };
  (parJour[tag] = parJour[tag] || []).push(ligne);
}

let n = 0;
for (const [tag, lignes] of Object.entries(parJour)) {
  const fichier = join(REGISTRE, `BEWEIS-${tag}.jsonl`);
  const deja = existsSync(fichier)
    ? new Set(readFileSync(fichier, "utf8").split(/\r?\n/).filter(Boolean).map((s) => { try { const x = JSON.parse(s); return `${x.id}|${x.statut}|${x.zeit}`; } catch { return ""; } }))
    : new Set();
  for (const l of lignes) {
    if (deja.has(`${l.id}|${l.statut}|${l.zeit}`)) continue;
    appendFileSync(fichier, JSON.stringify(l) + "\n", "utf8");
    n++;
    console.log(`  ${l.statut.padEnd(8)} ${l.id}`);
  }
}
console.log(`beweis-frei: ${n} ligne(s) inscrite(s) depuis ${RAPPORT}`);
