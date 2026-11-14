// RÉÉCRITURE DÉCLARÉE — décision propriétaire 11.11, AD-2 (M2.zero-verwaltung) : UNE seule assertion réécrite, la dernière de « la reprise d'année n'invente ni ne ressuscite un report » : `.toBe(k.jahr === 2027)` (un report qui renaissait si l'année écrite passait à 2027) devient `.toBe(false)` (le report échu le 01.04 reste PERDU au changement d'année). Aucune autre assertion retirée ni changée : 20 avant, 20 après.
// 27.10.2026 · R3.2 F3 — décision du propriétaire : le report vaut jusqu'au 31.03 inclus, il tombe le 01.04 (dates de ce banc décalées d'autant).
// ============================================================
//  03.09.2026 — NACHSPIEL (rejeu) · « Le Verfall du 30.03 dérive d'une année
//  que rien ne maintient » (R04 ③).
//
//  POURQUOI CE BANC EXISTE. Le 02-03.09 ce cas a été écarté en LISANT le code :
//  « aucune porte ne peut poser un `uebertrag > 0` sans `jahr` ». Proprietaire
//  n'accepte plus un verdict rendu à la lecture. On ne relit donc rien : on
//  TENTE de produire l'état dénoncé par les PORTES RÉELLES du module — les
//  trois écritures du compte d'Urlaub (`urlaubSpeichern`, `urlaubVerbuchen`,
//  `urlaubJahrUebernehmen`) sur un magasin en mémoire — puis on demande au
//  magasin ce qu'il porte VRAIMENT.
//
//  L'ÉTAT DÉNONCÉ, en deux bords :
//   ⓐ un compte portant `uebertrag > 0` SANS `jahr` — son report se jugerait
//     alors sur l'horloge (`k.jahr || now.getFullYear()`) et ne périrait
//     jamais, puisque l'année suivrait le calendrier.
//   ⓑ un compte resté sur l'année d'avant dont le report mourrait « au 1er
//     janvier » au lieu du 30 mars.
//
//  CE QUI EST MESURÉ, jamais supposé : ce que chaque porte ÉCRIT (relu depuis
//  `state:verwaltung`), et ce que `urlaubRest` en fait aux quatre dates qui
//  comptent (29.03, 30.03, 31.12, 02.01 suivant).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../repository.js";
import { uebertragGueltig, uebertragVerfaelltAm, urlaubRest } from "../logic.js";

const MA = "ma-nachspiel-1";
const kontoAus = (maId = MA) => {
  const S = MEM[VERWALTUNG_KEY];
  return ((S && S.urlaubKonto) || {})[maId] || null;
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); // tout reste en mémoire — le banc de la maison
});

describe("NACHSPIEL R04③ ⓐ — on essaie d'ÉCRIRE un report sans année", () => {
  it("la porte MANUELLE refuse le sans-année : elle en pose toujours une, et l'écrit", async () => {
    // Le formulaire ne propose pas de champ `jahr` : on lui passe donc un
    // compte qui n'en porte pas — c'est le geste le plus proche du scénario.
    await verwaltungRepository.urlaubSpeichern(MA,
      { anspruch: 30, genommen: 1, uebertrag: 5 }, "Verwaltung");
    const k = kontoAus();
    expect(k, "le compte a bien été écrit").toBeTruthy();
    expect(k.uebertrag).toBe(5);
    expect(Number.isInteger(k.jahr),
      "l'année est ÉCRITE, jamais laissée à l'horloge de lecture").toBe(true);
    expect(k.jahr).toBe(new Date().getFullYear());
  });

  it("la porte de l'APPROBATION ne fabrique aucun report — donc aucun report sans année", async () => {
    // Un Mitarbeiter inconnu du tableau : le compte NAÎT ici.
    await verwaltungRepository.urlaubVerbuchen({
      maId: "ma-nachspiel-neu", antragId: "a-1",
      von: "2026-06-01", bis: "2026-06-03", akteur: "Einsatzleitung",
    });
    const k = kontoAus("ma-nachspiel-neu");
    expect(k, "le compte est né de l'approbation").toBeTruthy();
    expect(+k.uebertrag || 0,
      "un compte né d'une approbation n'a AUCUN Übertrag à faire vivre").toBe(0);
    expect(uebertragGueltig(k, new Date("2029-01-02T09:00:00")),
      "sans report, la question du Verfall ne se pose même pas").toBe(false);
  });

  it("la garde sort AVANT l'horloge : les quatre formes de « pas de report » (garde-fou)", () => {
    const loin = new Date("2099-12-31T23:59:00");
    for (const konto of [{}, { uebertrag: 0 }, { uebertrag: "" }, { uebertrag: -3 }])
      expect(uebertragGueltig(konto, loin),
        `aucune horloge n'est lue pour ${JSON.stringify(konto)}`).toBe(false);
  });
});

describe("NACHSPIEL R04③ ⓑ — le report meurt-il au 1er janvier ?", () => {
  it("il meurt le 30 MARS de SON année, et le passage à janvier ne lui prend rien", async () => {
    await verwaltungRepository.urlaubSpeichern(MA,
      { anspruch: 24, genommen: 0, uebertrag: 5, jahr: 2026 }, "Verwaltung");
    const k = kontoAus();
    expect(k.jahr).toBe(2026);
    expect(uebertragVerfaelltAm(2026)).toBe("2026-04-01");

    // Les quatre dates qui comptent, sur le compte RELU du magasin.
    expect(uebertragGueltig(k, new Date("2026-03-31T23:00:00")), "le 29.03 : vivant").toBe(true);
    expect(uebertragGueltig(k, new Date("2026-04-01T00:00:00")), "le 30.03 : éteint").toBe(false);
    expect(uebertragGueltig(k, new Date("2026-12-31T23:00:00")), "le 31.12 : DÉJÀ éteint").toBe(false);
    expect(uebertragGueltig(k, new Date("2027-01-02T09:00:00")), "le 02.01 : rien de neuf").toBe(false);

    // Et le solde raconte la même histoire — c'est lui qu'on lit à l'écran.
    expect(urlaubRest(k, new Date("2026-03-31T23:00:00"))).toBe(29);
    expect(urlaubRest(k, new Date("2026-04-01T00:00:00"))).toBe(24);
    expect(urlaubRest(k, new Date("2026-12-31T23:00:00"))).toBe(24);
    expect(urlaubRest(k, new Date("2027-01-02T09:00:00"))).toBe(24);
  });

  it("la reprise d'année n'invente ni ne ressuscite un report", async () => {
    await verwaltungRepository.urlaubSpeichern(MA,
      { anspruch: 24, genommen: 2, uebertrag: 5, jahr: 2026 }, "Verwaltung");
    await verwaltungRepository.urlaubJahrUebernehmen(MA, 2027, "Verwaltung");
    const k = kontoAus();
    expect(+k.uebertrag || 0,
      "aucune porte ne recharge le report en changeant d'année").toBe(5);
    expect(uebertragGueltig(k, new Date("2027-01-02T09:00:00")),
      "AD-2 (décision propriétaire 11.11) : le report échu le 01.04.2026 reste PERDU, que l'année écrite ait bougé ou non")
      .toBe(false);
  });
});
