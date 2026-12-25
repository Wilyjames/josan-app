// ============================================================
//  25.12.2026 (COORD, 03:02) — DAS STUNDENKONTO (AZK) ALS KOSTEN, NICHT ALS ZAHLUNG.
//  Gelesen in Production : « ohne Baustelle » war im Oktober −24,9 % der Lohnkosten, im Jahr −5,5 %. Der Lohn-Monat behält die
//  Stunden über dem Soll ein (−) und zahlt sie im Folgemonat (+) : so gehört es auf den Lohnzettel und in den DATEV. Die Statistik
//  nahm dieselbe Summe als Kosten : die Stunden standen voll auf ihrer Baustelle und fehlten unter « ohne Baustelle » wieder ; im
//  Folgemonat kamen sie als Kosten dieses Monats zurück, und was am letzten fertigen Monat einbehalten war, fehlte dem Jahr ganz.
//  Hier : eine Stunde kostet in dem Monat, in dem sie gearbeitet wird. Einbehalten = 0, Auszahlung davon = 0 (auch als Abbau in einem
//  späteren Monat). Kosten sind nur Auszahlungen, die auf keiner Baustelle stehen : ein Guthaben, das ein Mensch gesetzt hat
//  (Vormonat von Hand, Korrektur), und der bezahlte Abbau der alten Regel. Nie unter 0. Lohn-Monat, Nachweis, DATEV unverändert.
//  Rein : `fuer(monat)` = azkAuszahlungBauer(…), die Karte je Mitarbeiter.
// ============================================================
import { geldLinie } from "../../lib/lohn.js";
import { lnAbgleichGilt } from "../../lib/lnAbgleich.js";
import { monatVerschieben } from "./azkMonatsentscheidRegel.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;

/** Der Monat für eine Person. `offen` : einbehaltene, noch nicht ausgezahlte Stunden davor. → { stunden, betrag, offen } */
export function azkKostenZeile(a, offen = 0) {
  if (!a) return { stunden: 0, betrag: 0, offen };
  const abbau = Math.max(0, +a.abbauStunden || 0), euro = Math.max(0, +a.abbauEuro || 0);
  if (a.art !== "folgemonat") return +a.betrag > 0 ? { stunden: R2(abbau), betrag: euro, offen } : { stunden: 0, betrag: 0, offen };
  const topf = Math.max(0, offen - (+a.vormonatStunden || 0)) + Math.max(0, +a.aufbauStunden || 0);   // der Aufbau des Monats zählt mit : im Austrittsmonat wird er gleich ausgezahlt
  const daraus = Math.min(abbau, topf), frei = R2(abbau - daraus);
  return { stunden: frei, betrag: abbau > 0 ? geldLinie((euro * frei) / abbau) : 0, offen: R2(topf - daraus) };
}

/** Über mehrere Monate : `{ betrag, abbauStunden, jeMonat }` wie azkAuszahlungSumme. Die Monate davor, seit die Folgemonat-Regel gilt, laufen mit (nur sie sagen, was einbehalten war). */
export function* azkKostenSchritte(fuer, monate = [], sd = {}) {
  const gefragt = new Set(monate || []), liste = [...gefragt].sort(), offen = new Map(), jeMonat = {}; let ct = 0, st = 0;
  if (!liste.length) return { betrag: 0, abbauStunden: 0, jeMonat };
  let m = liste[0]; while (lnAbgleichGilt(sd, "azkFolgemonatAb", monatVerschieben(m, -1))) m = monatVerschieben(m, -1);
  for (const ende = liste[liste.length - 1]; m <= ende; m = monatVerschieben(m, 1)) {
    if (!gefragt.has(m) && !lnAbgleichGilt(sd, "azkFolgemonatAb", m)) continue;
    let mct = 0;
    for (const [wer, a] of fuer(m)) { const z = azkKostenZeile(a, offen.get(wer) || 0); offen.set(wer, z.offen); if (gefragt.has(m)) { mct += Math.round(z.betrag * 100); st += z.stunden; } }
    if (mct) jeMonat[m] = mct / 100;
    ct += mct; yield;
  }
  return { betrag: ct / 100, abbauStunden: R2(st), jeMonat };
}
