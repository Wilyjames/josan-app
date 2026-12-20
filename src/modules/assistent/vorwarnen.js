// ============================================================
//  JOSAN · PRÉVENIR AVANT QU'ON DEMANDE (PLAN-SMART-1112 §5, étape JA7).
//
//  But (plan) : « veilles et anomalies (`veille.js`, `anomalien.js`),
//  `auditKennzahlen` (`kennzahlen.js:130`) et les écarts ArbZG deviennent des
//  phrases de la bande et de la Lage du profil qui doit agir, avec Woher? ».
//
//  CE FICHIER NE RECALCULE AUCUNE RÈGLE. Il lit ce que les fonctions de la
//  maison rendent déjà :
//   - `arbzgMap(week)` (lib/planungsAssistent.js) : une entrée par personne et
//     par jour en infraction (plus de dix heures, repos de moins de onze) ;
//   - `auditKennzahlen({ quellen })` (lib/audit/kennzahlen.js) : la mesure
//     « Rückgaben, Pflichten und Kontrollen in Verzug » quand elle compte ;
//   - le résultat de `anomalien()` (lib/assistent/anomalien.js) : un point par
//     valeur hors de la série ;
//   - le résultat de `wachenPruefen()` (lib/assistent/veille.js) : une veille
//     réalisée.
//  et il en fait UNE phrase par fait, rangée chez le PROFIL QUI DOIT AGIR
//  (`VORWARN_ZIEL`). Un autre profil n'en reçoit aucune.
//
//  AUCUN NOMBRE DANS UNE PHRASE : le compte voyage dans `anzahl`, les noms dans
//  `namen` (règle de la maison). Chaque phrase porte son « Woher? » (la forme
//  de `Herkunft.jsx`) : la fonction lue, l'heure, le filtre.
//
//  INTERRUPTEUR `josan.vorwarnen` (AUS par défaut) : AUS, l'hôte ne monte
//  rien et rien n'est calculé.
// ============================================================
import { arbzgMap } from "../../lib/planungsAssistent.js";
import { arbzgRegelungAn } from "./arbzgRegelung.js";   // HOTFIX 13.11 : Arbeitszeitregelung AUS → aucune phrase ArbZG
import { auditKennzahlen } from "../../lib/audit/kennzahlen.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { namensSchluessel } from "../../lib/format.js";
import { HERKUNFT_STAND } from "../../lib/smart/herkunft.js"; import { berlinTag } from "../../lib/dates.js";

/** Les natures de fait qui préviennent. */
export const VORWARN_ART = Object.freeze({
  ARBZG: "arbzg",
  RUECKSTAND: "rueckstand",
  ANOMALIE: "anomalie",
  WACHE: "wache",
});

/** LE PROFIL QUI DOIT AGIR, par nature. `null` = le profil qui a posé la
 *  veille (elle vit sur son appareil). */
export const VORWARN_ZIEL = Object.freeze({
  [VORWARN_ART.ARBZG]: Object.freeze(["einsatzleiter", "teamleiter", "chefin"]),
  [VORWARN_ART.RUECKSTAND]: Object.freeze(["qm", "chefin", "verwaltung"]),
  [VORWARN_ART.ANOMALIE]: Object.freeze(["statistiker", "lohn", "chefin"]),
  [VORWARN_ART.WACHE]: null,
});

/** Les phrases (clés de traduction, sans nombre ni nom). */
export const VORWARN_TEXT = Object.freeze({
  [VORWARN_ART.ARBZG]: "Arbeitszeitgesetz: diese Schicht verletzt eine Grenze",
  [VORWARN_ART.RUECKSTAND]: "Rückgaben, Pflichten und Kontrollen in Verzug",
  [VORWARN_ART.ANOMALIE]: "Auffälliger Wert in der Reihe",
  [VORWARN_ART.WACHE]: "Deine Beobachtung ist eingetreten",
  titel: "Josan warnt vor",
});

/** Le mot de chaque infraction de `arbzgMap`. */
const ARBZG_WORT = Object.freeze({ ">10h": "Mehr als zehn Stunden", "<11h Ruhe": "Weniger als elf Stunden Ruhe", "Nacht > 8h": "Nachtarbeit über acht Stunden" });   // FAUTE-A2-plan-09
/** Où mène chaque phrase. */
const ZIEL_VIEW = Object.freeze({
  [VORWARN_ART.ARBZG]: "plan", [VORWARN_ART.RUECKSTAND]: "abweichungen",
  [VORWARN_ART.ANOMALIE]: "monat", [VORWARN_ART.WACHE]: "assistent",
});
const QUELLE = Object.freeze({
  [VORWARN_ART.ARBZG]: { name: "Wochenplan", tabelle: "planungsAssistent.arbzgMap" },
  [VORWARN_ART.RUECKSTAND]: { name: "Audit-Kennzahlen", tabelle: "audit/kennzahlen.auditKennzahlen" },
  [VORWARN_ART.ANOMALIE]: { name: "Statistik", tabelle: "assistent/anomalien.anomalien" },
  [VORWARN_ART.WACHE]: { name: "Deine Beobachtungen", tabelle: "assistent/veille.wachenPruefen" },
});

const txt = (v) => String(v == null ? "" : v).trim();
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

/** Ce profil doit-il agir sur cette nature ? */
export function zielFuer(art, drole) {
  const z = VORWARN_ZIEL[art];
  return z === null ? true : !!z && z.includes(txt(drole));
}

function woher(art, { drole, jetzt, filter = [] }) {
  const q = QUELLE[art];
  return {
    art: `josan-vorwarnung-${art}`, wert: null, einheit: null,
    regel: "Josan nennt nur, was die Regel der Maison schon gefunden hat; er rechnet nichts neu.",
    quellen: [{ name: q.name, schluessel: art, gelesen: true, zahl: null, zeit: jetzt }],
    rechnung: [], stand: HERKUNFT_STAND.GEMESSEN, grund: null,
    tabelle: q.tabelle, datum: jetzt, filter: [...filter, { feld: "profil", wert: txt(drole) || "mitarbeiter" }],
    ansicht: ZIEL_VIEW[art],
  };
}

const satz = (art, id, { anzahl = null, namen = [], drole, jetzt, filter }) => ({
  id: `${art}:${id}`, art, text: VORWARN_TEXT[art], anzahl, namen,
  ziel: { view: ZIEL_VIEW[art] }, woher: woher(art, { drole, jetzt, filter }),
});

/**
 *  LES PHRASES D'AVERTISSEMENT D'UN PROFIL.
 *
 *  @param drole              le profil qui regarde.
 *  @param week               la semaine affichée (ArbZG) ; absente = pas de phrase ArbZG.
 *  @param arbzgSchalter      `(cle) => bool` (bancs) ; Arbeitszeitregelung AUS = pas de phrase ArbZG.
 *  @param kennzahlenQuellen  les sources de `auditKennzahlen` que l'hôte a lues.
 *  @param anomalie           le résultat de `anomalien()`, ou `null`.
 *  @param wachen             le résultat de `wachenPruefen()`, ou `null`.
 *  @returns `{ saetze, kennzahlen }` — `kennzahlen` est le résultat lu (toujours
 *           rendu quand des sources sont passées, pour que l'écran sache ce qui
 *           n'a PAS été mesuré).
 */
export function vorwarnungen({ drole = null, week = null, kennzahlenQuellen = null, anomalie = null,
  wachen = null, jetzt = null, arbzgSchalter = null, nacht = false } = {}) {   // FAUTE-A2-plan-09 : `nacht` = planung:arbzg_nacht (AUS par défaut)
  const zeit = jetzt || new Date().toISOString();
  const saetze = [];
  const opts = { drole, jetzt: zeit };

  if (week && zielFuer(VORWARN_ART.ARBZG, drole) && arbzgRegelungAn(arbzgSchalter)) {
    const karte = nacht === true ? arbzgMap(week, { nacht: true }) : arbzgMap(week);
    const anzeige = {};
    for (const e of weekEinsaetze(week)) if (e && e.name) anzeige[namensSchluessel(e.name)] = e.name;
    //  UNE PHRASE PAR PERSONNE EN INFRACTION. `arbzgMap` marque un repos trop
    //  court sur SES DEUX BORDS (le soir et le matin) : compter par jour ferait
    //  deux alertes pour un seul manquement. Les jours et les règles voyagent
    //  dans `namen`.
    const jePerson = new Map();
    for (const [k, hinweise] of Object.entries(karte)) {
      if (!Array.isArray(hinweise) || !hinweise.length) continue;
      const [schl, tag] = k.split("|");
      const e = jePerson.get(schl) || { tage: [], regeln: [] };
      e.tage.push(Number(tag));
      for (const h of hinweise) if (!e.regeln.includes(h)) e.regeln.push(h);
      jePerson.set(schl, e);
    }
    for (const [schl, e] of jePerson) {
      const tage = e.tage.sort((x, y) => x - y).map((t) => TAGE[t] || String(t));
      saetze.push(satz(VORWARN_ART.ARBZG, schl, { ...opts,
        namen: [anzeige[schl] || schl, tage.join(", "), ...e.regeln.map((h) => ARBZG_WORT[h] || h)],
        filter: [{ feld: "woche", wert: txt(week.tag) }] }));
    }
  }

  let kennzahlen = null;
  if (kennzahlenQuellen && typeof kennzahlenQuellen === "object") {
    kennzahlen = auditKennzahlen({ quellen: kennzahlenQuellen, jetzt: zeit });
    const rs = kennzahlen.messungen.find((m) => m.schluessel === "rueckstaende");
    const n = rs && !rs.nichtGemessen ? Number(rs.anzahl) || 0 : 0;
    if (rs && !rs.nichtGemessen && n > 0 && zielFuer(VORWARN_ART.RUECKSTAND, drole)) {
      saetze.push(satz(VORWARN_ART.RUECKSTAND, "rueckstaende", { ...opts, anzahl: n, filter: [{ feld: "stichtag", wert: berlinTag(c3oxUtc(zeit)) }] }));   // M3 c3ox (29.11) : le JOUR DE BERLIN, le même Stichtag que kennzahlen.js l.159 (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00)
    }
  }

  if (anomalie && anomalie.gemessen && Array.isArray(anomalie.ausreisser) && zielFuer(VORWARN_ART.ANOMALIE, drole)) {
    anomalie.ausreisser.forEach((a, i) => {
      const titel = txt(a && a.titel);
      saetze.push(satz(VORWARN_ART.ANOMALIE, titel || String(i), { ...opts, namen: [titel].filter(Boolean),
        filter: [{ feld: "mass", wert: txt(anomalie.mass) }] }));
    });
  }

  if (wachen && wachen.gelesen && Array.isArray(wachen.eingetreten)) {
    for (const w of wachen.eingetreten) {
      saetze.push(satz(VORWARN_ART.WACHE, txt(w.id), { ...opts, namen: [txt(w.text)].filter(Boolean), filter: [] }));
    }
  }
  return { saetze, kennzahlen };
}

// M3 c3ox (29.11) : un instant SANS fuseau se lit en UTC (on ajoute « Z »), comme `instantTag` (kraftstoff/belegStellvertretend.js) ; un jour seul, une Date et un illisible passent tels quels.
function c3oxUtc(x) { if (x instanceof Date) return x; const s = String(x == null ? "" : x).trim(); return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(s) ? s + "Z" : s; }
