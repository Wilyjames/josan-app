// MA-TELEFON 25.12 — « Rückgängig » nach dem Druck in « Heute » (zwilling:dossier_1225): nur wo der Stand von vorher genau zurückkommt, sonst kein Wort davon.
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
const w = vi.hoisted(() => ({ gelaufen: [] }));
vi.mock("../../assistent/voll1224/maTueren.js", () => ({ maTueren: () => ({ maMitfahrtJa: async (a) => { w.gelaufen.push(["ja", a.fgId]); return { ok: true }; }, maMitfahrtJaZurueck: async (a) => { w.gelaufen.push(["zurueck", a.fgId]); return w.nein ? { ok: false, refus: { code: "x", text: "Die Fahrt ist schon vorbei." } } : { ok: true }; } }) }));
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { knopfHostSetzen } from "../knoepfe1224.js";
import { knopfTun } from "../knopfTun1224.js";
import { AufgabenKarte } from "../../ma-design/MaHeute.jsx";

const an = (v) => schalterLeserSetzen(() => (v ? { "zwilling:dossier_1225": "an" } : {})); let psaq;
beforeEach(() => { w.gelaufen.length = 0; w.nein = false; psaq = { alt: { ts: "x" } }; const host = () => knopfHostSetzen({ name: "Enno Sandmark", welt: () => ({ ma: {} }), tueren: { maKern: { name: "Enno Sandmark", me: { id: "MA-1" } } }, psaq, setPsaq: (n) => { psaq = n; host(); } }); host(); });
afterEach(() => { knopfHostSetzen(null); schalterLeserSetzen(null); });

it("Fahrt: zugesagt, dann genau diese Zusage zurück; die Tür sagt nein: ihr Grund steht da", async () => {
  an(true); const r = await knopfTun({ tun: "fahrt", bezug: { fgId: "f1" } }); expect(r.text).toMatch(/^Zugesagt, \d\d:\d\d$/); expect(await r.zurueck()).toEqual({ ok: true }); expect(w.gelaufen).toEqual([["ja", "f1"], ["zurueck", "f1"]]);
  const r2 = await knopfTun({ tun: "fahrt", bezug: { fgId: "f2" } }); w.nein = true; expect(await r2.zurueck()).toEqual({ ok: false, text: "Die Fahrt ist schon vorbei." });
});
it("PSA: wie der Haken im Plan, nur dieser geht wieder weg", async () => {
  an(true); const r = await knopfTun({ tun: "psa", schicht: "s1" }); expect(psaq.s1.name).toBe("Enno Sandmark"); expect(await r.zurueck()).toEqual({ ok: true }); expect(psaq.s1).toBeUndefined(); expect(psaq.alt).toEqual({ ts: "x" });
});
it("AUS: kein Rückgängig, wie gestern", async () => { an(false); expect((await knopfTun({ tun: "fahrt", bezug: { fgId: "f1" } })).zurueck).toBeFalsy(); expect((await knopfTun({ tun: "psa", schicht: "s1" })).zurueck).toBeFalsy(); });
it("die Karte baut", () => { an(true); expect(renderToString(React.createElement(AufgabenKarte, { liste: [], erledigt: 1 }))).toContain("heute erledigt"); });
