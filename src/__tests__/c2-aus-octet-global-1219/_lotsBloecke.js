// K-ZIEL-HAUS (compte 3, 19.12.2026) — le « avant » de la Lage voll, CALCULÉ : l'arbre testé MOINS les blocs des lots, par LISTE FERMÉE.
//  Pourquoi : « merge-base HEAD origin/reprise/pose-1218-n-essai » devient HEAD lui-même dès que le train est posé dans l'essai ;
//  la référence ne prouve alors plus rien. Ici l'« avant » ne dépend d'aucune branche, d'aucun sha, d'aucune empreinte.
//  Règle : pour chaque lot, un fichier-marqueur dit si le lot est dans l'arbre testé.
//    · lot présent  : CHAQUE bloc (`nachher`) est trouvé EXACTEMENT 1 fois, sinon Error « NON PROUVÉ » ; il est remplacé par `vorher` ;
//    · lot absent   : CHAQUE bloc est trouvé 0 fois (un lot à moitié là = NON PROUVÉ) ; rien n'est retiré.
//  Fichier absent, bloc 0 ou 2 fois → « NON PROUVÉ » : jamais un vert. La liste est fermée : un lot qui touche le chemin de la Lage voll
//  et qui n'y figure pas fait rougir la comparaison (c'est le but).
//  Fermeture : fichiers de l'import de V2LageVoll.jsx modifiés par un lot (les fichiers NEUFS des lots n'y sont plus importés une fois
//  leurs lignes d'import retirées).
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const E = "src/modules/v2/anschluss/EchtAnsicht.jsx", Q = "src/modules/v2/anschluss/QuellenBand.jsx", Z = "src/modules/v2/anschluss/zusatz.js";
export const LOTS = [
  { lot: "K-DOSSIER-WARUM (concept:v2_dossier_warum_1219)", marker: "src/modules/v2/ansicht/dossierwarum/useDossierWarum.jsx", bloecke: [
    { datei: E, nachher: ' import { useDossierWarum } from "../ansicht/dossierwarum/useDossierWarum.jsx";', vorher: "" },
    { datei: E, nachher: "const D = useDossierWarum({ zeilen: d.zeilen || [], auf, setAuf, von: d.von, bis: d.bis }); ", vorher: "" },
    { datei: E, nachher: "{D ? D.knopf(z) : null}", vorher: "" },
    { datei: E, nachher: "{D ? D.ansicht : null}", vorher: "" },
  ] },
  { lot: "c3 mz01 (fix:v2_mz_rechte_ungelesen_1219)", marker: "src/modules/v2/ansicht/mzRechte/rechteUngelesen.js", bloecke: [
    { datei: E, nachher: ' import { mitRechten } from "../ansicht/mzRechte/rechteUngelesen.js";', vorher: "" },
    { datei: E, nachher: "(w2 && w2.daten != null ? mitRechten(w2, L) : w2)", vorher: "w2" },
  ] },
  { lot: "K-R48 stock commun (concept:v2_bestand_gemeinsam_1219)", marker: "src/modules/v2/anschluss/bestandHost.jsx", bloecke: [
    { datei: E, nachher: ' import { bestandDazu } from "./bestandHost.jsx";', vorher: "" },
    { datei: E, nachher: "{bestandDazu()}", vorher: "" },
  ] },
  { lot: "K-R3 C3 temps des sources voll (concept:v2_quellen_zeit_voll_1219)", marker: "src/modules/v2/anschluss/quellenZeitVoll.js", bloecke: [
    { datei: Q, nachher: ' import { quellenZeitVollAn, datumText } from "./quellenZeitVoll.js"; import { QuellenZeitVoll } from "./QuellenZeitVoll.jsx";', vorher: "" },
    { datei: Q, nachher: "(quellenZeitVollAn() && v2QuellenZeitAn() ? ` · ${datumText(q.von)} – ${datumText(q.bis)}` : datumDe(` · ${q.von} – ${q.bis}`))", vorher: "datumDe(` · ${q.von} – ${q.bis}`)" },
    { datei: Q, nachher: "(quellenZeitVollAn() ? <QuellenZeitVoll q={q} stand={stand} L={L} anstossen={zusatzAnstossen} /> : <QuellenZeit q={q} stand={stand} L={L} />)", vorher: "<QuellenZeit q={q} stand={stand} L={L} />" },
  ] },
  { lot: "K-R3 C3 heure de la lecture (concept:v2_quellen_lesung_1219)", marker: "src/modules/v2/anschluss/lesung.js", bloecke: [
    { datei: Z, nachher: ' import { lesungMelden } from "./lesung.js";', vorher: "" },
    { datei: Z, nachher: "lesungMelden(teil); return teil; }, () => { lesungMelden(null); return null; }", vorher: "return teil; }, () => null" },
  ] },
  // K-AUS-GLOBAL-FIX : les lots du train 5 (origin/c3/train-essai-5) sur la fermeture de V2LageVoll.jsx, hors de l'essai — selbst-lesen,
  // ohne-id-null, lage-komplett, team-ecran, experte, domaenen-alle (exigés par K-REVUE-4) et tous les autres que la garde a trouvés.
  // Un bloc par changement (contexte minimal qui le rend unique), attribué au lot par le commit qui l'a écrit ; marqueur = la fiche de
  // la clé (docs/schalter/<clé>.md), ou un fichier neuf du lot s'il n'a pas de clé. Liste dans _lotsBloecke.json (chaînes exactes).
  ...JSON.parse(fs.readFileSync(new URL("./_lotsBloecke.json", import.meta.url), "utf8")),
];

const nonProuve = (was) => new Error(`NON PROUVÉ : ${was}`);
const zaehlen = (text, teil) => (teil ? text.split(teil).length - 1 : 0);

/** Cœur commun : retire les blocs des lots `da` dans les textes rendus par `lesen(rel)`. Rend { dateien: Map(rel → texte), journal }. Lève « NON PROUVÉ ». */
export function bloeckeEntfernen(lesen0, lots, istDa) {
  const journal = [];
  const dateien = new Map();
  const lesen = (rel) => { if (!dateien.has(rel)) dateien.set(rel, lesen0(rel)); return dateien.get(rel); };
  for (const lot of lots) {
    const da = istDa(lot);
    let n = 0;
    for (const b of lot.bloecke) {
      const text = lesen(b.datei);
      const k = zaehlen(text, b.nachher);
      if (da && k !== 1) throw nonProuve(`${lot.lot} : bloc trouvé ${k} fois (attendu 1) dans ${b.datei} : « ${b.nachher.slice(0, 60)} »`);
      if (!da && k !== 0) throw nonProuve(`${lot.lot} : lot absent (${lot.marker}) mais bloc trouvé ${k} fois dans ${b.datei}`);
      if (da) { dateien.set(b.datei, text.replace(b.nachher, () => b.vorher)); n += 1; }
    }
    journal.push({ lot: lot.lot, da, bloecke: n });
  }
  return { dateien, journal };
}

/** Retire les blocs des lots dans la racine `dir` (une copie de l'arbre testé). Rend le journal [{ lot, da, bloecke }]. Lève « NON PROUVÉ ». */
export function ohneLots(dir, lots = LOTS) {
  const lesen = (rel) => {
    const p = path.join(dir, rel);
    if (!fs.existsSync(p)) throw nonProuve(`fichier de bloc absent : ${rel}`);
    return fs.readFileSync(p, "utf8");
  };
  const { dateien, journal } = bloeckeEntfernen(lesen, lots, (lot) => fs.existsSync(path.join(dir, lot.marker)));
  for (const [rel, text] of dateien) fs.writeFileSync(path.join(dir, rel), text);
  return journal;
}

// ── K-AUS-GLOBAL-FIX (compte 3, 19.12.2026) — GARDE DE FERMETURE (défaut D1 de K-REVUE-4) ────────────────────────────────────────
//  La référence de la Lage voll est de nouveau le « avant » NOMMÉ (merge-base avec l'essai, ou 1er parent de la fusion du train ;
//  _basisWurzel.js vorherBasis). La liste LOTS ne sert plus à fabriquer un « avant » : elle INVENTORIE les écarts. Sur la fermeture
//  d'import de V2LageVoll.jsx, CALCULÉE en suivant les imports (jamais listée à la main), l'arbre de travail MOINS les blocs des lots
//  doit égaler l'« avant » OCTET POUR OCTET. Un écart hors des blocs (lot hors liste, ajout à la main, fichier neuf importé) →
//  « NON PROUVÉ ». Un lot est « neuf » si son marqueur est dans l'arbre de travail et absent de l'« avant » ; ses blocs sont retirés
//  (1 fois chacun, sinon NON PROUVÉ) ; un lot absent des deux doit avoir 0 bloc ; un lot déjà dans l'« avant » n'est pas retiré.
//  PAIE : chaque chemin est testé (istPaie || /lohn/i sur le chemin ENTIER, hors 2 exceptions exactes) AVANT toute lecture, côté
//  arbre comme côté git ; un module de paie n'est ni lu ni comparé (même par blob) : il est sauté par son nom et compté.
export const START = "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
const AUSNAHMEN = new Set(["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"]);
export const paieName = (rel, istPaie) => !AUSNAHMEN.has(rel) && (/lohn/i.test(rel) || istPaie(rel));
// spécifieurs : import … from "x" ; import "x" ; export … from "x" ; import("x")
const IMPORT = /\bimport\s*(?:[\w$*{},\s]*?\s*\bfrom\s*)?["']([^"']+)["']|\bexport\s+(?:[\w$*{},\s]|\bas\b)*?\bfrom\s*["']([^"']+)["']|\bimport\s*\(\s*["']([^"']+)["']\s*\)/g;
export function spezifizierer(text) { return [...text.matchAll(IMPORT)].map((m) => m[1] || m[2] || m[3]); }
const ENDUNGEN = ["", ".js", ".jsx", ".mjs", ".json", "/index.js", "/index.jsx"];

/**
 * @param {{ wurzel: string, basis: string, lots?: any[], istPaie: (p: string) => boolean, start?: string,
 *           baum?: (rel: string) => (string|null), git?: (args: string[]) => Buffer }} o
 *   baum(rel) : le texte de l'arbre de travail (null si absent) ; git(args) : sortie binaire de git. Par défaut : le disque et git.
 * @returns {{ dateien: string[], paieSautes: number, lots: any[] }} — lève « NON PROUVÉ » au premier défaut, avec TOUS les écarts.
 */
export function fermetureGarde(o) {
  const { wurzel, basis, lots = LOTS, istPaie, start = START } = o;
  if (!/^[0-9a-f]{40}$/.test(String(basis))) throw nonProuve(`« avant » de la garde illisible (${basis})`);
  const git = o.git || ((args) => execFileSync("git", args, { cwd: wurzel, stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 28 }));
  const baum = o.baum || ((rel) => { const p = path.join(wurzel, rel); return fs.existsSync(p) && fs.statSync(p).isFile() ? fs.readFileSync(p, "utf8") : null; });
  const paie = (rel) => paieName(rel, istPaie) || paieName(path.join(wurzel, rel).split(path.sep).join("/"), istPaie);
  const inBasis = (rel) => { if (paie(rel)) throw nonProuve(`chemin de paie demandé à git : ${rel}`); try { git(["cat-file", "-e", `${basis}:${rel}`]); return true; } catch { return false; } };
  // 1. les blocs des lots NEUFS (marqueur ici, pas dans l'« avant »)
  for (const lot of lots) for (const p of [...[].concat(lot.marker), ...lot.bloecke.map((b) => b.datei)]) if (paie(p)) throw nonProuve(`bloc ou marqueur dans un fichier de paie (${lot.lot}) : non lu, à signaler`);
  const status = new Map(lots.map((l) => {
    const st = [].concat(l.marker).map((m) => (baum(m) === null ? "absent" : (inBasis(m) ? "basis" : "neu")));
    if (new Set(st).size !== 1) throw nonProuve(`${l.lot} : lot à moitié présent (marqueurs ${[].concat(l.marker).map((m, i) => `${m}=${st[i]}`).join(", ")})`);
    return [l, st[0]];
  }));
  const lesenBlock = (rel) => { const t = baum(rel); if (t === null) throw nonProuve(`fichier de bloc absent : ${rel}`); return t; };
  const { dateien: ohne, journal } = bloeckeEntfernen(lesenBlock, lots.filter((l) => status.get(l) !== "basis"), (l) => status.get(l) === "neu");
  const jetzt = (rel) => (ohne.has(rel) ? ohne.get(rel) : baum(rel));
  // 2. la fermeture, en suivant les imports du texte SANS les blocs ET (R4 de K-REVUE-4) les imports écrits DANS les blocs des lots neufs :
  //    · fichier atteint qui existe dans l'« avant » → comparé (arbre moins blocs = avant), d'où qu'il soit atteint ;
  //    · fichier NEUF atteint par le texte sans blocs → NON PROUVÉ ;
  //    · fichier NEUF atteint par un bloc d'un lot neuf (ou par un fichier neuf de ce lot) → fichier du lot : pas de « avant » à comparer,
  //      mais ses imports sont suivis (un fichier existant qu'il importe est comparé).
  const aufloesen = (von, spec) => {
    const s = spec.split("?")[0];
    let basisRel;
    if (s.startsWith("./") || s.startsWith("../")) basisRel = path.posix.normalize(path.posix.join(path.posix.dirname(von), s));
    else if (s.startsWith("src/") || s.startsWith("/src/")) basisRel = s.replace(/^\//, "");
    else return null;   // paquet (node_modules) : hors fermeture
    for (const e of ENDUNGEN) { const k = basisRel + e; if (paie(k)) return { paie: k }; if (baum(k) !== null) return { rel: k }; }
    // introuvable dans l'arbre : écart (fichier attendu absent) — nommé, jamais ignoré
    return { fehlt: basisRel };
  };
  const ecarts = []; const paieGesehen = new Set(); const reihe = [{ rel: start, lot: null }];
  const folgen = (von, text, lot) => {
    for (const spec of spezifizierer(text)) {
      const r = aufloesen(von, spec);
      if (!r) continue;
      if (r.paie) { paieGesehen.add(r.paie); continue; }
      if (r.fehlt) { ecarts.push(`${von} : import « ${spec} » introuvable${lot ? ` (bloc de ${lot})` : ""}`); continue; }
      reihe.push({ rel: r.rel, lot });
    }
  };
  for (const l of lots) if (status.get(l) === "neu") for (const b of l.bloecke) folgen(b.datei, b.nachher, l.lot);
  const verglichen = new Set(); const neuDesLots = new Map(); const durchText = new Set(); const durchBlock = new Set();
  while (reihe.length) {
    const { rel, lot } = reihe.shift();
    if (paie(rel)) { paieGesehen.add(rel); continue; }
    if (lot === null) durchText.add(rel); else durchBlock.add(rel);
    const imAvant = inBasis(rel);
    if (lot !== null && !imAvant) {   // fichier neuf du lot `lot`
      if (neuDesLots.has(rel)) continue;
      neuDesLots.set(rel, lot);
      const t = baum(rel);
      if (t === null) { ecarts.push(`${rel} : absent de l'arbre de travail (fichier du lot ${lot})`); continue; }
      if (/\.(m?js|jsx)$/.test(rel)) folgen(rel, t, lot);
      continue;
    }
    if (lot === null && !imAvant) { if (!durchText.has(`!${rel}`)) { durchText.add(`!${rel}`); ecarts.push(`${rel} : fichier NEUF hors des blocs (absent de l'« avant »)`); } continue; }
    if (verglichen.has(rel)) continue;
    verglichen.add(rel);
    const text = jetzt(rel);
    if (text === null) { ecarts.push(`${rel} : absent de l'arbre de travail`); continue; }
    const alt = git(["cat-file", "blob", `${basis}:${rel}`]);
    if (!Buffer.from(text, "utf8").equals(alt)) {
      const a = alt.toString("utf8").split("\n"), n = text.split("\n"); let z = 0; while (z < a.length && z < n.length && a[z] === n[z]) z += 1;
      ecarts.push(`${rel} : écart hors des blocs dès la ligne ${z + 1}`);
    }
    if (/\.(m?js|jsx)$/.test(rel)) folgen(rel, text, null);
  }
  if (ecarts.length) throw nonProuve(`fermeture de ${start} ≠ « avant » ${basis.slice(0, 10)} hors des blocs des lots (${ecarts.length}) : ${ecarts.join(" ; ")}`);
  const lotJournal = lots.map((l) => (status.get(l) === "basis" ? { lot: l.lot, da: true, bloecke: 0, status: "basis" } : { ...journal.find((j) => j.lot === l.lot), status: status.get(l) }));
  const nurDurchBloecke = [...verglichen].filter((r) => durchBlock.has(r) && !durchText.has(r)).sort();
  return { dateien: [...verglichen].sort(), paieSautes: paieGesehen.size, lots: lotJournal, neuDesLots: [...neuDesLots.keys()].sort(), nurDurchBloecke };
}
