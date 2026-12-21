// ============================================================
//  QCM D2 (30.10.2026, Entscheid des Inhabers) — DIE VERALTETEN LN-KETTEN
//  WERDEN AUFGELISTET, NICHT NACHGEZOGEN.
//
//  Frage des QCM : « Chaînes de LN périmées en production ».
//  Antwort, wörtlich : « a) Liste en lecture seule, puis mise à jour chaîne
//  par chaîne par le LN-Management ».
//
//  DIE ANTWORT IST EINE GRENZE, NICHT NUR EINE REIHENFOLGE. Sie sagt zwei
//  Dinge, und das zweite ist das wichtigere :
//   ① eine Liste, und zwar « en lecture seule » — nur lesend ;
//   ② danach Kette für Kette, « par le LN-Management » — von Menschen, durch
//     die Türen, die das Haus schon hat.
//  Also entsteht hier KEIN Sammel-Nachzug. Eine Kette ist ein Dossier mit
//  einem ausdrücklichen Ja je Schritt (`lib/ketten/repository.js` : « AUCUN
//  EFFET SANS UN OUI, ET LE OUI EST TRACÉ ») ; sie in Hunderten auf einmal
//  weiterzuschieben wäre genau das Ja, das niemand gegeben hat. Diese Datei
//  kann darum nichts anderes als LESEN und ZÄHLEN, und die Bank hält das
//  fest : keine Schreibfunktion, kein Import einer Tür, kein `sSet`.
//
//  WAS « PÉRIMÉE » HEISST, gemessen am Dossier selbst. Eine Kette ist
//  veraltet, wenn sie noch OFFEN ist — `ketteStand` sagt `vorbereitet` oder
//  `teilweise`, also nicht `erledigt` und nicht `abgebrochen` — und seit
//  `grenze` Tagen NIEMAND sie mehr angefasst hat (`geaendertAm`, sonst
//  `eroeffnetAm`). Eine erledigte Kette ist fertig, eine abgebrochene ist
//  entschieden; beide sind nicht veraltet, sondern vorbei.
//
//  ENTSCHIEDEN (die Antwort nennt keine Frist): 30 TAGE ohne Bewegung. Eine
//  Kette begleitet einen Vorgang von Tagen, nicht von Wochen; ein Monat ohne
//  eine einzige Geste heißt, dass der Anlass vorbei ist und niemand
//  abgeschlossen hat. Großzügig genug, dass keine laufende Kette in der
//  Liste landet. Eine einzige benannte Konstante, und jeder Aufrufer darf
//  eine andere Frist mitgeben.
//
//  OHNE DATUM KEIN URTEIL. Eine Kette ohne lesbares Datum wird NICHT als
//  veraltet gemeldet. Sie würde sonst auf ewig auf der Liste stehen, für ein
//  Alter, das niemand gemessen hat — dieselbe Regel wie bei O3
//  (`lib/storage.js`, `ausstandVeraltet`).
//  Bank : src/__tests__/qcm/d2-veraltete-ln-ketten.test.js
// ============================================================
import { ketteStand, ketteZaehler } from "./kette.js";

/** Die Stände, die « noch offen » heißen. `erledigt` und `abgebrochen` sind
 *  nicht veraltet, sondern vorbei. */
export const KETTE_OFFEN_STAENDE = Object.freeze(["vorbereitet", "teilweise"]);

/** ENTSCHIEDEN: 30 Tage ohne eine einzige Geste. */
export const KETTE_VERFALL_TAGE = 30;
export const KETTE_VERFALL_MS = KETTE_VERFALL_TAGE * 24 * 60 * 60 * 1000;

const zeit = (x) => {
  const t = Date.parse(String(x == null ? "" : x));
  return Number.isFinite(t) ? t : null;
};

/** Wann wurde diese Kette zuletzt angefasst? `geaendertAm`, sonst
 *  `eroeffnetAm`, sonst null (= kein Urteil). */
export function ketteBewegtAm(kette) {
  if (!kette || typeof kette !== "object") return null;
  return zeit(kette.geaendertAm) ?? zeit(kette.eroeffnetAm);
}

/** D2 — ist diese Kette veraltet? Rein, ohne Uhr und ohne Speicher. */
export function ketteVeraltet(kette, jetzt = Date.now(), grenze = KETTE_VERFALL_MS) {
  if (!kette || typeof kette !== "object") return false;
  if (!KETTE_OFFEN_STAENDE.includes(ketteStand(kette))) return false;
  const am = ketteBewegtAm(kette);
  if (am == null) return false;                       // ohne Datum kein Urteil
  return (Number(jetzt) - am) > Number(grenze);
}

/**
 * D2 — DIE LISTE, NUR LESEND. Je veraltete Kette eine Zeile, mit dem, was
 * das LN-Management braucht, um sie EINZELN anzufassen: welche Kette, in
 * welchem Stand, seit wann unbewegt, und welche Schritte noch offen sind.
 *
 * KEINE NAMEN UND KEINE ZAHLEN AUS DEM VORGANG : die Zeile trägt die Kennung
 * des Dossiers und Codes, nicht den Inhalt. Wer das Dossier öffnen darf,
 * liest es dort, mit seinem Recht — die Liste verschiebt keine Sichtbarkeit.
 */
export function veralteteKetten(ketten, jetzt = Date.now(), grenze = KETTE_VERFALL_MS) {
  if (!Array.isArray(ketten)) return [];
  const raus = [];
  for (const k of ketten) {
    if (!ketteVeraltet(k, jetzt, grenze)) continue;
    const am = ketteBewegtAm(k);
    const z = ketteZaehler(k) || {};
    raus.push({
      id: String((k && k.id) || ""),
      kette: String((k && k.kette) || ""),
      stand: ketteStand(k),
      eroeffnetAm: (k && k.eroeffnetAm) || null,
      bewegtAm: (k && k.geaendertAm) || (k && k.eroeffnetAm) || null,
      tageOhneBewegung: Math.floor((Number(jetzt) - am) / 86400000),
      offeneCodes: [...((z.offen && z.offen.codes) || []), ...((z.zu_genehmigen && z.zu_genehmigen.codes) || [])],
    });
  }
  return raus.sort((a, b) => b.tageOhneBewegung - a.tageOhneBewegung
    || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/** Die Zählung für den Bericht — vorher/nachher gibt es hier nicht, weil
 *  nichts geschrieben wird. Nur: wie viele sind offen, wie viele veraltet. */
export function veralteteZaehlung(ketten, jetzt = Date.now(), grenze = KETTE_VERFALL_MS) {
  const alle = Array.isArray(ketten) ? ketten : [];
  const offen = alle.filter((k) => KETTE_OFFEN_STAENDE.includes(ketteStand(k)));
  const veraltet = veralteteKetten(alle, jetzt, grenze);
  const jeKette = {};
  for (const z of veraltet) jeKette[z.kette] = (jeKette[z.kette] || 0) + 1;
  return { ketten: alle.length, offen: offen.length, veraltet: veraltet.length, jeKette };
}
