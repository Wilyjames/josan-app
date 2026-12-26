// 26.12.2026 — ein Büro-Konto in der App des Mitarbeiters : erst die Frage an die Tür (arbeitsunfall_darf), dann die Liste. Die Seite hält vor und nach
// der Migration 20261226010000. Daten erfunden.
import { it, expect, beforeEach, afterEach } from "vitest";
import { arbeitsunfallRepository as R, _bancClientSetzen, _darfVergessen } from "../repository.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js"; import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
let rufe, darf, karte;
const buero = () => setVerlaufAkteur({ name: "Erfunden", rolle: "mitarbeiter", drole: "mitarbeiter", maId: "m1", kontoRolle: "disposition" });
beforeEach(() => { rufe = []; karte = { "ma:arbeitsunfall": "an", "fix:refus_vorab_1218": "an" }; schalterLeserSetzen(() => karte); _darfVergessen(); buero();
  _bancClientSetzen({ auth: { getSession: async () => ({ data: { session: { user: { id: "u1" } } } }) }, rpc: async (n) => { rufe.push(n); return n === "arbeitsunfall_darf" ? darf() : { data: [{ id: "x" }], error: null }; } }); });
afterEach(() => { _bancClientSetzen(null); setVerlaufAkteur(null); schalterLeserSetzen(null); });
const code = async () => { try { await R.eigene(); return "ok"; } catch (e) { return e.vorab ? "vorab" : e.code || e.message; } };
it("nach der Migration, « ja » : die Liste kommt, gefragt wird einmal", async () => { darf = () => ({ data: true, error: null }); expect(await R.eigene()).toEqual([{ id: "x" }]); await R.eigene(); expect(rufe).toEqual(["arbeitsunfall_darf", "arbeitsunfaelle_eigene", "arbeitsunfaelle_eigene"]); });
it("nach der Migration, « nein » : der bekannte Satz, kein 403", async () => { darf = () => ({ data: false, error: null }); expect([await code(), await code()]).toEqual(["vorab", "vorab"]); expect(rufe).toEqual(["arbeitsunfall_darf"]); });
it("vor der Migration : die Tür fehlt, der bekannte Satz, kein 403", async () => { darf = () => ({ data: null, status: 404, error: { code: "PGRST202", message: "Could not find the function" } }); expect([await code(), await code()]).toEqual(["vorab", "vorab"]); expect(rufe).toEqual(["arbeitsunfall_darf"]); });
it("Ausfall : nicht « nein », und das nächste Mal wird wieder gefragt", async () => { let n = 0; darf = () => (n++ ? { data: true, error: null } : { data: null, error: { code: "57014", message: "timeout" } }); expect(await code()).not.toBe("vorab"); expect(await code()).toBe("ok"); });
it("Modul aus : gar kein Ruf ; ein Mitarbeiter : keine Frage, wie gestern", async () => { darf = () => ({ data: true, error: null }); karte = { "ma:arbeitsunfall": "aus" }; expect(await code()).toBe("vorab"); expect(rufe).toEqual([]);
  karte = { "ma:arbeitsunfall": "an", "fix:refus_vorab_1218": "an" }; setVerlaufAkteur({ name: "Erfunden", rolle: "mitarbeiter", drole: "mitarbeiter", maId: "m1" }); expect(await code()).toBe("ok"); expect(rufe).toEqual(["arbeitsunfaelle_eigene"]); });
