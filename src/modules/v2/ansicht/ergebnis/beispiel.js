// ============================================================
//  V2 · ÉCRANS · ergebnis/beispiel.js (fenêtre V2, R9.3, 18.12.2026) — LA COPIE DE L'ÉCRAN « Ergebniskontrolle ».
//  DONNÉES INVENTÉES (concept 15.1 : l'exemple 75 Std. / 39 ciblées / 8 hors intervention, l'essai Q6 ; 15.2 : départs de
//  nuit). Aucun nom, aucun montant. Avec concept:v2_echte_daten_1217 AN, aucun lecteur réel n'existe encore pour la chaîne
//  hebdomadaire, les dossiers de décision ni les transports : chaque bloc dit « nicht gelesen » (jamais l'exemple).
//  PUR : moteurs V2 seulement.
// ============================================================
import * as TA from "../../dossier/entscheidung.js";
import { beweisLesen, STUFEN } from "../../gedaechtnis/beweis.js";
import { wochenLauf, versatzHypothese } from "../../gedaechtnis/wochenLauf.js";
import { reihenAusHistorie } from "../../gedaechtnis/wochen.js";
import { nachtAbfahrtLektion, lastKontrolle, KEINE_KONTROLLGRUPPE } from "../../gedaechtnis/lektionPruefung.js";
import { berlinMinuten, plusTage } from "../../kern/zeit.js";

const H = 60;
const T = (iso) => Math.floor(Date.parse(iso) / 60000);

function dossierBeispiel() {
  let d = TA.dossierOeffnen({ mandat: { objekt: "Bestätigungen KW 51 (erfunden)", verantwortlich: "dispo:einsatzleiter" }, ausgang: { stichtag: T("2026-12-14T08:00:00Z") } });
  for (const [schritt, ziel, best] of [["nachfassen:s1", "s1", true], ["nachfassen:s2", "s2", false]]) {
    d = TA.operationPlanen(d, { schritt, modul: "planung", geste: "autopilot:plan_1214", ziel }).dossier;
    const k = TA.operationsSchluessel(d.id, schritt);
    d = TA.antwortEmpfangen(d, { schluessel: k, status: "gesendet", zeit: T("2026-12-14T09:00:00Z") }).dossier;
    if (best) d = TA.antwortEmpfangen(d, { schluessel: k, status: "bestaetigt", antwortId: `a-${schritt}`, zeit: T("2026-12-14T09:01:00Z") }).dossier;
  }
  return d;
}

const M = (k) => plusTage("2026-11-02", 7 * k);
function ketteBeispiel() {
  const z = [];
  for (let k = 0; k < 6; k += 1) z.push({ montag: M(k), glied: 1, stunden: 100 });
  [75, 90, 75, 90, 75].forEach((v, k) => z.push({ montag: M(k), glied: 3, stunden: v }));
  [35, 60, 35, 60, 35].forEach((v, k) => z.push({ montag: M(k + 1), glied: 5, stunden: v }));
  return z;
}

const n = (tag, uhr) => berlinMinuten(tag, uhr);
const ABFAHRTEN = [
  { id: "f1", abfahrt: n("2026-12-07", "21:30"), bestaetigtVorMin: 600, umgeplant: false, abgeschlossen: true, ortTyp: "Autobahn", transport: "Bus" },
  { id: "f2", abfahrt: n("2026-12-08", "21:30"), bestaetigtVorMin: 540, umgeplant: false, abgeschlossen: true, ortTyp: "Autobahn", transport: "Bus" },
  { id: "f3", abfahrt: n("2026-12-09", "21:30"), bestaetigtVorMin: 480, umgeplant: true, abgeschlossen: true, ortTyp: "Autobahn", transport: "Bus" },
  { id: "f4", abfahrt: n("2026-12-10", "21:30"), bestaetigtVorMin: 45, umgeplant: true, abgeschlossen: true, ortTyp: "Autobahn", transport: "Bus" },
  { id: "f5", abfahrt: n("2026-12-11", "21:30"), bestaetigtVorMin: 30, umgeplant: true, abgeschlossen: true, ortTyp: "Autobahn", transport: "Bus" },
  { id: "f6", abfahrt: n("2026-12-14", "22:00"), bestaetigtVorMin: 20, umgeplant: null, abgeschlossen: false, ortTyp: "Autobahn", transport: "Bus" },
  { id: "f7", abfahrt: n("2026-12-08", "05:00"), bestaetigtVorMin: 300, umgeplant: false, abgeschlossen: true, ortTyp: "Stadt", transport: "Pkw" },
];

/** Le contenu de l'écran : copie inventée, ou « nicht gelesen » partout (données réelles demandées, aucun lecteur). */
export function ergebnisInhalt({ echt = false } = {}) {
  if (echt) {
    return { echt: true, stufen: STUFEN, beweis: null, kette: wochenLauf({ zeilen: null }), versatz: null,
      lektion: nachtAbfahrtLektion(null), last: lastKontrolle({}), regel: KEINE_KONTROLLGRUPPE };
  }
  const zeilen = ketteBeispiel();
  const beweis = beweisLesen({ dossier: dossierBeispiel(), offenVorher: 75 * H, beobachtungen: [
    { id: "b1", schicht: "s1", minuten: 20 * H, am: "2026-12-14T11:00:00Z" }, { id: "b2", schicht: "s2", minuten: 19 * H, am: "2026-12-14T12:00:00Z" },
    { id: "b3", schicht: "x1", minuten: 8 * H, am: "2026-12-14T12:00:00Z" }] });
  return {
    echt: false, stufen: STUFEN, beweis,
    kette: wochenLauf({ zeilen, nr: 3, hebel: { wirkt: [3, 5] }, offeneEntscheidungen: [{ id: "Nachfassen KW 51", glieder: [5], verantwortlich: "Disposition" }] }),
    versatz: versatzHypothese(reihenAusHistorie(zeilen), 3, { wochen: 1 }),
    lektion: nachtAbfahrtLektion(ABFAHRTEN, { fruehMin: 120, revisionAm: n("2027-01-15", "09:00") }),
    last: lastKontrolle({ vorher: [{ last: 42 }, { last: 44 }], nachher: [{ last: 31 }, { last: 33 }], toleranz: 0.1 }),
    regel: KEINE_KONTROLLGRUPPE,
  };
}
