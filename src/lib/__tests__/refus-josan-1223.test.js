// C2-VITESSE-SERVEUR (23.12.2026) — zwei letzte 403 der Produktion : josan_rueckmeldung_lesen (geliehene Ansicht) und bautagebuch_liste (beim Start, Rechte noch nicht da).
//  Erfundene Konten.
import fs from "node:fs";
import { describe, it, expect, afterEach, vi } from "vitest";
const rpc = vi.fn();
vi.mock("../../supabase.js", () => ({ supabase: { rpc: (...a) => rpc(...a) } }));
import { _refusVorabSetzen } from "../refusVorab1218.js";
import { lernenLesen, lernenRuheVergessen, LERNEN_SCHALTER } from "../../modules/assistent/lernenRepository.js";
import { bautagebuchRepository } from "../../modules/bautagebuch/repository.js";
const karte = { [LERNEN_SCHALTER]: "ein" }, welt = (o = {}) => ({ an: () => true, geladen: () => true, rollen: () => ["chefin", "einsatzleiter"], karte: () => ({ "doku:bautagebuch": "an" }), buero: () => true, schlafen: async () => {}, ...o });
const als = (a, o) => _refusVorabSetzen(welt({ akteur: () => a, ...o })), lies = (p) => lernenLesen(p, { karte });
afterEach(() => { _refusVorabSetzen(null); rpc.mockReset(); lernenRuheVergessen(); });
describe("josan_rueckmeldung_lesen : nur für ein Profil des Kontos", () => {
  it("die Regel ist die des Servers", () => {
    const s = fs.readFileSync("supabase/migrations/20261113432820_a2m_josan_zweitprofile.sql", "utf8"); expect(s).toMatch(/btrim\(coalesce\(p_profil, ''\)\) = any \(prs\)/);
  });
  it("geliehene Ansicht : kein Aufruf, dieselbe Antwort wie nach dem Nein", async () => {
    als({ drole: "chefin", droles: ["chefin"], email: "a@example.invalid" }); expect(await lies("mitarbeiter")).toBe(null); expect(rpc).not.toHaveBeenCalled();
  });
  it("eigenes Profil, zweites Profil, Mitarbeiter, unbekanntes Konto, Schalter aus : der Aufruf geht wie gestern", async () => {
    rpc.mockResolvedValue({ data: [], error: null }); let n = 0;
    for (const [a, p, o] of [[{ drole: "chefin", droles: [] }, "chefin"], [{ drole: "lohn", droles: ["lohn", "qm"] }, "qm"], [{ drole: "mitarbeiter", rolle: "mitarbeiter" }, "mitarbeiter"], [null, "mitarbeiter"], [{ drole: "", rolle: "dispo" }, "mitarbeiter"], [{ drole: "chefin" }, "mitarbeiter", { an: () => false }]]) { als(a, o); expect(await lies(p)).toEqual([]); expect(rpc).toHaveBeenCalledTimes(++n); }
  });
});
describe("bautagebuch_liste : beim Start wird auf die Rechte gewartet", () => {
  const spaet = (drole) => { let i = 0; als({ drole, email: "b@example.invalid" }, { geladen: () => ++i > 3 }); return () => i; };
  it("ohne Recht : kein Aufruf ; mit Recht : ein Aufruf", async () => {
    let zahl = spaet("kraftstoff"); await expect(bautagebuchRepository.liste("2026-12-01", "2026-12-02")).rejects.toMatchObject({ code: "42501" }); expect(rpc).not.toHaveBeenCalled(); expect(zahl()).toBeGreaterThan(3);
    rpc.mockResolvedValue({ data: [], error: null }); spaet("einsatzleiter"); expect(await bautagebuchRepository.liste("2026-12-01", "2026-12-02")).toEqual([]); expect(rpc).toHaveBeenCalledTimes(1);
  });
});
