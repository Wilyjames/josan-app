// MA-TELEFON 23.12.2026 — un 👍 posé sans réseau attend, se voit (⏳), part une fois ; changer d'avis ne renvoie jamais l'ancien.
import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
let netz, rufe, tor; vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async (n, a) => { if (tor) await tor; if (!netz) throw new TypeError("Failed to fetch"); rufe.push([n, a.p_nachricht, a.p_emoji]); return a.p_nachricht === "weg" ? { error: { message: "Nachricht nicht gefunden" } } : { data: null, error: null }; } } }));
import { reaktionWarten, reaktionenMitWarten, mitWartender } from "../reaktionWarten.js";
import ReaktionenUnter from "../components/Reaktionen.jsx";
beforeEach(() => { netz = false; rufe = []; tor = null; const m = new Map(); reaktionWarten._banc({ uid: "u-1", lager: { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k), get length() { return m.size; }, key: (i) => [...m.keys()][i] } }); });
afterEach(() => reaktionWarten._banc(null));
it("① elle attend, puis part une fois ; un message effacé ne bloque rien", async () => {
  expect(await reaktionenMitWarten.setzen("k", "m-1", "👍")).toEqual({ wartet: true }); await reaktionenMitWarten.setzen("k", "weg", "👍");
  netz = true; expect(await reaktionWarten.nachholen()).toBe(2); expect(await reaktionWarten.wartende()).toEqual([]); expect(rufe.map((x) => x[1])).toEqual(["m-1", "weg"]);
});
it("② changer d'avis : hors ligne, le dernier seul part ; en ligne, l'ancien qui attendait ne part plus", async () => {
  await reaktionenMitWarten.setzen("k", "m-1", "👍"); await reaktionenMitWarten.setzen("k", "m-1", null); expect(await reaktionWarten.wartende()).toHaveLength(1);
  await reaktionenMitWarten.setzen("k", "m-2", "👍"); netz = true; await reaktionenMitWarten.setzen("k", "m-2", "❤️"); expect((await reaktionWarten.wartende()).map((e) => e.nachricht)).toEqual(["m-1"]);
  await reaktionWarten.nachholen(); expect(rufe.at(-1)).toEqual(["team_reaktion_setzen", "m-1", null]);
});
it("③ changée pendant l'envoi : la nouvelle reste et part ensuite", async () => {
  await reaktionenMitWarten.setzen("k", "m-1", "👍"); let auf; tor = new Promise((ok) => { auf = ok; }); const lauf = reaktionWarten.nachholen(); await new Promise((ok) => setTimeout(ok, 5));
  const neu = reaktionenMitWarten.setzen("k", "m-1", "❤️"); netz = false; auf(); await neu; netz = true; tor = null; await lauf; await reaktionWarten.nachholen();
  expect(rufe.at(-1)[2]).toBe("❤️"); expect(await reaktionWarten.wartende()).toEqual([]);
});
it("④ la puce porte ⏳ et compte une fois, même si le serveur a déjà répondu à côté", () => {
  const l = mitWartender([{ emoji: "👍", anzahl: 2, meine: false, namen: ["A", "B"] }], { emoji: "👍" }, "Ich"); expect(l).toEqual([{ emoji: "👍", anzahl: 3, meine: true, namen: ["A", "B", "Ich"], wartet: "netz" }]);
  expect(mitWartender(mitWartender([], { emoji: "👍" }, "Ich"), { emoji: "👍" }, "Ich")[0].anzahl).toBe(1); expect(mitWartender(l, null)).toBe(l);
  expect(r(h(ReaktionenUnter, { rk: { von: () => l, offen: null, setOffen() {}, waehlen() {} }, id: "m", tt: (x) => x }))).toMatch(/👍<\/span> 3 <span aria-label="wartet auf Netz">⏳/);
});
