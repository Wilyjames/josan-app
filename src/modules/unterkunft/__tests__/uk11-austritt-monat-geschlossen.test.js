// ============================================================
//  UK-11 (14.11.2026, décision du propriétaire) — AUSTRITT AVEC UN LIT DANS UN MOIS CLOS.
//  Rouge avant : le premier mois clos rencontré refusait LE RETRAIT ENTIER, donc AUCUN lit
//  ne se libérait. Vert après, SOUS read_from["unterkunft:austritt_monat_zu"] = "an" :
//  le lit du mois clos reste occupé et une cloche le nomme, les autres lits se libèrent.
//  ÉTEINT : exactement le refus d'aujourd'hui (tout ou rien, TRAIN 5 · porte ⑯).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

let SCHALTER = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => SCHALTER[k] === "an" }));

let ZU = new Set();
vi.mock("../../abschluss/repository.js", async (orig) => {
  const m = await orig();
  return { ...m, abschlussRepository: { ...m.abschlussRepository, istGeschlossen: async (mon) => ZU.has(mon) } };
});

import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { unterkunftRepository as U, _ukGlockenRuhe } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const glocke = async (id) => (await notificationsRepository.list({ art: "dispo", drole: "unterkunft" })).find((n) => n.id === id);

//  21.11.2026 — L'HORLOGE DU BANC EST CELLE DU SCÉNARIO (le départ se saisit le 20.11.2026).
//  Sans elle, le banc rougissait dès le 01.12 : le séjour OUVERT de « Haus Neu » court « jusqu'à
//  maintenant » (auszugMonate, monatsTore.js), donc à partir de décembre il touche lui aussi le
//  mois clos 2026-12 et se garde — règle voulue de l'app, pas le cas que ce banc épingle.
//  Seul `Date` est figé : les promesses et les minuteries restent vraies.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-11-20T10:00:00+01:00") });
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  SCHALTER = { "unterkunft:austritt_monat_zu": "an" };
  ZU = new Set(["2026-12"]);   // le séjour de « Haus Alt » court jusqu'au 31.12 : la porte y passe
});

afterEach(() => { vi.useRealTimers(); });

/** Deux maisons : l'une dont le séjour tombe dans le mois clos, l'autre non. */
async function zweiBetten() {
  const a = await U.anlegen({ name: "Haus Alt", ort: "Speyer", plaetze: 4 }, "Dispo"); await _ukGlockenRuhe();
  const b = await U.anlegen({ name: "Haus Neu", ort: "Speyer", plaetze: 4 }, "Dispo"); await _ukGlockenRuhe();
  await U.belegen(a.id, { maId: "ma-11", name: "Uwe Elf", bett: "A1", von: "2026-09-01", bis: "2026-12-31" }, "Dispo"); await _ukGlockenRuhe();
  await U.belegen(b.id, { maId: "ma-11", name: "Uwe Elf", bett: "B2", von: "2026-11-01" }, "Dispo"); await _ukGlockenRuhe();
  return { a, b };
}

describe("UK-11 · Austritt avec un lit dans un mois clos", () => {
  it("le lit du mois clos RESTE occupé, l'autre se libère, et le retrait n'échoue plus", async () => {
    const { a, b } = await zweiBetten();
    const r = await U.mitarbeiterEntfernt("ma-11", "Admin", "2026-11-20"); await _ukGlockenRuhe();
    expect(r).toMatchObject({ belegungen: 1, haeuser: 1, gesperrt: 1 });
    const alt = (await U.liste()).find((x) => x.id === a.id).belegungen[0];
    expect(`${alt.von}→${alt.bis}`).toBe("2026-09-01→2026-12-31");   // intact : rien n'a été réécrit
    expect(alt.beendetGrund).toBeUndefined();
    const neu = (await U.liste()).find((x) => x.id === b.id).belegungen[0];
    expect(neu.bis).toBe("2026-11-20");
    expect(neu.beendetGrund).toBe("Mitarbeiter entfernt");
  });

  it("une cloche NOMME le lit gardé et dit pourquoi ; celle des lits libérés reste", async () => {
    await zweiBetten();
    await U.mitarbeiterEntfernt("ma-11", "Admin", "2026-11-20"); await _ukGlockenRuhe();
    const g = await glocke("uk-austritt-monat-zu:ma-11");
    expect(g).toBeTruthy();
    expect(g.text).toContain("Haus Alt");
    expect(g.text).toContain("Bett A1");
    expect(g.text).toContain("Monatsabschluss");
    expect((await glocke("uk-austritt:ma-11")).text).toContain("Haus Neu");
  });

  it("si TOUT est gardé : rien n'est écrit, la cloche part quand même, aucune erreur", async () => {
    const a = await U.anlegen({ name: "Haus Alt", ort: "Speyer", plaetze: 4 }, "Dispo"); await _ukGlockenRuhe();
    await U.belegen(a.id, { maId: "ma-12", name: "Udo Zwolf", bett: "A1", von: "2026-09-01", bis: "2026-12-31" }, "Dispo"); await _ukGlockenRuhe();
    const r = await U.mitarbeiterEntfernt("ma-12", "Admin", "2026-11-20"); await _ukGlockenRuhe();
    expect(r).toMatchObject({ belegungen: 0, haeuser: 0, gesperrt: 1 });
    expect((await U.liste()).find((x) => x.id === a.id).belegungen[0].beendetGrund).toBeUndefined();
    expect(await glocke("uk-austritt-monat-zu:ma-12")).toBeTruthy();
    expect(await glocke("uk-austritt:ma-12")).toBeFalsy();
  });

  it("INTERRUPTEUR ÉTEINT : le refus d'aujourd'hui, entier — rien n'est libéré", async () => {
    SCHALTER = {};
    const { b } = await zweiBetten();
    await expect(U.mitarbeiterEntfernt("ma-11", "Admin", "2026-11-20")).rejects.toThrow(/geschlossen/);
    expect((await U.liste()).find((x) => x.id === b.id).belegungen[0].bis).toBeFalsy();   // toujours ouvert
  });

  it("aucun mois clos : la forme du retour ne bouge pas (épingle K14) — pas de clé gesperrt", async () => {
    ZU = new Set();
    await zweiBetten();
    expect(await U.mitarbeiterEntfernt("ma-11", "Admin", "2026-11-20")).toEqual({ belegungen: 2, haeuser: 2 });
  });

  it("nurPruefen (cascade ⑯) ne compte que les séjours vraiment libérables, et n'écrit rien", async () => {
    const { a } = await zweiBetten();
    const r = await U.mitarbeiterEntfernt("ma-11", "Admin", "2026-11-20", { nurPruefen: true }); await _ukGlockenRuhe();
    expect(r).toMatchObject({ belegungen: 0, haeuser: 0, nurGeprueft: 1, gesperrt: 1 });
    expect((await U.liste()).find((x) => x.id === a.id).belegungen[0].beendetGrund).toBeUndefined();
  });
});
