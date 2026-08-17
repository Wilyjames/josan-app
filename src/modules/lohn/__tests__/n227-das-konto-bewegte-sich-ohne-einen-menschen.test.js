// ============================================================
//  TEST 47 · DÉFAUT n°227 — LE COMPTE BOUGEAIT SUR DES MOIS QUE PERSONNE
//  N'AVAIT TENUS, ET SON JOURNAL NE LES VOYAIT PAS.
//
//  Mesuré en production le 17.08.2026 (T14-MA-B, build index-Ces0J63c.js) :
//  panneau août « Vormonat −192 → NEU −224,5 » — soit, à l'heure près, les
//  Feiertage AUTO-GÉNÉRÉS d'avril (16 h → Abbau 64), mai (24 h → 56) et
//  juin (8 h → 72), trois mois SANS la moindre saisie sur cet homme.
//  Pendant ce temps le journal du MÊME écran disait « 0 → −32,5 », et le
//  mouvement du mois AFFICHÉ (déc., Abbau 72 du seul 25.12) manquait.
//  Famille (ii) : chaque consommateur refabriquait SA liste des mois.
//
//  SOLL — TEST 47 (« cohérent avec les heures réellement travaillées »),
//  Bloc 12 (« jede Bewegung »), la règle du code lui-même (« un compte ne
//  se vide pas parce qu'un mois n'a pas été tenu dans l'app »), n°104 (le
//  férié d'un mois TENU reste documenté dans l'Ist). La règle vit UNE fois
//  dans `nachweisMonat` (azk immobile marqué `nichtGefuehrt`) ; chaîne,
//  journal, panneau et série PDF lisent le même azk.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat, kategorienAusDaten, azkVormonatAuto, azkJournalFuer } from "../nachweis.js";

const sd = normSd({
  mitarbeiter: [{ id: "t47", name: "P-T47-AZK", vertrag: "teilzeit_80" }],
  loehne: { t47: { std: 18 } },
  // Mai 2026 : 01.05 (vendredi) et 14.05 (jeudi) — fériés du calendrier 🎌.
  zuschlaege: { feiertage: ["2026-05-01", "2026-05-14"] },
});
const ma = sd.mitarbeiter[0];
// Juillet 2026 : Krank genehmigt lun 06 → mer 08 = 3 Werktage × 8 h = 24 h.
const antraege = [{ status: "genehmigt", name: "P-T47-AZK", typ: "krank",
  von: "2026-07-06", bis: "2026-07-08" }];
const E = (monday, tag, over = {}) => ({
  name: "P-T47-AZK", monday: new Date(monday + "T00:00:00.000Z").toISOString(), tag,
  funktion: "100 SI", von: "07:00", bis: "15:00", net: 450, baustelle: "P-T47",
  wirk: statusWirkung(""), ...over,
});
// Août 2026 : un seul Einsatz réel, lundi 03.08, 7,5 h.
const einsaetze = [E("2026-08-03", 0)];
// Le branchement RÉEL de l'écran : les catégories de chaque mois viennent
// du seul pont `kategorienAusDaten` (n°223), fériés du calendrier inclus.
const kategorienVon = (m) => kategorienAusDaten({ monat: m, ma, antraege,
  schulungen: [], buero: [], feiertage: sd.zuschlaege.feiertage, einsaetze });

describe("n227 UNIT — un mois sans saisie humaine ne meut pas le compte", () => {
  it("mois féries-seuls : azk immobile, marqué, la kontrolle tient", () => {
    const n = nachweisMonat({ monat: "2026-05", name: ma.name, sd, einsaetze,
      kategorien: kategorienVon("2026-05"), azkVormonat: -10 });
    expect(n.zeilen).toHaveLength(2);              // les 2 fériés sont documentés
    expect(n.azk).toMatchObject({ soll: 80, ist: 16, aufbau: 0, abbau: 0,
      vormonat: -10, neu: -10, nichtGefuehrt: true, unterdeckung: true });
    expect(n.kontrollen.azkKette).toBe(true);
  });

  it("n°104 : dans un mois TENU (Einsatz), le férié compte comme avant", () => {
    const mitArbeit = [...einsaetze, E("2026-05-04", 0)];   // lundi 04.05, 7,5 h
    const kv = kategorienAusDaten({ monat: "2026-05", ma, antraege, schulungen: [],
      buero: [], feiertage: sd.zuschlaege.feiertage, einsaetze: mitArbeit });
    const n = nachweisMonat({ monat: "2026-05", name: ma.name, sd,
      einsaetze: mitArbeit, kategorien: kv, azkVormonat: 0 });
    expect(n.azk.nichtGefuehrt).toBeUndefined();
    expect(n.azk.ist).toBe(23.5);                  // 7,5 travaillées + 16 fériées
    expect(n.azk.abbau).toBe(56.5);                // 80 − 23,5
  });

  it("une saisie humaine (Krank genehmigt) suffit : le mois est tenu", () => {
    const n = nachweisMonat({ monat: "2026-07", name: ma.name, sd, einsaetze,
      kategorien: kategorienVon("2026-07"), azkVormonat: 0 });
    expect(n.azk.nichtGefuehrt).toBeUndefined();
    expect(n.azk).toMatchObject({ ist: 24, abbau: 56, neu: -56 });
  });
});

describe("n227 KETTE — la chaîne, le journal et le panneau racontent UNE histoire", () => {
  it("la chaîne traverse mai (fériés seuls) et juin (vide), compte juillet (Krank)", () => {
    const vm = azkVormonatAuto({ monat: "2026-08", name: ma.name, sd, einsaetze,
      kategorienVon, merk: {}, maId: ma.id });
    expect(vm).toBe(-56);                          // juillet seul — PAS −120 (mai exclu)
  });

  it("le journal parcourt les MÊMES mois : juillet y est (sans Einsatz), mai non", () => {
    const j = azkJournalFuer({ name: ma.name, sd, einsaetze, kategorienVon,
      merk: {}, maId: ma.id, bisMonat: "2026-08" });
    expect(j.map((b) => b.monat)).toEqual(["2026-07", "2026-08"]);
    expect(j[0]).toMatchObject({ art: "abbau", stunden: 56, davor: 0, danach: -56 });
    expect(j[1]).toMatchObject({ art: "abbau", stunden: 72.5, davor: -56, danach: -128.5 });
  });

  it("l'égalité qui était fausse à l'écran : dernier danach == NEU du panneau", () => {
    const vm = azkVormonatAuto({ monat: "2026-08", name: ma.name, sd, einsaetze,
      kategorienVon, merk: {}, maId: ma.id });
    const panneau = nachweisMonat({ monat: "2026-08", name: ma.name, sd, einsaetze,
      kategorien: kategorienVon("2026-08"), azkVormonat: vm });
    const j = azkJournalFuer({ name: ma.name, sd, einsaetze, kategorienVon,
      merk: {}, maId: ma.id, bisMonat: "2026-08" });
    expect(panneau.azk.vormonat).toBe(-56);
    expect(j[j.length - 1].danach).toBe(panneau.azk.neu);
  });

  it("la main garde la priorité : un merk arrête la remontée (non-régression)", () => {
    const vm = azkVormonatAuto({ monat: "2026-08", name: ma.name, sd, einsaetze,
      kategorienVon, merk: { "t47|2026-08": { azkVormonat: 5 } }, maId: ma.id });
    expect(vm).toBe(5);
  });
});
