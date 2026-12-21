// ============================================================
//  UK-10 (l4c-d1 / l4c-d3, 14.11.2026) — DEUX PORTES QUI LAISSAIENT PASSER.
//
//  ① UNE ÉCHÉANCE SANS MOIS ÉCHAPPAIT AU MOIS CLOS. `planen` écrit
//     `monat: daten.monat || ""` et `monatSperrePruefen` rend la main en
//     silence sur une chaîne qui n'a pas la forme AAAA-MM : encaisser,
//     corriger ou supprimer une telle échéance passait à travers un mois
//     fermé. Vert sous unterkunft:zahlung_monat_fallback = "an" : c'est le
//     mois de `faelligAm` qui juge.
//  ② LE MÊME PROBLÈME SIGNALÉ DEUX FOIS sonnait deux fois trois cloches
//     dès que unterkunft:problem_fall est éteint. Vert sous
//     unterkunft:problem_keine_dublette = "an".
//
//  ÉTEINTS : exactement le comportement d'aujourd'hui, les deux.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

let SCHALTER = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => SCHALTER[k] === "an" }));

let ZU = new Set();
vi.mock("../../abschluss/repository.js", async (orig) => {
  const m = await orig();
  return { ...m, abschlussRepository: { ...m.abschlussRepository, istGeschlossen: async (mon) => ZU.has(mon) } };
});

import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { unterkunftZahlungRepository as Z, unterkunftProblemMelden,
  UNTERKUNFT_PROBLEM_EMPFAENGER, _ukGlockenRuhe } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const UK = "uk-10-haus";
const glocken = async (drole) =>
  (await notificationsRepository.list({ art: "dispo", drole }))
    .filter((n) => n && n.typ === "unterkunft_problem");

// une échéance NÉE SANS MOIS, due en décembre — le mois que le bureau a fermé
const ohneMonat = async () => Z.planen({ unterkunftId: UK, vertragId: "v1", monat: "",
  faelligAm: "2026-12-05", betragSoll: 900 }, "Verwaltung");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  SCHALTER = {};
  ZU = new Set(["2026-12"]);
});

describe("UK-10 ① l'échéance sans mois et le mois clos", () => {
  it("ÉTEINT — encaisser passe encore à travers le mois fermé (l'écran d'aujourd'hui)", async () => {
    const z = await ohneMonat();
    expect(z.monat).toBe("");
    await expect(Z.erfassen(z.id, { betrag: 900 }, "Verwaltung")).resolves.toBeTruthy();
  });

  it("ALLUMÉ — encaisser est refusé : c'est le mois de l'échéance qui juge", async () => {
    const z = await ohneMonat();
    SCHALTER = { "unterkunft:zahlung_monat_fallback": "an" };
    await expect(Z.erfassen(z.id, { betrag: 900 }, "Verwaltung")).rejects.toThrow(/2026-12/);
  });

  it("ALLUMÉ — corriger et supprimer sont refusés de la même façon", async () => {
    const z = await ohneMonat();
    SCHALTER = { "unterkunft:zahlung_monat_fallback": "an" };
    await expect(Z.korrigieren(z.id, { betragIst: 100 }, "Tippfehler", "Verwaltung")).rejects.toThrow(/2026-12/);
    await expect(Z.loeschen(z.id, "Verwaltung", "storniert")).rejects.toThrow(/2026-12/);
  });

  it("ALLUMÉ — un mois OUVERT passe toujours, et une échéance QUI PORTE son mois n'est pas touchée", async () => {
    SCHALTER = { "unterkunft:zahlung_monat_fallback": "an" };
    const offen = await Z.planen({ unterkunftId: UK, vertragId: "v1", monat: "",
      faelligAm: "2027-01-05", betragSoll: 900 }, "Verwaltung"); await _ukGlockenRuhe();
    await expect(Z.erfassen(offen.id, { betrag: 900 }, "Verwaltung")).resolves.toBeTruthy();
    // celle-ci porte « 2026-11 » : le repli ne joue pas, et novembre est ouvert
    const mitMonat = await Z.planen({ unterkunftId: UK, vertragId: "v1", monat: "2026-11",
      faelligAm: "2026-12-05", betragSoll: 900 }, "Verwaltung"); await _ukGlockenRuhe();
    await expect(Z.erfassen(mitMonat.id, { betrag: 900 }, "Verwaltung")).resolves.toBeTruthy();
  });
});

describe("UK-10 ② le même problème ne sonne pas deux fois", () => {
  const melden = () => unterkunftProblemMelden({ unterkunftId: UK, text: "Heizung aus" }, "MA-7").finally(_ukGlockenRuhe);

  it("ÉTEINT — deux signalements, deux cloches par destinataire (l'écran d'aujourd'hui)", async () => {
    await melden(); await melden();
    for (const d of UNTERKUNFT_PROBLEM_EMPFAENGER) expect((await glocken(d)).length).toBe(2);
  });

  it("ALLUMÉ — la seconde ne s'ajoute pas", async () => {
    SCHALTER = { "unterkunft:problem_keine_dublette": "an" };
    await melden(); await melden(); await melden();
    for (const d of UNTERKUNFT_PROBLEM_EMPFAENGER) expect((await glocken(d)).length).toBe(1);
  });

  it("ALLUMÉ — une AUTRE panne sonne, elle", async () => {
    SCHALTER = { "unterkunft:problem_keine_dublette": "an" };
    await melden();
    await unterkunftProblemMelden({ unterkunftId: UK, text: "Fenster kaputt" }, "MA-7"); await _ukGlockenRuhe();
    for (const d of UNTERKUNFT_PROBLEM_EMPFAENGER) expect((await glocken(d)).length).toBe(2);
  });

  it("ALLUMÉ — la cloche retirée, le même problème sonne à nouveau : un acte neuf", async () => {
    SCHALTER = { "unterkunft:problem_keine_dublette": "an" };
    await melden();
    for (const d of UNTERKUNFT_PROBLEM_EMPFAENGER)
      for (const n of await glocken(d)) await notificationsRepository.zurueckziehen(n.id);
    await melden();
    for (const d of UNTERKUNFT_PROBLEM_EMPFAENGER) expect((await glocken(d)).length).toBe(1);
  });
});
