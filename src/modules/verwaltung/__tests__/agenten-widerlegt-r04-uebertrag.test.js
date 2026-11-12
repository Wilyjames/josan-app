// 27.10.2026 · R3.2 F3 — décision du propriétaire : le report vaut jusqu'au 31.03 inclus, il tombe le 01.04 (dates de ce banc décalées d'autant).
// ============================================================
//  03.09.2026 — REJEU DU REFUTE · R04
//  « Le Verfall du 30.03 derive d'une annee que rien ne maintient »
//
//  MOTIF DU REFUS (rendu a la LECTURE) : « le compte SANS jahr n'est pas
//  atteignable — aucune porte ne peut poser un `uebertrag > 0` sans `jahr` ».
//  le propriétaire n'accepte plus un verdict lu. On ESSAIE donc, par les DEUX portes
//  reelles qui touchent un compte d'Urlaub, sur le magasin memoire :
//    · `verwaltungRepository.urlaubSpeichern` — la saisie manuelle ;
//    · `verwaltungRepository.urlaubVerbuchen` — le decompte automatique d'un
//      conge approuve, qui FABRIQUE le compte d'un MA inconnu.
//  Puis on relit ce que le magasin porte vraiment, et on demande a
//  `uebertragGueltig` / `urlaubRest` ce qu'ils en font aux dates limites.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../repository.js";
import { uebertragGueltig, uebertragVerfaelltAm, urlaubRest } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

const konto = async (maId) => {
  const S = MEM[VERWALTUNG_KEY] || {};
  return ((S.urlaubKonto || {})[maId]) || null;
};

describe("R04 · un Ubertrag SANS annee — tente par les portes reelles", () => {
  it("la saisie manuelle ECRIT toujours l'annee a cote de l'Ubertrag", async () => {
    await verwaltungRepository.urlaubSpeichern("ma1",
      { anspruch: 30, genommen: 1, uebertrag: 5 }, "Verwaltung");
    const k = await konto("ma1");
    expect(k).toBeTruthy();
    expect(+k.uebertrag).toBe(5);
    // Le point du rejeu : l'annee est POSEE, elle n'est pas laissee au hasard
    // de l'horloge du lecteur.
    expect(+k.jahr).toBe(new Date().getFullYear());
  });

  it("meme en demandant explicitement un compte SANS jahr, l'annee est reecrite", async () => {
    await verwaltungRepository.urlaubSpeichern("ma2",
      { anspruch: 30, genommen: 0, uebertrag: 7, jahr: undefined }, "Verwaltung");
    const k = await konto("ma2");
    expect(+k.uebertrag).toBe(7);
    expect(k.jahr).toBeTruthy();
  });

  it("le compte FABRIQUE par le decompte d'un conge n'a pas d'Ubertrag du tout", async () => {
    await verwaltungRepository.urlaubVerbuchen({
      maId: "ma3", antragId: "a1",
      von: "2026-08-03", bis: "2026-08-04", akteur: "Verwaltung",
    });
    const k = await konto("ma3");
    expect(k).toBeTruthy();
    // Pas d'Ubertrag => la garde de `uebertragGueltig` sort AVANT l'horloge :
    // il n'y a rien a faire deriver.
    expect(+(k.uebertrag || 0)).toBe(0);
    expect(uebertragGueltig(k, new Date("2026-04-01T09:00:00"))).toBe(false);
  });

  it("la garde sort avant l'horloge pour toutes les formes vides", () => {
    for (const u of [undefined, null, 0, "", "0", -3, "abc"]) {
      expect(uebertragGueltig({ uebertrag: u }, new Date("2026-01-02T09:00:00"))).toBe(false);
    }
  });
});

describe("R04 · le 30 mars, mesure a la date", () => {
  const K = { anspruch: 30, genommen: 5, uebertrag: 4, jahr: 2026 };

  it("le report tient au 29.03, tombe le 30.03 — et l'echeance se NOMME", () => {
    expect(uebertragVerfaelltAm(2026)).toBe("2026-04-01");
    expect(uebertragGueltig(K, new Date("2026-03-31T23:00:00"))).toBe(true);
    expect(uebertragGueltig(K, new Date("2026-04-01T00:00:00"))).toBe(false);
  });

  it("le 2 janvier suivant ne lui prend rien : il etait deja eteint le 30 mars", () => {
    // Le `jahr` du compte est l'annee A LAQUELLE son Ubertrag appartient.
    // Un compte encore etiquete 2026 relu le 02.01.2027 n'a rien perdu au
    // changement d'annee — il n'avait plus rien depuis le 30 mars.
    expect(uebertragGueltig(K, new Date("2026-12-31T12:00:00"))).toBe(false);
    expect(uebertragGueltig(K, new Date("2027-01-02T09:00:00"))).toBe(false);
  });

  it("`urlaubRest` raconte la MEME histoire : 29 le 29 mars, 25 ensuite", () => {
    expect(urlaubRest(K, new Date("2026-03-31T09:00:00"), 30)).toBe(29);
    expect(urlaubRest(K, new Date("2026-04-01T09:00:00"), 30)).toBe(25);
    expect(urlaubRest(K, new Date("2027-01-02T09:00:00"), 30)).toBe(25);
  });
});
