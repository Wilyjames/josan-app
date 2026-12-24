// ============================================================
//  24.12.2026 — EINE NICHT GELESENE KOSTENQUELLE IST KEINE 0.
//
//  Gemessen (ABNAHME-3, Projektmanager, Rentabilität) : der Server gibt diesem Profil `state:fuelwk` nicht (Lesematrix
//  20261103160000 : kraftstoff.select | kosten.select | schreiben.kraftstoff). Eine verweigerte Zeile kommt als « nicht da »,
//  ohne Fehler : die Seite zählte das Leere als 0,00 €, und Kosten, Gewinn, Marge, Prognose und Alarme folgten.
//
//  Hier steht nur, WAS nicht gelesen ist, je Baustelle. Kein Betrag wird geändert, kein Recht berührt. Zwei Gründe :
//   · das Profil darf die Quelle nicht lesen (Tabelle der Rechte, nur ein gewusstes Nein) ;
//   · die Lesung ist gefallen (lib/leseFehler.js) und es liegt auch kein früherer Stand vor (`sGet` gibt dann den Leerwert).
//  Der Lohn wird anderswo beurteilt (`lohnDatenFehlen`, `lohnkostenFehlen`) und hier nur mitgenannt ; das Mietmaterial hat
//  seinen Hinweis (mieteNichtGemessen.js).
// ============================================================
import { serverSagtNein } from "../../lib/rechteSpeicher.js";
import { akteurRollen } from "../../lib/kvLeseRecht.js";
import { verlaufAkteur } from "../../lib/verlauf.js";
import { leseFehlerFuer } from "../../lib/leseFehler.js";

export const FUELWK_KEY = "state:fuelwk";
/** SPIEGEL der Lesezeile von public.app_state_lesematrix ; die Bank vergleicht mit der letzten Migration. */
export const FUELWK_RECHTE = Object.freeze(["kraftstoff.select", "kosten.select", "schreiben.kraftstoff"]);

/** Spalte der Rentabilität → das Wort des Hinweises. */
export const SPALTEN_WORT = Object.freeze({ lohn: "Lohn", kraftstoff: "Kraftstoff", material: "Material", unterkunft: "Unterkunft", sonstige: "Sonstige" });
export const NICHT_GELESEN = "nicht gelesen";
/** « ohne Kraftstoff », « ohne Kraftstoff, Material » ; "" wenn alles gelesen ist. */
export const ohneText = (x, t = (s) => s) => { const l = (x && x.ohne) || []; return l.length ? `${t("ohne")} ${l.map((k) => t(SPALTEN_WORT[k])).join(", ")}` : ""; };
/** Fehlt dieser Zeile (oder Summe) die Spalte ? */
export const fehltSpalte = (x, spalte) => !!(x && x.ohne && x.ohne.includes(spalte));

const nichts = (x) => x == null || (typeof x === "object" && !Object.keys(x).length);
/** Nichts gelesen : kein Wert, eine leere Liste, oder ein Objekt nur aus leeren Listen. */
const leer = (v) => nichts(v) || (typeof v === "object" && !Array.isArray(v) && Object.values(v).every(nichts));

/** Die gefallenen Lesungen der Statistik, je Spalte : `teile` = [[spalte, schlüssel, gelesener Wert]]. Ein früherer Stand (Spiegel) gilt als gelesen. */
export function gefalleneSpalten(teile, fehlerFuer = leseFehlerFuer) {
  const aus = {};
  for (const [spalte, key, wert] of teile) if (leer(wert) && fehlerFuer(key)) aus[spalte] = true;
  return aus;
}

/** Ist die Schätzung des Kraftstoffs (state:fuelwk) für dieses Konto NICHT gelesen ? Liegt ein Wert vor, ist sie gelesen. */
export function schaetzungFehlt(fuelwk, { rollen = akteurRollen(verlaufAkteur()), fehlerFuer = leseFehlerFuer } = {}) {
  if (fuelwk && Object.keys(fuelwk).length) return false;
  if (fehlerFuer(FUELWK_KEY)) return true;
  return rollen.length > 0 && serverSagtNein(FUELWK_RECHTE, rollen);
}

/** N6 24.12 : fehlt der Kraftstoff nur, weil dieses Profil ihn nicht sehen darf ? */
export const kraftstoffOhneRecht = ({ rollen = akteurRollen(verlaufAkteur()), fehlerFuer = leseFehlerFuer } = {}) => { const f = fehlerFuer(FUELWK_KEY); return (!f || f.abgelehnt === true || f.status === 403) && rollen.length > 0 && serverSagtNein(FUELWK_RECHTE, rollen); };
export const NICHT_DEIN_BEREICH = "nicht dein Bereich";
/** Warum die Quelle fehlt, als Halbsatz : verweigert oder gefallen. */
export const fehltWeil = (x) => (x && x.ohne && x.ohne.length === 1 && x.ohne[0] === "kraftstoff" && kraftstoffOhneRecht() ? "diese Kosten sieht dein Profil nicht, sie sind nicht 0 €; die Zahl kennt Kraftstoff oder die Geschäftsführung" : "diese Quelle ist nicht gelesen, sie ist nicht 0 €");

/**
 * Trägt in jede Zeile und in die Summe ein, was ihr fehlt : `ohne: ["kraftstoff"]`. Alles gelesen : `res` unverändert.
 * Die Schätzung fehlt nur einer Baustelle, die gefahren ist und für diesen Monat keine echten Tankkosten hat (`kraftstoffOffen`, logic.js).
 */
export function mitLuecken(res, { schaetzung = false, gefallen = {}, lohn = false } = {}) {
  const spalten = Object.keys(SPALTEN_WORT).filter((k) => gefallen && gefallen[k]);
  if (!res || !Array.isArray(res.zeilen) || (!schaetzung && !lohn && !spalten.length && !res.zeilen.some((z) => z.lohnkostenFehlen))) return res;
  const zeilen = res.zeilen.map((z) => {
    const ohne = Object.keys(SPALTEN_WORT).filter((k) => spalten.includes(k) || (k === "kraftstoff" && schaetzung && z.kraftstoffOffen > 0) || (k === "lohn" && ((lohn && z.anzahl > 0) || !!z.lohnkostenFehlen)));
    return ohne.length ? { ...z, ohne } : z;
  });
  // Baustellen ohne hinterlegten Lohn stehen schon nicht in Gewinn und Marge der Summe (lohnkostenFehlenAusSumme) : die Summe nennt den Lohn nur, wenn er ganz fehlt.
  const alle = Object.keys(SPALTEN_WORT).filter((k) => spalten.includes(k) || (k === "lohn" ? lohn : zeilen.some((z) => fehltSpalte(z, k))));
  return { ...res, zeilen, summe: res.summe && alle.length ? { ...res.summe, ohne: alle } : res.summe };
}

/** Dasselbe für ein Ergebnis, das sein `res` trägt. */
export const mitLueckenDrin = (ergebnis, luecken) => ({ ...ergebnis, res: mitLuecken(ergebnis.res, luecken) });

/** Was den Zeilen einer Gruppe (Kunde, Auswahl) zusammen fehlt. */
export const ohneAus = (zeilen) => { const alle = Object.keys(SPALTEN_WORT).filter((k) => (zeilen || []).some((z) => fehltSpalte(z, k))); return alle.length ? { ohne: alle } : null; };
