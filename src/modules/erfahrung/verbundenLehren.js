// ============================================================
//  PLAN SMART 12.11 · CH10 — L'ERFAHRUNG RELIÉE PARTOUT.
//
//  « Les leçons dans Verbunden (personne, Baustelle, client), une étape
//  ajoutée à la Kette quand une leçon l'exige […] » (V5 §3 ligne 4).
//
//  CONSTAT (lu le 12.11 sur @bcf6e6d236) :
//  ① le volet « Verbunden » d'une Baustelle (et d'un LN) juge les leçons sous
//    `{ kunde: null }` (lib/smart/verbunden.js, `lektionenFuer`). Le client du
//    chantier n'est donc JAMAIS connu : une leçon écrite pour ce client tombe en
//    « vielleicht einschlägig », et une leçon écrite pour un AUTRE client aussi.
//    Le volet montre toute la mémoire de la maison, sans trier.
//  ② la chaîne de fin de chantier (lib/ketten/baustellenende.js) n'a que ses
//    cinq étapes fixes : aucune ne lit les leçons.
//
//  CE FICHIER EST LA PARTIE PURE, dans le module Erfahrung. `src/lib` n'est
//  touché que par un PATCH remis à A.chef-lib (docs/smart-f4/PATCH-CH10-lib.diff),
//  qui APPELLE ces fonctions — aucun calcul n'y est recopié.
//
//  INTERRUPTEUR AUS par défaut : `read_from["smart.erfahrung_verbunden"] = "ein"`.
//  À AUS, chaque fonction rend exactement ce que le code d'hier calculait
//  (`{ kunde: null }`, la définition de la chaîne inchangée).
//  Fiche : docs/schalter/smart-erfahrung-verbunden.md.
// ============================================================
import { readFromKarte } from "../../data/backendFlag.js";
import { lehrenFuer, LEHRE_AKTIONEN } from "../../lib/erfahrung/lehren.js";
import { clean } from "../../lib/format.js";
import { baustellenDerWoche, lektionenFuerLage } from "./lageQuellen.js";

const txt = (v) => clean(v == null ? "" : String(v));

export const SMART_ERFAHRUNG_VERBUNDEN = "smart.erfahrung_verbunden";

export function erfahrungVerbundenAn(karte) {
  try {
    const k = karte === undefined ? readFromKarte() : karte;
    return !!k && typeof k === "object" && k[SMART_ERFAHRUNG_VERBUNDEN] === "ein";
  } catch { return false; }
}

/** Le client d'un chantier, lu dans le plan (même règle que la bande :
 *  `baustellenDerWoche`). `null` quand aucune semaine ne le nomme — jamais
 *  une supposition. */
export function kundeDerBaustelle(weeks, name) {
  const n = txt(name).toLowerCase();
  if (!n || !Array.isArray(weeks)) return null;
  for (const w of weeks) {
    const b = baustellenDerWoche(w).find((x) => txt(x.name).toLowerCase() === n && txt(x.kunde));
    if (b) return txt(b.kunde);
  }
  return null;
}

/** Le contexte sous lequel `lektionenFuer` juge les leçons d'un chantier.
 *  AUS : `{ kunde: null }`, l'appel d'hier, octet pour octet. */
export function lehreKontextFuerBaustelle(welt, name, { an } = {}) {
  const ein = an === undefined ? erfahrungVerbundenAn() : !!an;
  if (!ein) return { kunde: null };
  return { kunde: kundeDerBaustelle(welt && welt.weeks, name) };
}

/** Les leçons d'UN chantier, comme la bande les lit (`lektionenFuerLage`). */
export function lehrenDerBaustelle(lehren, { weeks = null, name = "" } = {}) {
  if (!txt(name)) return lehren == null ? lehren : [];
  return lektionenFuerLage(lehren, { baustellen: [{ name: txt(name), kunde: kundeDerBaustelle(weeks, name) || "" }] });
}

// ------------------------------------------------------------
//  L'ÉTAPE QU'UNE LEÇON EXIGE.
//
//  Une leçon « exige » une étape quand elle VAUT ici (`treffen`) ET porte une
//  action (`LEHRE_AKTIONEN` : contact de signature, conditions d'arrivée,
//  besoin matériel). Une leçon incertaine (`unklar`) ne pose rien : elle se
//  montre dans le volet, elle n'engage personne. Une leçon close non plus.
//
//  L'étape va chez le responsable du domaine de la leçon, comme les cinq
//  autres (LN → LN-Management, logement → Unterkunft, matériel →
//  Materialwirtschaft). Elle pose une TÂCHE, réversible, rien d'autre.
// ------------------------------------------------------------
export const LEKTION_SCHRITT = "lektion_beachten";
export const LEKTION_BEDINGUNG = "lektion_beachtet";
const TRAEGER_JE_BEREICH = Object.freeze({ ln: "lnb", unterkunft: "unterkunft", material: "material" });

/** Les leçons qui exigent une étape, pour un chantier. */
export function lehrenMitAktion(lehren, kontext) {
  if (lehren == null) return [];
  const aus = [];
  for (const bereich of Object.keys(TRAEGER_JE_BEREICH)) {
    const r = lehrenFuer({ lehren, bereich, kontext });
    if (!r) continue;
    for (const t of r.treffen) {
      const l = t.lehre;
      if (l && l.aktion && LEHRE_AKTIONEN[l.aktion]) aus.push(l);
    }
  }
  return aus;
}

/** Les étapes à ajouter (une par domaine, la première leçon de ce domaine
 *  la nomme ; les suivantes s'y ajoutent dans `lehren`). Définitions au
 *  format de `ketteDefinition` (lib/ketten/kette.js). */
export function lektionSchritte(lehren, kontext, { an, abNr = 6 } = {}) {
  const ein = an === undefined ? erfahrungVerbundenAn() : !!an;
  if (!ein) return [];
  const jeBereich = new Map();
  for (const l of lehrenMitAktion(lehren, kontext)) {
    if (!jeBereich.has(l.bereich)) jeBereich.set(l.bereich, []);
    jeBereich.get(l.bereich).push(l);
  }
  let nr = abNr;
  return [...jeBereich.entries()].map(([bereich, liste]) => ({
    nr: nr++,
    code: `${LEKTION_SCHRITT}_${bereich}`,
    label: "kette.schritt." + LEKTION_SCHRITT,
    wirkung: "kette.wirkung." + LEKTION_SCHRITT,
    tor: "todoRepository.todoSpeichern",
    zielTor: "Erfahrung",
    bereich: "koordination",
    umkehrbar: true,
    zugewiesen: true,
    traeger: TRAEGER_JE_BEREICH[bereich],
    vorbedingungen: [],
    bedingungCode: `${LEKTION_BEDINGUNG}_${bereich}`,
    // Ce que la tâche dit : l'action de la leçon, puis ses mots à elle.
    aufgabe: LEHRE_AKTIONEN[liste[0].aktion].label,
    lehren: liste.map((l) => ({ id: l.id, text: l.text, aktion: l.aktion })),
  }));
}

/** La chaîne de fin de chantier AVEC les étapes que ses leçons exigent.
 *  `def` est la définition normalisée (`BAUSTELLENENDE_KETTE`) ; `bauen` est
 *  `ketteDefinition` (passé par l'appelant de src/lib, pour ne pas recopier la
 *  règle de normalisation ici). AUS, ou aucune leçon : `def` tel quel. */
export function ketteMitLehren(def, { lehren = null, kontext = null, bauen, an } = {}) {
  const extra = lektionSchritte(lehren, kontext, { an, abNr: ((def && def.schritte) || []).length + 1 });
  if (!extra.length || typeof bauen !== "function") return def;
  return bauen({
    code: def.code, label: def.label,
    schritte: [...def.schritte, ...extra.map(nurDefinition)],
  });
}

/** Une étape sans ses champs d'affichage (`aufgabe`, `lehren`). */
function nurDefinition(s) {
  const d = { ...s };
  delete d.aufgabe;
  delete d.lehren;
  return d;
}

/** Ce que l'hôte pose dans le CONTEXTE de la fin de chantier : le code de
 *  l'étape, la phrase de la tâche, et les identifiants des leçons (jamais leur
 *  texte : le contexte d'une chaîne se stocke, il ne recopie pas la mémoire). */
export function lektionSchritteFuerKontext(lehren, kontext, { an } = {}) {
  return lektionSchritte(lehren, kontext, { an }).map((s) => ({
    code: s.code, aufgabe: s.aufgabe, lehrenIds: s.lehren.map((l) => l.id),
  }));
}
