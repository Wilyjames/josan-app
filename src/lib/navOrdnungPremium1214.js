// ============================================================
//  HOTFIX 14.12 (propriétaire, capture de la barre verticale, via Z1) — clé client `nav:ordnung_premium_1214`.
//  Fiche : docs/schalter/nav-ordnung-premium-1214.md.
//
//  « ce menu doit s'appeler Cockpit, et ça doit être le premier des menus … bien classer les menus … des noms plus
//  premium et professionnels ». Sous la clé (« an ») :
//   · la Zentrale « Assistenz » (Lage, Josan-Assistent, Entscheidungen) s'appelle « Cockpit » et vient EN PREMIER ;
//   · l'entrée « Regler » s'appelle « Zwilling-Steuerung » ; l'écran « Cockpit » de la Disposition, « Tagesübersicht » ;
//   · le menu se range par sections de pilotage : Cockpit, Koordination, le Digitaler Zwilling et le Tagesbericht, Disposition,
//     Kraftstoff, Kommunikation, Lohn & Gehalt, le reste du pilotage, les ressources, Archiv, puis Verwaltung & System et Mein Konto ;
//   · chaque section est UN groupe au nom allemand (les en-têtes de groupe sont cachés dans la barre plate).
//  Rien d'autre ne change : mêmes entrées (les mêmes tableaux [id, libellé, icône], sauf le libellé renommé), mêmes
//  vues, mêmes droits (le menu reçu est déjà filtré), mêmes ancres d'entrée (`menue-eintrag-<vue>`), mêmes compteurs.
//  AUS (absente, « aus », autre valeur, carte illisible) : le tableau REÇU, le même — la nav d'aujourd'hui.
//  Pur : aucun React, aucun DOM ; ne lit que la carte des clés (lib/schalterKarte.js).
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const NAV_ORDNUNG_SCHALTER = "nav:ordnung_premium_1214";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function navOrdnungAn() {
  try { return schalterAn(NAV_ORDNUNG_SCHALTER) === true; } catch { return false; }
}

/** Les noms de Zentrale (gemeinsam/zentralen.js, `titel`) renommés sous la clé — id, vues, droits inchangés. */
export const ZENTRALE_TITEL_NEU = Object.freeze({ assistenz: "Cockpit" });

/** Les libellés d'entrée de menu renommés sous la clé (vue → nouveau libellé). */
export const EINTRAG_NEU = Object.freeze({
  zwilling_regler: "Zwilling-Steuerung",
  cockpit: "Tagesübersicht",   // l'écran « Der Tag auf einen Blick » de la Disposition : plus de doublon avec le nouveau Cockpit (Z1, 14.12)
});

/** Le libellé d'une entrée tel que la clé le veut (fil d'Ariane, titres) : AUS, le libellé reçu. */
export function eintragWort(view, wort) {
  return EINTRAG_NEU[view] && navOrdnungAn() ? EINTRAG_NEU[view] : wort;
}

/** Le groupe de tête : il reste premier, même quand « Nach Nutzung ordnen » est coché. */
export const COCKPIT_GRUPPE = "COCKPIT";

/**
 * Les sections, dans l'ordre de la barre. Une entrée appartient à la section de sa Zentrale (id de `ZENTRALEN`) ;
 * une entrée hors de toute Zentrale, à la section de sa vue (`VUE_SEKTION`). Chaque section devient un groupe.
 */
export const SEKTIONEN = Object.freeze([
  ["assistenz", COCKPIT_GRUPPE],
  // le pilotage
  ["koordination", "KOORDINATION"],
  // la propriétaire (14.12, 3e message) : « tout le Zwilling et la Zwilling-Steuerung viennent après Koordination »
  ["zwilling", "DIGITALER ZWILLING"],
  ["tagesbericht", "TAGESBERICHT"],   // 4e message : « ainsi que Tagesbericht » — à la suite du Zwilling
  // 5e message : « Disposition vient après Tagesbericht, et après Dispo vient Kraftstoff »
  ["planung", "DISPOSITION"],
  ["kraftstoff", "KRAFTSTOFF"],
  // 2e message : « Kommunikation et Lohn dans les 10 ou 5 premiers »
  ["kommunikation", "KOMMUNIKATION"],
  ["lohn", "LOHN & GEHALT"],
  ["projekt", "PROJEKTE"],
  ["projektierung", "SICHERUNGSPLANUNG"],
  ["leistungsnachweise", "LEISTUNGSNACHWEISE"],
  ["statistik", "CONTROLLING"],
  ["qualitaet", "QUALITÄTSMANAGEMENT"],
  // les ressources
  ["personal", "PERSONAL"],
  ["material", "MATERIAL"],
  ["fuhrpark", "FUHRPARK"],
  ["unterkunft", "UNTERKUNFT"],
  ["fahrgemeinschaft", "FAHRGEMEINSCHAFTEN"],
  // les traces
  ["protokoll", "PROTOKOLL & ARCHIV"],
  // une entrée qu'aucune section ne nomme : ici, jamais perdue
  ["weitere", "WEITERE"],
  // en dernier
  ["system", "VERWALTUNG & SYSTEM"],
  ["team", "MEIN KONTO"],
]);

/** Les vues hors Zentrale et leur section ; dans une section, l'ordre de cette table, puis l'ordre reçu. */
export const VUE_SEKTION = Object.freeze({
  projektierung: "projektierung",
  fzteam: "fuhrpark",   // « Fahrzeuge meines Teams » (Teamleiter) : avec le Fuhrpark
  tagesberichte_team: "zwilling", mein_zwilling: "zwilling", zwilling_regler: "zwilling",
  tagesbericht: "tagesbericht", tagesbericht_stand: "tagesbericht",
});
const VUE_RANG = Object.keys(VUE_SEKTION);
const SEKTION_RANG = new Map(SEKTIONEN.map(([k], i) => [k, i]));

// Le menu tel qu'il était avant le rangement (libellés déjà renommés), retrouvé par le premier groupe rangé : la barre
// du bas du téléphone (lib/menue.js, mobbarAnsichten) le lit, et ne bouge donc pas sous la clé. La coque recopie les
// groupes dans SON tableau (NAV.splice) : la clé est un groupe, pas le tableau.
const VORHER = new WeakMap();

/** Le menu d'avant le rangement, pour un menu rangé sous la clé ; sinon null. */
export function navVorOrdnung(nav) {
  return Array.isArray(nav) && nav.length && VORHER.has(nav[0]) ? VORHER.get(nav[0]) : null;
}

/**
 * Le menu rangé. `zentraleId(vue)` rend l'id de la Zentrale de la vue (ou null) — gemeinsam/zentralen.js le fournit.
 * Clé AUS, pas un tableau, ou menu vide : le tableau REÇU, le même.
 */
export function navOrdnen(nav, zentraleId) {
  if (!Array.isArray(nav) || !nav.length || !navOrdnungAn()) return nav;
  const zid = typeof zentraleId === "function" ? zentraleId : () => null;
  const umbenannt = nav.map((g) => (Array.isArray(g) && Array.isArray(g[1])
    ? [g[0], g[1].map((it) => (Array.isArray(it) && EINTRAG_NEU[it[0]] ? [it[0], EINTRAG_NEU[it[0]], ...it.slice(2)] : it))]
    : g));
  const sektionen = new Map();
  let n = 0;
  for (const g of umbenannt) {
    if (!Array.isArray(g) || !Array.isArray(g[1])) continue;
    for (const it of g[1]) {
      if (!Array.isArray(it) || !it[0]) continue;
      const v = String(it[0]);
      let s = VUE_SEKTION[v] || null;
      if (!s) { let z = null; try { z = zid(v); } catch { z = null; } s = z && SEKTION_RANG.has(z) ? z : "weitere"; }
      if (!sektionen.has(s)) sektionen.set(s, []);
      const liste = sektionen.get(s);
      if (!liste.some((x) => x.it[0] === v)) liste.push({ it, n: n++ });
    }
  }
  if (!sektionen.size) return nav;
  const aus = SEKTIONEN.filter(([k]) => sektionen.has(k)).map(([k, name]) => {
    const r = (x) => { const i = VUE_RANG.indexOf(x.it[0]); return i === -1 ? VUE_RANG.length : i; };
    return [name, sektionen.get(k).slice().sort((a, b) => (r(a) - r(b)) || (a.n - b.n)).map((x) => x.it)];
  });
  VORHER.set(aus[0], umbenannt);
  return aus;
}
