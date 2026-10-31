// ============================================================
//  31.10.2026 · B-13 (K1E-17) — DAS AZK-GELD DES MONATS, JE MITARBEITER, FÜR
//  DEN LOHN-MONAT UND DATEV.
//
//  Dieselbe Rechnung wie der Nachweis (`nachweisMonat` → `azk.auszahlung`),
//  keine zweite Arithmetik : je Mitarbeiter und Konto (Baustelle, Büro —
//  n°143, wie `nachweisReihe`) wird der Monat gerechnet und sein
//  `azk.auszahlung` summiert. Aufbau und Abbau hängen nur am Monat (Ist gegen
//  Soll), nicht am Vormonat — die Kette muss dafür nicht laufen.
//  Vor dem Stichtag (`azkAuszahlungGilt`) : leere Karte, keine Rechnung.
//
//  Eigene Datei, weil `nachweis.js` und `LohnBereich.jsx` in docs/ mit
//  Zeilennummern zitiert werden (sim5-stundenprotag ⑩) : dort wird ersetzt,
//  nie eingefügt.
// ============================================================
import { nachweisMonat, nachweisAufteilung, ohneEigenenSollFuer } from "./nachweis.js";
import { azkEinstellungenFuer } from "./azkEinstellungenRegel.js";
import { azkAuszahlungGilt } from "./azkAuszahlungRegel.js";
import { namensSchluessel } from "../../lib/format.js";
import { baustellenPersonal } from "../../lib/einsatzbereich.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;

/** Map namensSchluessel(name) → { abbauStunden, abbauEuro, aufbauStunden,
 *  aufbauEuro, betrag }. `personal` : die Mitarbeiter des Schirms (Lohn-Monat :
 *  Baustellen-Personal) ; ohne Angabe alle. `kategorienJeMa` : die Karte des
 *  Schirms (Schlüssel → Kategorien des Monats). */
export function azkAuszahlungJeMa({ monat, sd, einsaetze = [], kategorienJeMa = null, ist = {}, befund = null,
  azkEinstellungen = null, bueroSollVon = () => null, personal = null } = {}) {
  const out = new Map();
  if (!monat || !azkAuszahlungGilt(sd, monat)) return out;
  const katKarte = kategorienJeMa instanceof Map ? kategorienJeMa : new Map();
  for (const ma of personal || (sd && sd.mitarbeiter) || []) {
    if (!ma || !ma.name) continue;
    const kats = katKarte.get(namensSchluessel(ma.name)) || [];
    const auf = nachweisAufteilung({ monat, name: ma.name, kategorien: kats, einsaetze });
    const teile = [];
    if (!auf.nurBuero) teile.push({ bereich: "baustelle", einsaetze, kategorien: auf.baustelleKategorien, soll: null });
    if (auf.hatBuero) teile.push({ bereich: "buero", einsaetze: [], kategorien: auf.bueroKategorien, soll: bueroSollVon(ma.id) });
    let summe = null;
    for (const t of teile) {
      const n = nachweisMonat({ monat, name: ma.name, sd, einsaetze: t.einsaetze, kategorien: t.kategorien, azkVormonat: 0,
        ist, befund, sollStunden: t.soll, azkEinstellungen: azkEinstellungenFuer(azkEinstellungen, { maId: ma.id, bereich: t.bereich }),
        ohneEigenenSoll: ohneEigenenSollFuer(t.bereich, t.soll) });
      const a = n.azk && n.azk.auszahlung;
      if (!a) continue;
      summe = summe || { abbauStunden: 0, abbauEuro: 0, aufbauStunden: 0, aufbauEuro: 0, betrag: 0 };
      for (const k of Object.keys(summe)) summe[k] = R2(summe[k] + (+a[k] || 0));
    }
    if (summe && summe.betrag) out.set(namensSchluessel(ma.name), summe);
  }
  return out;
}

/** Wie `kategorienJeMaBauer` (LohnBereich.jsx) : eine Karte je Monat, einmal
 *  gerechnet. Für den Lohn-Monat : nur das Baustellen-Personal (EXT-15). */
export function azkAuszahlungBauer({ sd, einsaetze, kategorienJeMaFuer, ist = {}, befund = null, azkEinstellungen = [] }) {
  const jeMonat = new Map();
  return (monat) => {
    if (!jeMonat.has(monat)) jeMonat.set(monat, azkAuszahlungJeMa({ monat, sd, einsaetze, kategorienJeMa: kategorienJeMaFuer(monat), ist, befund,
      azkEinstellungen, personal: baustellenPersonal((sd && sd.mitarbeiter) || []) }));
    return jeMonat.get(monat);
  };
}
