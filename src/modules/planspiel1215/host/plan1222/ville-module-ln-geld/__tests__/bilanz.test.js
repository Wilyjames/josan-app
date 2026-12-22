// K2 · Bilanz : le Verlauf se cherche par les cas de la période ; éteint ou tombé, il n'est jamais « 0 verhindert ».
import { describe, it, expect, vi, beforeEach } from "vitest";
const h = vi.hoisted(() => ({ aus: false, gefragt: null, log: [] }));
vi.mock("../../../../../../lib/verlaufGanzAus.js", async (o) => ({ ...(await o()), verlaufGanzAus: () => h.aus }));
vi.mock("../../../../../../lib/verlaufMarke.js", async (o) => { const m = await o(); return { ...m, verlaufFuerBilanz: async (w) => { h.gefragt = m.bilanzBezuege(w); if (!h.log) throw new Error("weg"); return h.log.filter((e) => h.gefragt.includes(e.ref)); } }; });
import { MODULE_LN_GELD } from "../module.js";

const m = MODULE_LN_GELD.find((x) => x.id === "bilanz"), id = "ohne_person:s1";
const bilder = [{ woche: "2026-W52", montag: "2026-12-21", kw: 52, zeit: "2026-12-21T07:00:00Z", file: [] }, { woche: "2026-W51", montag: "2026-12-14", kw: 51, zeit: "2026-12-14T07:00:00Z", file: [{ id, regel: "ohne_person", text: "Posten fehlt" }] }];
const los = async () => m.befund(await m.lesen({ app: { _q: {} }, basis: async (n) => ({ bilanz: bilder, wochen: [] })[n] ?? null, profil: "chefin", rechte: m.rechte, heute: "2026-12-22" }));

describe("Bilanz", () => {
  beforeEach(() => { h.aus = false; h.gefragt = null; h.log = [{ ref: id, aktion: "person_eingesetzt", akteur: "Übung", ts: "2026-12-15T09:00:00Z" }]; });
  it("fragt den Verlauf nach den Fällen der Woche und findet die Geste", async () => { const b = await los(); expect(h.gefragt).toEqual([id]); expect(b.zeilen).toHaveLength(1); expect(b.ungemessen).toBeFalsy(); expect(b.zeilen[0].warum[0]).toMatch(/^Geste: Übung · 15\.12\. .*\(Verlauf\)\.$/); });
  it("Verlauf aus oder gefallen: nicht gemessen, nie 0", async () => { h.aus = true; expect((await los()).ungemessen).toBe(true); h.aus = false; h.log = null; expect((await los()).ungemessen).toBe(true); });
});
