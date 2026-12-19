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
// scène → [ancre de l'écran (attachée = monté)]
export const SZENEN = {
  lage: '[data-anker="v2.lage.kopf"], [data-anker="v2.lage.voll"]',
  lageVoll: '[data-anker="v2.lage.voll"]',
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

export function ordreBauen({ ordreText, avantTexte, prod, coord, inTete, bed, kopf }) {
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
export function mdSchreiben(o, r) {
  const L = [];
  const p = (s = "") => L.push(s);
  p("# Simulation de l'ordre d'allumage du compte 2 sur la pose n (C2-ALLUMAGE-SIMULATION, lot I113, 19.12.2026)");
  p();
  p("**Généré** par `node scripts/c2-allumage/simulation.mjs --md <résultat>` à partir du banc");
  p("`scripts/c2-allumage/simulation-n.chromium.test.mjs`. Ne pas éditer à la main. **Rien n'est allumé** : aucune base, aucun hôte réel ;");
  p("`read_from` est simulé dans la page par le chemin des bancs (`_readFromFuerBank` + `schalterLeserSetzen`), toute requête");
  p("`http(s)` est coupée et comptée.");
  p();
  p(`- Tête simulée : \`${o.kopf}\` (reprise/pose-1218-n-essai). Ordre lu : \`${o.quellen.ordre}\`.`);
  p(`- Build factice : ${r.build || "voir PRÊT"}.`);
  p(`- Carte de base (allumée **avant** la liste c2) : ${o.basis.length} clés (listes d'avant non EN ATTENTE, prod « an », COORD) ; retirées de la base : ${o.basisAusgelassen.length} (paie/projets, pont, « Ne PAS allumer », \`concept:v2_dossier_1218\`, « Pas à poser »).`);
  p(`- Toujours AUS : ${o.nieAn.map((k) => `\`${k}\``).join(", ")}.`);
  p(`- Largeurs : ${r.breiten.join(" et ")} CSS-px. Horloge figée (\`page.clock.setFixedTime\`) : ${r.uhr}.`);
  p(`- Scènes : ${Object.keys(SZENEN).length} écrans réels (scène du banc C2-ZUGANG, données INVENTÉES).`);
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
  p("| Bloc | # | Clé | Écran(s) | 390 | 1280 | Effet visible | Résultat |");
  p("|---|---|---|---|---|---|---|---|");
  for (const c of r.cles) {
    const ecr = c.szenen.length ? c.szenen.join(", ") : (c.ergebnis === "non simulée" ? "—" : "moteur : toutes (" + Object.keys(SZENEN).length + ")");
    const zelle = (b) => c.ergebnis === "non simulée" ? "—" : (c.je[b]?.length ? "rouge : " + c.je[b].join(" ; ") : "OK");
    const eff = c.ergebnis === "non simulée" ? "—" : (c.wirkung && c.wirkung[1280].length ? c.wirkung[1280].join(", ") : "aucun");
    p(`| ${c.bloc ?? "—"} | ${c.nr} | \`${c.cle}\` | ${ecr} | ${zelle(390)} | ${zelle(1280)} | ${eff} | ${c.ergebnis === "non simulée" ? `non simulée : ${c.warum}` : c.ergebnis + (c.warum ? ` (${c.warum})` : "")} |`);
  }
  p();
  p("## Observations (pas des rouges)");
  p();
  const sim = r.cles.filter((c) => c.ergebnis !== "non simulée" && c.wirkung);
  const ohne = sim.filter((c) => c.szenen.length && !c.szenen.some((s) => c.wirkung[1280].includes(s)));
  const anders = sim.filter((c) => c.wirkung[1280].some((s) => !c.szenen.includes(s)) && c.szenen.length);
  p(`- Écran nommé par la fiche, mais DOM inchangé à l'allumage (effet attendu ailleurs, profil, données réelles ou relais du compte 1) : ${ohne.map((c) => `n° ${c.nr} \`${c.cle}\` (${c.szenen.join(", ")})`).join(" ; ") || "aucune"}.`);
  p(`- Effet visible sur un écran que la fiche ne nomme pas : ${anders.map((c) => `n° ${c.nr} \`${c.cle}\` → ${c.wirkung[1280].filter((s) => !c.szenen.includes(s)).join(", ")}`).join(" ; ") || "aucune"}.`);
  p("- Les scènes sont jouées avec le profil `chefin` (comme le banc C2-ZUGANG) ; l'écran du Mitarbeiter (n° 41) n'est donc pas vu avec un compte MA.");
  p("- `init_logic$17` (cycle d'imports) : non rencontré ; le patch garde-cycles/01 n'a pas été appliqué.");
  p();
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
  p("node scripts/c2-allumage/simulation.mjs --md <résultat.json>");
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
    const o = ordreBauen({ ordreText, avantTexte, prod, coord, inTete, bed: bedingungen(), kopf });
    fs.writeFileSync(ORDRE_JSON, JSON.stringify(o, null, 1) + "\n");
    console.log(`${path.relative(process.cwd(), ORDRE_JSON)} : ${o.cles.length} clés (${o.cles.filter((c) => c.statut === "simulée").length} simulées), base ${o.basis.length}`);
    return 0;
  }
  const i = argv.indexOf("--md");
  if (i >= 0 && argv[i + 1]) {
    const o = JSON.parse(fs.readFileSync(ORDRE_JSON, "utf8"));
    const r = JSON.parse(fs.readFileSync(argv[i + 1], "utf8"));
    fs.writeFileSync(MD, mdSchreiben(o, r));
    console.log(`${MD} écrit`);
    return 0;
  }
  console.error("usage : simulation.mjs --ordre | --md <résultat.json>");
  return 2;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)));
