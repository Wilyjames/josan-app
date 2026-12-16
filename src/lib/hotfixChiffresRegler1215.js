// ============================================================
//  HOTFIX 15.12.2026 (REPRISE, audit des chiffres de la zone « Regler ») — clé `hotfix:chiffres_regler_1215`.
//  Fiche : docs/schalter/hotfix-chiffres-regler-1215.md. Relevé : audit sur les VRAIES données de la prod (lecture seule).
//  AFFICHAGE SEUL côté client (le double compte de « Heute automatisch ausgeführt » est corrigé au serveur, même clé,
//  migration 20261215121500). Chaque fonction rend, clé AN, des valeurs dont la somme et la base tiennent :
//   · Autopilot : « Wartet wirklich auf dich » dit combien de ses cartes sont en Einspruch ; « Einspruch läuft » compte
//     TOUS les Einsprüche (les Vorschläge de la liste + les pas du moteur) et ne montre au clic que ceux de la liste ;
//   · Selbstständigkeit : l'aperçu ne compte plus deux fois les Aktionen « nach deinem Ja » dans « bleiben bei dir » ;
//     « N Aktionen im Katalog » (pas « Katalogeinträge » : le Katalog a aussi des Entscheidungen et des Meldungen) et
//     « heute n durch das Netz der Abläufe ausgeführt » (le compteur ne couvre que le Netz des Abläufe) ;
//   · Autonomie : « nicht gemessen » quand aucune ligne du Katalog n'a de Lauf mesuré (jamais « 0 ausgeführt ») ;
//     Stufe 5 : combien de lignes ont une Schwelle et combien sont VRAIMENT libérables ;
//   · Übersicht : les « Katalogzeilen » additionnées sur les profils sont des attributions ligne × profil.
//  AUS (absente, « aus », autre valeur, carte illisible) : les appelants ne viennent pas ici — l'app d'aujourd'hui, à l'octet.
//  Pur : aucun React, aucun DOM, aucune horloge, jamais d'exception.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { heuteAusgefuehrt } from "./lesbarZahlen1215.js"; import { automatikAlleAn, heuteAlleTeil } from "./hotfixAutomatikAlle1216.js";   // FIX-CHIFFRES 16.12 G14

export const CHIFFRES_REGLER_SCHALTER = "hotfix:chiffres_regler_1215";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function chiffresReglerAn() {
  try { return schalterAn(CHIFFRES_REGLER_SCHALTER) === true; } catch { return false; }
}

const ganz = (n) => Number.isInteger(n) && n >= 0;
const nf = (n) => Number(n).toLocaleString("de-DE");

// ------------------------------------------------------------ Autopilot (Cockpit « Abläufe · Netz »)
/** Les cartes de « Wartet auf dich » marquées « Einspruch » (cockpitSicht : autopilotGrund). */
export function wartenEinspruch(warten) {
  try { return (Array.isArray(warten) ? warten : []).filter((k) => k && k.autopilotGrund === "einspruch").length; } catch { return 0; }
}

/**
 * Les deux tuiles de la carte de l'autopilote. `ap` : sicht.autopilot (clé AN : avec `warten_einspruch`).
 * → { warten: { wert, fuss }, einspruch: { wert, fuss, liste } } — `liste` : combien le clic montre dans la liste ;
 * sans `warten_einspruch` lisible : null (l'appelant garde l'affichage d'aujourd'hui).
 */
export function autopilotKacheln(ap) {
  try {
    if (!ap || !ganz(ap.warten_einspruch) || !ganz(ap.warten)) return null;
    const e = Math.min(ap.warten_einspruch, ap.warten), du = ap.warten - e, motor = ganz(ap.einspruch) ? ap.einspruch : 0;
    const frist = ganz(ap.stunden) && ap.stunden > 0 ? `nach ${nf(ap.stunden)} Std.` : "nach Ablauf der Frist";
    return {
      warten: { wert: ap.warten, fuss: e ? `${nf(du)} entscheidest du · ${nf(e)} mit laufendem Einspruch` : "" },
      einspruch: {
        wert: e + motor, liste: e,
        fuss: [e ? `${nf(e)} in „Wartet auf dich“` : "", motor ? `${nf(motor)} ${motor === 1 ? "Schritt" : "Schritte"} des Netzes (nicht in der Liste)` : "",
          `Ohne Nein macht das Netz es ${frist} selbst.`].filter(Boolean).join(" · "),
      },
    };
  } catch { return null; }
}

// ------------------------------------------------------------ Selbstständigkeit
/**
 * L'aperçu d'une Stufe sans double compte : « nach deinem Ja » est une part de « bleiben » (le serveur les compte dans
 * `bleiben` ET dans `warum.stufe`). → une copie où bleiben et warum.stufe ne contiennent plus nach_ja. Forme illisible : v.
 */
export function vorschauOhneDoppel(v) {
  try {
    if (!v || typeof v !== "object" || !ganz(v.nach_ja) || !v.nach_ja || !ganz(v.bleiben)) return v;
    const ja = Math.min(v.nach_ja, v.bleiben);
    const warum = v.warum && typeof v.warum === "object" ? { ...v.warum } : v.warum;
    if (warum && ganz(warum.stufe)) warum.stufe = Math.max(0, warum.stufe - ja);
    return { ...v, bleiben: v.bleiben - ja, ...(warum ? { warum } : {}) };
  } catch { return v; }
}

/**
 * « 765 Aktionen im Katalog, heute 13 durch das Netz der Abläufe ausgeführt (laut Protokoll) ». `v` : une ligne de l'aperçu ;
 * `a` : la lecture de netz_automatik_heute() — undefined : pas encore lue ; illisible : « heute: nicht gelesen ».
 */
export function katalogSatzKlar(v, a) {
  try {
    if (!v || typeof v !== "object") return "";
    const k = ganz(v.aktionen) ? v.aktionen : ganz(v.allein) && ganz(v.bleiben) ? v.allein + v.bleiben : null;
    if (k == null) return "";
    const kat = `${nf(k)} ${k === 1 ? "Aktion" : "Aktionen"} im Katalog`;
    if (a === undefined) return kat;
    const n = heuteAusgefuehrt(a);
    if (automatikAlleAn() && a && typeof a === "object" && "alle" in a) { const t = heuteAlleTeil(n, a.alle); return t ? `${kat}, ${t}` : `${kat}, heute: nicht gelesen`; }   /* FIX-CHIFFRES 16.12 G14 (hotfix:automatik_alle_1216) : tous les autopilotes, par Bereich ; AUS : la suite */ return n == null ? `${kat}, heute: nicht gelesen` : `${kat}, heute ${nf(n)} durch das Netz der Abläufe ausgeführt (laut Protokoll)`;
  } catch { return ""; }
}

// ------------------------------------------------------------ Autonomie (Regler › Selbstständigkeit, premium)
const gemessen = (z) => { const v = (z && z.verlauf) || {}; return (Number(v.ausgefuehrt) || 0) + (Number(v.korrigiert) || 0) + (Number(v.fehler) || 0); };

/** Aucune ligne du Katalog n'a de Lauf mesuré (4 semaines) : les « 0 » seraient des « non mesuré ». */
export function nichtsGemessen(zeilen) {
  try { return Array.isArray(zeilen) && zeilen.length > 0 && zeilen.every((z) => gemessen(z) === 0); } catch { return false; }
}

/** La ligne « Verlauf 4 Wochen » quand rien n'est mesuré ; sinon null (l'appelant garde la ligne d'aujourd'hui). */
export const verlaufNichtGemessen = (zeilen) => (nichtsGemessen(zeilen) ? "Verlauf 4 Wochen: nicht gemessen" : null);

/**
 * Le chiffre de tête : { zahl, zahlText, zahlFuss }. `vert` : stufenVerteilung ; `zweiJetzt` : les lignes qui peuvent passer
 * à 2 tout de suite. Rien de mesuré : « nicht gemessen » (jamais « 0 bereit »).
 */
export function autonomieHeld(vert, zeilen, zweiJetzt) {
  try {
    if (!vert || !ganz(vert.gesamt)) return null;
    const leer = nichtsGemessen(zeilen);
    return {
      zahl: leer ? "nicht gemessen" : String(vert.bereit),
      zahlText: vert.bereit === 1 && !leer ? "Zeile mit Verlauf bereit für Stufe 3 oder 4" : "Zeilen mit Verlauf bereit für Stufe 3 oder 4",
      zahlFuss: [`${nf(vert.gesamt)} Zeilen im Katalog`, ganz(zweiJetzt) && zweiJetzt ? `${nf(zweiJetzt)} jederzeit auf Stufe 2` : "", leer ? "noch kein Lauf gemessen" : ""].filter(Boolean).join(" · "),
    };
  } catch { return null; }
}

/** La légende de la Stufe 5 : « 3 Zeilen mit eigener Schwelle, 0 davon jetzt freigebbar, 0 auf Stufe 5 ». */
export function stufe5LegendeKlar(moeglich, frei, auf5) {
  const z = (n) => `${nf(n)} ${n === 1 ? "Zeile" : "Zeilen"}`;
  return `${z(moeglich)} mit eigener Schwelle, ${nf(frei)} davon jetzt freigebbar, ${nf(auf5)} auf Stufe 5`;
}

// ------------------------------------------------------------ Übersicht (Regler, premium)
export const UEBERSICHT_ZEILEN = Object.freeze({ label: "Zeilen je Profil (zusammen)", fuss: "eine Zeile zählt in jedem ihrer Profile" });
