// ============================================================
//  SMART-FIN-1121 · LOT 6 — « Wer arbeitet am Freitag? » → « An welchem Tag? »
//
//  VU AU NAVIGATEUR (local, ?demo=dispo, Administrator, 21.11.2026) : la
//  question la plus simple du métier, posée avec un jour de la semaine, ne
//  reçoit pas de réponse. Josan écrit « Verstanden — GEMEINT : wer, ZEIT :
//  Freitag », puis demande « An welchem Tag? ». « morgen » et « am 2. Oktober »
//  répondent ; un jour de la semaine, non.
//
//  CAUSE. La grammaire lit le jour (`zeit.wochentag`) et reconnaît la famille
//  (TAGESLAGE, WER_KANN) ; mais les paramètres du Faktenraum
//  (`tagesParameter`, `werKannParameter`) ne savent faire une date que d'une
//  date écrite ou d'un mot relatif (heute, morgen).
//
//  CE QUE LE BANC TIENT. Sous la clé `josan:wochentag_frage_1121` allumée
//  (« an »), un jour de la semaine désigne SA PROCHAINE OCCURRENCE APRÈS
//  aujourd'hui (jour de Berlin) : « am Mittwoch », dit un mercredi, est le
//  mercredi suivant — « heute » dit aujourd'hui (tranché le 22.11.2026, règle
//  du propriétaire « ne bloque pas, tranche », avis de M3) ; avec « nächste
//  Woche », ce jour de la semaine calendaire suivante. La date trouvée est
//  dite dans la réponse comme pour « morgen » (`jahrQuelle: "relativ"`).
//  Une date écrite ou un mot relatif gagnent toujours. Clé éteinte : la
//  question en retour d'hier (témoin des cartes).
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { frageStellen, FRAGE, WOCHENTAG_FRAGE_SCHALTER, wochentagFrageAn } from "../faktenraum.js";
import { welt as s8Welt, MALIK } from "./s8-welt.js";

const CLE = "josan:wochentag_frage_1121";
/** mercredi 30.09.2026, 08:00 (monde inventé des bancs de l'assistant) */
const JETZT = new Date(2026, 8, 30, 8, 0);
const KONTEXT = { drole: "einsatzleiter", person: { ...MALIK.person }, sprache: "de" };
const stellen = (q) => frageStellen(q, KONTEXT, s8Welt({ jetzt: JETZT }));

/** question → la date attendue sous la clé allumée */
const TAGE = [
  ["Wer arbeitet am Freitag?", "2026-10-02"],
  ["Wer arbeitet am Mittwoch?", "2026-09-30"],      // dit un mercredi : aujourd'hui (COORD, 25.12 ; avant, le mercredi suivant)
  ["Wer arbeitet am nächsten Mittwoch?", "2026-10-07"],
  ["Wer arbeitet am Donnerstag?", "2026-10-01"],
  ["Wer arbeitet am Montag?", "2026-10-05"],         // le lundi qui vient
  ["Wer arbeitet am Dienstag?", "2026-10-06"],
  ["Wer ist am Sonntag frei?", "2026-10-04"],
  ["Wer arbeitet nächste Woche am Freitag?", "2026-10-09"],
  ["Wer arbeitet nächste Woche am Mittwoch?", "2026-10-07"],
  ["Qui travaille vendredi ?", "2026-10-02"],
];

beforeEach(() => _readFromFuerBank(null));
afterAll(() => _readFromFuerBank(null));

describe("SMART-FIN-1121 · lot 6 — la clé", () => {
  it("son nom ; lue « an » seulement, dans un try/catch (témoin des cartes)", () => {
    expect(WOCHENTAG_FRAGE_SCHALTER).toBe(CLE);
    for (const k of [null, {}, { [CLE]: "" }, { [CLE]: "aus" }, { [CLE]: "ein" }, { [CLE]: true }, { [CLE]: "AN" }]) {
      _readFromFuerBank(k); expect(wochentagFrageAn(), JSON.stringify(k)).toBe(false);
    }
    _readFromFuerBank({ [CLE]: "an" }); expect(wochentagFrageAn()).toBe(true);
  });
});

describe("SMART-FIN-1121 · lot 6 — clé éteinte : la question en retour d'hier", () => {
  for (const [q] of TAGE) it(`« ${q} » : « datum » manque, pas de réponse`, () => {
    const e = stellen(q);
    expect(e.erkannt).toBe(true);
    expect(e.frage).toBe(FRAGE.TAGESLAGE);
    expect(e.fehlend).toContain("datum");
    expect(e.antwort).toBeFalsy();
  });
  it("« Wer kann am Freitag von 22 bis 6 Uhr in Musterstadt die SA machen? » : « datum » manque", () => {
    const e = stellen("Wer kann am Freitag von 22 bis 6 Uhr in Musterstadt die SA machen?");
    expect(e.frage).toBe(FRAGE.WER_KANN);
    expect(e.fehlend).toEqual(["datum"]);
  });
});

describe("SMART-FIN-1121 · lot 6 — clé allumée : le jour de la semaine est une date", () => {
  for (const [q, iso] of TAGE) it(`« ${q} » → ${iso}, avec une réponse`, () => {
    _readFromFuerBank({ [CLE]: "an" });
    const e = stellen(q);
    expect(e.frage).toBe(FRAGE.TAGESLAGE);
    expect(e.fehlend).toEqual([]);
    expect(e.parameter.datum).toBe(iso);
    expect(e.parameter.jahrQuelle).toBe("relativ");
    expect(e.antwort).toBeTruthy();
  });
  it("la réponse est celle de la même date écrite en toutes lettres", () => {
    _readFromFuerBank({ [CLE]: "an" });
    const tag = stellen("Wer arbeitet am Freitag?");
    const datum = stellen("Wer arbeitet am 2. Oktober 2026?");
    //  seule la provenance de la date diffère (« relativ » ici, « frage » pour la date écrite) : tout le reste est identique
    expect(tag.antwort.jahrQuelle).toBe("relativ"); expect(datum.antwort.jahrQuelle).toBe("frage");
    expect(JSON.stringify({ ...tag.antwort, jahrQuelle: null })).toBe(JSON.stringify({ ...datum.antwort, jahrQuelle: null }));
  });
  it("« wer kann » : le jour de la semaine donne la date, plus rien ne manque", () => {
    _readFromFuerBank({ [CLE]: "an" });
    const e = stellen("Wer kann am Freitag von 22 bis 6 Uhr in Musterstadt die SA machen?");
    expect(e.frage).toBe(FRAGE.WER_KANN);
    expect(e.fehlend).toEqual([]);
    expect(e.parameter.datum).toBe("2026-10-02");
  });
  it("une date écrite ou un mot relatif gagnent : rien ne bouge pour eux", () => {
    for (const q of ["Wer arbeitet am 2. Oktober?", "Wer arbeitet morgen?", "Wer arbeitet heute?", "Wer arbeitet am Freitag, 9. Oktober?"]) {
      _readFromFuerBank(null); const aus = stellen(q);
      _readFromFuerBank({ [CLE]: "an" }); const an = stellen(q);
      expect(JSON.stringify(an), q).toBe(JSON.stringify(aus));
    }
  });
  it("sans jour du tout, la question en retour reste", () => {
    _readFromFuerBank({ [CLE]: "an" });
    const e = stellen("Wer kann von 22 bis 6 Uhr in Musterstadt die SA machen?");
    expect(e.fehlend).toContain("datum");
  });
});
