// ============================================================
//  12.12.2026 · LE KOPF D'UN LN BÜRO (clé CLIENT `ln:buero_kopf_1212`, AUS = hier, à l'octet).
//
//  Constat (prod, lecture seule) : les 4 LN Büro d'Offenbach (LNW-INFRAGO, lnProjekt offenbach-g0115130xx,
//  lnNummer F/K/L/M-2026-0001) listent dans `zuErgaenzen` des champs de tête que la maison CONNAÎT déjà :
//  `anr`, `b<n>_lnNr`, `b<n>_projektNr` (une paire par Blatt). Le numéro est sur le document (`lnNummer`),
//  la Projekt-Nr sur le projet (et, depuis dispo:g_projektnr_1211, sur les jours du plan : `pnr`).
//  Règle de la propriétaire : « G0115130xx c'est le nr du projet, ça remplace le Anummer ».
//
//  Ce que fait la clé, AN, pour un LN Büro (LNW-INFRAGO portant `lnProjekt` ou la variante infrago_buero) :
//   · chaque Blatt reçoit `b<n>_lnNr` = `lnNummer` (couche « plan », herkunft « lnNummer ») ;
//   · chaque Blatt reçoit `b<n>_projektNr` = la Projekt-Nr (plan d'abord, sinon le projet Büro) ;
//   · `anr` sort de `zuErgaenzen` dès qu'une Projekt-Nr est posée : le vordruck InfraGO n'a PAS de case
//     A-Nr. (sa tête : LN-Nr, Stand, Monat, Jahr, Objekt-Nr, Auftraggeber, Projekt, Einsatzort, Projekt-Nr ;
//     lnwVordruck.js#INFRAGO_KOPFFELDER) — c'est la case Projekt-Nr qui porte le numéro qui la remplace.
//     Le champ `anr` n'est PAS fabriqué : le Postfach et le rattachement (projektBuero.js#dokumentZiel)
//     le lisent comme une A-Nummer, et une Projekt-Nr n'en est pas une ;
//   · une valeur posée À LA MAIN (couche befund/beleg, ou herkunft « ln-manager » : korrektur.js) n'est
//     JAMAIS écrasée : sur une version recomposée par le plan, elle est reprise telle quelle ;
//   · rien d'autre : heures, Sakra, matériel restent « zu ergänzen » tant que la semaine n'est pas faite.
//
//  PUR : aucune lecture, aucune écriture. Le seul import est le lecteur pur de la carte des interrupteurs.
//  Fiche : docs/schalter/ln-buero-kopf-1212.md.
// ============================================================
import { schalterAn } from "../schalterKarte.js";

export const LN_BUERO_KOPF_SCHALTER = "ln:buero_kopf_1212";
export function lnBueroKopfAn() {
  try { return schalterAn(LN_BUERO_KOPF_SCHALTER) === true; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v).trim());
const NUMMER_RE = /^[A-Z]-\d{4}-\d{4,}$/;
const INFRAGO_VORLAGE = "LNW-INFRAGO";
const BLATT_FELD_RE = /^b(\d+)_/;
const BLATT_TAB_RE = /^blatt(\d+)$/;
/** Les champs de tête que cette clé connaît — et eux seuls. */
const KOPF_RE = /^(anr|b\d+_lnNr|b\d+_projektNr)$/;

/** La valeur d'un champ (nue ou `{ wert }`), en texte ; "" = vide. */
const feldWert = (f) => (f && typeof f === "object" ? txt(f.wert) : txt(f));
/** Une valeur posée à la main (korrektur.js : couche « befund », herkunft « ln-manager ») ou par une pièce. */
const vonHand = (f) => !!f && typeof f === "object" && !!feldWert(f)
  && (f.herkunft === "ln-manager" || f.schicht === "befund" || f.schicht === "beleg");

/** Le document est-il un LN Büro InfraGO ? */
export function istBueroLn(dok) {
  if (!dok || typeof dok !== "object") return false;
  if (txt(dok.vorlage) !== INFRAGO_VORLAGE) return false;
  return !!txt(dok.lnProjekt) || txt(dok.variante) === "infrago_buero";
}

/** Les numéros de Blatt d'un contenu (champs `b<n>_…`, tables `blatt<n>`, manques `b<n>_…`), triés. */
function blattNummern({ felder, tabellen, zuErgaenzen }) {
  const s = new Set();
  for (const k of Object.keys(felder || {})) { const m = BLATT_FELD_RE.exec(k); if (m) s.add(Number(m[1])); }
  for (const k of Object.keys(tabellen || {})) { const m = BLATT_TAB_RE.exec(k); if (m) s.add(Number(m[1])); }
  for (const z of Array.isArray(zuErgaenzen) ? zuErgaenzen : []) { const m = BLATT_FELD_RE.exec(txt(z && z.feld)); if (m) s.add(Number(m[1])); }
  return [...s].filter((n) => n > 0).sort((a, b) => a - b);
}

/**
 *  Le cœur : remplit la tête d'un contenu `{ felder, tabellen, zuErgaenzen }` d'un LN Büro.
 *   · `lnNummer` : le numéro F/K/L/M du document (ignoré s'il n'a pas la forme) ;
 *   · `pnr`      : la Projekt-Nr (le plan, sinon le projet) ;
 *   · `vorher`   : les `felder` de la version précédente — ses valeurs posées À LA MAIN sur ces champs de tête
 *                  sont reprises (le plan ne les écrase pas).
 *  Rend `{ felder, zuErgaenzen }` ; les MÊMES objets si rien ne change.
 */
export function bueroKopfFuellen({ felder = null, tabellen = null, zuErgaenzen = null } = {}, { lnNummer = null, pnr = null, vorher = null } = {}) {
  const F = felder && typeof felder === "object" ? felder : {};
  const nr = NUMMER_RE.test(txt(lnNummer)) ? txt(lnNummer) : "";
  const p = txt(pnr);
  const blaetter = blattNummern({ felder: F, tabellen, zuErgaenzen });
  const neu = { ...F };
  let geaendert = false;
  const setze = (name, wert, herkunft) => {
    if (!wert || feldWert(neu[name])) return;
    neu[name] = { wert, schicht: "plan", herkunft }; geaendert = true;
  };
  // ① la main d'abord : une correction de la version précédente sur ces champs de tête est reprise.
  const V = vorher && typeof vorher === "object" ? vorher : null;
  if (V) {
    for (const [k, f] of Object.entries(V)) {
      if (!KOPF_RE.test(k) || !vonHand(f)) continue;
      if (JSON.stringify(neu[k]) === JSON.stringify(f)) continue;
      neu[k] = f; geaendert = true;
    }
  }
  // ② puis ce que la maison sait : jamais par-dessus une valeur.
  for (const n of blaetter) {
    setze(`b${n}_lnNr`, nr, "lnNummer");
    setze(`b${n}_projektNr`, p, "projekt");
  }
  const projektNrDa = blaetter.some((n) => !!feldWert(neu[`b${n}_projektNr`]));
  const liste = Array.isArray(zuErgaenzen) ? zuErgaenzen : null;
  let zu = liste;
  if (liste) {
    const rest = liste.filter((z) => {
      const f = txt(z && z.feld);
      if (!KOPF_RE.test(f)) return true;
      if (f === "anr") return !(projektNrDa || feldWert(neu.anr));
      return !feldWert(neu[f]);
    });
    if (rest.length !== liste.length) zu = rest;
  }
  return { felder: geaendert ? neu : felder, zuErgaenzen: zu };
}

/**
 *  À poser devant le comparatif et l'écriture d'une version recomposée (ablage.js#nachfuehren,
 *  #nachfuehrenUnveraendert, fassungInhalt.js#fassungInhaltlichVeraltet) : le contenu NEUF reçoit la tête du
 *  LN Büro tel que `letzte` la porte (son numéro, ses corrections à la main). AUS, ou pas un LN Büro : le
 *  contenu tel quel (mêmes objets).
 */
export function bueroKopfUebernehmen(letzte, inhalt = {}, { an = lnBueroKopfAn() } = {}) {
  const { felder = null, tabellen = null, zuErgaenzen = null } = inhalt || {};
  if (!an || !istBueroLn(letzte) || felder == null) return { felder, zuErgaenzen };
  return bueroKopfFuellen({ felder, tabellen, zuErgaenzen }, { lnNummer: letzte.lnNummer, vorher: letzte.felder });
}

/** Sur un document qui vient de recevoir son numéro (naissance, version neuve) : la tête remplie, en place.
 *  AUS ou pas un LN Büro : rien. Rend le document. */
export function bueroKopfAmDokument(dok, { an = lnBueroKopfAn() } = {}) {
  if (!an || !istBueroLn(dok) || !dok.felder) return dok;
  const r = bueroKopfFuellen({ felder: dok.felder, tabellen: dok.tabellen, zuErgaenzen: dok.zuErgaenzen }, { lnNummer: dok.lnNummer });
  if (r.felder !== dok.felder) dok.felder = r.felder;
  if (r.zuErgaenzen !== dok.zuErgaenzen) dok.zuErgaenzen = r.zuErgaenzen;
  return dok;
}
