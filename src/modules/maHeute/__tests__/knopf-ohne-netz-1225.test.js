// MA-TELEFON 25.12 — die Knöpfe von « Heute » ohne Netz (am Banc gesehen): « Alle » behielt nur die erste Woche, « Material annehmen » ging als Nachricht ans Büro.
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import fs from "node:fs";
const w = vi.hoisted(() => ({ wartet: [], gelaufen: [], ja: null }));
vi.mock("../../assistent/jaWarten1224.js", async (o) => ({ ...(await o()), jaBehalten: async ({ auftrag }) => { w.wartet.push(auftrag.schritte.map((s) => [s.porte, s.args])); return { ok: false, bericht: [{ stand: "wartet" }] }; } }));
vi.mock("../../assistent/voll1224/ma.js", async (o) => { const m = await o(); return { ...m, MA_LESEN: { ...m.MA_LESEN, maMaterialWelt: async () => null }, MA_GESTEN: m.MA_GESTEN.map((g) => (g.id === "ma_ja" ? { ...g, lesen: (x) => w.ja(x) } : g)) }; });
vi.mock("../../assistent/voll1224/maTueren.js", () => ({ maTueren: (K) => ({ K }) }));
vi.mock("../../../lib/assistent/auftragLauf.js", async (o) => { const m = await o(); return { ...m, auftragAusfuehren: async (a) => { w.gelaufen.push(a); return { ok: true }; } }; });
import { SCHRITT_STAND } from "../../../lib/assistent/auftragLauf.js";
import { knopfHostSetzen } from "../knoepfe1224.js";
import { knopfTun } from "../knopfTun1224.js";

const uebergabe = { id: "b1", typ: "ausgabe", uebergabeArt: "depot", artikelId: "a1", menge: 2, baustelle: "Musterstadt Gbf", empfaenger: "Enno Vogt", empfaengerId: "MA-1", ts: "2026-12-24T08:00:00.000Z" };
beforeEach(() => { w.wartet.length = 0; w.gelaufen.length = 0; vi.stubGlobal("navigator", { onLine: false });
  knopfHostSetzen({ welt: () => ({ ma: { maId: "MA-1", name: "Enno Vogt" } }), tueren: { maKern: { name: "Enno Vogt", me: { id: "MA-1" }, material: { bewegungen: [uebergabe, { ...uebergabe, id: "b2", empfaengerId: "MA-2", empfaenger: "Alba Testmann" }], inventar: [{ id: "a1", name: "Warnleuchte", einheit: "Stück" }] } } }, name: "Enno Vogt" }); });
afterEach(() => { knopfHostSetzen(null); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

it("der Stand « wartet » ist der des Auftrags", () => expect(SCHRITT_STAND.WARTET).toBe("wartet"));
it("« Material annehmen » ohne Netz: genau diese Übergabe wartet, keine Nachricht ans Büro", async () => {
  const r = await knopfTun({ tun: "uebergabe" }, { lesen: null }); expect(r).toMatchObject({ ok: true, wartet: true });
  expect(w.wartet).toHaveLength(1); expect(w.wartet[0].map((s) => [s[0], s[1].id, s[1].details.annahme])).toEqual([["maUebergabeAntwort", "b1", "voll"]]);
});
it("nicht gelesen und auch in der App nicht da: nichts geht hinaus, der Knopf sagt es", async () => {
  const r = await knopfTun({ tun: "uebergabe" }, { lesen: { maMaterialWelt: async () => null } }); expect(r.ok).toBe(false); expect(w.wartet).toEqual([]); expect(w.gelaufen).toEqual([]);
});
it("« Alle bestätigen » ohne Netz: jede Woche wartet, nicht nur die erste ; kommt dieselbe Woche zurück, ist Schluss", async () => {
  const wochen = ["KW1", "KW2", "KW3"]; let i = 0; const schritt = (tag, sid) => ({ schritte: [{ porte: "maSchichtBestaetigen", args: { weekTag: tag, sid }, text: "x" }] });
  w.ja = async () => (i < 3 ? schritt(wochen[i], "s" + i++) : { halt: "Alles ist schon bestätigt.", fertig: true });
  expect(await knopfTun({ tun: "bestaetigen" })).toMatchObject({ ok: true, wartet: true }); expect(w.wartet.map((l) => l[0][1].weekTag)).toEqual(wochen);
  w.wartet.length = 0; w.ja = async () => schritt("KW1", "s0"); expect(await knopfTun({ tun: "bestaetigen" })).toMatchObject({ ok: true, wartet: true }); expect(w.wartet.length).toBeLessThanOrEqual(2);
});
it("der Code der Knöpfe liegt im Vorrat für die Zeit ohne Netz", () => expect(fs.readFileSync("scripts/lib/ma-vorrat.mjs", "utf8")).toContain('"src/modules/maHeute/knopfTun1224.js"'));
it("was wartet, behält seinen Satz, wenn die Zeile zurückkommt ; eine andere Sache nicht", async () => {
  const { wartetMerken, wartetText } = await import("../knoepfe1224.js"); wartetMerken({ thema: "fg", bezug: { fgId: "f1" } }, "Noch nicht gesendet"); expect(wartetText({ thema: "fg", bezug: { fgId: "f1" } })).toBe("Noch nicht gesendet"); expect(wartetText({ thema: "fg", bezug: { fgId: "f2" } })).toBe(null); expect(wartetText({ thema: null })).toBe(null);
});
it("die Aufgaben bleiben da, wenn nur das Nachlesen fällt", async () => {
  const { nochDa } = await import("../aufgabenQuellen.js"); expect(nochDa({ status: "error", isSuccess: false, data: [] })).toBe(true); expect(nochDa({ status: "success" })).toBe(true); expect(nochDa({ status: "error" })).toBe(false); expect(nochDa({ status: "pending" })).toBe(false); expect(nochDa(null)).toBe(false);
});
