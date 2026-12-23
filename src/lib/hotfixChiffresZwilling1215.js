// ============================================================
//  HOTFIX 15.12.2026 (REPRISE, audit des chiffres du jumeau, zone « zwilling ») — clé client `hotfix:chiffres_zwilling_1215`.
//  Fiche : docs/schalter/hotfix-chiffres-zwilling-1215.md. Rapport : audit des chiffres, zone zwilling (ids Z-01 … Z-10).
//  AFFICHAGE SEUL : aucun calcul d'hier ne change, rien n'est lu ni écrit de plus. Chaque fonction reçoit la valeur
//  d'aujourd'hui (`alt`) et la rend telle quelle quand la clé est AUS (absente, « aus », autre valeur, carte illisible) :
//  l'app d'aujourd'hui, à l'octet. AN : le chiffre dit la même chose partout, avec sa base ; un « 0 » non lu n'est plus 0.
//  Pur : aucun React, aucun DOM ; ne lève jamais.
// ============================================================
import { nichtAllesGeladen } from "./planUngelesen.js"; import { schalterAn } from "./schalterKarte.js";

export const CZ_SCHALTER = "hotfix:chiffres_zwilling_1215";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function czAn() {
  try { return schalterAn(CZ_SCHALTER) === true; } catch { return false; }
}

/** AUS : `alt` ; AN : `neu` (une valeur, ou une fonction appelée seulement sous AN). Une erreur : `alt`. */
export function czWert(alt, neu) {
  try {
    if (!czAn()) return alt;
    return typeof neu === "function" ? neu() : neu;
  } catch { return alt; }
}

const zahlDe = (n) => Number(n).toLocaleString("de-DE");
const rund2 = (n) => Math.round(Number(n) * 100) / 100;
/** Les heures écrites comme le Team-Cockpit (`stundenText`, tagesbericht/logic.js) : « 279,25 Std. ». */
export const stdWieCockpit = (n) => `${String(rund2(n)).replace(".", ",")} Std.`;

// ------------------------------------------------------------ Z-01 · Kalender (Digitaler Zwilling) · « Stunden »
/**
 * La tuile « Stunden » du Kalender. AUS : `alt()` (aujourd'hui « mindestens 279,3 Std. », arrondi à 1 décimale, alors que
 * la tuile « Gesamtstunden » du Cockpit, même total, dit « 279,25 Std. »). AN : le même arrondi que le Cockpit ;
 * aucune heure saisie (que des jours sans Zeit) : null (« nicht gemessen ») ; des jours sans Zeit : « mindestens … ».
 */
export function kalenderStunden(g, alt) {
  const gestern = () => (typeof alt === "function" ? alt() : alt);
  try {
    if (!czAn() || !g) return gestern();
    const mit = Number(g.tageMitZeit) || 0, ohne = Number(g.ohneZeit) || 0;
    if (ohne > 0 && mit === 0) return null;
    const s = stdWieCockpit(Number(g.stunden) || 0);
    return ohne > 0 ? `mindestens ${s}` : s;
  } catch { return gestern(); }
}

// ------------------------------------------------------------ Z-02 · Übersicht · « Erfassungsquote » avec sa base
/** Le libellé de la tuile « Erfassungsquote » de l'Übersicht. AN, total lu : « Erfassungsquote · 53 von 176 Soll-Tagen ». */
export function quoteLabel(g, alt = "Erfassungsquote") {
  try {
    if (!czAn() || !g || !(Number(g.soll) > 0) || (!Number(g.erfasst) && nichtAllesGeladen())) return alt;
    return `${alt} · ${zahlDe(Number(g.erfasst) || 0)} von ${zahlDe(Number(g.soll))} Soll-Tagen`;
  } catch { return alt; }
}

// ------------------------------------------------------------ Z-04 · Mein Zwilling (Fokus) · « Diese Woche »
/** La tuile « Diese Woche » : AUS, heute + woche (`alt`) ; AN, le même compte que le groupe « Diese Woche » (`nurWoche`). */
export function fokusWoche(alt, nurWoche) { return czWert(alt, nurWoche); }

// ------------------------------------------------------------ Z-05 · Mein Zwilling (Fokus) · état calme et « Bleibt bei dir »
const schritteWort = (n) => `${zahlDe(n)} ${n === 1 ? "Schritt" : "Schritte"}`;
/** Le titre calme quand `n` étapes paie/geld (titre seul) restent chez la personne. AN et n > 0 : « 1 Schritt bleibt bei dir ». */
export function ruheTitel(alt, n) {
  try {
    const k = Number(n);
    if (!czAn() || !Number.isInteger(k) || k <= 0) return alt;
    return `${schritteWort(k)} ${k === 1 ? "bleibt" : "bleiben"} bei dir`;
  } catch { return alt; }
}
/** La phrase calme : AN et n > 0, elle dit d'abord ce qui reste (Lohn/Geld, en bas), puis « sonst » ce qui n'est pas offen. */
export function ruheSatz(alt, n) {
  try {
    const k = Number(n);
    if (!czAn() || !Number.isInteger(k) || k <= 0 || typeof alt !== "string") return alt;
    const rest = alt.replace(/^Heute liegt nichts bei dir — keine/, "Sonst keine")
      .replace(/^Für deine Funktionen ist heute nichts offen/, "Sonst ist für deine Funktionen heute nichts offen");
    return `Lohn und Geld laufen nicht automatisch: ${k === 1 ? "1 Schritt wartet" : `${zahlDe(k)} Schritte warten`} unten auf deine Entscheidung. ${rest}`;
  } catch { return alt; }
}
/** Le libellé du compte de la carte « Bleibt bei dir » : AN, « Schritt » au singulier. */
export function schritteLabel(alt, n) { return czWert(alt, () => (Number(n) === 1 ? "Schritt" : "Schritte")); }

// ------------------------------------------------------------ Z-06 · Mein Zwilling (Fokus) · « Offen » quand une lecture manque
/** La tuile « Offen » : AN et une lecture manque (en cours ou tombée) : « mind. N » — jamais un total qui n'en est pas un. */
export function offenWert(alt, unvollstaendig) {
  return czWert(alt, () => (unvollstaendig ? `mind. ${alt}` : alt));
}

// ------------------------------------------------------------ Z-07 · Mein Zwilling (Mitarbeiter) · pastilles pendant la lecture
/** Le nombre de domaines encore en lecture d'une chaîne (`ketteBauen`, avant le filtre du Mitarbeiter). */
export function maLaedt(kette) {
  try { return (kette && Array.isArray(kette.bereiche) ? kette.bereiche : []).filter((b) => b && !b.lesbar && b.grund === "nicht gelesen").length; } catch { return 0; }
}
/** Une pastille « N bei dir » : AN, domaines encore en lecture → « bei dir: wird gelesen » (jamais un 0 non lu). */
export function maChip(alt, label, laedt) {
  return czWert(alt, () => (Number(laedt) > 0 ? `${label}: wird gelesen` : alt));
}

// ------------------------------------------------------------ Z-08 · Vorhersage gegen Ist · la base des heures
/** Le « was » d'une ligne « nicht festgehalten » : AN, les Schichten passées sans statut (hors des heures) sont dites. */
export function vorhersageWas(alt, v) {
  return czWert(alt, () => {
    const o = Number(v && v.ohne) || 0;
    const basis = Number(v && v.schichten) === 1 ? "1 Schicht" : alt;   // « 1 Schichten » → « 1 Schicht »
    if (o <= 0) return basis;
    return `${basis}, davon ${zahlDe(o)} vergangen ohne Status — nicht in den Stunden`;
  });
}

// ------------------------------------------------------------ Z-09 / Z-10 · heures partielles (Stimme, Regelkreis)
/**
 * Les heures d'une liste de faits sont-elles complètes ? Faux dès qu'un fait d'une règle qui bloque des heures
 * (`stundenRegeln`, p. ex. STUNDEN_JE_FALL) n'en porte aucune (`stundenFn(e) == null`). Une liste illisible : faux.
 */
export function stundenVollstaendig(faelle, stundenFn, stundenRegeln) {
  try {
    const regeln = stundenRegeln || {};
    return (Array.isArray(faelle) ? faelle : []).every((e) => !e || !Object.prototype.hasOwnProperty.call(regeln, e.regel) || stundenFn(e) != null);
  } catch { return false; }
}
/** AN : une somme d'heures partielle n'est pas montrée comme un total (null → l'écran dit les Fälle) ; AUS : `alt`. */
export function stundenOderNull(alt, vollstaendig) { return czWert(alt, () => (vollstaendig ? alt : null)); }

// ------------------------------------------------------------ Z-11 · Vorhersage gegen Ist · séparateur de milliers
/** Les heures d'une ligne : AUS « 1239 » (hier) ; AN « 1.239 » (allemand, une décimale au plus : « 1.239,5 »). */
export function vorhersageZahl(alt, n) {
  return czWert(alt, () => (Number.isFinite(Number(n)) ? Number(n).toLocaleString("de-DE", { maximumFractionDigits: 1 }) : alt));
}

// ------------------------------------------------------------ Z-12 · Prognose gegen Ist (Abdeckung) · l'unité du Bedarf
/** Le pied de la tuile Abdeckung : AUS « Lücke · Bedarf 12 » ; AN « Lücke · Bedarf 12 Schichten » (le même mot que l'Abweichung). */
export function bedarfFuss(alt, bedarf) {
  return czWert(alt, () => {
    const b = Number(bedarf);
    if (typeof alt !== "string" || !Number.isFinite(b)) return alt;
    return alt.replace(/[-\d.,]+$/, `${zahlDe(b)} ${b === 1 ? "Schicht" : "Schichten"}`);
  });
}
