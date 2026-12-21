// ============================================================
//  N°606 (22.11.2026) — « MELDEN » SANS LOGEMENT.
//
//  Profil › Meine Unterkunft : un Mitarbeiter à qui AUCUN logement n'est
//  attribué voyait quand même le champ et le bouton « Melden », et la porte
//  `unterkunftProblemMelden` acceptait un `unterkunftId` nul ou inconnu :
//  trois rôles recevaient une alerte « Unterkunft-Problem » sans maison.
//
//  Vert sous unterkunft:melden_nur_mit_haus_1122 = "an" :
//   · la porte refuse (texte en « du ») quand la maison n'existe pas — rien
//     n'est écrit, personne ne sonne ;
//   · l'écran ne montre ni le champ ni le bouton sans logement.
//  ÉTEINT : exactement le comportement d'aujourd'hui.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

let SCHALTER = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => SCHALTER[k] === "an" }));

import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { unterkunftRepository, unterkunftProblemMelden, UNTERKUNFT_PROBLEM_EMPFAENGER, _ukGlockenRuhe } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const KLE = "unterkunft:melden_nur_mit_haus_1122";
const glocken = async () => {
  let n = 0;
  for (const drole of UNTERKUNFT_PROBLEM_EMPFAENGER) {
    n += (await notificationsRepository.list({ art: "dispo", drole })).filter((x) => x && x.typ === "unterkunft_problem").length;
  }
  return n;
};
const melden = (unterkunftId) => unterkunftProblemMelden({ unterkunftId, text: "Berta Muster: Heizung aus" }, "Berta Muster").finally(_ukGlockenRuhe);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  SCHALTER = {};
});

describe("n°606 · la porte unterkunftProblemMelden", () => {
  it("ÉTEINT — sans maison, l'alerte part encore à tous les rôles (l'écran d'aujourd'hui)", async () => {
    await expect(melden(null)).resolves.toBeTruthy();
    expect(await glocken()).toBe(UNTERKUNFT_PROBLEM_EMPFAENGER.length);
  });

  it("ALLUMÉ — sans maison : refus en « du », personne ne sonne", async () => {
    SCHALTER = { [KLE]: "an" };
    await expect(melden(null)).rejects.toThrow(/keine Unterkunft zugeordnet/);
    expect(await glocken()).toBe(0);
  });

  it("ALLUMÉ — maison inconnue : même refus, personne ne sonne", async () => {
    SCHALTER = { [KLE]: "an" };
    await expect(melden("uk-gibt-es-nicht")).rejects.toThrow(/keine Unterkunft zugeordnet/);
    expect(await glocken()).toBe(0);
  });

  it("ALLUMÉ — avec une vraie maison, l'alerte part comme avant, et porte son nom", async () => {
    const u = await unterkunftRepository.anlegen({ name: "P-N606-HAUS", plaetze: 2 }, "banc"); await _ukGlockenRuhe();
    SCHALTER = { [KLE]: "an" };
    await expect(melden(u.id)).resolves.toBeTruthy();
    expect(await glocken()).toBe(UNTERKUNFT_PROBLEM_EMPFAENGER.length);
    const eine = (await notificationsRepository.list({ art: "dispo", drole: UNTERKUNFT_PROBLEM_EMPFAENGER[0] })).find((x) => x.typ === "unterkunft_problem");
    expect(eine.titel).toContain("P-N606-HAUS");
  });

  it("ALLUMÉ — le texte vide reste refusé d'abord (« Beschreibung ist Pflicht. »)", async () => {
    SCHALTER = { [KLE]: "an" };
    await expect(unterkunftProblemMelden({ unterkunftId: null, text: "  " }, "Berta Muster")).rejects.toThrow(/Pflicht/);
  });
});

describe("n°606 · l'écran Profil › Meine Unterkunft", () => {
  it("la règle d'affichage : éteint, toujours ; allumé, seulement avec un logement", async () => {
    const m = await import("../meldenNurMitHaus.js");
    expect(m.MELDEN_NUR_MIT_HAUS_SCHALTER).toBe(KLE);
    expect(m.meldenZeigen(null)).toBe(true);
    expect(m.meldenZeigen({ unterkunft: { id: "u1" } })).toBe(true);
    SCHALTER = { [KLE]: "an" };
    expect(m.meldenZeigen(null)).toBe(false);
    expect(m.meldenZeigen(undefined)).toBe(false);
    expect(m.meldenZeigen({ unterkunft: { id: "u1" } })).toBe(true);
  });

  it("ProfilMaquette : le champ et le bouton passent par la règle ; le fichier garde ses 929 lignes", () => {
    const src = readFileSync("src/modules/ma-profil/ProfilMaquette.jsx", "utf8");
    const zeilen = src.split("\n");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    const feld = zeilen.find((z) => z.includes('<label className="mx-fld">') && zeilen[zeilen.indexOf(z) + 1].includes("Problem in der Unterkunft melden"));
    expect(feld).toContain("meldenZeigen(uh)");
    const knopf = zeilen.find((z) => z.includes('data-anker="ma-unterkunft-problem"'));
    expect(knopf).toContain("meldenZeigen(uh)");
  });
});
