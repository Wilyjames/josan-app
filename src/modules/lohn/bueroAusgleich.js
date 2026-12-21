// ============================================================
//  05.11.2026 · LN-ABGLEICH — DER AUSGLEICH DES BÜRO.
//
//  Ein Monat der Liste « nach der alten Regel ausgezahlt » (`bereitsAusgezahltAltMonate(sd)`, nur wenn
//  `sd.bereitsAusgezahltAlt` sie setzt — Standard : keine) hat auch das BÜRO-Brutto nach der alten Regel
//  ausgezahlt (Vergleichstafel : bereits ausgezahlt = Brutto alt). Ändert eine Regel des Abgleichs das
//  Büro (bezahlter Feiertag ab feiertagBezahltAb : Büro jeder Vertrag außer Minijob, auch ohne Büro-Tag im
//  Monat), wurde die Differenz nirgends verrechnet. Wie auf der Baustelle trägt der ERSTE NICHT ausgezahlte
//  Monat danach « Büro neu − Büro alt » jedes ausgezahlten Vormonats der Reihe, auf der Büro-Zeile der Person,
//  Lohnart 1014 (lib/lohnarten.js#BUERO_AUSGLEICH_LOHNART). Brutto nie < 0 : ein Rest bleibt sichtbar
//  « offen » (`ausgleichOffen`). Keine Kette nötig : das Büro trägt keinen AZK-Aufbau, ein ausgezahlter Monat
//  zahlt nichts aus — der erste offene Monat bekommt die Summe.
//  Rein : dieselbe Rechnung wie der Schirm (bueroLohnMonat + bueroKategorienJeMa), alt = sdOhneAbgleich.
// ============================================================
import { bueroLohnMonat, bueroKategorienJeMa, bueroNichtAbrechnen } from "./buero.js";
import { sdOhneAbgleich, bereitsAusgezahltAltMonate } from "../../lib/lnAbgleich.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const monatDavor = (m) => { const t = /^(\d{4})-(\d{2})$/.exec(String(m || "")); if (!t) return ""; return +t[2] === 1 ? `${+t[1] - 1}-12` : `${t[1]}-${String(+t[2] - 1).padStart(2, "0")}`; };

/** Das Büro-Brutto eines Monats je maId, wie der Schirm (mit den bezahlten Abwesenheiten). */
export function bueroLohnVoll({ eintraege = [], sd, monat, konfig = {}, antraege = [], schulungen = [], einsaetze = [], ist = null, befund = null } = {}) {
  return bueroLohnMonat(eintraege, sd, monat, konfig, bueroKategorienJeMa({ sd, monat, eintraege, antraege, schulungen, konfig, einsaetze, ist, befund }));
}

/** Ein ausgezahlter Monat (alte Regel) : je maId `{ bereitsAusgezahlt, neu, differenz }`, oder null außerhalb der Liste. */
export function bueroStandAlt({ monat, bezahltAlt = undefined, ...q } = {}) {
  const liste = Array.isArray(bezahltAlt) ? bezahltAlt : bereitsAusgezahltAltMonate(q.sd);
  if (!liste.includes(monat)) return null;
  const neu = bueroLohnVoll({ ...q, monat }), alt = bueroLohnVoll({ ...q, sd: sdOhneAbgleich(q.sd), monat });
  const jeMa = {};
  for (const maId of new Set([...Object.keys(neu), ...Object.keys(alt)])) {
    const n = R2(neu[maId] && neu[maId].betrag), a = R2(alt[maId] && alt[maId].betrag);
    jeMa[maId] = { bereitsAusgezahlt: a, neu: n, differenz: R2(n - a) };
  }
  const zs = Object.values(jeMa);
  return { monat, jeMa, summe: { bereitsAusgezahlt: R2(zs.reduce((s, z) => s + z.bereitsAusgezahlt, 0)), neu: R2(zs.reduce((s, z) => s + z.neu, 0)), differenz: R2(zs.reduce((s, z) => s + z.differenz, 0)) } };
}

/** DER BÜRO-AUSGLEICH, den `monat` trägt : die Reihe der ausgezahlten Monate direkt davor. `monat` selbst ausgezahlt,
 *  oder kein ausgezahlter Vormonat → null. Rend `{ monat, monate, jeMa: { maId: { ausgleich, je: [{ monat, bereitsAusgezahlt, neu }] } }, summe }`. */
export function bueroAusgleich({ monat, bezahltAlt = undefined, ...q } = {}) {
  const liste = Array.isArray(bezahltAlt) ? bezahltAlt : bereitsAusgezahltAltMonate(q.sd);
  if (!monat || !liste.length || liste.includes(monat)) return null;
  const monate = [];
  for (let m = monatDavor(monat), n = 0; m && liste.includes(m) && n < 24; m = monatDavor(m), n++) monate.unshift(m);
  if (!monate.length) return null;
  const jeMa = {};
  for (const m of monate) for (const [maId, z] of Object.entries(bueroStandAlt({ ...q, monat: m, bezahltAlt: liste }).jeMa)) {
    const ziel = jeMa[maId] || (jeMa[maId] = { ausgleich: 0, je: [] });
    ziel.ausgleich = R2(ziel.ausgleich + z.differenz); ziel.je.push({ monat: m, bereitsAusgezahlt: z.bereitsAusgezahlt, neu: z.neu });
  }
  return { monat, monate, jeMa, summe: { ausgleich: R2(Object.values(jeMa).reduce((s, z) => s + z.ausgleich, 0)), personen: Object.values(jeMa).filter((z) => z.ausgleich).length } };
}

/** Legt den Ausgleich auf `bueroLohnMonat(...)` des Monats : `betrag` += Ausgleich (nie < 0), `ausgleich` = der
 *  verrechnete Teil (DATEV-Zeile 1014), `ausgleichOffen` = der Rest, der das Brutto unter 0 drücken würde. */
export function bueroMitAusgleich(lohn, aus, sd = null) {
  if (!aus || !aus.jeMa) return lohn;
  const out = { ...(lohn || {}) }; const nicht = bueroNichtAbrechnen(sd, aus.monat);
  for (const [maId, z] of Object.entries(aus.jeMa)) {
    if (!z.ausgleich || nicht.has(maId)) continue;
    const k = { stunden: 0, erfasst: 0, betrag: 0, eintraege: 0, fix: false, ...(out[maId] || {}) };
    const basis = R2(k.betrag), roh = R2(basis + z.ausgleich), neu = Math.max(0, roh);
    out[maId] = { ...k, betrag: neu, ausgleich: R2(neu - basis), ausgleichOffen: roh < 0 ? R2(-roh) : 0, ausgleichMonate: aus.monate };
  }
  return out;
}
