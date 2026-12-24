// A5 · 24.12.2026 — 300 mois inventés : le montant libéré est celui de l'écran, au centime, serveur là, en panne puis revenu, et après une Freigabe concurrente.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, ladeStorage } from "../../../__tests__/h2/_fusion-welt.js";
let W, S, SF, L, WA, kaputt; const K = "state:lohnfreigabe";
beforeEach(async () => {
  W = welt(); const P = platte(); kaputt = false;
  for (const f of ["set", "setIfVersion"]) { const alt = W.teamSpeicher[f]; if (alt) W.teamSpeicher[f] = async (k, ...a) => { if (kaputt && k === K) throw Object.assign(new Error("Störung"), { status: 503 }); return alt(k, ...a); }; }
  S = await ladeStorage(W, P); S.offlineSensibelSetzen("ein");
  vi.doMock("../../notifications/repository.js", async (o) => ({ ...(await o()), notificationsRepository: { sende: async () => {}, sendeAlle: async () => {}, zurueckziehen: async () => {}, zurueckziehenAlle: async () => {} } }));
  vi.doMock("../../../lib/verlauf.js", async (o) => ({ ...(await o()), logEreignis: async () => {} }));
  L = await import("../repository.js"); SF = await import("../sammelfreigabe.js"); WA = await import("../freigabeWartet.js");
  W.legeAn("app:stammdaten", { mitarbeiter: [] }); W.legeAn("state:monatsabschluss", {}); W.legeAn(K, {}); W.legeAn("state:lohnklaerung", []);
}, 60000);
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
let saat = 1224; const zufall = () => { saat = (saat * 1103515245 + 12345) % 2147483648; return saat / 2147483648; };
const cent = (x) => Math.round(x * 100);
describe("A5 · 300 mois au centime", () => {
  it("écrit = montré ; un centime de plus se voit, une poussière d'arrondi non", async () => {
    let zeilen = 0;
    for (let i = 0; i < 300; i++) {
      const monat = `${2000 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`, n = 2 + (i % 4);
      const rows = Array.from({ length: n }, (_, j) => ({ name: `P ${i}-${j}`, maId: `m${i}-${j}`, brutto: Math.round(zufall() * 90000) / 20 + (zufall() * 160 + 1) * 17.35 / 3, rows: [], count: 1 }));
      const weg = i % 3; kaputt = weg > 0;   // 0 : serveur là · 1 : panne · 2 : panne, et une autre personne a déjà libéré la première
      await SF.lohnSammelRepository.sammelFreigeben({ monat, kandidaten: rows.map((r) => ({ name: r.name, mitarbeiterId: r.maId })), drole: "lohn", akteur: "L", lohnRes: { rows } }); kaputt = false;
      if (weg === 2) { const k = L.freigabeSchluessel(monat, rows[0].maId); W.fremdSchreibt(K, { ...W.wert(K), [k]: { monat, mitarbeiterId: rows[0].maId, name: rows[0].name, status: "freigegeben", freigegebenVon: "Kollegin", freigabeTs: "2026-12-01T08:00:00.000Z", brutto: rows[0].brutto } }, Date.now() + 1000); }
      if (weg) { await S.ausstandSenden(); await WA.gleicheFreigabenKlaeren(); }
      expect(S.ausstehendeSchreibungen().filter((x) => x.key === K), monat).toEqual([]);
      const server = W.wert(K);
      for (const r of rows) {
        const rec = server[L.freigabeSchluessel(monat, r.maId)]; expect(rec && rec.status, monat).toBe("freigegeben"); expect(cent(rec.brutto), `${monat} ${r.name}`).toBe(cent(r.brutto)); zeilen++;
        expect(L.istFreigegeben(server, monat, r.maId, r)).toBe(true); expect(L.istFreigegeben(server, monat, r.maId, { ...r, brutto: r.brutto + 0.01 })).toBe(false); expect(L.istFreigegeben(server, monat, r.maId, { ...r, brutto: r.brutto + 1e-9 })).toBe(true);
      }
    }
    expect(zeilen).toBe(1050);
  }, 120000);
});
