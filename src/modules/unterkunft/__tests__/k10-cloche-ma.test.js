// AUDIT-KOSTEN K10/K10b (lot unterkunft-f2) — la cloche de l'homme suit ses DATES, et seulement elles.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { unterkunftRepository as U } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); _resetDemo(); });
const glocken = async () => (await notificationsRepository.list({ art: "ma", id: "ma-k10" })).map((n) => `${n.titel} | ${n.text}`).filter((t) => t.startsWith("Unterkunft"));
const setup = async () => {
  const u = await U.anlegen({ name: "Haus K10", ort: "Speyer", plaetze: 4 }, "Dispo");
  await U.belegen(u.id, { maId: "ma-k10", name: "K10 Fahrer", von: "2026-12-07", bis: "2026-12-11" }, "Dispo");
  return { u, b: (await U.liste()).find((x) => x.id === u.id).belegungen[0] };
};

describe("K10 · cloche du MA", () => {
  it("seul le début bouge : la cloche (une seule) porte la nouvelle date", async () => {
    const { u, b } = await setup();
    await U.belegungAendern(u.id, b.id, { von: "2026-12-08" }, "Dispo");
    expect(await glocken()).toEqual(["Unterkunft geändert | Haus K10 — 2026-12-08 → 2026-12-11."]);
  });
  it("un patch qui ne touche aucune date ne sonne pas", async () => {
    const { u, b } = await setup();
    await U.belegungAendern(u.id, b.id, { bett: "B2" }, "Dispo");
    expect(await glocken()).toEqual(["Unterkunft zugewiesen | Haus K10 — 2026-12-07 → 2026-12-11."]);
  });
  it("K10b : la maison quittée borne la cloche d'avant à la veille", async () => {
    const { b } = await setup();
    const beta = await U.anlegen({ name: "Haus Beta", ort: "Speyer", plaetze: 4 }, "Dispo");
    await U.tagSetzen({ maId: "ma-k10", name: "K10 Fahrer", datum: "2026-12-09", unterkunftId: beta.id }, "Dispo");
    const g = await glocken();
    expect(g).toContain("Unterkunft geändert | Haus K10 — 2026-12-07 → 2026-12-08.");
    expect(g.filter((t) => t.includes("Haus K10"))).toHaveLength(1);
    expect(g.some((t) => t.startsWith("Unterkunft zugewiesen | Haus Beta — 2026-12-09"))).toBe(true);
    expect(b.id).toBeTruthy();
  });
});
