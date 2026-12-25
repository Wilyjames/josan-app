// MA-TELEFON 25.12 — « Alle bestätigen » : une semaine, un appel ; le bouton dit combien ; la photo choisie dans l'appui ne se redemande pas.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const w = vi.hoisted(() => ({ st: new Map(), woche: [], einzeln: [], faellt: false, weeks: [{ tag: "KW1", monday: new Date("2026-12-28") }, { tag: "KW2", monday: new Date("2027-01-04") }], x: [] }));
vi.mock("../../assistent/voll1224/ma.js", () => ({
  meine: () => w.x,
  MA_LESEN: { maBestaetigung: async (l) => new Map(l.map((k) => [k.tag, new Map(w.x.filter((x) => x.week.tag === k.tag).map((x) => [x.e.id, { st: w.st.get(x.e.id) }]))])) },
  MA_GESTEN: [{ id: "ma_ja", titel: "Schicht bestätigen", lesen: async () => { const o = w.x.filter((x) => w.st.get(x.e.id) !== "bestaetigt"); if (!o.length) return { halt: "Alles ist schon bestätigt.", fertig: true };
    return { schritte: o.filter((x) => x.week.tag === o[0].week.tag).map((x) => ({ porte: "maSchichtBestaetigen", args: { weekTag: x.week.tag, sid: x.e.id }, text: "x" })) }; } }, { id: "ma_schein", titel: "Krankenschein senden", lesen: async () => ({ schritte: [{ porte: "maSchein", args: { antragId: "a1" }, text: "x" }] }) }],
}));
vi.mock("../../bestaetigung/befehle.js", () => ({ wocheNachZellenBestaetigen: async ({ week, eigene }) => { w.woche.push([week.tag, eigene.length]); if (w.faellt) throw new Error("weg"); eigene.forEach((e) => w.st.set(e.schichtKey, "bestaetigt")); return eigene.length; } }));
vi.mock("../../bestaetigung/logic.js", async (o) => ({ ...(await o()), sKey: (e) => e.id, schnappschuss: () => ({}) }));
vi.mock("../../assistent/voll1224/maTueren.js", () => ({ maTueren: (K) => ({ K }) }));
vi.mock("../../../lib/assistent/auftragLauf.js", async (o) => ({ ...(await o()), auftragAusfuehren: async (a, opt) => { w.einzeln.push([a.schritte.map((s) => s.args.sid), opt.tueren.K]); a.schritte.forEach((s) => w.st.set(s.args.sid, "bestaetigt")); return { ok: true }; } }));
import { knopfHostSetzen } from "../knoepfe1224.js";
import { knopfTun } from "../knopfTun1224.js";

const setze = (staende) => { w.x = []; w.st.clear(); staende.forEach((l, i) => l.forEach((st, n) => { const id = `s${i}${n}`; w.x.push({ e: { id, name: "Enno Vogt", maId: "MA-1" }, week: w.weeks[i] }); w.st.set(id, st); })); };
beforeEach(() => { w.woche.length = 0; w.einzeln.length = 0; w.faellt = false; knopfHostSetzen({ welt: () => ({ ma: { maId: "MA-1", weeks: w.weeks } }), tueren: { maKern: { name: "Enno Vogt", me: { id: "MA-1" } } }, name: "Enno Vogt" }); });
afterEach(() => knopfHostSetzen(null));

describe("alle bestätigen", () => {
  it("un appel par semaine, et le compte avance", async () => { setze([["offen", "offen", "pendeln"], ["offen", "offen"]]); const n = []; const r = await knopfTun({ tun: "bestaetigen" }, { zeige: (x) => n.push(x) });
    expect(r.ok).toBe(true); expect(w.woche).toEqual([["KW1", 3], ["KW2", 2]]); expect(n).toEqual([3, 5]); expect(w.einzeln).toHaveLength(0); });
  it("une Schicht modifiée garde sa porte à elle", async () => { setze([["offen", "offen", "geaendert"]]); const n = []; expect((await knopfTun({ tun: "bestaetigen" }, { zeige: (x) => n.push(x) })).ok).toBe(true); expect(w.woche).toEqual([["KW1", 2]]); expect(w.einzeln.map((x) => x[0])).toEqual([["s02"]]); expect(n).toEqual([2, 3]); });
  it("l'appel de la semaine échoue : Schicht par Schicht, une seule fois essayé", async () => { setze([["offen", "offen"]]); w.faellt = true; const still = vi.spyOn(console, "warn").mockImplementation(() => {}); expect((await knopfTun({ tun: "bestaetigen" })).ok).toBe(true); still.mockRestore(); expect(w.woche).toHaveLength(1); expect(w.einzeln[0][0]).toEqual(["s00", "s01"]); });
});
it("Krankenschein : la photo choisie dans l'appui va à la porte, sans deuxième question", async () => { const f = { name: "schein.jpg" }; setze([[]]); expect((await knopfTun({ tun: "schein" }, { dateien: [f] })).ok).toBe(true); const K = w.einzeln[0][1]; expect(K.dateiDa).toBe(true); expect(await K.dateiWaehlen()).toEqual([f]); });
