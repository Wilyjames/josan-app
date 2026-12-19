#!/usr/bin/env node
// ============================================================
//  C2-ALLUMAGE-SIMULATION (lot I113, compte 2, 19.12.2026) — simuler l'ordre d'allumage du compte 2
//  (docs/plan-1217/compte2/ALLUMAGE-POSE-N-C2.md, branche reprise/c2-allumage-n-final-1219) sur la tête de la pose n,
//  SANS aucun hôte réel : read_from est simulé par le chemin local des bancs (_readFromFuerBank + schalterLeserSetzen),
//  jamais une vraie base. Ce fichier est la partie pure :
//    node scripts/c2-allumage/simulation.mjs --ordre          → scripts/c2-allumage/simulation-ordre.json (ordre, blocs,
//                                                               carte de base, clés simulées / AUS et pourquoi)
//    node scripts/c2-allumage/simulation.mjs --md <res.json>  → docs/plan-1217/compte2/ALLUMAGE-SIMULATION-N.md
//  Le banc Chromium (simulation-n.chromium.test.mjs) lit simulation-ordre.json, joue les blocs, écrit <res.json>.
//  N'ouvre aucun fichier de paie (aucune lecture sous src/ hors d'un `git cat-file -e` d'existence de fiche) ; n'écrit
//  rien d'autre que ces deux fichiers.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
export const ORDRE_JSON = path.join(HIER, "simulation-ordre.json");
export const MD = "docs/plan-1217/compte2/ALLUMAGE-SIMULATION-N.md";

// d'où l'on lit (git, sans checkout)
export const QUELLEN = {
  ordre: "origin/reprise/c2-allumage-n-final-1219:docs/plan-1217/compte2/ALLUMAGE-POSE-N-C2.md",
  avant: ["origin/reprise/c2-allumage-n-final-1219:docs/plan-1217/audit/ALLUMAGE-ORDRE.md",
    "origin/reprise/plan-1217:docs/plan-1217/allumage-pose-n.md"],
  prod: "origin/reprise/c2-allumage-n-final-1219:scripts/c2-allumage/prod-an-extrait-n.json",
  coord: "origin/reprise/c2-allumage-n-final-1219:scripts/c2-allumage/allumages-coord-n.json",
};

const KEY = /^[a-z][a-z0-9_]*[:.][a-z0-9_.:]+$/;
// paie et projets : jamais allumées, ni dans l'ordre ni dans la base (« Lohn/Projekte : manuell, auf Wunsch des Chefs »)
export const PAIE_NOM = /lohn|gehalt|projekt|auftrag|auftraege|nachtrag|angebot|rechnung|factur/i;
// jamais « an » dans la simulation : le pont, les wirkung_*, les « Ne PAS allumer », et l'écran « zweiter »
// (concept:v2_dossier_1218) tant que le correctif C1 RACCORD (keine-paie) n'est pas posé
export const JAMAIS = ["vernetzung:pont_1218", "vernetzung:wirkung_projekte_1217", "vernetzung:wirkung_lohn_1217",
  "concept:v2_modell_1218", "concept:v2_ergebnis_1218"];

const zellen = (l) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((s) => s.trim());
const backticks = (s) => [...s.matchAll(/`([^`]+)`/g)].map((m) => m[1].trim()).filter((k) => KEY.test(k));

/** Tables d'un document : en-tête → lignes (cellules). */
function tabellen(text) {
  const l = text.split(/\r?\n/), out = [];
  for (let i = 0; i < l.length; i++) {
    if (!l[i].trim().startsWith("|") || !/^-+/.test(zellen(l[i + 1] || "|")[0] || "")) continue;
    const kopf = zellen(l[i]), zeilen = [];
    let j = i + 2;
    for (; j < l.length && l[j].trim().startsWith("|"); j++) zeilen.push(zellen(l[j]));
    out.push({ kopf, zeilen });
    i = j;
  }
  return out;
}

/** Table d'ordre (colonnes « Clé » et « Prérequis ») → [{ nr, keys, attente, dansN, prereq }]. */
export function ordreLesen(text) {
  const rows = [];
  for (const t of tabellen(text)) {
    const iC = t.kopf.findIndex((c) => /^Cl[ée]s?$/i.test(c)), iP = t.kopf.findIndex((c) => /Pr[ée]requis/i.test(c));
    const iN = t.kopf.findIndex((c) => /^Dans n$/i.test(c));
    if (iC < 0 || iP < 0) continue;
    for (const z of t.zeilen) {
      const keys = backticks(z[iC] || "");
      if (!keys.length) continue;
      rows.push({ nr: z[0].replace(/\*/g, "").trim(), keys, prereq: z[iP] || "", attente: /EN ATTENTE/.test(z[iP] || ""),
        dansN: iN >= 0 ? (/^oui/i.test(z[iN] || "") ? "oui" : /^non/i.test(z[iN] || "") ? "non" : "") : "" });
    }
  }
  return rows;
}

/** Table « à ne pas poser » (« Clé » + « Raison », sans « Prérequis ») → [{ cle, etat, raison }]. */
export function ausschlussLesen(text) {
  const out = [];
  for (const t of tabellen(text)) {
    const iC = t.kopf.findIndex((c) => /^Cl[ée]s?$/i.test(c)), iR = t.kopf.findIndex((c) => /^Raison/i.test(c));
    const iE = t.kopf.findIndex((c) => /^(État|Etat)$/i.test(c));
    if (iC < 0 || iR < 0 || t.kopf.some((c) => /Pr[ée]requis/i.test(c))) continue;
    for (const z of t.zeilen) for (const k of backticks(z[iC] || "")) out.push({ cle: k, etat: iE >= 0 ? z[iE] : "", raison: z[iR] || "" });
  }
  return out;
}

/** Blocs read_from (« Bloc N … » suivi d'un bloc de code) → [{ nr, titel, keys }]. */
export function blocsLesen(text) {
  const out = [];
  for (const m of text.matchAll(/^Bloc (\d+)([^\n]*)\n\n```\n([\s\S]*?)```/gm)) {
    out.push({ nr: Number(m[1]), titel: `Bloc ${m[1]}${m[2]}`.replace(/\s*:\s*$/, ""), keys: m[3].trim().split("\n").map((s) => s.trim()).filter(Boolean) });
  }
  return out;
}

/** Clés allumées avant la liste c2 : lignes non EN ATTENTE des listes d'avant + prod « an » + allumages de COORD. */
export function basisKarte({ avant = [], prod = null, coord = null, ausschluss = [], ordre = [] }) {
  const an = new Set();
  for (const t of avant) for (const r of ordreLesen(t)) if (!r.attente) for (const k of r.keys) an.add(k);
  for (const [k, v] of Object.entries(prod?.read_from || {})) if (v === "an") an.add(k);
  for (const e of coord?.an || []) an.add(e.cle);
  for (const e of coord?.aus || []) an.delete(e.cle);
  // les clés du compte 1 classées « compte 1 » (ordre de C) sont allumées par C : dans la base, sauf celles qui suivent
  // concept:v2_dossier_1218 (écran « zweiter », gardé AUS) ; toutes les autres de « Pas à poser » restent AUS
  const c1 = ausschluss.filter((a) => /^compte 1$/i.test(a.etat) && !/concept:v2_dossier_1218/.test(a.raison)).map((a) => a.cle);
  for (const k of c1) an.add(k);
  const raus = new Set([...JAMAIS, ...ausschluss.filter((a) => !c1.includes(a.cle)).map((a) => a.cle), ...ordre]);
  const aus = [];
  for (const k of [...an]) {
    if (raus.has(k) || PAIE_NOM.test(k) || k === "concept:v2_dossier_1218") { an.delete(k); aus.push(k); }
  }
  return { an: [...an].sort(), ausgelassen: aus.sort() };
}

// ---------- textes interdits (texte visible de l'écran, après allumage) ----------
const STAEDTE = ["Berlin", "Hamburg", "München", "Köln", "Frankfurt", "Offenbach", "Stuttgart", "Düsseldorf", "Leipzig", "Dortmund",
  "Essen", "Bremen", "Dresden", "Hannover", "Nürnberg", "Duisburg", "Bochum", "Wuppertal", "Bielefeld", "Bonn", "Mannheim", "Karlsruhe",
  "Wiesbaden", "Darmstadt", "Mainz", "Hanau", "Kassel", "Fulda", "Gießen", "Marburg"];
export const VERBOTEN = [
  // un montant : chiffre + € / EUR, à côté d'un mot de paie, ou « € / Std. » (« Lohn: erfüllt » n'est pas un montant)
  ["montant de paie", /\b(Stundenlohn|Lohnsatz|Bruttolohn|Nettolohn|Gehalt|Lohn|Lohnkosten)\b[^\n]{0,40}?\d[\d.,]*\s?(€|EUR)|\d[\d.,]*\s?(€|EUR)\s?(\/|pro|je)\s?(Std|Stunde|h)\b/],
  ["motif d'absence", /\b(krank|Krankheit|Krankmeldung|krankgeschrieben|Urlaub|arbeitsunfähig|AU-Bescheinigung|Kur|Mutterschutz|Elternzeit)\b/i],
  ["ville d'un Mitarbeiter", new RegExp(`\\b(wohnt in|Wohnort|aus) (${STAEDTE.join("|")})\\b|\\b(${STAEDTE.join("|")})\\b`)],
  ["« h » au lieu de « Std. »", /\b\d+(?:[.,]\d+)?\s?h\b(?!\s?\d)|\b\d{1,2}\s?h\s?\d{2}\b/],
];
/** Rend les libellés interdits trouvés dans un texte : [[libellé, extrait]]. */
export function verbotenFinden(text) {
  const out = [];
  for (const [name, re] of VERBOTEN) { const m = re.exec(text || ""); if (m) out.push([name, m[0]]); }
  return out;
}

// ---------- les écrans que chaque fiche nomme (scènes du banc C2-ZUGANG) ----------
// clé → scènes ; une clé absente de cette table est un moteur ou une clé serveur (« sans écran ») : toutes les scènes
// sont tout de même jouées et doivent rester sans erreur, sans texte interdit, et revenir à l'octet.
export const SZENEN_JE_CLE = {
  "concept:v2_audit_12_1219": ["mz"],
  "concept:v2_zeit_audit13_1219": ["wochenplan"],
  "concept:v2_zeit_genau_1219": ["wochenplan"],
  "concept:v2_ziel_rahmen_1219": ["vergleich"],
  "concept:v2_audit_04_05_1219": ["lage", "wochenplan", "dossier", "vergleich", "krise", "stadt"],
  "concept:v2_liste_karte_1219": ["lageVoll"],
  "concept:v2_stammqualitaet_1219": ["lage"],
  "concept:v2_ecran_tafel_1219": ["lage"],
  "concept:v2_wahrheit06_1219": ["lage"],
  "concept:v2_ecran_zeit_1219": ["wochenplan"],
  "concept:v2_ecran_choix_1219": ["vergleich"],
  "concept:v2_inverse_1219": ["vergleich"],
  "concept:v2_inverse_reel_1219": ["vergleich"],
  "concept:v2_abwaegung_rang_1219": ["vergleich"],
  "concept:v2_ressourcen_1219": ["krise"],
  "concept:v2_pilot_1219": ["pilot"],
  "concept:v2_ecran_nutzen_1219": ["pilot"],
  "concept:v2_audit_10_4_1219": ["mz"],
  "concept:v2_ma_optionen_1219": ["terrainMa"],
  "concept:v2_maxalter_1219": ["lage", "lageVoll"],
  "concept:v2_pilot_profil_1219": ["pilot"],
  "concept:v2_population_1219": ["pilot"],
  "concept:v2_pilot_p3_1219": ["pilot"],
  "concept:v2_zugang_1219": ["lage", "lageVoll", "dossier", "vergleich"],
};
// effet vu hors de l'écran que la fiche nomme (simulation I113 sur 436faa2846) : la scène est rejouée pour la clé aussi
export const WIRKUNG_AUSSERHALB = {
  "concept:v2_audit_04_05_1219": ["lageVoll"],
  "concept:v2_liste_karte_1219": ["lage"],
  "concept:v2_maxalter_1219": ["pilot"],
};
// écrans de l'app du Mitarbeiter (les autres scènes sont des écrans du bureau, montés de force pour le profil MA)
export const MA_SZENEN = ["terrainMa"];
// scènes dont l'hôte filtre le profil (fiches pilot_1219, ecran_nutzen_1219 : « nur Geschäftsführung und Administrator ») :
// ailleurs l'écran ne doit PAS être monté
export const SZENEN_NUR = { pilot: ["chefin", "master"] };
export const MA_NAME = "MA-T";
const BETRAG = /\d[\d.,]*\s?(?:€|EUR(?![A-Za-z]))|(?:€|EUR)\s?\d[\d.,]*/g;
/** Montants en euros d'un texte (fiches inverse / abwaegung : seuls chefin et master les voient). */
export function betragFinden(text) { return [...new Set((String(text || "").match(BETRAG) || []).map((s) => s.trim()))]; }
/** Mitarbeiter : aucun montant, aucun motif d'absence (seulement « abwesend »), aucune ville, et sur ses écrans (`eigen`)
 *  aucun autre nom que le sien (« MA-x », « Mitarbeiter x », un nom « Vorname N. »). Rend [[libellé, extrait]]. */
export function maVerboten(text, { eigen = false, name = MA_NAME } = {}) {
  const t = String(text || ""), out = [];
  const b = betragFinden(t); if (b.length) out.push(["montant", b[0]]);
  const g = /\b(Abwesenheitsgrund|Attest|Arzttermin|Arztbesuch|Sonderurlaub|Kind krank|beurlaubt|Unfall)\b/i.exec(t); if (g) out.push(["motif d'absence", g[0]]);
  if (eigen) {
    const andere = [...t.matchAll(/\bMA-[A-Z0-9]+\b|\bMitarbeiter(?:in)? [A-Z0-9]\b|\b[A-ZÄÖÜ][a-zäöüß]+ [A-ZÄÖÜ]\.(?=\s|$|,)/g)].map((m) => m[0]).filter((x) => x !== name);
    if (andere.length) out.push(["autre personne", andere[0]]);
  }
  return out;
}
/** Clé de comparaison d'un écart de l'audit maquette : sans les nombres (une largeur ou un rapport qui bouge reste le même écart). */
export const auditSchluessel = (s) => String(s).replace(/\d+(?:[.,]\d+)?/g, "#");

// scène → [ancre de l'écran (attachée = monté)]
export const SZENEN = {
  lage: '[data-anker="v2.lage.kopf"], [data-anker="v2.lage.voll"]',
  lageVoll: '[data-anker="v2.lage.voll"]',
  // I153 (règle C1 04:50Z) : la Lage complète SANS Kopie, données réelles absentes (echte_daten AN dans la carte de base) → « nicht gelesen »
  lageEcht: '[data-anker="v2.lage.voll"]',
  wochenplan: '[data-anker="v2.wochenplan.band"]',
  dossier: '[data-anker="v2.dossier.172"]',
  vergleich: '[data-anker="v2.vergleich"]',
  krise: '[data-anker="v2.krise"]',
  selbst: '[data-anker="v2.selbst.faelle"]',
  ueberwachung: '[data-anker="v2.ueberwachung"]',
  stadt: '[data-anker="v2.stadt"]',
  terrainMa: '[data-anker="v2.terrain.ma"]',
  ergebnis: '[data-anker^="v2.ergebnis"]',
  mz: '[data-anker="v2.mz"]',
  pilot: '[data-anker="v2.pilot"]',
};

// ---------- --ordre : la table d'ordre → simulation-ordre.json ----------
const gitShow = (spec) => execFileSync("git", ["show", spec], { stdio: ["ignore", "pipe", "pipe"], maxBuffer: 64 << 20 }).toString();
const gitOk = (args) => { try { execFileSync("git", args, { stdio: "ignore" }); return true; } catch { return false; } };
const slug = (k) => `docs/schalter/${k.replace(/[:._]/g, "-")}.md`;

/** Conditions d'allumage (décisions COORD 2, ALLUMAGE-POSE-N-C2.md I93) mesurées sur l'arbre HEAD. */
export function bedingungen(git = gitOk) {
  const i94 = git(["merge-base", "--is-ancestor", "9430a45e28", "HEAD"]);
  // correctif C1 RACCORD (keine-paie) : zweiterStand.js ne doit plus atteindre lib/rechte.js
  let raccord = false;
  try { raccord = !/lib\/rechte\.js/.test(gitShow("HEAD:src/modules/v2/ansicht/zweiter/zweiterStand.js")); } catch { raccord = false; }
  return {
    "concept:v2_audit_12_1219": { ok: i94, warum: i94 ? "I94 (9430a45e28) dans la tête" : "I94 (9430a45e28) absente de la tête → AUS" },
    "v2audit:g7_vorpruefung_1218": { ok: raccord, warum: raccord ? "correctif C1 RACCORD posé" : "correctif C1 RACCORD (zweiterStand + HeuteZuerst, keine-paie .jsx vert) pas posé : zweiterStand.js importe encore lib/rechte.js → AUS" },
    "v2audit:k1_zweiter_1218": { ok: raccord, warum: raccord ? "correctif C1 RACCORD posé" : "correctif C1 RACCORD (zweiterStand + HeuteZuerst, keine-paie .jsx vert) pas posé : zweiterStand.js importe encore lib/rechte.js → AUS" },
  };
}

/** I153 (décision COORD 2) : clés dont l'effet est livré dans la tête SANS clé. Sans objet si la clé n'est plus lue par src. */
export const OHNE_SCHLUESSEL = { "concept:v2_zugang_1219": "décision C2 : ZUGANG est dans la tête sans clé (exigé par C1)" };
/** Pathspec de src SANS la paie (jamais lue, même par un grep). */
export const SRC_OHNE_PAIE = ["src", ":(exclude,icase,glob)**/*lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":(exclude)src/modules/lohn",   // A7 : pathspec paie 12:06Z complète (un dossier « …lohn… » au milieu du chemin aussi)
  ":(exclude,glob)src/modules/lohn/**", ":!src/lib/woche.js", ":(exclude)src/lib/woche.js",
  ":(exclude,glob)**/AbwesenheitenView.jsx", ":(exclude,glob)**/vertretungQuelle.js", ":(exclude,glob)**/maLohnSicht.js", ":(exclude,glob)**/lohnPruefung.js",
  ":(exclude,glob)**/__tests__/**"];   // un banc qui CITE la clé ne la lit pas (813997e1de : c2-cles-2bis-1219.test.js)

export function ordreBauen({ ordreText, avantTexte, prod, coord, inTete, bed, kopf, gelesen = () => true }) {
  const rows = ordreLesen(ordreText);
  const ausschluss = ausschlussLesen(ordreText);
  const blocs = blocsLesen(ordreText);
  const ordre = rows.flatMap((r) => r.keys);
  const basis = basisKarte({ avant: avantTexte, prod, coord, ausschluss, ordre });
  const blocVon = new Map(blocs.flatMap((b) => b.keys.map((k) => [k, b.nr])));
  const cles = rows.map((r) => {
    const k = r.keys[0];
    let statut = "simulée", warum = "";
    if (PAIE_NOM.test(k)) { statut = "AUS"; warum = "Lohn/Projekte : manuell, auf Wunsch des Chefs"; }
    else if (OHNE_SCHLUESSEL[k] && !inTete(k) && !gelesen(k)) { statut = "sans objet"; warum = `${OHNE_SCHLUESSEL[k]} ; mesuré : aucune fiche, clé lue par aucun fichier de src (hors paie) — allumée, elle ne ferait rien`; }
    else if (!inTete(k)) { statut = "absente"; warum = "fiche ou lecteur absents de la tête : branche pas encore posée"; }
    else if (bed[k] && !bed[k].ok) { statut = "AUS"; warum = bed[k].warum; }
    else if (bed[k]) warum = bed[k].warum;
    return { nr: r.nr, cle: k, bloc: blocVon.get(k) ?? null, dansN: r.dansN, statut, warum, szenen: SZENEN_JE_CLE[k] || [] };
  });
  return { quelle: "C2-ALLUMAGE-SIMULATION (I113) — généré par `node scripts/c2-allumage/simulation.mjs --ordre`. Ne pas éditer.",
    kopf, quellen: QUELLEN, blocs: blocs.map((b) => ({ nr: b.nr, titel: b.titel })), basis: basis.an, basisAusgelassen: basis.ausgelassen,
    nieAn: [...new Set([...JAMAIS, "concept:v2_dossier_1218", ...ausschluss.map((a) => a.cle)])].filter((k) => !basis.an.includes(k)).sort(), ausschluss, cles };
}

// ---------- --md : résultat du banc → ALLUMAGE-SIMULATION-N.md ----------
/** I133 : pour chaque observation d'I113 (effet hors écran nommé, écran nommé sans effet), ce que la fiche doit dire. */
export const FICHEN_URTEIL = [
  { nr: 4, cle: "concept:v2_audit_12_1219", beob: "mz sans effet", fiche: "c2 — juste (« prêtes à être montées par `anschluss/signale.js`, compte 1 »)", urteil: "pas de correction de fiche ; **BESOIN C1** `docs/plan-1217/compte2/besoins/allumage-ecrans/01-audit12-signale.patch` (monter `signaleNachAudit12` dans `anschluss/signale.js`, zone interdite) ; d'ici là la clé est sans effet visible" },
  { nr: 15, cle: "concept:v2_zeit_audit13_1219", beob: "wochenplan sans effet", fiche: "c2 — incomplète (« prêtes à être montées par un hôte V2 »)", urteil: "**corrigée** : visible sur Wochenplan › Zeitleiste (`V2ZeitBand.jsx`) seulement avec n° 30 `concept:v2_ecran_zeit_1219` ; aussi lue par `zeit/schlussFolge.js`, `quellen/widerspruchLage.js`" },
  { nr: 16, cle: "concept:v2_zeit_genau_1219", beob: "wochenplan sans effet", fiche: "c2 — incomplète", urteil: "**corrigée** : même hôte, effet avec n° 30 (qui la suppose)" },
  { nr: 17, cle: "concept:v2_ziel_rahmen_1219", beob: "vergleich sans effet", fiche: "c2 — **fausse** (Rückweg : « aucun écran n'importe rahmen.js »)", urteil: "**corrigée** : la clé n'est lue nulle part ; `rahmen.js` agit sous n° 33 `concept:v2_inverse_reel_1219` (Vergleich › Ziel suchen réel). Le banc `rahmen-audit08-1219` est **rouge** sur 940486de62 → correctif seul `reprise/c2-seul-rahmen-audit08-1219` (438332cb79)" },
  { nr: 24, cle: "concept:v2_audit_04_05_1219", beob: "effet sur lageVoll (non nommé)", fiche: "c2 — juste (« Lage » = tête + Lage complète, même écran)", urteil: "pas de correction ; la table de la simulation nomme maintenant lageVoll" },
  { nr: 26, cle: "concept:v2_liste_karte_1219", beob: "effet sur lage (non nommé)", fiche: "c2 — juste (la Lage complète est montée sous la tête de la Lage)", urteil: "pas de correction ; même écran « Lage »" },
  { nr: 29, cle: "concept:v2_wahrheit06_1219", beob: "lage sans effet", fiche: "c2 — juste (Tafel, avec n° 28 et n° 7)", urteil: "pas de correction : la copie inventée n'a pas de chiffre que l'audit 06 change ; effet attendu sur données réelles" },
  { nr: 41, cle: "concept:v2_ma_optionen_1219", beob: "terrainMa sans effet", fiche: "c2 — juste (« Heute, unter der Karte »)", urteil: "défaut de la **scène** d'I113 (V2TerrainMa monté sans le relais `v2TerrainHeld`) ; corrigé dans le banc profils : effet visible, profil MA" },
  { nr: 45, cle: "concept:v2_maxalter_1219", beob: "lage/lageVoll sans effet, effet sur pilot", fiche: "c2 — incomplète (« Quellen-Streifen » sans écran)", urteil: "**corrigée** : nomme les écrans du `QuellenBand.jsx` (Lage complète, **Pilot**, Tafel, Ziel suchen réel, Terrain Leitung) ; sur la Lage, effet seulement avec données réelles" },
  { nr: 47, cle: "concept:v2_population_1219", beob: "pilot sans effet", fiche: "c2 — incomplète (lecteur annoncé, jamais monté)", urteil: "I133 : `pilot/populationTor.js` sans importeur → CORRIGER. **I153** : correctif I147 `reprise/c2-seul-population-porte-1219` @ cc102efa60 dans la tête (fusion 226) ; `pilot/profilTor.js` importe `populationTor.js` (clé d'écran « population » + clé maître an) ; bancs `population-porte-1219` 12/12 et `population-1219` 46/46 en UTC et Berlin ; DOM de la scène Pilot inchangé (la carte du banc ne met aucune clé d'écran à « population ») → ALLUMER" },
];

/** Plusieurs résultats du banc simulation-n (un par fuseau, `tz`) → un seul : une clé est rouge si un fuseau l'est. */
export function zusammenfuehren(liste) {
  if (liste.length === 1 && liste[0].zonen) return liste[0];
  const r = JSON.parse(JSON.stringify(liste[0]));
  r.zonen = liste.map((x) => ({ tz: x.tz || "?", ok: x.cles.filter((c) => c.ergebnis === "OK").length, rouge: x.cles.filter((c) => c.ergebnis === "rouge").length, pageerror: x.pageerror, anfragen: x.anfragen }));
  r.pageerror = liste.reduce((a, x) => a + x.pageerror, 0); r.anfragen = liste.reduce((a, x) => a + x.anfragen, 0);
  r.instabil = [...new Set(liste.flatMap((x) => x.instabil.map((s) => `${s}${liste.length > 1 ? ` (${x.tz})` : ""}`)))];
  if (liste.some((x) => x.faulFehlt)) r.faulFehlt = [...new Set(liste.flatMap((x) => (x.faulFehlt || []).map((s) => `${s}${liste.length > 1 ? ` (${x.tz})` : ""}`)))];
  if (liste.some((x) => x.kopie)) r.kopie = { lageEcht: [...new Set(liste.map((x) => (x.kopie || {}).lageEcht).filter(Boolean))].join(" ; "),
    sichtbar: [...new Set(liste.flatMap((x) => ((x.kopie || {}).sichtbar || []).map((s) => `${s}${liste.length > 1 ? ` (${x.tz})` : ""}`)))] };
  if (liste.some((x) => x.nonMonte)) r.nonMonte = [...new Set(liste.flatMap((x) => (x.nonMonte || []).map((s) => `${s}${liste.length > 1 ? ` (${x.tz})` : ""}`)))];
  r.cles = r.cles.map((c, n) => {
    const alle = liste.map((x) => x.cles[n]);
    const je = { 390: [...new Set(alle.flatMap((a) => a.je?.[390] || []))], 1280: [...new Set(alle.flatMap((a) => a.je?.[1280] || []))] };
    const rot = alle.some((a) => a.ergebnis === "rouge");
    return { ...c, je, ergebnis: c.ergebnis === "non simulée" ? c.ergebnis : (rot ? "rouge" : "OK") };
  });
  return r;
}

/** Les résultats du banc profils (un par fuseau) → par clé : rouges, écarts maquette imputés, scènes à effet et profils. */
export function profilZusammen(liste) {
  const je = {};
  for (const p of liste) for (const [k, v] of Object.entries(p.cles || {})) {
    const z = (je[k] ||= { rot: new Set(), css: new Set(), wirkung: {} });
    for (const x of v.rot) z.rot.add(`${x} (${p.tz})`);
    for (const x of v.css) z.css.add(`${x} (${p.tz})`);
    for (const [s, cfg] of Object.entries(v.wirkung || {})) { const w = (z.wirkung[s] ||= new Set()); for (const c of cfg) w.add(c.split("@")[0]); }
  }
  return je;
}

/** Section « Profils, tailles, thèmes » du MD (banc simulation-profile). */
function profilAbschnitt(p, o, r, prof, P) {
  const ohneCfg = (x) => x.replace(/^\S+@\d+\/\S+ /, "");
  p();
  p("## Profils, tailles, thèmes (banc `simulation-profile.chromium.test.mjs`, I133)");
  p();
  p("Pour chaque profil × largeur × thème, chaque scène est rendue sur la carte de base, puis chaque clé qui la touche (écran nommé par la fiche,");
  p("ou effet vu hors de lui) est allumée dans l'ordre, cumulativement : rendu avant / an / éteinte. Contrôles : `pageerror` 0, réseau 0, Rückweg");
  p("à l'octet, audit maquette (`pruefen` : défilement en largeur, contraste ≥ 4,5:1 (3:1 grand texte), px en ligne hors 1px, `<select>`,");
  p("« h », date AAAA-MM-JJ, boutons nommés, cibles ≥ 2,25rem au téléphone) — un écart n'est imputé à la clé que s'il n'existait pas avant elle sur la");
  p("même scène ; textes interdits (montant de paie, motif d'absence, ville, « h ») ; hors GF/Administrator : aucun montant en € nouveau ;");
  p(`Mitarbeiter : sur son écran (${MA_SZENEN.join(", ")}) aucun montant, aucun motif d'absence, aucune ville, aucun autre nom que le sien (« ${MA_NAME} ») ;`);
  p(`Pilot : monté seulement pour ${SZENEN_NUR.pilot.join(" et ")} (fiches pilot_1219 et ecran_nutzen_1219), jamais pour un autre profil.`);
  p();
  p("| Fuseau | Configurations | Rendus | pageerror | Réseau | Clés rouges | Clés avec écart CSS | Dérives moteur |");
  p("|---|---|---|---|---|---|---|---|");
  for (const x of prof) {
    const rot = Object.values(x.cles).filter((v) => v.rot.length).length, css = Object.values(x.cles).filter((v) => v.css.length).length;
    p(`| ${x.tz} | ${x.konfigurationen} | ${x.renders} | ${x.pageerror} | ${x.anfragen} | ${rot} | ${css} | ${x.drift.length} |`);
  }
  p();
  const zeilen = Object.entries(P).filter(([, v]) => v.rot.size || v.css.size);
  if (zeilen.length) {
    p("### Rouges et écarts imputés à une clé");
    p();
    for (const [k, v] of zeilen) {
      const c = r.cles.find((x) => x.cle === k);
      p(`- n° ${c ? c.nr : "?"} \`${k}\` : ${v.rot.size} rouge(s), ${v.css.size} écart(s) CSS.`);
      for (const x of [...v.rot].slice(0, 6)) p(`  - rouge : ${x}`);
      if (v.rot.size > 6) p(`  - … ${v.rot.size - 6} de plus`);
      for (const x of [...v.css].slice(0, 6)) p(`  - CSS : ${x}`);
      if (v.css.size > 6) p(`  - … ${v.css.size - 6} de plus`);
    }
  } else p("**Aucun rouge, aucun écart CSS imputé à une clé, sur tous les profils, tailles, thèmes et fuseaux.**");
  p();
  const drift = new Map();
  for (const x of prof) for (const d of x.drift) { const k = ohneCfg(d); const e = drift.get(k) || new Set(); e.add(d.split(" ")[0]); drift.set(k, e); }
  p(`### Dérives entre deux clés à écran (clés moteur) : ${drift.size ? "" : "aucune"}`);
  if (drift.size) { p(); for (const [k, v] of drift) p(`- ${k} — ${v.size} configuration(s) (${[...v].slice(0, 4).join(", ")}${v.size > 4 ? ", …" : ""})`); }
  p();
  const vorher = new Map();
  for (const x of prof) for (const [k, cfgs] of Object.entries(x.vorher)) { const e = vorher.get(k) || new Set(); for (const c of cfgs) e.add(c.split("@")[0]); vorher.set(k, e); }
  p("### Déjà là AVANT la liste c2 (carte de base ; non imputé, à traiter par le propriétaire de l'écran)");
  p();
  if (!vorher.size) p("Aucun.");
  for (const [k, v] of [...vorher].sort()) { const [sz, art, ...rest] = k.split(":"); p(`- ${sz} · ${art === "css" ? "CSS" : art === "text" ? "texte" : art} : ${rest.join(":")} — profils : ${[...v].join(", ")}`); }
  p();
  const ma = prof.flatMap((x) => Object.entries(x.maMontiert || {}).map(([k, m]) => [k.split("@")[0], m]));
  const montiert = [...new Set(ma.filter(([, m]) => m).map(([s]) => s))], nicht = [...new Set(ma.filter(([, m]) => !m).map(([s]) => s))].filter((s) => !montiert.includes(s));
  p(`Profil \`mitarbeiter\` : écrans montés (scène forcée) : ${montiert.join(", ") || "aucun"} ; non montés : ${nicht.join(", ") || "aucun"} (Pilot : jamais pour un MA, voulu).`);
  p("Les écrans du bureau montés de force pour le MA ne sont pas dans son app (menu par droits) : on y vérifie seulement qu'aucun montant, motif ou ville n'apparaît **à l'allumage** d'une clé.");
}

/** Section « Rejeu sur le train » : les clés absentes de la tête de la pose, simulées sur la tête du train. */
function patchAbschnitt(p, o, r, prof, patch) {
  const P = profilZusammen(prof), Q = profilZusammen(patch.prof);
  p(`## Rejeu avec ${patch.name} (I153)`);
  p();
  p(`Même tête, même ordre, mêmes bancs, avec le patch appliqué par \`git apply\` dans un worktree jetable (rien de poussé dans src). Principal : ${patch.r.zonen ? patch.r.zonen.map((z) => `${z.tz} ${z.ok} OK / ${z.rouge} rouge(s), pageerror ${z.pageerror}, réseau ${z.anfragen}`).join(" ; ") : "—"}. Profils : ${patch.prof.map((x) => `${x.tz} ${x.konfigurationen} configurations, ${x.renders} rendus, pageerror ${x.pageerror}, réseau ${x.anfragen}`).join(" ; ") || "non joué"}.`);
  p();
  p("| # | Clé | Sans le patch | Avec le patch | Verdict |");
  p("|---|---|---|---|---|");
  for (const c of r.cles) {
    const a = P[c.cle], b = Q[c.cle];
    if (!a || (!a.rot.size && !a.css.size && (!b || (!b.rot.size && !b.css.size)))) continue;
    const z = (x) => (x ? `${x.rot.size} rouge(s), ${x.css.size} écart(s) CSS${x.css.size ? ` (${[...x.css][0].replace(/\s*\(.*$/, "")})` : ""}` : "—");
    p(`| ${c.nr} | \`${c.cle}\` | ${z(a)} | ${z(b)} | **${endVerdikt(c, a, patch)}** |`);
  }
  p();
}

function zugAbschnitt(p, o, r, zug) {
  const neu = zug.r.cles.filter((c) => { const a = r.cles.find((x) => x.cle === c.cle); return a && a.ergebnis === "non simulée" && c.ergebnis !== "non simulée"; });
  const P = profilZusammen(zug.prof);
  p(`## Rejeu sur le train (I129) : \`reprise/c2-train-essai-1219\` @ \`${zug.o.kopf}\``);
  p();
  p(`Même ordre, même carte de base, mêmes bancs, sur la tête du train ; ${zug.r.zonen ? zug.r.zonen.map((z) => `${z.tz} ${z.ok} OK / ${z.rouge} rouge(s)`).join(" ; ") : ""} (toutes les clés du train, cumulativement). Les clés ci-dessous étaient absentes de la tête de la pose.`);
  if (zug.prof.length) p(`Banc profils : ${zug.prof.map((x) => `${x.tz} ${x.konfigurationen} configurations, ${x.renders} rendus, pageerror ${x.pageerror}, réseau ${x.anfragen}`).join(" ; ")}.`);
  p();
  p("| # | Clé | Écran(s) | Résultat | Profils × tailles × thèmes | Verdict |");
  p("|---|---|---|---|---|---|");
  for (const c of neu) {
    const pp = P[c.cle];
    const pz = !zug.prof.length ? "non joué" : !pp ? "—" : (pp.rot.size || pp.css.size ? `${pp.rot.size} rouge(s), ${pp.css.size} écart(s) CSS` : "OK") + (Object.keys(pp.wirkung).length ? ` ; effet : ${Object.entries(pp.wirkung).map(([sz, d]) => `${sz} (${[...d].join(", ")})`).join(" ; ")}` : "");
    const v = verdikt(c, pp);
    p(`| ${c.nr} | \`${c.cle}\` | ${c.szenen.join(", ") || "moteur"} | ${c.ergebnis}${c.ergebnis === "rouge" ? " : " + [...c.je[390], ...c.je[1280]].slice(0, 2).join(" ; ") : ""} | ${pz} | **${!/^ALLUMER/.test(v) ? v : zug.prof.length ? "ALLUMER (après la pose du train)" : "EN ATTENTE (banc profils sur le train à jouer)"}** |`);
  }
  const rest = zug.r.cles.filter((c) => c.ergebnis === "non simulée");
  p();
  p(`Toujours absentes du train : ${rest.map((c) => `n° ${c.nr} \`${c.cle}\``).join(", ") || "aucune"} → **EN ATTENTE** (train I129, integration).`);
  const rot = zug.r.cles.filter((c) => c.ergebnis === "rouge" && !neu.includes(c));
  if (rot.length) p(`Rouges du train sur des clés déjà simulées sur la pose : ${rot.map((c) => `n° ${c.nr} \`${c.cle}\``).join(", ")}.`);
  p();
}

/** Verdict ZÉRO OUBLI (LIVRAISON-COMPLETE §B) d'une clé c2 : ALLUMER, CORRIGER (motif), EN ATTENTE (raison). */
export function verdikt(c, p) {
  if (c.statut === "sans objet") return `SANS OBJET (${OHNE_SCHLUESSEL[c.cle] || c.warum} ; clé lue par aucun code)`;
  if (c.ergebnis === "non simulée") return /RACCORD/.test(c.warum || "") ? "EN ATTENTE (correctif C1 RACCORD)" : "EN ATTENTE (branche pas encore dans la tête)";
  if (c.ergebnis === "rouge") return "CORRIGER (rouge de la simulation)";
  if (p && p.rot.size) return "CORRIGER (profils : " + [...p.rot][0].replace(/\s*\(.*$/, "") + ")";
  if (p && p.css.size) return "CORRIGER (CSS : " + [...p.css][0].replace(/\s*\(.*$/, "") + (KORRIGIEREN[c.cle] ? ` → ${KORRIGIEREN[c.cle]}` : "") + ")";
  if (KORRIGIEREN[c.cle]) return `CORRIGER (${KORRIGIEREN[c.cle]})`;
  // règle C1 (incident 04:50Z) : aucune clé concept:v2_* rallumée en prod avant le hotfix7 ; Terrain MA : hotfix 37181e7807 requis
  if (/^concept:v2_/.test(c.cle)) return `ALLUMER après hotfix7${(c.szenen || []).includes("terrainMa") ? " ; hotfix 37181e7807 requis (Terrain MA)" : ""}`;
  return "ALLUMER";
}
/** Clés simulées vertes mais qu'il faut corriger avant d'allumer (lecture absente ; voir « Observations »). */
export const KORRIGIEREN = {
  // I153 : n° 47 population retirée — correctif I147 (cc102efa60) dans la tête (fusion 226) : profilTor.js importe populationTor.js
  // n° 28 Tafel : l'écart CSS (date ISO « Stand ») attend I146 ; aucune branche reprise/c2-*stand* ni besoins/n1-stand poussée (19.12)
  "concept:v2_ecran_tafel_1219": "I146 (date « Stand » ISO ; correctif non poussé)",
};

/** I153 : verdict final — un écart CSS que le patch BESOIN C1 fait disparaître (profils propres, principal OK avec le patch)
 *  devient « ALLUMER après hotfix7 et après le patch … (BESOIN C1) ». */
export function endVerdikt(c, pp, patch = null) {
  const v = verdikt(c, pp);
  if (!patch || !/^CORRIGER \(CSS/.test(v)) return v;
  const q = profilZusammen(patch.prof)[c.cle], rc = patch.r.cles.find((x) => x.cle === c.cle);
  if (q && !q.rot.size && !q.css.size && rc && rc.ergebnis === "OK") return `ALLUMER après hotfix7 et après ${patch.name}`;
  return `${v} ; avec ${patch.name} : ${q ? `${q.rot.size} rouge(s), ${q.css.size} écart(s) CSS` : "non rejouée"}${q && q.css.size ? ` (${[...q.css][0].replace(/\s*\(.*$/, "")})` : ""}`;
}
/** I153 : verdicts §B (LIVRAISON-COMPLETE) de toutes les clés c2, dans l'ordre. */
export function verdikteB(o, r, prof = [], patch = null) {
  const oc = new Map((o.cles || []).map((c) => [c.cle, c]));
  const P = profilZusammen(prof);
  return r.cles.map((c) => {
    const x = oc.has(c.cle) && c.ergebnis === "non simulée" ? { ...c, statut: oc.get(c.cle).statut, warum: oc.get(c.cle).warum } : c;
    return { nr: x.nr, cle: x.cle, szenen: x.szenen, verdikt: endVerdikt(x, P[x.cle], patch) };
  });
}

export function mdSchreiben(o, r, prof = [], zug = null, patch = null) {
  // I153 : le statut et sa raison viennent de l'ordre (--ordre, régénérable sans rejouer le banc)
  const oc = new Map((o.cles || []).map((c) => [c.cle, c]));
  r = { ...r, cles: r.cles.map((c) => (oc.has(c.cle) && c.ergebnis === "non simulée" ? { ...c, statut: oc.get(c.cle).statut, warum: oc.get(c.cle).warum } : c)) };
  const P = profilZusammen(prof);
  const L = [];
  const p = (s = "") => L.push(s);
  p("# Simulation de l'ordre d'allumage du compte 2 sur la pose n (C2-ALLUMAGE-SIMULATION I113, rejeu par profil I133, rejeu sur la tête I153, 19.12.2026)");
  p();
  p("**Généré** par `node scripts/c2-allumage/simulation.mjs --md <résultats> --profil <résultats>` à partir des bancs");
  p("`scripts/c2-allumage/simulation-n.chromium.test.mjs` et `simulation-profile.chromium.test.mjs`. Ne pas éditer à la main. **Rien n'est allumé** : aucune base, aucun hôte réel ;");
  p("`read_from` est simulé dans la page par le chemin des bancs (`_readFromFuerBank` + `schalterLeserSetzen`), toute requête");
  p("`http(s)` est coupée et comptée.");
  p();
  p(`- Tête simulée : \`${o.kopf}\` (reprise/pose-1218-n-essai). Ordre lu : \`${o.quellen.ordre}\`.`);
  p(`- Build factice : ${r.build || "voir PRÊT"}.`);
  if (r.nonMonte) p(`- Écran monté : chaque scène se monte sur la carte complète, base + liste c2 (assertion par écran, I153 ; Pilot n'existe qu'avec n° 38) — non montés : ${r.nonMonte.length ? r.nonMonte.join(", ") : "aucun"}.`);
  if (r.kopie) p(`- Règle C1 (04:50Z, avant hotfix7) : \`concept:v2_echte_daten_1217\` est ${o.basis.includes("concept:v2_echte_daten_1217") ? "**AN** dans la carte de base" : "AUS"} ; scène \`lageEcht\` (Lage complète sans Kopie, données absentes) : ${r.kopie.lageEcht || "non jouée"} ; bandeau Kopie (\`[data-v2-kopie]\`) visible avec echte_daten AN, carte complète : ${r.kopie.sichtbar.length ? r.kopie.sichtbar.join(", ") : "aucune scène"}.`);
  if (r.faulFehlt) p(`- Porte A61 (alerte I149) : « faul est une fonction » à chaque scène — manquante : ${r.faulFehlt.length ? r.faulFehlt.join(", ") : "aucune"} ; porte laissée par les seuls imports (avant remplissage explicite) : ${r.torVorher ? Object.entries(r.torVorher).map(([k, v]) => `${k} = ${v}`).join(", ") : "non mesurée"}.`);
  p(`- Carte de base (allumée **avant** la liste c2) : ${o.basis.length} clés (listes d'avant non EN ATTENTE, prod « an », COORD) ; retirées de la base : ${o.basisAusgelassen.length} (paie/projets, pont, « Ne PAS allumer », \`concept:v2_dossier_1218\`, « Pas à poser »).`);
  p(`- Toujours AUS : ${o.nieAn.map((k) => `\`${k}\``).join(", ")}.`);
  p(`- Largeurs : ${r.breiten.join(" et ")} CSS-px. Horloge figée (\`page.clock.setFixedTime\`) : ${r.uhr}.`);
  p(`- Scènes : ${Object.keys(SZENEN).length} écrans réels (scène du banc C2-ZUGANG, données INVENTÉES) ; \`FaulerBildschirm.jsx\`, \`rechte.js\` et \`fixProfileSicht1216.js\` chargés comme dans l'app, sous la forme \`import * as … from "src/…"\` (porte A61 \`kern/appTor.js\` : sans eux, Pilot ne se monte pas).`);
  if (prof.length) {
    const q = prof[0];
    p(`- Profils (banc profils) : ${q.profile.map((d) => `\`${d}\``).join(", ")} × largeurs ${q.breiten.join(", ")} × ${q.themen.map((t) => (t === "hell" ? "clair" : "sombre")).join(" et ")} ; fuseaux ${prof.map((x) => x.tz).join(" et ")} ; ${prof.reduce((a, x) => a + x.konfigurationen, 0)} configurations, ${prof.reduce((a, x) => a + x.renders, 0)} rendus.`);
  }
  p();
  p("Pour chaque clé simulée, dans l'ordre et cumulativement (les clés d'avant restent « an ») : sur chaque scène et chaque largeur,");
  p("rendu **avant**, rendu clé **an** (remontage complet = « recharger »), puis rendu clé **éteinte** : `pageerror` = 0, requêtes = 0,");
  p("écran monté (ancre attachée) pour les écrans que la fiche nomme, aucun texte interdit **nouveau** (montant de paie, motif d'absence,");
  p("ville d'un Mitarbeiter, « h » au lieu de « Std. »), et **Rückweg** : le DOM éteint = le DOM d'avant, à l'octet.");
  p();
  p("## Résultat");
  p();
  const rot = r.cles.filter((c) => c.ergebnis === "rouge");
  p(`**${r.cles.filter((c) => c.ergebnis === "OK").length} OK, ${rot.length} rouge(s)**, ${r.cles.filter((c) => c.ergebnis === "non simulée").length} non simulées (absentes de la tête, ou AUS par condition / Lohn-Projekte).`);
  if (r.zonen) p(`Fuseaux joués : ${r.zonen.map((z) => `${z.tz} ${z.ok} OK / ${z.rouge} rouge(s), pageerror ${z.pageerror}, réseau ${z.anfragen}`).join(" ; ")}.`);
  p(`pageerror total : ${r.pageerror} ; requêtes réseau : ${r.anfragen} ; scènes instables (deux rendus identiques différents) : ${r.instabil.length ? r.instabil.join(", ") : "aucune"}.`);
  if (r.vorher.length) p(`Textes déjà présents **avant** la liste c2 (non comptés comme rouges) : ${r.vorher.map((v) => `${v.szene}@${v.breite} ${v.name} « ${v.extrait} »`).join(" ; ")}.`);
  p();
  p("« Effet visible » : scènes dont le DOM change quand la clé passe à « an » (1280 ; « aucun » = l'app reste identique à l'octet).");
  p();
  p("| Bloc | # | Clé | Écran(s) | 390 | 1280 | Effet visible | Résultat | Profils × tailles × thèmes | Verdict |");
  p("|---|---|---|---|---|---|---|---|---|---|");
  for (const c of r.cles) {
    const ecr = c.szenen.length ? c.szenen.join(", ") : (c.ergebnis === "non simulée" ? "—" : "moteur : toutes (" + Object.keys(SZENEN).length + ")");
    const zelle = (b) => c.ergebnis === "non simulée" ? "—" : (c.je[b]?.length ? "rouge : " + c.je[b].join(" ; ") : "OK");
    const eff = c.ergebnis === "non simulée" ? "—" : (c.wirkung && c.wirkung[1280].length ? c.wirkung[1280].join(", ") : "aucun");
    const pp = P[c.cle];
    const pz = c.ergebnis === "non simulée" ? "—" : !prof.length ? "non joué" : !pp ? "—" : (pp.rot.size || pp.css.size ? `${pp.rot.size} rouge(s), ${pp.css.size} écart(s) CSS` : "OK") + (Object.keys(pp.wirkung).length ? ` ; effet : ${Object.entries(pp.wirkung).map(([sz, d]) => `${sz} (${[...d].join(", ")})`).join(" ; ")}` : "");
    p(`| ${c.bloc ?? "—"} | ${c.nr} | \`${c.cle}\` | ${ecr} | ${zelle(390)} | ${zelle(1280)} | ${eff} | ${c.ergebnis === "non simulée" ? `non simulée : ${c.warum}` : c.ergebnis + (c.warum ? ` (${c.warum})` : "")} | ${pz} | **${endVerdikt(c, pp, patch)}** |`);
  }
  p();
  p("## Observations (pas des rouges)");
  p();
  const sim = r.cles.filter((c) => c.ergebnis !== "non simulée" && c.wirkung);
  const ohne = sim.filter((c) => c.szenen.length && !c.szenen.some((s) => c.wirkung[1280].includes(s)));
  const anders = sim.filter((c) => c.wirkung[1280].some((s) => !c.szenen.includes(s)) && c.szenen.length);
  p(`- Écran nommé par la fiche, mais DOM inchangé à l'allumage (effet attendu ailleurs, profil, données réelles ou relais du compte 1) : ${ohne.map((c) => `n° ${c.nr} \`${c.cle}\` (${c.szenen.join(", ")})`).join(" ; ") || "aucune"}.`);
  p(`- Effet visible sur un écran que la fiche ne nomme pas : ${anders.map((c) => `n° ${c.nr} \`${c.cle}\` → ${c.wirkung[1280].filter((s) => !c.szenen.includes(s)).join(", ")}`).join(" ; ") || "aucune"}.`);
  if (!prof.length) p("- Les scènes sont jouées avec le profil `chefin` (comme le banc C2-ZUGANG) ; l'écran du Mitarbeiter (n° 41) n'est donc pas vu avec un compte MA.");
  p();
  p("### Ce que chaque fiche doit dire (I133)");
  p();
  p("| # | Clé | Observation | Fiche | Décision |");
  p("|---|---|---|---|---|");
  for (const f of FICHEN_URTEIL) p(`| ${f.nr} | \`${f.cle}\` | ${f.beob} | ${f.fiche} | ${f.urteil} |`);
  if (prof.length) profilAbschnitt(p, o, r, prof, P);
  p("- `init_logic$17` (cycle d'imports) : non rencontré ; le patch garde-cycles/01 n'a pas été appliqué.");
  p();
  if (zug) zugAbschnitt(p, o, r, zug);
  if (patch) patchAbschnitt(p, o, r, prof, patch);
  p("## Pas à poser, Lohn/Projekte : restées AUS");
  p();
  p("| Clé | État dans l'ordre | Simulation |");
  p("|---|---|---|");
  for (const a of o.ausschluss) p(`| \`${a.cle}\` | ${a.etat} | ${o.basis.includes(a.cle) ? "clé du compte 1 (ordre de C) : dans la carte de base" : "AUS pendant toute la simulation (jamais dans la carte)"} |`);
  p();
  p(`Retirées de la carte de base bien qu'« an » en prod ou dans une liste d'avant (paie/projets, « zweiter », ordre c2) : ${o.basisAusgelassen.filter((k) => !o.cles.some((c) => c.cle === k)).map((k) => `\`${k}\``).join(", ")}.`);
  p();
  p("## Rejouer");
  p();
  p("```");
  p("node scripts/c2-allumage/simulation.mjs --ordre");
  p("SIMULATION_AUS=<résultat.json> TZ=UTC npx vitest run scripts/c2-allumage/simulation-n.chromium.test.mjs --maxWorkers=1");
  p("SIMULATION_PROFIL_AUS=<profil.json> TZ=UTC npx vitest run scripts/c2-allumage/simulation-profile.chromium.test.mjs --maxWorkers=1");
  p("(les deux bancs aussi en TZ=Europe/Berlin ; sur le train : mêmes commandes dans un worktree de sa tête, ordre → simulation-ordre-train.json)");
  p("node scripts/c2-allumage/simulation.mjs --md <résultat UTC> <résultat Berlin> --profil <profil UTC> <profil Berlin> \\");
  p("  --zug-ordre scripts/c2-allumage/simulation-ordre-train.json --zug-md <train UTC> <train Berlin> [--zug-profil …] --build \"<build>\"");
  p("```");
  return L.join("\n") + "\n";
}

function main(argv) {
  if (argv.includes("--ordre")) {
    const ordreText = gitShow(QUELLEN.ordre);
    const avantTexte = QUELLEN.avant.map(gitShow);
    const prod = JSON.parse(gitShow(QUELLEN.prod)), coord = JSON.parse(gitShow(QUELLEN.coord));
    const inTete = (k) => gitOk(["cat-file", "-e", `HEAD:${slug(k)}`]);
    const kopf = execFileSync("git", ["rev-parse", "--short=10", "HEAD"]).toString().trim();
    const gelesen = (k) => gitOk(["grep", "-q", "-F", k, "HEAD", "--", ...SRC_OHNE_PAIE]);
    const o = ordreBauen({ ordreText, avantTexte, prod, coord, inTete, bed: bedingungen(), kopf, gelesen });
    fs.writeFileSync(ORDRE_JSON, JSON.stringify(o, null, 1) + "\n");
    console.log(`${path.relative(process.cwd(), ORDRE_JSON)} : ${o.cles.length} clés (${o.cles.filter((c) => c.statut === "simulée").length} simulées), base ${o.basis.length}`);
    return 0;
  }
  const i = argv.indexOf("--md");
  if (i >= 0 && argv[i + 1]) {
    const o = JSON.parse(fs.readFileSync(ORDRE_JSON, "utf8"));
    const nach = (flag) => { const j = argv.indexOf(flag); if (j < 0) return []; const out = []; for (let k = j + 1; k < argv.length && !argv[k].startsWith("--"); k++) out.push(argv[k]); return out; };
    const lies = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
    const r = zusammenfuehren(nach("--md").map(lies));
    const b = argv.indexOf("--build"); if (b >= 0 && argv[b + 1]) r.build = argv[b + 1];
    const prof = nach("--profil").map(lies);
    // rejeu sur le train (I129) : l'ordre lu sur sa tête, ses résultats ; seules les clés absentes de la tête de la pose comptent
    const zo = nach("--zug-ordre"), zr = nach("--zug-md"), zp = nach("--zug-profil");
    const zug = zo.length && zr.length ? { o: lies(zo[0]), r: zusammenfuehren(zr.map(lies)), prof: zp.map(lies) } : null;
    const pm = nach("--patch-md"), pp = nach("--patch-profil"), pn = nach("--patch-name");
    const patch = pm.length ? { name: pn.join(" ") || "?", r: zusammenfuehren(pm.map(lies)), prof: pp.map(lies) } : null;
    if (argv.includes("--b")) { for (const v of verdikteB(o, r, prof, patch)) console.log(`${v.nr}\t${v.cle}\t${(v.szenen || []).join(", ") || "moteur"}\t${v.verdikt}`); return 0; }
    fs.writeFileSync(MD, mdSchreiben(o, r, prof, zug, patch));
    console.log(`${MD} écrit`);
    return 0;
  }
  console.error("usage : simulation.mjs --ordre | --md <résultat.json>… [--profil <profil.json>…] [--build <texte>]");
  return 2;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)));
