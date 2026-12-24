// A5 · 24.12.2026 — deux personnes sur le même mois, serveur en panne pendant le geste, mois clos entre-temps. Monde inventé.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { welt, platte, ladeStorage } from "../../../__tests__/h2/_fusion-welt.js";
import { betraegeGeaendert, freigabenGeaendert, geaendertText } from "../lohnStandGeaendert.js";

let W, kaputt, S, SF, L, WA, glocken;
const MONAT = "2026-11", K = "state:lohnfreigabe";
const res = { rows: [{ name: "Anna Test", maId: "a", brutto: 640, rows: [], count: 1 }, { name: "Bert Test", maId: "b", brutto: 1000, rows: [], count: 1 }] };
const kandidaten = [{ name: "Anna Test", mitarbeiterId: "a" }, { name: "Bert Test", mitarbeiterId: "b" }];
beforeEach(async () => {
  W = welt(); const P = platte(); kaputt = false; glocken = [];
  for (const f of ["set", "setIfVersion"]) { const alt = W.teamSpeicher[f]; if (alt) W.teamSpeicher[f] = async (k, ...a) => { if (kaputt && k === K) throw Object.assign(new Error("Störung"), { status: 503 }); return alt(k, ...a); }; }
  S = await ladeStorage(W, P);
  vi.doMock("../../notifications/repository.js", async (o) => ({ ...(await o()), notificationsRepository: { sende: async (n) => { glocken.push(n.id); }, sendeAlle: async (l) => { glocken.push(...l.map((n) => n.id)); }, zurueckziehen: async () => {}, zurueckziehenAlle: async () => {} } }));
  vi.doMock("../../../lib/verlauf.js", async (o) => ({ ...(await o()), logEreignis: async () => {} }));
  L = await import("../repository.js"); SF = await import("../sammelfreigabe.js"); WA = await import("../freigabeWartet.js");
  W.legeAn("app:stammdaten", { mitarbeiter: [] }); W.legeAn("state:monatsabschluss", {}); W.legeAn(K, {}); W.legeAn("state:lohnklaerung", []);
}, 60000);
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const alle = () => SF.lohnSammelRepository.sammelFreigeben({ monat: MONAT, kandidaten, drole: "lohn", akteur: "L", lohnRes: res });

describe("A5 · la Freigabe en file n'est pas une Freigabe", () => {
  it("témoin : serveur là → écrit, rien n'attend", async () => {
    const r = await alle(); expect(r.freigegeben.length).toBe(2); expect(r.wartet).toBeUndefined(); expect(WA.freigabeWartetStand()).toBe(""); expect(Object.keys(W.wert(K)).length).toBe(2); expect(glocken.length).toBe(2);
  });
  it("serveur en panne : la porte dit « wartet », les deux lignes sont nommées ; la file vidée, plus rien n'attend", async () => {
    kaputt = true; const r = await alle();
    expect(W.wert(K)).toEqual({}); expect(r.wartet).toBe(true);
    expect(WA.freigabeWartetStand().split("\n")).toEqual([L.freigabeSchluessel(MONAT, "a"), L.freigabeSchluessel(MONAT, "b")].sort());
    expect(glocken, "personne ne lit « Lohn freigegeben » avant le serveur").toEqual([]); expect(WA.freigabeAbgelehnt()).toBe(false);
    kaputt = false; await S.ausstandSenden(); expect(Object.keys(W.wert(K)).length).toBe(2); expect(WA.freigabeWartetStand()).toBe("");
    await vi.waitFor(() => expect(glocken.length).toBe(2)); WA.freigabeWartetStand(); await new Promise((r) => setTimeout(r, 30)); expect(glocken.length, "une seule fois").toBe(2);
  });
  it("une Freigabe jamais arrivée ne sonne pas", async () => {
    kaputt = true; await alle(); kaputt = false; await S.ausstandSenden(); W.legeAn(K, {}); await WA.freigabeGlockenNachholen(); expect(glocken).toEqual([]);
  });
  it("à l'unité : même mot", async () => {
    kaputt = true; const r = await L.lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: "a", name: "Anna Test", drole: "lohn", akteur: "L", lohnRes: res });
    expect(r.wartet).toBe(true); expect(WA.freigabeWartetStand()).toBe(L.freigabeSchluessel(MONAT, "a")); expect(glocken).toEqual([]);
  });
  it("la deuxième personne : 0 écrit, et la porte dit combien étaient déjà libérés", async () => { await alle(); const r = await alle(); expect(r.freigegeben).toEqual([]); expect(r.schon.length).toBe(2); });
});
describe("A5 · ce qui a changé pendant la question", () => {
  const id = (A) => A.maId, a = { maId: "a", name: "Anna", brutto: 640, auszahlung: 640 }, b = { maId: "b", name: "Bert", brutto: 10, auszahlung: 10 };
  it("un montant qui bouge, une retenue qui arrive, une ligne qui disparaît ; un tri autre n'est rien", () => {
    expect(betraegeGeaendert([a, b], [b, { ...a }], id)).toEqual([]);
    expect(betraegeGeaendert([a, b], [{ ...a, brutto: 256, auszahlung: 256 }, b], id)).toEqual([{ name: "Anna", id: "a", alt: 640, neu: 256 }]);
    expect(betraegeGeaendert([a], [{ ...a, auszahlung: 540 }], id)).toMatchObject([{ neu: 540 }]);
    expect(geaendertText(betraegeGeaendert([a], [], id), (x) => `${x} €`)).toBe("Anna: 640 € → keine Zeile mehr");
  });
  it("une Freigabe reprise par quelqu'un d'autre est nommée", () => { expect(freigabenGeaendert([a, b], () => true, (A) => A.maId === "b")).toEqual(["Anna"]); });
  it("l'écran : les cinq fichiers relisent avant de sortir ; la file ne sort pas ; la ligne le dit", () => {
    const t = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");
    for (const [f, vor] of [["csv", "const auswahl = freigabeAuswahl("], ["datev", "const inhalt = csvDatev("], ["gesamt", "const auswahl = freigabeAuswahl("], ["pdf", "const A0 = freigabeAuswahl("], ["excel", "const A0 = freigabeAuswahl("]]) {
      const i = t.indexOf(`const ${f} = async () => {`), j = t.indexOf(vor, i); expect(t.slice(i, j), f).toContain("if (!(await standNochGleich())) return;");
    }
    expect(t).toContain("!freigabeInSchlange(freigabeSchluessel(mk, maIdVon(name, A))) && istFreigegeben(freigaben, mk, maIdVon(name, A), A)"); expect(t).toContain('data-testid="lohn-freigabe-schlange"');
  });
});
