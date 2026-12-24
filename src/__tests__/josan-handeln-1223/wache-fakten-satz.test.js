// S2-HANDELN (23.12.2026) — « Sag mir, wenn … » sur des faits : la phrase lue, la personne reconnue ou refusée, ce que le serveur reçoit.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => ["an", "ein"].includes(KARTE[k]) }));
const { wacheAusSatz } = await import("../../lib/assistent/wacheSatz.js"); const { wacheBefehl, mitKontoTueren, WACHE_TUER } = await import("../../modules/assistent/handelnKonto.js");
const stammdaten = { mitarbeiter: [{ id: "1", name: "Max Muster" }, { id: "2", name: "Stefan Muster" }, { id: "3", name: "Stefan Probe" }] };
beforeEach(() => { schalterLeserSetzen(() => KARTE); Object.assign(KARTE, { "josan:zwilling_eins_1223": "an", "smart.dauerauftrag_server": "ein" }); });
const lies = (s) => { const w = wacheAusSatz(s, { baustellen: ["Hanau"] }); if (w) delete w.text; return w; };

it("les phrases du bureau", () => {
  expect(lies("Sag mir, wenn ein Fahrzeug zum TÜV muss")).toEqual({ art: "tuev", suche: null, tage: 30 });
  expect(lies("Sag mir Bescheid, wenn der TÜV von B-AB 123 in 14 Tagen abläuft")).toEqual({ art: "tuev", suche: "B-AB 123", tage: 14 });
  expect(lies("Sag mir, wenn ein Nachweis abläuft")).toEqual({ art: "nachweis", suche: null, tage: 30 });
  expect(lies("Sag mir, wenn der Führerschein von Max Muster in 2 Wochen abläuft")).toMatchObject({ art: "nachweis", tage: 14 });
  expect(lies("Sag mir, wenn alle in der KW 52 bestätigt haben")).toEqual({ art: "bestaetigung", suche: null, kw: 52 });
  expect(lies("Gib Bescheid, sobald Max Muster bestätigt hat")).toEqual({ art: "bestaetigung", suche: "Max Muster", kw: null });
  expect(lies("Sag mir, wenn Warnwesten unter dem Mindestbestand sind")).toEqual({ art: "material", suche: "Warnwesten" });
  expect(lies("Sag mir, wenn Material knapp wird")).toEqual({ art: "material", suche: null });
  expect(lies("Sag mir, wenn der LN Hanau da ist")).toMatchObject({ art: "ln", baustelle: "Hanau" });
  expect(lies("Sag mir, wenn es regnet")).toEqual({ art: "sonst", fehlt: ["wache_art"] });
  expect(lies("Wann läuft der TÜV ab?")).toBeNull();
});
it("un prénom devient le nom entier ; porté par deux, il est demandé", () => {
  expect(wacheBefehl("Sag mir, wenn Max bestätigt hat", { stammdaten }).entwurf.zeilen).toEqual([["Worauf", "Bestätigung"], ["Für", "Max Muster"]]);
  expect(wacheBefehl("Sag mir, wenn Stefan bestätigt hat", { stammdaten })).toMatchObject({ auftrag: null, fehlt: ["wache_person"] });
  expect(wacheBefehl("Sag mir, wenn der Führerschein von Max abläuft", { stammdaten }).entwurf.zeilen).toContainEqual(["Für", "Max Muster"]);
});
it("le oui : la demande part au serveur ; ce qui est déjà vrai et le refus se disent", async () => {
  const rufe = []; let antwort = async () => ({ neu: true, schon: ["B-AB 123: Der TÜV läuft am 02.01.2027 ab"] }); const t = mitKontoTueren({}, { rpc: async (n, a) => { rufe.push([n, a]); return antwort(); } });
  const { args } = wacheBefehl("Sag mir, wenn ein Fahrzeug zum TÜV muss").auftrag.schritte[0]; const r = await t[WACHE_TUER](args);
  expect(rufe[0]).toEqual(["josan_dauer_lage", {}]); expect(rufe[1]).toEqual(["josan_wache_fakt_setzen", { p_id: r.id, p_art: "tuev", p_satz: "Sag mir, wenn ein Fahrzeug zum TÜV muss", p_suche: null, p_kw: null, p_tage: 30 }]); expect(r).toMatchObject({ ok: true, hinweis: "Schon jetzt: B-AB 123: Der TÜV läuft am 02.01.2027 ab" });
  antwort = async () => { const e = new Error("x"); e.code = "P0002"; throw e; }; expect((await t[WACHE_TUER](args)).refus.text).toContain("Dazu steht nichts in den Daten");
  antwort = async () => { const e = new Error("x"); e.code = "PGRST202"; throw e; }; expect((await t[WACHE_TUER](args)).refus.text).toContain("noch nicht achten");
});
