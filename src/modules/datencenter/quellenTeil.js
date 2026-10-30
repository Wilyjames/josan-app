// ============================================================
//  26.10.2026 · W2 P02/P13 — LIRE LES SOURCES DONT ON A BESOIN, ET UNE FOIS.
//
//  Constat (audit du 26.10, P02/P13) : chaque passage de la Nachführung
//  Kraftstoff lisait les SEIZE magasins du centre (dont `state:dokumente`,
//  plusieurs Mo) pour n'en garder que les pièces `tb`/`anf`, toutes nées dans
//  `state:fuelreq`. Et le centre ouvert relisait les seize sources pour une
//  seule clé écrite.
//
//  Trois outils, purs ou presque :
//   · `quelleGeteilt` : une lecture EN VOL par source. Deux lecteurs qui
//     demandent la même source au même instant partagent la même promesse ;
//     toute écriture locale (`aufSchreiben`) et tout signal distant
//     (`quellenImFlugVergessen`) la font oublier, pour qu'une lecture
//     demandée APRÈS une écriture ne reçoive jamais l'état d'avant.
//   · `quellenVereinen` : reporter une lecture PARTIELLE sur la précédente,
//     source par source, sans confondre « pas relue » et « vide ».
//   · `QUELLE_FELDER` : quel champ de `quellen()` porte quelle source.
//
//  « Non lue » ≠ « vide » ≠ « illisible » : `_stand.nichtGelesen` nomme les
//  sources qu'une lecture partielle n'a pas demandées, `_stand.fehlendeQuellen`
//  celles qui ont échoué parmi les demandées — jamais les autres.
// ============================================================
import { imFlugLesen, imFlugVergessen } from "../../lib/imFlug.js";

/** Source (clé de `isoliert`) → champs de l'objet rendu par `quellen()`. */
export const QUELLE_FELDER = Object.freeze({
  "state:ln": ["lnState"],
  "state:fuelreq": ["fuelreq"],
  "state:fuhrpark": ["fuhrpark"],
  "state:verwaltung": ["verwaltung"],
  "state:antraege": ["antraege"],
  "state:qualis": ["qualis"],
  "state:lohn": ["lohn"],
  "state:baustellenfotos": ["fotos"],
  "state:rechnungzuordnung": ["rechnungZuordnung"],
  "app:stammdaten": ["mitarbeiter"],
  "state:anschlaege": ["anschlaege"],
  "state:koordination": ["berichte"],
  "state:lohnexporte": ["lohnExporte"],
  "state:dateien_archiv": ["archivierte"],
  "state:dokumentationen": ["dokumentationen"],
  "state:dokumente": ["ausgangsdokumente"],
});
export const ALLE_QUELLEN = Object.freeze(Object.keys(QUELLE_FELDER));

/** Oublie les lectures en vol (une écriture distante vient d'arriver). */
export const quellenImFlugVergessen = imFlugVergessen;

/** Une lecture en vol par source ; `lesen` n'est appelé que si aucune n'est en vol. */
export const quelleGeteilt = (quelle, lesen) => imFlugLesen("datencenter:" + quelle, lesen);

/** La liste `nur` normalisée (ou `null` = tout lire). Une source inconnue
 *  n'élargit rien et ne se tait pas : elle est simplement ignorée. */
export function nurNormal(nur) {
  if (!Array.isArray(nur)) return null;
  return new Set(nur.map(String).filter((k) => k in QUELLE_FELDER));
}

/**
 *  Reporte une lecture partielle `teil` (rendue par `quellen({ nur })`) sur la
 *  lecture précédente `alt`. Les sources relues remplacent les anciennes ;
 *  les autres gardent leur valeur ET leur état (illisible reste illisible,
 *  non lue reste non lue). Sans `alt` lisible, on rend `teil` tel quel.
 */
export function quellenVereinen(alt, teil) {
  if (!alt || !alt._stand || !teil || !teil._stand) return teil || alt || null;
  const gelesen = new Set(Array.isArray(teil._stand.gelesen) ? teil._stand.gelesen : []);
  const aus = { ...alt };
  for (const q of gelesen) for (const f of QUELLE_FELDER[q] || []) aus[f] = teil[f];
  const ohne = (liste) => (Array.isArray(liste) ? liste.filter((q) => !gelesen.has(q)) : []);
  const fehlend = [...new Set([...ohne(alt._stand.fehlendeQuellen), ...(teil._stand.fehlendeQuellen || [])])].sort();
  const altGelesen = Array.isArray(alt._stand.gelesen) ? alt._stand.gelesen : [];
  aus._stand = {
    ...alt._stand,
    gelesenAm: teil._stand.gelesenAm || alt._stand.gelesenAm || null,
    fehlendeQuellen: fehlend,
    nichtGelesen: ohne(alt._stand.nichtGelesen),
    gelesen: [...new Set([...altGelesen, ...gelesen])].sort(),
  };
  return aus;
}

/**
 *  Le lecteur d'UN appel de `quellen({ nur })`. `nimm(quelle, leer, lesen)`
 *  lit la source si elle est demandée (une lecture en vol partagée, l'échec
 *  isolé et NOMMÉ dans `fehlend`), sinon rend son vide SANS lire et la nomme
 *  dans `nichtGelesen`. `stand()` rend ce que l'appel sait de lui-même.
 */
export function quellenLauf(nur, fehlend) {
  const nurSet = nurNormal(nur);
  const gelesen = [];
  const nichtGelesen = [];
  const nimm = (quelle, leer, lesen) => {
    if (nurSet && !nurSet.has(quelle)) { nichtGelesen.push(quelle); return Promise.resolve(leer); }
    gelesen.push(quelle);
    return quelleGeteilt(quelle, lesen).catch(() => { fehlend.push(quelle); return leer; });
  };
  const stand = () => ({ nur: nurSet ? [...nurSet].sort() : null,
    gelesen: gelesen.slice().sort(), nichtGelesen: nichtGelesen.slice().sort() });
  return { nimm, stand };
}

// ------------------------------------------------------------
//  UNE VUE D'UNE SEULE CATÉGORIE NE LIT QUE SES SOURCES (W2 P13).
//  Le préfixe de l'identifiant d'une pièce dit d'où elle vient (`tb:` →
//  `state:fuelreq`) ; la catégorie dit quels préfixes elle rassemble. Deux
//  pièges, tenus ici : la couche d'affichage peut RECLASSER une pièce de
//  n'importe quelle source dans la catégorie (son origine est alors ajoutée),
//  et l'archive d'un chantier disparu porte toutes les catégories (elle est
//  toujours lue). Une origine inconnue rend `null` : on lit tout, comme avant.
// ------------------------------------------------------------
const PRAEFIX_QUELLEN = Object.freeze({
  ln: ["state:ln"], re: ["state:rechnungzuordnung"], tb: ["state:fuelreq"], anf: ["state:fuelreq"],
  fz: ["state:fuhrpark"], pr: ["state:fuhrpark"],
  md: ["state:verwaltung", "app:stammdaten"], quali: ["state:qualis", "app:stammdaten"],
  au: ["state:antraege"], lohn: ["state:lohn"], lohnexport: ["state:lohnexporte"],
  foto: ["state:baustellenfotos"], anschlag: ["state:anschlaege"], dokumentation: ["state:dokumentationen"],
  ausgangsdokument: ["state:dokumente"], "ausgangsdokument-rueckgabe": ["state:dokumente"],
  bericht: ["state:koordination"], entfallen: ["state:dateien_archiv"],
});
const KATEGORIE_PRAEFIXE = Object.freeze({
  ln: ["ln"], rechnung: ["re"], tankbeleg: ["tb"], anfrage: ["anf"], fahrzeug: ["fz"], protokoll: ["pr"],
  ma_dokument: ["md", "quali"], au: ["au"], lohn: ["lohn", "lohnexport"], foto: ["foto"],
  anschlag: ["anschlag"], bericht: ["bericht"], ausgangsdokument: ["ausgangsdokument", "ausgangsdokument-rueckgabe"],
  systemerzeugt: ["ausgangsdokument", "ausgangsdokument-rueckgabe"], dokumentation: ["dokumentation"], sonstiges: [],
});

/** Les sources dont une vue de la catégorie `kat` a besoin, ou `null` (tout lire). */
export function quellenFuerKategorie(kat, overlayDokumente = null) {
  const praefixe = KATEGORIE_PRAEFIXE[kat];
  if (!praefixe) return null;
  const set = new Set(["state:dateien_archiv"]);
  const dazu = (p) => { const q = PRAEFIX_QUELLEN[p]; if (!q) return false; for (const x of q) set.add(x); return true; };
  for (const p of praefixe) dazu(p);
  for (const [id, d] of Object.entries(overlayDokumente || {})) {
    if (!d || d.kategorie !== kat) continue;
    if (!dazu(String(id).split(":")[0])) return null;
  }
  return [...set].sort();
}

/**
 *  30.10.2026 · K4-FIX-DATENCENTER-LADEN (Audit G5, 22-1, 22-4) — LES SOURCES
 *  DES CATÉGORIES QU'UN PROFIL PEUT VOIR, ET PAS UNE DE PLUS.
 *
 *  L'écran sans catégorie lisait les seize sources pour tout profil, la paie
 *  et la santé comprises, que le voile (`nurSichtbareKategorien`) cachait
 *  ensuite dans le navigateur. Ici : l'union des sources de chaque catégorie
 *  visible (`quellenFuerKategorie`, reclassements de la couche d'affichage
 *  compris). Une seule catégorie que l'on ne sait pas borner (`null`) → tout
 *  lire, comme avant : on ne retire jamais une pièce que l'on devait montrer.
 */
export function quellenFuerKategorien(kategorien, overlayDokumente = null) {
  if (!Array.isArray(kategorien) || !kategorien.length) return null;
  const set = new Set();
  for (const kat of kategorien) {
    const q = quellenFuerKategorie(kat, overlayDokumente);
    if (!q) return null;
    for (const x of q) set.add(x);
  }
  return [...set].sort();
}
