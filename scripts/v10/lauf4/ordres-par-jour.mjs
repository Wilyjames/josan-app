// ============================================================
//  LAUF 4 · LES ORDRES PAR LOT DE JOURS, DÉRIVÉS DU PLAN DE COUVERTURE
//  (K11, sur demande de la fenêtre de coordination, 12.10.2026).
//
//  Ce script ne décide rien et n'invente aucune date : il croise le plan
//  posé (DECKUNG-PLAN-LAUF-4.json) avec la seule source qui associe un
//  élément à un JOUR calendaire, la prose du Drehbuch v3
//  (DREHBUCH-14-TAGE.json, jours 1 à 14, 26.11 au 09.12). Pour chaque jour,
//  l'union de ce que la prose nomme dans ses `deckt` (fonctions, portes,
//  vues, onglets, écrans) est confrontée aux trous du plan : ce qui reste
//  un trou ce jour-là devient un ordre. Un lien de LIENS-LAUF-4.json (K1)
//  entre dans l'ordre du jour où sa porte d'écriture est citée par la
//  prose de ce jour, et seulement s'il est encore un trou.
//
//  LA TROISIÈME SEMAINE (K7, jours 15 à 21, T15 à T17) N'A PAS DE PROSE
//  PAR JOUR : aucune source ne date ses maillons. Leur fichier liste donc
//  les maillons encore trous, chaîne par chaîne, SANS jour — dater
//  chacun est le travail de conversion de K7, pas une donnée que ce
//  script peut lire ailleurs que dans une invention.
//
//  Usage : node scripts/v10/lauf4/ordres-par-jour.mjs
//  Écrit docs/AUTOPILOT/VT2609/LAUF-4/ORDRES-K5-LAUF-4.json (jours 1 à 7),
//  ORDRES-K6-LAUF-4.json (jours 8 à 14), ORDRES-K7-LAUF-4.json (T15 à T17).
// ============================================================
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "./geste-schema.mjs";
import { registreLesen } from "./liens-format.mjs";

const LAUF4 = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4");
const lire = (p) => JSON.parse(readFileSync(p, "utf8"));
const PLAN = lire(join(LAUF4, "DECKUNG-PLAN-LAUF-4.json"));
const V3 = lire(join(RACINE, "docs", "AUTOPILOT", "VT2609", "DREHBUCH-14-TAGE.json"));
const LIENS_CHEMIN = [join(LAUF4, "LIENS-LAUF-4.json"), join(RACINE, "docs", "AUTOPILOT", "VT2609", "LIENS-LAUF-4.json")];
const liensJson = LIENS_CHEMIN.find(existsSync);
const LIENS = liensJson ? registreLesen(liensJson) : { liens: [] };

/** Les familles que les ordres portent : les trois demandées, plus les écrans sous une seule famille. */
const FAMILLES_JOUR = ["funktion", "tor-schreiben", "tor-lesen", "ansicht", "ma-tab", "schirm-p5"];
const DECKT_ART = { funktion: "funktion", "tor-schreiben": "tor", "tor-lesen": "tor", ansicht: "ansicht", "ma-tab": "ma-tab", "schirm-p5": "schirm-p5" };

// Les trous actuels, par famille → Set des clés (sans leur préfixe d'art pour « tor »,
// où les deux familles tor-schreiben et tor-lesen partagent le préfixe `tor:`).
const trousParFamille = {};
for (const f of FAMILLES_JOUR) trousParFamille[f] = new Set((PLAN.trous.parFamille[f] || []).map((t) => t.key));
const trouLien = new Set((PLAN.trous.parFamille.lien || []).map((t) => t.key));
const titreElement = new Map();
for (const [f, l] of Object.entries(PLAN.trous.parFamille)) for (const t of l) if (t.titel) titreElement.set(t.key, t.titel);

// Porte d'écriture → liens dont elle est l'écrivain (K1, LIENS-LAUF-4.json).
const liensDeLaPorte = new Map();
for (const l of LIENS.liens || []) {
  const porte = l && l.ecrivain && l.ecrivain.porte;
  if (!porte) continue;
  if (!liensDeLaPorte.has(porte)) liensDeLaPorte.set(porte, []);
  liensDeLaPorte.get(porte).push(l.id);
}

/** Pour un jour du Drehbuch v3, l'union des deckt cités (toutes sources, tous profils), triée. */
function decktDuJour(tag) {
  const aus = new Set();
  for (const gs of Object.values(tag.profile || {})) for (const g of gs) for (const d of g.deckt || []) aus.add(String(d));
  return aus;
}

function ordreDuJour(tag) {
  const cites = decktDuJour(tag);
  const ordre = { tag: tag.datum };
  for (const f of FAMILLES_JOUR) {
    const art = DECKT_ART[f];
    // `tor:` est partagé par deux familles (tor-schreiben, tor-lesen) ; chaque porte n'appartient
    // qu'à l'une, et PLAN.trous.parFamille[f] ne contient déjà que les clés de CETTE famille.
    const manquants = [...cites].filter((d) => d.startsWith(art + ":") && trousParFamille[f].has(d));
    if (manquants.length) ordre[f] = manquants.sort().map((k) => ({ key: k, titel: titreElement.get(k) || null }));
  }
  // Les liens : via les portes citées ce jour (deckt `tor:…`, écriture).
  const portesDuJour = [...cites].filter((d) => d.startsWith("tor:")).map((d) => d.slice(4));
  const liens = new Set();
  for (const porte of portesDuJour) for (const lid of liensDeLaPorte.get(porte) || []) if (trouLien.has(`lien:${lid}`)) liens.add(lid);
  if (liens.size) ordre.lien = [...liens].sort().map((k) => ({ key: `lien:${k}`, titel: titreElement.get(`lien:${k}`) || null }));
  const n = FAMILLES_JOUR.reduce((s, f) => s + (ordre[f] || []).length, 0) + (ordre.lien || []).length;
  ordre._compte = n;
  return ordre;
}

function ecrireLot(nom, indices, von, bis) {
  const jours = indices.map((i) => ordreDuJour(V3.tage[i]));
  const total = jours.reduce((s, j) => s + j._compte, 0);
  const out = {
    _: `Les ordres du lot ${nom}, dérivés du plan de couverture (scripts/v10/lauf4/ordres-par-jour.mjs). Pour chaque jour, ce que la prose du Drehbuch v3 nomme et que le Drehbuch structuré ne couvre pas encore, ni au banc ni à l'écran. Un élément absent de la prose d'un jour n'y figure pas : voir DECKUNG-PLAN-LAUF-4.json pour le total, qui compte aussi ce qu'aucun jour ne nomme.`,
    lot: nom, fenetre: { von, bis }, planDe: PLAN.quellen && PLAN.quellen.drehbuch, totalOrdres: total,
    jours,
  };
  const chemin = join(LAUF4, `ORDRES-${nom}-LAUF-4.json`);
  writeFileSync(chemin, JSON.stringify(out, null, 1) + "\n");
  console.log(`${nom} (${von} à ${bis}) : ${total} ordres sur ${jours.length} jours → ${chemin.replace(RACINE + "/", "")}`);
}

function ecrireK7() {
  const ketten = (PLAN.ketten || []).filter((k) => ["T15", "T16", "T17"].includes(k.id));
  const chaines = [];
  for (const k of ketten) {
    const maillons = [];
    for (let i = 1; i <= k.maillons; i++) {
      const key = `kette:${k.id}|${i}`;
      const estTrou = Object.values(PLAN.trous.parFamille.kette || []).some((t) => t.key === key);
      if (estTrou) maillons.push({ key, titel: titreElement.get(key) || null });
    }
    if (maillons.length) chaines.push({ kette: k.id, nom: k.name, maillons });
  }
  const out = {
    _: "Les ordres du lot K7 (troisième semaine, T15 à T17), dérivés du plan de couverture. AUCUNE SOURCE NE DATE CES MAILLONS PAR JOUR : la prose du Drehbuch v3 s'arrête au 09.12 (jour 14) ; dater chacun des jours 15 à 21 (10.12 au 16.12) est le travail de conversion de K7, pas une donnée lue ailleurs.",
    lot: "K7", fenetre: { von: "2026-12-10", bis: "2026-12-16" }, note: "sans jour : voir l'avertissement ci-dessus",
    totalMaillons: chaines.reduce((s, c) => s + c.maillons.length, 0),
    chaines,
  };
  const chemin = join(LAUF4, "ORDRES-K7-LAUF-4.json");
  writeFileSync(chemin, JSON.stringify(out, null, 1) + "\n");
  console.log(`K7 (T15 à T17, sans jour) : ${out.totalMaillons} maillons → ${chemin.replace(RACINE + "/", "")}`);
}

if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) {
  ecrireLot("K5", [0, 1, 2, 3, 4, 5, 6], "2026-11-26", "2026-12-02");
  ecrireLot("K6", [7, 8, 9, 10, 11, 12, 13], "2026-12-03", "2026-12-09");
  ecrireK7();
}
