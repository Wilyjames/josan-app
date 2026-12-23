// MA-TELEFON 23.12.2026 — « Nicht stören » et la photo de profil sans réseau : gardés, le dernier choix part, une fois.
import { it, expect, vi, beforeEach, afterEach } from "vitest";
let netz, rufe; const weg = () => { if (!netz) throw new TypeError("Failed to fetch"); };
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async (n, a) => { weg(); rufe.push([n, a.p_an]); return a.p_an === "x" ? {} : { data: { an: a.p_an }, error: null }; } } }));
vi.mock("../../../lib/storage.js", async (o) => ({ ...(await o()), sSet: async (k, v) => { weg(); rufe.push([k, v]); return true; } }));
import { profilWarten, profilFotoSetzen, nichtStoerenOderWarten } from "../profilWarten.js";
beforeEach(() => { netz = false; rufe = []; const m = new Map(); profilWarten._banc({ uid: "u-1", lager: { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k), get length() { return m.size; }, key: (i) => [...m.keys()][i] } }); }); afterEach(() => profilWarten._banc(null));
it("sans réseau : gardé ; seul le dernier choix part ; la photo retirée se rejoue comme retirée", async () => {
  expect(await nichtStoerenOderWarten(true)).toEqual({ wartet: true, an: true }); expect(await nichtStoerenOderWarten(false)).toEqual({ wartet: true, an: false }); expect(await profilFotoSetzen("m-1", "data:x")).toEqual({ wartet: true });
  expect(await profilFotoSetzen("m-1", null)).toEqual({ wartet: true }); netz = true; expect(await profilWarten.nachholen()).toBe(2); expect(rufe).toEqual([["nicht_stoeren_setzen", false], ["foto:m-1", null]]); expect(await profilWarten.wartende()).toEqual([]);
});
it("avec réseau : comme avant", async () => { netz = true; expect(await nichtStoerenOderWarten(true)).toEqual({ ok: true, an: true }); expect(await profilFotoSetzen("m-1", "data:x")).toEqual({ ok: true }); });
it("« Speichern » sans changement : ce qui attend encore sur le téléphone n'est pas « schon so gespeichert »", async () => {
  const fs = await import("node:fs"); const zeile = fs.readFileSync("src/modules/ma-profil/ProfilMaquette.jsx", "utf8").split("\n").find((l) => l.includes("const nichtsGeaendert"));
  expect(zeile).toContain("profilWarten.wartende()"); expect(zeile).toContain('foto ? WARTET_TEXT : wortOderWartet(NICHTS_GEAENDERT_TEXT, "app:stammdaten")');
});
