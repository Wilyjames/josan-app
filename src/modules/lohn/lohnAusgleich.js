// ============================================================
//  04.11.2026 · LN-ABGLEICH — « BEREITS AUSGEZAHLT » UND DER AUSGLEICH IM FOLGEMONAT.
//
//  Befund der Koordination (echte Daten, nur gelesen) : Oktober 2026 ist schon nach der ALTEN
//  Regel ausgezahlt (jede Stunde sofort). Entscheid des Inhabers (« B ») : Oktober wird WIEDER
//  GEÖFFNET und nach den neuen Regeln neu gerechnet ; der NOVEMBER gleicht aus, was schon
//  ausgezahlt ist. Allgemein, für jeden wieder geöffneten Monat M :
//   · « bereits ausgezahlt » = was die Photo des Abschlusses (die ERSTE, die ausgezahlte —
//     `schnappschuss.bereitsAusgezahlt`, beim Wieder-Schließen vererbt, abschluss/logic.js) je
//     Person als Brutto trägt ;
//   · « neu » = das Brutto von M nach den heutigen Regeln (dieselbe Tür wie der Schirm,
//     `berechneLohnMonat`), MIT dem Ausgleich, den M selbst aus einem wieder geöffneten M−1 trägt
//     (Kette : September und Oktober beide alt ausgezahlt und beide wieder geöffnet → der
//     Ausgleich des Septembers steckt im neuen Oktober und kommt so im November an,
//     `ausgleichFuer`) ; « bereits ausgezahlt » ist ebenso alles, was die Photo trug ;
//   · AUSGLEICH in M+1 = neu − bereits ausgezahlt (Lohnarten 1012 + 1013, lib/lohnarten.js).
//
//  KEINE AZK-STUNDE ZWEIMAL BEZAHLT. Der Aufbau, den M nach den neuen Regeln einbehält
//  (`A.azkAufbauEuro`), den die ausgezahlte Photo aber NICHT einbehalten hat (alte Regel : alles
//  sofort bezahlt ; eine Photo ohne Feld `azkEinbehalten` hat nichts einbehalten), ist « bereits
//  ausgezahlt ». M+1 zahlt ihn nach der Kette als « AZK-Aufbau Vormonat » (1008) aus — die Zeile
//  1012 « AZK-Aufbau Vormonat bereits ausgezahlt » zieht ihn wieder ab (Stunden und Euro, sichtbar
//  auf dem Lohn-Schirm und im DATEV). Der Rest des Ausgleichs (1013 « Ausgleich Vormonat
//  (Nachberechnung) ») ist die Wirkung der übrigen Regeln (Zuschläge, Pause, Feiertag …).
//  1012 + 1013 = neu − bereits ausgezahlt, auf den Cent.
//
//  Nur für einen WIEDER GEÖFFNETEN Monat (`wiedergeoeffnetAm` oder ein « geoeffnet » im Verlauf
//  des Abschlusses) : ein geschlossener, nie geöffneter Monat bleibt, was er war. Rein : weder
//  Magazin noch Netz ; die Spur im Verlauf schreibt MonatsAbschluss.jsx beim Wieder-Schließen.
// ============================================================
import { geldLinie } from "../../lib/lohn.js";
import { namensSchluessel } from "../../lib/format.js";
import { bereitsAusgezahltAus } from "../abschluss/logic.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const zahl = (x) => (x == null || x === "" || !Number.isFinite(+x) ? null : +x);

/** Wurde der Monat (Eintrag aus state:monatsabschluss) nach einem Abschluss wieder geöffnet ? */
export function wiedergeoeffnet(abschluss) {
  return !!(abschluss && (abschluss.wiedergeoeffnetAm
    || (Array.isArray(abschluss.verlauf) && abschluss.verlauf.some((v) => v && v.aktion === "geoeffnet"))));
}

/** Der Stand « bereits ausgezahlt » eines Abschluss-Eintrags : die vererbte erste Photo, sonst die Photo selbst.
 *  `{ erstelltAm, brutto, jeMitarbeiter: [{ maId, name, brutto, ausgleich, azkEinbehalten, azkEinbehaltenStunden }] }` oder null. */
export function bereitsAusgezahltStand(abschluss) {
  const s = abschluss && abschluss.schnappschuss;
  return s && (s.bereitsAusgezahlt || s.lohn) ? bereitsAusgezahltAus(s) : null;
}

/** Braucht der Folgemonat einen Ausgleich ? Wieder geöffnet UND ein ausgezahlter Stand. */
export const ausgleichNoetig = (abschluss) => wiedergeoeffnet(abschluss) && !!bereitsAusgezahltStand(abschluss);

/** Die Photo vor dem Ende des Monats (z. B. « geschlossen am 08.10. ») ist kein Auszahlungsstand : das wird gesagt. */
function vorMonatsende(monat, erstelltAm) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(monat || ""));
  if (!m || !erstelltAm) return false;
  const naechster = Number(m[2]) === 12 ? `${+m[1] + 1}-01` : `${m[1]}-${String(+m[2] + 1).padStart(2, "0")}`;
  return String(erstelltAm).slice(0, 7) < naechster;
}

/** DER AUSGLEICH. `monat` : der wieder geöffnete Monat M ; `abschluss` : sein Eintrag (state:monatsabschluss) ;
 *  `res` : `berechneLohnMonat` für M (heute). Rend null (nichts auszugleichen) oder
 *  `{ monat, stand: { erstelltAm, vorMonatsende }, jeMa: Map namensSchluessel → Zeile, summe }` ;
 *  Zeile = `{ name, maId, monat, bereitsAusgezahlt, neu, ausgleich, azkBereitsAusgezahltStunden,
 *  azkBereitsAusgezahltEuro, nachberechnung, unbekannt }` (Euro ; `ausgleich` = neu − bereits ausgezahlt). */
export function lohnAusgleich({ monat, abschluss, res } = {}) {
  if (!ausgleichNoetig(abschluss) || !res || !Array.isArray(res.rows)) return null;
  const stand = bereitsAusgezahltStand(abschluss);
  const jm = stand.jeMitarbeiter || [];
  const jeMa = new Map();
  const genutzt = new Set();
  const findePhoto = (A) => {
    let i = A.maId ? jm.findIndex((j, k) => !genutzt.has(k) && j.maId && String(j.maId) === String(A.maId)) : -1;
    if (i < 0) i = jm.findIndex((j, k) => !genutzt.has(k) && namensSchluessel(j.name) === namensSchluessel(A.name));
    if (i >= 0) genutzt.add(i);
    return i >= 0 ? jm[i] : null;
  };
  const zeile = (name, maId, A, j) => {
    const neu = A ? geldLinie(+A.brutto || 0) : 0;
    const unbekannt = !!j && j.brutto == null;   // eine Photo-Zeile ohne Brutto : unbekannt, nicht 0 (n°240) — kein Ausgleich erfunden
    const bereits = j && !unbekannt ? geldLinie(+j.brutto || 0) : 0;
    const ausgleich = unbekannt ? 0 : geldLinie(neu - bereits);
    const rJetzt = A ? Math.max(0, +A.azkAufbauEuro || 0) : 0, hJetzt = A ? Math.max(0, +A.azkAufbauStunden || 0) : 0;
    const rDamals = j ? Math.max(0, zahl(j.azkEinbehalten) || 0) : 0, hDamals = j ? Math.max(0, zahl(j.azkEinbehaltenStunden) || 0) : 0;
    const azkEuro = j && !unbekannt ? geldLinie(Math.max(0, rJetzt - rDamals)) : 0;
    const azkStunden = azkEuro ? R2(Math.max(0, hJetzt - hDamals)) : 0;
    return { name, maId: maId || null, monat, bereitsAusgezahlt: j && !unbekannt ? bereits : (j ? null : 0), neu, ausgleich,
      azkBereitsAusgezahltStunden: azkStunden, azkBereitsAusgezahltEuro: azkEuro, nachberechnung: geldLinie(ausgleich + azkEuro), unbekannt };
  };
  for (const A of res.rows) {
    if (!A || !A.name) continue;
    const z = zeile(A.name, A.maId, A, findePhoto(A));
    if (z.ausgleich || z.azkBereitsAusgezahltEuro || z.unbekannt) jeMa.set(namensSchluessel(A.name), z);
  }
  jm.forEach((j, k) => {   // ausgezahlt, heute ohne Zeile (z. B. der Monat hat seine Schichten verloren) : alles zurück
    if (genutzt.has(k) || !j || !j.name) return;
    const z = zeile(j.name, j.maId, null, j);
    if (z.ausgleich || z.unbekannt) jeMa.set(namensSchluessel(j.name), z);
  });
  const zs = [...jeMa.values()];
  const summe = { bereitsAusgezahlt: R2(zs.reduce((s, z) => s + (+z.bereitsAusgezahlt || 0), 0)), neu: R2(zs.reduce((s, z) => s + z.neu, 0)),
    ausgleich: R2(zs.reduce((s, z) => s + z.ausgleich, 0)), azkBereitsAusgezahltEuro: R2(zs.reduce((s, z) => s + z.azkBereitsAusgezahltEuro, 0)),
    azkBereitsAusgezahltStunden: R2(zs.reduce((s, z) => s + z.azkBereitsAusgezahltStunden, 0)), personen: zs.length };
  return { monat, stand: { erstelltAm: stand.erstelltAm || null, vorMonatsende: vorMonatsende(monat, stand.erstelltAm) }, jeMa, summe };
}

const monatDavor = (m) => { const t = /^(\d{4})-(\d{2})$/.exec(String(m || "")); if (!t) return ""; return +t[2] === 1 ? `${+t[1] - 1}-12` : `${t[1]}-${String(+t[2] - 1).padStart(2, "0")}`; };

/** Der Ausgleich, den `monat` aus seinem Vormonat trägt — die KETTE : ist auch der Monat davor wieder geöffnet,
 *  rechnet der Vormonat mit SEINEM Ausgleich (`rechne(m, ausgleichJeMa)` = berechneLohnMonat des Schirms).
 *  `abschluesse` : state:monatsabschluss (alle Monate). Rend `lohnAusgleich(...)` oder null. */
export function ausgleichFuer({ monat, abschluesse = {}, rechne, tiefe = 24 } = {}) {
  const vm = monatDavor(monat);
  const ab = vm && abschluesse ? abschluesse[vm] : null;
  if (!vm || tiefe <= 0 || typeof rechne !== "function" || !ausgleichNoetig(ab)) return null;
  const davor = ausgleichFuer({ monat: vm, abschluesse, rechne, tiefe: tiefe - 1 });
  return lohnAusgleich({ monat: vm, abschluss: ab, res: rechne(vm, davor ? davor.jeMa : null) });
}
