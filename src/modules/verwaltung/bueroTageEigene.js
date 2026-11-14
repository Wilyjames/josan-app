// ============================================================
//  QCM W1I.3 (30.10.2026, Entscheid des Inhabers) — DER MITARBEITER SIEHT
//  SEINE BESTÄTIGTEN BÜROTAGE. NUR SEINE EIGENEN. NUR DAS DATUM.
//
//  Frage des QCM : « Le salarié voit-il ses jours de bureau validés ? »
//  Antwort : « a) Oui, seulement ses propres jours, date seulement ».
//
//  BEFUND auf der Basis (ad11ace5f) : die Bürotage lagen im Schirm des
//  Mitarbeiters schon GELADEN, aber er sah sie nie. `MaStunden` holt
//  `state:buero` (App.jsx l.21232) und gibt die Liste allein an
//  `belegteTageAusFakten` weiter (App.jsx l.21305, verwaltung/logic.js
//  l.1149) — dort dient sie dem Urlaubskonto, nicht seinen Augen. Auf keinem
//  seiner sieben Reiter stand ein bestätigter Bürotag.
//
//  DIESE DATEI IST DIE GANZE ANTWORT, und sie ist mit Absicht eng :
//   · « seulement ses propres jours » — gefiltert auf `maId`; ohne Kennung
//     gibt es NICHTS, nie eine Liste « aller » Tage als Rückfall ;
//   · « validés » — nur `geprueft`; ein eingetragener, noch nicht geprüfter
//     Tag ist keiner, den er zu sehen bekommt ;
//   · « date seulement » — die Funktion gibt Zeichenketten `YYYY-MM-DD`
//     zurück, KEINE Datensätze. Was nicht im Rückgabewert steht, kann der
//     Schirm nicht ausplaudern : keine Stunden, kein Projekt, keine
//     Bemerkung, kein Prüfer, keine Kennung eines Dritten.
//  Kein Recht wird angefasst (W1I.3 ist kein ⚠ retrait), keine Rolle steht
//  im Code: der Mitarbeiter liest seine eigene Zeile, das ist kein Recht.
//  Bank : src/__tests__/qcm/w1i3-eigene-buerotage.test.js
// ============================================================
import { clean } from "../../lib/format.js";

const TAG = /^\d{4}-\d{2}-\d{2}$/;

/** W1I.3 — seine bestätigten Bürotage, neueste zuerst, als reine Datumswerte.
 *  `buero` ist `state:buero` wie geladen ; `maId` seine Kennung. */
export function eigeneBueroTage({ buero = [], maId = null } = {}) {
  const id = clean(maId);
  if (!id || !Array.isArray(buero)) return [];
  const gesehen = new Set();
  for (const b of buero) {
    if (!b || !b.geprueft) continue;
    if (clean(b.maId) !== id) continue;
    const tag = String(b.datum || "").slice(0, 10);
    if (!TAG.test(tag)) continue;
    gesehen.add(tag);
  }
  return [...gesehen].sort().reverse();
}
