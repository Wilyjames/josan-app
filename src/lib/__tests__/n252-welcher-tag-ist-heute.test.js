// ============================================================
//  18.08 · DÉFAUT n°252 — « QUEL JOUR SOMMES-NOUS ? » ÉTAIT POSÉ À UTC.
//
//  MESURÉ À L'ÉCRAN, en production, chunk `index-Cs6x6Yyt.js`, horloge du
//  navigateur portée à **00:30 heure locale** (jour local 2026-08-18, UTC
//  encore le 2026-08-17) :
//
//      Fahrgemeinschaft · champ date          2026-08-17   (attendu 08-18)
//      Unterkunft · Vertrag · champ « von »   2026-08-17   (attendu 08-18)
//
//  Horloge rendue : les deux champs affichent de nouveau 2026-08-18. Le
//  décalage n'est donc pas un artefact de l'instrument — à 11:07 le jour UTC
//  et le jour local coïncident, et l'ancienne formule tombe juste par hasard.
//
//  CAUSE, famille (ii) — UNE VALEUR QUE PERSONNE NE RELIT.
//  `new Date().toISOString().slice(0,10)` rend le jour **UTC**. L'Allemagne
//  vit à UTC+2 (été) / UTC+1 (hiver) : entre **00:00 et 02:00**, UTC est
//  encore la VEILLE. ~30 sites posaient la question chacun dans son coin, et
//  tous recevaient la même mauvaise réponse aux mêmes heures.
//
//  ⚠ LA FENÊTRE AVAIT ÉTÉ DÉCRITE À L'ENVERS dans la file RETEST (« entre
//  22:00 et minuit »). À 22:00 locale il est 20:00 UTC : MÊME jour. Le mal
//  frappe après minuit, pas avant — c'est-à-dire pendant les gardes de nuit,
//  précisément quand une équipe ferroviaire saisit sa journée.
//
//  CE QUE ÇA COÛTE, et pourquoi ce n'est pas cosmétique :
//    · un contrat d'Unterkunft signé à 00:30 commence LA VEILLE ;
//    · une Verpflegung saisie le 1ᵉʳ à 00:30 tombe dans le mois PRÉCÉDENT,
//      qui peut être clos et payé (§5.2) ;
//    · `freigeben` sans date rend la chambre HIER — l'occupant disparaît du
//      décompte d'aujourd'hui (étage KETTE ⑥⑦ ci-dessous) ;
//    · le mois de Kraftstoff (`heuteMonat`) décidait d'une limite mensuelle
//      sur le mois d'avant.
//
//  SOURCE DU SOLL : aucune clause du Wortlaut ne parle de fuseaux — la règle
//  vient donc de la convention DÉJÀ tranchée deux fois par l'application
//  (ordre de décision 2) : `isoDay()` vit dans `lib/dates.js` et rend le jour
//  LOCAL, et le n°251 y a ramené 12 sites du jour d'Einsatz. `heuteIso()` /
//  `heuteMonat()` sont cette même autorité, nommée pour le jour courant.
//  Invariant touché : SINGLE_SOURCE.
//
//  ⚠ CE QUI N'EST PAS DE CETTE FAMILLE ET DOIT RESTER TEL QUEL :
//  `Date.UTC(...)` (durchfuehrung/repository.js), l'arithmétique tout-UTC
//  (einsatzsteuerung/logic.js), et les sites gardés par `T12:00:00`
//  (verwaltung/logic.js, unterkunft/repository.js#tagSetzen) — midi local
//  tombe dans le même jour UTC pour tout fuseau de -11 à +12. Ils sont
//  corrects par construction ; les « corriger » serait du bruit.
// ============================================================
import process from "node:process";

process.env.TZ = "Europe/Berlin";

import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { heuteIso, heuteMonat, isoDay, monthKey } from "../dates.js";
import { dateiName } from "../export/brand.js";
import { MEM, setDemo, setGlobalDemo } from "../storage.js";
import { unterkunftRepository } from "../../modules/unterkunft/repository.js";
import { belegungAm, deckt } from "../../modules/unterkunft/logic.js";

/** L'ancienne formule, gardée pour prouver le rouge-avant. */
const ANCIENNE_FORMULE = () => new Date().toISOString().slice(0, 10);
const ANCIEN_MONAT = () => new Date().toISOString().slice(0, 7);

/** 00:30 heure locale de Berlin le 18.08.2026 → 22:30 UTC le 17.08. */
const NUIT_ETE = new Date("2026-08-17T22:30:00Z");
/** 00:30 heure locale de Berlin le 01.09.2026 → 22:30 UTC le 31.08. */
const NUIT_FIN_DE_MOIS = new Date("2026-08-31T22:30:00Z");
/** 00:30 heure locale de Berlin le 15.01.2027 (CET, UTC+1) → 23:30 UTC le 14. */
const NUIT_HIVER = new Date("2027-01-14T23:30:00Z");
/** Midi : UTC et local tombent le même jour — l'ancienne formule y est juste. */
const MIDI = new Date("2026-08-18T10:00:00Z");

afterEach(() => vi.useRealTimers());

describe("n°252 · UNIT — le jour courant se lit à l'heure locale", () => {
  it("① le fuseau du banc est bien Europe/Berlin (sinon ce banc ne prouve rien)", () => {
    // Sans cette garde, un runner en UTC ferait passer tout le fichier
    // à vide : local et UTC y coïncident toujours.
    expect(NUIT_ETE.getTimezoneOffset(), "CEST = UTC+2").toBe(-120);
    expect(NUIT_HIVER.getTimezoneOffset(), "CET = UTC+1").toBe(-60);
  });

  it("② à 00:30 en été, heuteIso rend AUJOURD'HUI — l'ancienne formule rendait la VEILLE", () => {
    vi.useFakeTimers(); vi.setSystemTime(NUIT_ETE);
    expect(heuteIso()).toBe("2026-08-18");
    expect(ANCIENNE_FORMULE(), "le rouge-avant, encodé").toBe("2026-08-17");
    expect(heuteIso()).not.toBe(ANCIENNE_FORMULE());
  });

  it("③ à 00:30 en hiver (UTC+1) la fenêtre existe encore", () => {
    vi.useFakeTimers(); vi.setSystemTime(NUIT_HIVER);
    expect(heuteIso()).toBe("2027-01-15");
    expect(ANCIENNE_FORMULE()).toBe("2027-01-14");
  });

  it("④ le MOIS courant bascule aussi — et un mois clos est payé", () => {
    vi.useFakeTimers(); vi.setSystemTime(NUIT_FIN_DE_MOIS);
    expect(heuteMonat()).toBe("2026-09");
    expect(ANCIEN_MONAT(), "septembre saisi en août").toBe("2026-08");
  });

  it("⑤ à midi rien ne change — la correction n'invente pas de décalage", () => {
    vi.useFakeTimers(); vi.setSystemTime(MIDI);
    expect(heuteIso()).toBe("2026-08-18");
    expect(heuteIso(), "identique à l'ancienne formule hors fenêtre").toBe(ANCIENNE_FORMULE());
    expect(heuteMonat()).toBe(ANCIEN_MONAT());
  });

  it("⑥ heuteIso/heuteMonat ne sont QUE l'autorité déjà en place, appliquée à maintenant", () => {
    vi.useFakeTimers(); vi.setSystemTime(NUIT_ETE);
    // Si un jour quelqu'un réécrit heuteIso dans son coin, ceci le dit.
    expect(heuteIso()).toBe(isoDay(new Date()));
    expect(heuteMonat()).toBe(monthKey(new Date()));
    expect(heuteMonat(), "le mois est le préfixe du jour").toBe(heuteIso().slice(0, 7));
  });
});

describe("n°252 · KETTE — le mauvais jour traverse les modules voisins", () => {
  beforeEach(() => {
    setDemo(true); setGlobalDemo(false);
    Object.keys(MEM).forEach((k) => delete MEM[k]);
  });

  // -------- appelant -> module : ce que le magasin ÉCRIT --------
  it("⑦ freigeben sans date rend la chambre AUJOURD'HUI, pas hier", async () => {
    const u = await unterkunftRepository.anlegen(
      { name: "P-n252 Pension", plaetze: 2, kostenMonat: 900 }, "Verwaltung");
    await unterkunftRepository.belegen(u.id,
      { maId: "ma-n252", name: "P-n252-MA", von: "2026-08-01", bis: "" }, "Verwaltung");

    vi.useFakeTimers(); vi.setSystemTime(NUIT_ETE);
    const avant = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    const beleg = avant.belegungen[0];
    await unterkunftRepository.freigeben(u.id, beleg.id, "", "Verwaltung");

    const apres = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(apres.belegungen[0].bis, "la borne écrite est le jour LOCAL").toBe("2026-08-18");
    expect(apres.belegungen[0].bis).not.toBe("2026-08-17");
  });

  // -------- module -> consommateur : ce que l'écran COMPTE --------
  it("⑧ l'occupant libéré cette nuit compte ENCORE aujourd'hui", async () => {
    const u = await unterkunftRepository.anlegen(
      { name: "P-n252 Pension", plaetze: 2, kostenMonat: 900 }, "Verwaltung");
    await unterkunftRepository.belegen(u.id,
      { maId: "ma-n252", name: "P-n252-MA", von: "2026-08-01", bis: "" }, "Verwaltung");

    vi.useFakeTimers(); vi.setSystemTime(NUIT_ETE);
    const avant = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    await unterkunftRepository.freigeben(u.id, avant.belegungen[0].id, "", "Verwaltung");
    const apres = (await unterkunftRepository.liste()).find((x) => x.id === u.id);

    // `belegungAm` et `deckt` sont le VRAI module voisin, pas une copie.
    expect(belegungAm(apres, heuteIso()), "il a dormi ici cette nuit").toHaveLength(1);
    // Le rouge-avant : avec la borne d'hier, il s'évaporait du décompte.
    expect(deckt({ ...apres.belegungen[0], bis: "2026-08-17" }, heuteIso()),
      "borne d'hier = occupant disparu").toBe(false);
    expect(belegungAm(apres, "2026-08-19"), "demain, la chambre est libre").toHaveLength(0);
  });

  // -------- module -> consommateur, autre bout : l'identité d'export --------
  it("⑨ le nom de fichier d'export porte le jour local (n°241 : brand.js est l'autorité)", () => {
    vi.useFakeTimers(); vi.setSystemTime(NUIT_ETE);
    expect(dateiName("Lohn", "csv")).toBe("Josan_Lohn_2026-08-18.csv");
    expect(dateiName("Lohn", "csv"), "un comptable ne doit pas recevoir la veille")
      .not.toContain("2026-08-17");
  });
});
