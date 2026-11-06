// AUDIT-KOSTEN K14 (lot unterkunft-f2) — Austritt : futur retiré, chevauchant borné, passé intact, Dispo avertie.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { unterkunftRepository as U } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); _resetDemo(); });

describe("K14 · séjours d'un homme retiré", () => {
  it("passé intact, chevauchant borné au stichtag, futur retiré — et la Dispo lit les trois", async () => {
    const u = await U.anlegen({ name: "Haus K14", ort: "Speyer", plaetze: 4 }, "Dispo");
    await U.belegen(u.id, { maId: "ma-k14", name: "K14 Weg", von: "2026-10-01", bis: "2026-10-10" }, "Dispo");
    await U.belegen(u.id, { maId: "ma-k14", name: "K14 Weg", von: "2026-11-01", bis: "2026-11-20" }, "Dispo");
    await U.belegen(u.id, { maId: "ma-k14", name: "K14 Weg", von: "2026-12-07", bis: "2026-12-11" }, "Dispo");
    const r = await U.mitarbeiterEntfernt("ma-k14", "Admin", "2026-11-06");
    expect(r).toEqual({ belegungen: 2, haeuser: 1 });
    const b = (await U.liste()).find((x) => x.id === u.id).belegungen.map((x) => `${x.von}→${x.bis}`);
    expect(b).toEqual(["2026-10-01→2026-10-10", "2026-11-01→2026-11-06"]);
    const g = (await notificationsRepository.list({ art: "dispo", drole: "unterkunft" })).find((n) => n.id === "uk-austritt:ma-k14");
    expect(g && g.text).toContain("frei ab 2026-11-06");
    expect(g && g.text).toContain("künftiger Aufenthalt 2026-12-07→2026-12-11 gestrichen");
  });
  it("un séjour qui COMMENCE au stichtag garde ce jour (même borne que le chevauchant)", async () => {
    const u = await U.anlegen({ name: "Haus K14b", ort: "Speyer", plaetze: 4 }, "Dispo");
    await U.belegen(u.id, { maId: "ma-k14", name: "K14 Weg", von: "2026-11-06", bis: "2026-11-09" }, "Dispo");
    await U.mitarbeiterEntfernt("ma-k14", "Admin", "2026-11-06");
    expect((await U.liste()).find((x) => x.id === u.id).belegungen.map((x) => `${x.von}→${x.bis}`)).toEqual(["2026-11-06→2026-11-06"]);
  });
});
