// S2-HANDELN (23.12.2026) — un poste partagé : avant que le compte soit connu, ni la liste d'une autre personne, ni une écriture perdue.
import { it, expect, vi } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const { kontoSpeicher, KONTO_ERBE_KEY, kontoSchluessel } = await import("../../modules/smart/auftragRepository.js");
const { AUFTRAEGE_KEY } = await import("../../lib/assistent/auftraege.js");
const A = { id: "von-a", stand: "offen", zeit: "2026-12-23T08:00:00Z" }, B = { id: "von-b", stand: "offen", zeit: "2026-12-23T09:00:00Z" };
const bauen = () => {
  const s = new Map([[KONTO_ERBE_KEY, "a"], [AUFTRAEGE_KEY, JSON.stringify([A])]]); const srv = {};
  const lokal = { getItem: (k) => s.get(k) ?? null, setItem: (k, v) => s.set(k, v), removeItem: (k) => s.delete(k) };
  const rpc = async (n, a) => { if (n === "smart_konto_schreiben") srv[a.p_art] = a.p_wert; return { stand: 1, wert: srv[a.p_art] || [] }; };
  return { s, srv, sp: kontoSpeicher({ lokal, rpc, konto: async () => "b" }) };
};
it("AN : rien de A n'est montré à B, et l'ordre de B rejoint le compte de B", async () => {
  schalterLeserSetzen(() => KARTE); KARTE["josan:zwilling_eins_1223"] = "an";
  const { s, srv, sp } = bauen();
  expect(sp.getItem(AUFTRAEGE_KEY)).toBeNull();
  sp.setItem(AUFTRAEGE_KEY, JSON.stringify([B])); expect(JSON.parse(sp.getItem(AUFTRAEGE_KEY))).toEqual([B]);
  await sp.laden(); await sp.warten();
  expect(JSON.parse(s.get(kontoSchluessel(AUFTRAEGE_KEY, "b")))).toEqual([B]); expect(srv.auftraege).toEqual([B]);
  expect(JSON.parse(s.get(AUFTRAEGE_KEY))).toEqual([A]);
});
it("AUS : comme hier", () => {
  delete KARTE["josan:zwilling_eins_1223"]; const { s, sp } = bauen();
  expect(JSON.parse(sp.getItem(AUFTRAEGE_KEY))).toEqual([A]); sp.setItem(AUFTRAEGE_KEY, "[]"); expect(s.get(AUFTRAEGE_KEY)).toBe("[]");
});
