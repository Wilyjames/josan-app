// ============================================================
//  train-r35 · 28.10.2026 — `nachfuehrenLetzte` (R3.4, planFolger) lit la
//  MÊME chaîne que `nachfuehren` (R35, une chaîne par Zeitraum choisi).
//  Les deux sont nés le même jour sur deux branches : R3.4 promet « à la
//  lettre (même filtre, même tri) », R35 ajoute le Zeitraum au filtre de la
//  porte. Sans le Zeitraum, le planFolger comparait la Standard-Checkliste au
//  dernier document d'une chaîne CHOISIE (ROUGE SANS LE CORRECTIF : ①).
//  PUR : la liste est passée telle quelle, rien n'est lu ni écrit.
// ============================================================
import { describe, it, expect } from "vitest";
import { nachfuehrenLetzte, nachfuehrenUnveraendert } from "../ablage.js";
import { zeitraumWaehlen } from "../zeitraumKette.js";
import { dokumentKopf } from "../koepfe.js";

const gewaehlt = zeitraumWaehlen("2026-11-02", "2026-11-06");
const plan = { von: "2026-11-02T00:00:00.000Z", bis: "2026-11-04T23:00:00.000Z" };
const doc = (id, version, zeitraum, erstelltAm) => ({ id, vorlage: "checkliste", akte: "AKTE-2026-0001", anr: null, baustelle: "Speyer", version, zeitraum, erstelltAm });
const liste = [
  doc("std-1", 1, plan, "2026-11-02T08:00:00.000Z"),
  doc("std-2", 2, plan, "2026-11-03T08:00:00.000Z"),
  doc("gew-1", 1, gewaehlt, "2026-11-04T08:00:00.000Z"),
  doc("gew-2", 2, gewaehlt, "2026-11-05T08:00:00.000Z"),
  doc("gew-3", 3, gewaehlt, "2026-11-06T08:00:00.000Z"),
];
const auftrag = (zeitraum) => ({ vorlage: "checkliste", akte: "AKTE-2026-0001", baustelle: "Speyer", zeitraum });

describe("train-r35 · nachfuehrenLetzte suit la chaîne du Zeitraum", () => {
  it("① la Standard-Checkliste ne voit pas la chaîne choisie, même plus récente", () => {
    expect(nachfuehrenLetzte(liste, auftrag(plan)).id).toBe("std-2");
  });

  it("② le Zeitraum choisi lit sa propre chaîne", () => {
    expect(nachfuehrenLetzte(liste, auftrag(gewaehlt)).id).toBe("gew-3");
  });

  it("③ sans Zeitraum : la chaîne standard, comme avant R35", () => {
    expect(nachfuehrenLetzte(liste, auftrag(null)).id).toBe("std-2");
  });

  it("⑤ sur les TÊTES (fix/r35-perf : le planFolger compare sur dokumente_koepfe_lesen) : même chaîne", () => {
    // 28.10.2026 · train-r35 : la tête garde `zeitraum` (20261029160610 : dok − tabellen, felder réduits).
    const koepfe = liste.map((d) => dokumentKopf({ ...d, felder: { anr: null, lnNr: 1, intern: "x" }, tabellen: [{ t: 1 }] }));
    expect(koepfe.every((k) => !("tabellen" in k) && !("intern" in k.felder))).toBe(true);
    for (const z of [plan, gewaehlt, null]) expect(nachfuehrenLetzte(koepfe, auftrag(z)).id).toBe(nachfuehrenLetzte(liste, auftrag(z)).id);
  });

  it("④ même chaîne que le comparatif de la porte (nachfuehrenUnveraendert)", () => {
    for (const z of [plan, gewaehlt]) {
      const letzte = nachfuehrenLetzte(liste, auftrag(z));
      const r = nachfuehrenUnveraendert(liste, { ...auftrag(z), felder: letzte.felder, tabellen: letzte.tabellen, zuErgaenzen: letzte.zuErgaenzen });
      if (r) expect(r.dokument.id).toBe(letzte.id);
    }
  });
});
