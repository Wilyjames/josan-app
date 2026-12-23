// P7-LOHN · 23.12.2026 — une lecture TOMBÉE (500) n'est ni « rien à retenir » ni « aucune Klärung ». Monde inventé.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, ladeStorage } from "../../../__tests__/h2/_fusion-welt.js";

let W, faul, B, L, SF, FP, AS, LF;
const MONAT = "2026-11", res = { rows: [{ name: "Anna Test", maId: "a", brutto: 2000, rows: [], count: 1 }, { name: "Bert Test", maId: "b", brutto: 1000, rows: [], count: 1 }] };
const kandidaten = [{ name: "Anna Test", mitarbeiterId: "a" }, { name: "Bert Test", mitarbeiterId: "b" }];
const e500 = () => Object.assign(new Error("Internal"), { status: 500 });
beforeEach(async () => {
  W = welt(); const P = platte(); faul = new Set();
  const get = W.teamSpeicher.get; W.teamSpeicher.get = async (k, ...a) => { if (faul.has(k)) throw e500(); return get(k, ...a); };
  await ladeStorage(W, P);
  vi.doMock("../../notifications/repository.js", async (o) => ({ ...(await o()), notificationsRepository: { sende: async () => {}, sendeAlle: async () => {}, zurueckziehen: async () => {}, zurueckziehenAlle: async () => {} } }));
  vi.doMock("../../../lib/verlauf.js", async (o) => ({ ...(await o()), logEreignis: async () => {} }));
  B = await import("../../../data/backendFlag.js");
  B._readFromFuerBank({ "lohn:sperre_failclosed": "an", "fuhrpark:bussgeld_abzug": "an" });
  L = await import("../repository.js"); SF = await import("../sammelfreigabe.js"); FP = await import("../fuhrparkAbzug.js"); AS = await import("../abzugSperre.js"); LF = await import("../../../lib/leseFehler.js");
  W.legeAn("app:stammdaten", { mitarbeiter: [] }); W.legeAn("state:monatsabschluss", {}); W.legeAn("state:lohnfreigabe", {});
  W.legeAn("state:lohnklaerung", [{ id: "k1", nummer: "K-2026-11-001", name: "Anna Test", monat: MONAT, status: "Klärung erforderlich", grund: "x", createdAt: "2026-11-20" }]);
  W.legeAn("state:lohnabzug_fuhrpark", { entscheidungen: [{ id: "f1", status: "bestaetigt", maId: "a", maName: "Anna Test", betrag: 100, monat: MONAT, grund: "erfunden" }] });
}, 60000);
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const frei = (id, name) => L.lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: id, name, drole: "lohn", akteur: "L", lohnRes: res });

describe("P7 · Export, Abschluss et Freigabe attendent une vraie lecture", () => {
  it("① la retenue Fuhrpark illisible rend [] sans erreur — le verrou, lui, se ferme et nomme la source ; relue, il s'ouvre", async () => {
    faul.add("state:lohnabzug_fuhrpark");
    expect(await FP.fuhrparkAbzugRepository.bestaetigte()).toEqual([]);   // témoin : la panne ressemble à « rien »
    const abzug = AS.abzugSperreVon([{ isError: false, isLoading: false }]);
    expect(abzug).toBe(null);   // témoin : la garde d'hier ne voit rien
    expect(AS.lohnSperreVon({ abzug, leseFehler: LF.leseFehlerFuer(AS.LOHN_QUELLEN) })).toMatchObject({ art: "fehler", detail: "state:lohnabzug_fuhrpark" });
    faul.clear(); expect((await FP.fuhrparkAbzugRepository.bestaetigte()).length).toBe(1);
    expect(AS.lohnSperreVon({ abzug, leseFehler: LF.leseFehlerFuer(AS.LOHN_QUELLEN) })).toBe(null);
  });
  it("② la chaîne AZK tombée ferme aussi CSV, PDF, Excel et Abschluss (le Brutto la porte partout)", () => {
    expect(AS.lohnSperreVon({ azk: { art: "fehler", text: "x", detail: "azk" } })).toMatchObject({ art: "fehler", text: AS.GRUNDLAGE_SPERRE_FEHLER });
    expect(AS.lohnSperreVon({ azk: { art: "laedt" } })).toMatchObject({ art: "laedt" });
    expect(AS.lohnSperreVon({})).toBe(null);
  });
  it("③ Freigabe à l'unité : la Klärung ouverte refuse ; illisible, elle refuse aussi et le dit", async () => {
    await expect(frei("a", "Anna Test")).rejects.toThrow(/Klärung/);
    faul.add("state:lohnklaerung");
    await expect(frei("b", "Bert Test")).rejects.toThrow(/nicht lesbar/);
    expect(W.wert("state:lohnfreigabe")).toEqual({});
    faul.clear();
    await expect(frei("b", "Bert Test")).resolves.toMatchObject({ status: "freigegeben" });   // témoin : Bert n'a aucun cas
  });
  it("④ Sammel-Freigabe : Klärung illisible → rien n'est écrit", async () => {
    faul.add("state:lohnklaerung");
    await expect(SF.lohnSammelRepository.sammelFreigeben({ monat: MONAT, kandidaten, drole: "lohn", akteur: "L", lohnRes: res })).rejects.toThrow(/nicht lesbar/);
    expect(W.wert("state:lohnfreigabe")).toEqual({});
  });
  it("⑤ « voraussichtliche Auszahlung » part de la Summe du tableau (déjà retenu + VMA), puis ôte ce qui est ouvert", async () => {
    const { lohnSimulation } = await import("../pruefassistent.js");
    const zeilen = [{ brutto: 2400, kraftstoffAbzugOffen: 30 }];
    expect(lohnSimulation({ zeilen, auszahlungBisher: 2250 }).auszahlung).toBe(2220);
    expect(lohnSimulation({ zeilen }).auszahlung).toBe(2370);   // sans la Summe : comme avant
  });
  it("⑥ Lohn-Postfach : « Öffnen » porte le mois annoncé", async () => {
    const { monateQuelle } = await import("../lohnPostfach.js");
    const q = monateQuelle({}, "2026-12-10"); const zeilen = q.eintraege || q.zeilen || q.liste || q.posten || Object.values(q).find(Array.isArray);
    expect(zeilen.map((z) => z.geste.monat)).toEqual(zeilen.map((z) => z.zeitraum));
    expect(zeilen.length).toBe(3);
  });
});
