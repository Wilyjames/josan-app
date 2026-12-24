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
//  « NACH DER ALTEN REGEL AUSGEZAHLT », OHNE PHOTO (Befund prod 04.11.2026 : kein Abschluss, September und
//  Oktober offen, aber alt ausgezahlt). Ein Monat der Liste `bereitsAusgezahltAltMonate(sd)` (lib/lnAbgleich.js :
//  Konstante LN_BEREITS_AUSGEZAHLT_ALT, Stammdaten `bereitsAusgezahltAlt`, « aus ») gilt wie wieder geöffnet ;
//  « bereits ausgezahlt » = das Brutto je Person nach der ALTEN Regel (`rechneAlt`, LN-ABGLEICH aus). Eine
//  Abschluss-Photo geht vor (`auszahlungsStand`).
//
//  DIE KETTE ENDET IM ERSTEN NICHT AUSGEZAHLTEN MONAT. Ein ausgezahlter Monat zahlt nichts mehr aus : sein
//  « neu » ist nur gerechnet. Was dort vom Ausgleich des Vormonats « offen » bliebe (Brutto ≥ 0,
//  `A.ausgleichOffen`), wandert mit (`offenWeiter`) — er wird nie in einem schon ausgezahlten Monat
//  verschluckt ; erst der erste offene Monat deckelt, und sein Rest steht sichtbar als `ausgleichOffen`.
//  Ausgezahlt Sep. (alt) + Okt. (alt) + Nov. = Sep. neu + Okt. neu + Nov. neu + Ausgleich offen (Nov.).
//
//  Nur für einen WIEDER GEÖFFNETEN Monat (`wiedergeoeffnetAm` oder ein « geoeffnet » im Verlauf
//  des Abschlusses) : ein geschlossener, nie geöffneter Monat bleibt, was er war. Rein : weder
//  Magazin noch Netz ; die Spur im Verlauf schreibt MonatsAbschluss.jsx beim Wieder-Schließen.
// ============================================================
import { geldLinie } from "../../lib/lohn.js";
import { namensSchluessel } from "../../lib/format.js"; import { berlinTag } from "../../lib/dates.js"; import { lohnZeileSchluessel } from "./lohnGruppeMaId.js";   /* lohn:gruppe_maid_1122 (T3) */
import { bereitsAusgezahltAus } from "../abschluss/logic.js"; import { schalterAn } from "../../lib/schalterKarte.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;
/** 24.12.2026 (Z4, Abnahme Jahreswechsel) — das VMA steht nicht im Brutto, der Folgemonat glich es darum nie aus : ein Nachtrag hebt eine Schicht von 7,5 auf 8 h,
 *  der Tag bekommt 8 € VMA, und niemand zahlte sie. AN : der Unterschied zum VMA der Photo kommt im Folgemonat in dieselbe VMA-Zeile (1005, steuerfrei, nie im Brutto). */
export const NACHTRAG_VMA_SCHALTER = "lohn:nachtrag_vma_1224";
const vmaAn = () => { try { return schalterAn(NACHTRAG_VMA_SCHALTER) === true; } catch { return false; } };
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
  if (s && s.lohn && nichtAusgezahlt(abschluss)) return bereitsAusgezahltAus({ ...s, bereitsAusgezahlt: null });   // D1
  return s && (s.bereitsAusgezahlt || s.lohn) ? bereitsAusgezahltAus(s) : null;
}

/** D1 (24.12.2026, lohn:schon_ausgezahlt_frage_1224) — beim Wieder-Öffnen beantwortet : « Wurde dieser Monat schon ausgezahlt? » → Nein.
 *  Dann ist die LETZTE Photo der Stand, nicht die erste : zu 3.064,50 geschlossen, geöffnet, zu 3.028,50 geschlossen, dann ein Nachtrag von
 *  −36 € → der Folgemonat zieht 36 € ab, nicht 72 €. Solange er offen ist, wird er selbst noch ausgezahlt : kein Ausgleich im Folgemonat.
 *  Ohne Antwort (vor der Frage geöffnet) oder mit « Ja » : die erste Photo, wie immer. « Alte Regel » ist immer ausgezahlt. */
export const nichtAusgezahlt = (abschluss) => { const s = abschluss && abschluss.schnappschuss, b = s && s.bereitsAusgezahlt;
  return !!abschluss && abschluss.ausgezahlt === "nein" && !abschluss.alteRegel && !(b && b.alteRegel); };

/** D1b (24.12.2026, lohn:nachtrag_ausgleich_1224) — ein geschlossener, nie geöffneter Monat, dessen Photo sagt « ein Nachtrag zählt » (beim Schließen
 *  gesetzt, MonatsAbschluss.jsx) : was sich danach ändert, gleicht der Folgemonat aus. Eine Photo ohne das Zeichen bleibt, was sie war. */
export const nurNachtrag = (abschluss) => { const s = abschluss && abschluss.schnappschuss;
  return !!s && s.nachtragZaehlt === true && abschluss.status === "geschlossen" && !wiedergeoeffnet(abschluss) && !abschluss.alteRegel && !(s.bereitsAusgezahlt && s.bereitsAusgezahlt.alteRegel); };

/** Muss die Frage gestellt werden ? Nicht, wenn die Auszahlung schon feststeht (mit « Ja » beantwortet, oder « alte Regel »). */
export const ausgezahltFrageNoetig = (abschluss) => { const s = abschluss && abschluss.schnappschuss, b = s && s.bereitsAusgezahlt;
  return !!s && !!(s.lohn || b) && abschluss.ausgezahlt !== "ja" && !abschluss.alteRegel && !(b && b.alteRegel); };

/** Braucht der Folgemonat einen Ausgleich ? Wieder geöffnet UND ein ausgezahlter Stand. */
export const ausgleichNoetig = (abschluss) => { const st = bereitsAusgezahltStand(abschluss); return !!st && !(nichtAusgezahlt(abschluss) && abschluss.status !== "geschlossen") && (wiedergeoeffnet(abschluss) || nurNachtrag(abschluss) || !!abschluss.alteRegel || !!st.alteRegel); };   // 05.11.2026 : ein geschlossener Monat der Liste « alte Regel » (Photo mit bereitsAusgezahlt.alteRegel) gleicht aus, auch nie geöffnet

/** 05.11.2026 · LN-ABGLEICH — DER ERSTE ABSCHLUSS EINES MONATS « NACH DER ALTEN REGEL AUSGEZAHLT ».
 *  Die Photo ginge vor ; photographierte sie nur das neue Brutto, wäre der Ausgleich alt → neu verloren. Darum hält der
 *  erste Abschluss eines Monats aus `bezahltAlt` (ohne frühere Photo) « bereits ausgezahlt » = das Brutto je Person nach der
 *  ALTEN Regel fest (`eigen` = lohnAusgleichBauer(...).eigen(monat), mit `bereitsAusgezahlt.alteRegel`) ; `lohn` bleibt das
 *  neue Brutto (der Stand heute). Ein Wieder-Schließen erbt die erste Photo (schnappschuss `vorher`) : nie überschrieben.
 *  Rend `{ vorher, abschluss, sperre }` : `vorher` für schnappschuss(), `abschluss` für lohnAusgleich() (die Spur im
 *  Verlauf), `sperre` = Grund, nicht zu schließen (der Stand « alte Regel » ist noch nicht gerechnet). */
export function abschlussVorher({ monat, abschluss = null, bezahltAlt = null, eigen = null } = {}) {
  const s = abschluss && abschluss.schnappschuss;
  if (s && (s.bereitsAusgezahlt || s.lohn)) return { vorher: nichtAusgezahlt(abschluss) ? null : s, abschluss, sperre: null };   // D1 : nicht ausgezahlt → die neue Photo erbt nichts, sie ist der Stand
  if (!Array.isArray(bezahltAlt) || !bezahltAlt.includes(monat)) return { vorher: null, abschluss, sperre: null };
  const st = eigen && eigen.alteRegel && eigen.bereitsAusgezahlt;
  if (!st || !Array.isArray(st.jeMitarbeiter)) return { vorher: null, abschluss, sperre: "Dieser Monat ist nach der alten Regel ausgezahlt; der Stand « bereits ausgezahlt (alte Regel) » ist noch nicht berechnet — bitte einen Moment warten und erneut schließen." };
  const vorher = { monat, bereitsAusgezahlt: st };
  return { vorher, abschluss: { ...(abschluss || {}), monat, alteRegel: true, schnappschuss: vorher }, sperre: null };
}

/** Der Stand « bereits ausgezahlt (alte Regel) » eines offenen Monats ohne Photo : `resAlt` = berechneLohnMonat nach der
 *  alten Regel. Jede Person mit ihrem Brutto (auch 0 €) ; die alte Regel behält keinen AZK-Aufbau ein. */
export function altRegelAbschluss(monat, resAlt) {
  const rows = (resAlt && Array.isArray(resAlt.rows) ? resAlt.rows : []).filter((A) => A && A.name);
  const jeMitarbeiter = rows.map((A) => ({ maId: A.maId || null, name: A.name, brutto: geldLinie(+A.brutto || 0), ausgleich: +A.ausgleich || 0,
    azkEinbehalten: Math.max(0, +A.azkAufbauEuro || 0), azkEinbehaltenStunden: Math.max(0, +A.azkAufbauStunden || 0) }));
  return { monat, status: "offen", alteRegel: true, schnappschuss: { monat, bereitsAusgezahlt: { erstelltAm: null, alteRegel: true,
    brutto: R2(jeMitarbeiter.reduce((s, j) => s + j.brutto, 0)), jeMitarbeiter } } };
}

/** Der Auszahlungsstand eines Monats für den Ausgleich : die Photo des Abschlusses geht vor (wieder geöffnet → sie ;
 *  geschlossen, nie geöffnet → nichts) ; ohne Photo und in `bezahltAlt` → die alte Regel (`rechneAlt(monat)`). */
export function auszahlungsStand({ monat, abschluesse = null, rechneAlt = null, bezahltAlt = [] } = {}) {
  const ab = abschluesse && monat ? abschluesse[monat] : null;
  if (ab && ab.schnappschuss && (ab.schnappschuss.bereitsAusgezahlt || ab.schnappschuss.lohn)) return ausgleichNoetig(ab) ? ab : null;
  if (typeof rechneAlt !== "function" || !Array.isArray(bezahltAlt) || !bezahltAlt.includes(monat)) return null;
  const r = rechneAlt(monat);
  return r && Array.isArray(r.rows) ? altRegelAbschluss(monat, r) : null;
}

/** Die Photo vor dem Ende des Monats (z. B. « geschlossen am 08.10. ») ist kein Auszahlungsstand : das wird gesagt. */
function vorMonatsende(monat, erstelltAm) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(monat || ""));
  if (!m || !erstelltAm) return false;
  const naechster = Number(m[2]) === 12 ? `${+m[1] + 1}-01` : `${m[1]}-${String(+m[2] + 1).padStart(2, "0")}`;
  return (berlinTag(erstelltAm) || String(erstelltAm)).slice(0, 7) < naechster;   // Z6 (c-lohn1, 11.11) : le jour de Berlin, pas d'UTC
}

/** DER AUSGLEICH. `monat` : der wieder geöffnete Monat M ; `abschluss` : sein Eintrag (state:monatsabschluss) ;
 *  `res` : `berechneLohnMonat` für M (heute). Rend null (nichts auszugleichen) oder
 *  `{ monat, stand: { erstelltAm, vorMonatsende }, jeMa: Map namensSchluessel → Zeile, summe }` ;
 *  Zeile = `{ name, maId, monat, bereitsAusgezahlt, neu, ausgleich, azkBereitsAusgezahltStunden,
 *  azkBereitsAusgezahltEuro, nachberechnung, unbekannt }` (Euro ; `ausgleich` = neu − bereits ausgezahlt). */
export function lohnAusgleich({ monat, abschluss, res, sd = null } = {}) {   // lohn:gruppe_maid_1122 (T3) : `sd` — AN, la clé de la ligne suit la fiche (lohnZeileSchluessel) ; AUS ou sans sd, le nom
  if (!ausgleichNoetig(abschluss) || !res || !Array.isArray(res.rows)) return null;
  const nachtrag = nurNachtrag(abschluss); if (nachtrag && !res.rows.length) return null;   // D1b : ein Monat ohne eine Zeile ist nicht geladen, nicht « alles zurück »
  const stand = bereitsAusgezahltStand(abschluss);
  const jm = stand.jeMitarbeiter || [];
  const jeMa = new Map(), vmaMit = vmaAn() && (res.rundung || "none") === "none";   // gerundete Auszahlung : das VMA einer alten Photo ist daraus nicht lesbar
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
    const offenWeiter = A ? geldLinie(Math.max(0, +A.ausgleichOffen || 0)) : 0;   // M ist ausgezahlt : was sein « neu » vom Vormonats-Ausgleich nicht verrechnen konnte, geht weiter
    const ausgleich = unbekannt ? 0 : geldLinie(neu - offenWeiter - bereits);
    const rJetzt = A ? Math.max(0, +A.azkAufbauEuro || 0) : 0, hJetzt = A ? Math.max(0, +A.azkAufbauStunden || 0) : 0;
    const rDamals = j ? Math.max(0, zahl(j.azkEinbehalten) || 0) : 0, hDamals = j ? Math.max(0, zahl(j.azkEinbehaltenStunden) || 0) : 0;
    const azkEuro = j && !unbekannt ? geldLinie(Math.max(0, rJetzt - rDamals)) : 0;
    const azkStunden = azkEuro ? R2(Math.max(0, hJetzt - hDamals)) : 0;
    const vmaDamals = j ? zahl(j.vma) : 0, vma = vmaMit && !unbekannt && vmaDamals != null ? geldLinie((A ? +A.vma || 0 : 0) - vmaDamals) : 0;   // ohne bekanntes VMA in der Photo : nichts erfunden
    return { ...(vma ? { vma } : {}), name, maId: maId || null, monat, bereitsAusgezahlt: j && !unbekannt ? bereits : (j ? null : 0), neu, ausgleich,
      azkBereitsAusgezahltStunden: azkStunden, azkBereitsAusgezahltEuro: azkEuro, nachberechnung: geldLinie(ausgleich + azkEuro), offenWeiter, unbekannt };
  };
  const alle = [];   // jede Person, auch ohne Ausgleich (die Tafel : bereits ausgezahlt = Brutto alt für JEDE Zeile)
  for (const A of res.rows) {
    if (!A || !A.name) continue;
    const z = zeile(A.name, A.maId, A, findePhoto(A)); alle.push(z);
    if (z.ausgleich || z.azkBereitsAusgezahltEuro || z.unbekannt || z.vma) jeMa.set(lohnZeileSchluessel(sd, A), z);
  }
  jm.forEach((j, k) => {   // ausgezahlt, heute ohne Zeile (z. B. der Monat hat seine Schichten verloren) : alles zurück
    if (genutzt.has(k) || !j || !j.name) return;
    const z = zeile(j.name, j.maId, null, j); alle.push(z);
    if (z.ausgleich || z.unbekannt || z.vma) jeMa.set(lohnZeileSchluessel(sd, j), z);
  });
  if (nachtrag && !jeMa.size) return null;   // unverändert : nichts zu sagen
  const zs = [...jeMa.values()];
  const summe = { bereitsAusgezahlt: R2(zs.reduce((s, z) => s + (+z.bereitsAusgezahlt || 0), 0)), neu: R2(zs.reduce((s, z) => s + z.neu, 0)),
    ausgleich: R2(zs.reduce((s, z) => s + z.ausgleich, 0)), azkBereitsAusgezahltEuro: R2(zs.reduce((s, z) => s + z.azkBereitsAusgezahltEuro, 0)),
    azkBereitsAusgezahltStunden: R2(zs.reduce((s, z) => s + z.azkBereitsAusgezahltStunden, 0)), personen: zs.length };
  const vmaSumme = R2(zs.reduce((s, z) => s + (z.vma || 0), 0)); if (vmaSumme) summe.vma = vmaSumme;
  const gesamt = { bereitsAusgezahlt: R2(alle.reduce((s, z) => s + (+z.bereitsAusgezahlt || 0), 0)), neu: R2(alle.reduce((s, z) => s + z.neu, 0)),
    ausgleich: summe.ausgleich, personen: alle.length };
  const alteRegel = !!(abschluss.alteRegel || stand.alteRegel);
  return { monat, ...(nachtrag ? { nachtrag } : {}), alteRegel, bereitsAusgezahlt: stand, stand: { erstelltAm: stand.erstelltAm || null, vorMonatsende: !alteRegel && vorMonatsende(monat, stand.erstelltAm), alteRegel }, jeMa, alle, summe, gesamt };
}

const monatDavor = (m) => { const t = /^(\d{4})-(\d{2})$/.exec(String(m || "")); if (!t) return ""; return +t[2] === 1 ? `${+t[1] - 1}-12` : `${t[1]}-${String(+t[2] - 1).padStart(2, "0")}`; };

/** Der Ausgleich, den `monat` aus seinem Vormonat trägt — die KETTE : ist auch der Monat davor ausgezahlt (wieder
 *  geöffnet oder « alte Regel »), rechnet der Vormonat mit SEINEM Ausgleich (`rechne(m, ausgleichJeMa)` =
 *  berechneLohnMonat des Schirms). `abschluesse` : state:monatsabschluss (alle Monate) ; `rechneAlt(m)` : derselbe
 *  Monat nach der ALTEN Regel ; `bezahltAlt` : die Monate « nach der alten Regel ausgezahlt » (lib/lnAbgleich.js).
 *  Rend `lohnAusgleich(...)` oder null. */
export function ausgleichFuer({ monat, abschluesse = {}, rechne, rechneAlt = null, bezahltAlt = [], tiefe = 24, sd = null } = {}) {
  const vm = monatDavor(monat);
  if (!vm || tiefe <= 0 || typeof rechne !== "function") return null;
  const ab = auszahlungsStand({ monat: vm, abschluesse, rechneAlt, bezahltAlt });
  if (!ab) return null;
  const davor = ausgleichFuer({ monat: vm, abschluesse, rechne, rechneAlt, bezahltAlt, tiefe: tiefe - 1, sd });
  return lohnAusgleich({ monat: vm, abschluss: ab, res: rechne(vm, davor ? davor.jeMa : null), sd });
}

export const naechsterMonat = (m) => { const t = /^(\d{4})-(\d{2})$/.exec(String(m || "")); if (!t) return ""; return +t[2] === 12 ? `${+t[1] + 1}-01` : `${t[1]}-${String(+t[2] + 1).padStart(2, "0")}`; };

/** Die Zeile « Auszahlung » nach einem Nachtrag (24.12.2026, ABNAHME-2) : dasselbe Wort wie beim Brutto, solange es dieselbe Summe ist. Hat sich
 *  auch ein Abzug geändert, ist es eine andere : der Folgemonat gleicht nur das Brutto aus, dann bleibt « Bitte erklären ». */
export const nachtragGleichtAus = (abschluss, abweichung) => nurNachtrag(abschluss) && !!abweichung && abweichung.differenz != null
  && Math.abs((+abweichung.differenz || 0) + (vmaAn() ? +abweichung.vmaDifferenz || 0 : 0) - (+abweichung.auszahlungDifferenz || 0)) < 0.01;
