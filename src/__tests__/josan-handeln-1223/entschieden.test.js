// S2-HANDELN : un ordre exécuté par Josan, et son retour, entrent dans ENTSCHIEDEN. Monde inventé.
import { describe, it, expect, vi } from "vitest";
import { auftragAusfuehren, rueckgaengigAusfuehren } from "../../lib/assistent/auftragLauf.js";
import { josanWahlen } from "../../lib/assistent/auftragWahl.js";
import { entschiedenKarten } from "../../modules/planspielFassung/josan/gedaechtnis.js";

const J = Date.parse("2031-01-02T10:00:00Z"); const akteur = { name: "Ada Probe", rolle: "Einsatzleitung" };
const auf = (stufe = "ausfuehren", portes = ["aufgabeAnlegen"]) => ({ id: "x", titel: "Aufgabe zuweisen", stufe, schritte: portes.map((porte) => ({ porte, args: {}, text: porte })) });
const lauf = async (opt = {}, a = auf(), tueren = {}) => {
  const log = []; let n = 0;
  const T = { aufgabeAnlegen: async () => ({ id: 1 }), aufgabeWeg: async () => ({ ok: true }), gehZu: async () => true, ...tueren, logEreignis: async (e) => { log.push({ ...e, id: `v${n}`, ts: new Date(J - 36e5 + n++ * 6e4).toISOString() }); } };
  const l = await auftragAusfuehren(a, { akteur, tueren: T, speicher: null, frage: "Gib Bo Muster die Aufgabe Geheim", ...opt });
  return { log, l, zurueck: () => rueckgaengigAusfuehren(l, { tueren: T, akteur, ...opt }) };
};
const wahl = (log) => josanWahlen(log, { jetzt: J });

describe("un ordre de Josan est une décision", () => {
  it("exécuté : une ligne, qui a dit oui, jamais la phrase", async () => {
    const { log } = await lauf({ wahl: true }); const w = wahl(log);
    expect(w).toHaveLength(1); expect(w[0]).toMatchObject({ art: "josan", titel: "Mit Josan: Aufgabe zuweisen", von: "Einsatzleitung", stand: "ausgeführt", zurueck: null });
    expect(JSON.stringify(w)).not.toMatch(/Geheim|Muster/);
  });
  it("repris : la même décision, zurückgenommen", async () => {
    const r = await lauf({ wahl: true }); await r.zurueck(); const w = wahl(r.log);
    expect(w).toHaveLength(1); expect(w[0].zurueck).toEqual({ um: r.log[1].ts, grund: null });
    expect(entschiedenKarten({ wahlen: w })[0].pastille).toBe("zurückgenommen"); expect(wahl([...r.log].reverse())).toEqual(w);
  });
  it("le retour refusé n'écrit rien : la décision tient", async () => {
    const r = await lauf({ wahl: true }, auf(), { aufgabeWeg: async () => { throw new Error("jemand arbeitet daran"); } }); await r.zurueck();
    expect(r.log).toHaveLength(1); expect(wahl(r.log)[0]).toMatchObject({ stand: "ausgeführt", zurueck: null });
  });
  it("manqué ou à moitié : dit tel quel", async () => {
    const kaputt = { aufgabeFrist: async () => { throw new Error("nein"); } };
    expect(wahl((await lauf({ wahl: true }, auf("ausfuehren", ["aufgabeFrist"]), kaputt)).log)[0].stand).toBe("ging nicht");
    expect(wahl((await lauf({ wahl: true }, auf("ausfuehren", ["aufgabeAnlegen", "aufgabeFrist"]), kaputt)).log)[0].stand).toBe("nur teilweise ausgeführt");
  });
  it("ouvrir un écran n'est pas une décision ; pas lu reste null ; au-delà de 14 jours, dehors", async () => {
    const { log } = await lauf({ wahl: true }, auf("zeigen", ["gehZu"])); expect(log).toHaveLength(1); expect(wahl(log)).toEqual([]);
    expect(wahl(null)).toBe(null); const alt = (await lauf({ wahl: true })).log.map((e) => ({ ...e, ts: "2030-12-01T10:00:00Z" })); expect(wahl(alt)).toEqual([]);
  });
  it("AUS : la ligne d'hier au caractère près, aucun retour écrit, rien dans ENTSCHIEDEN", async () => {
    const r = await lauf(); await r.zurueck(); expect(r.log).toHaveLength(1);
    expect(r.log[0].details).toEqual({ titel: "Aufgabe zuweisen", schritte: [{ porte: "aufgabeAnlegen", stand: "durch" }] }); expect(wahl(r.log)).toEqual([]);
  });
  it("le Teil demande ces actions au Verlauf et les rend", async () => {
    const { log } = await lauf({ wahl: true }); const gefragt = []; vi.resetModules();
    vi.doMock("../../lib/storage.js", async (o) => ({ ...(await o()), sGet: async (k, d) => d })); vi.doMock("../../lib/leseFehler.js", async (o) => ({ ...(await o()), leseFehlerFuer: () => false }));
    vi.doMock("../../lib/verlaufGanzAus.js", () => ({ verlaufGanzAus: () => false })); vi.doMock("../../lib/verlaufTabelle.js", async (o) => ({ ...(await o()), tabelleGezielt: async (q) => { gefragt.push(...q.aktionen); return { eintraege: log, abgeschnitten: false }; } }));
    const { teil } = await import("../../modules/planspielFassung/direkt/teile/entschieden.js"); const { kontextNeu } = await import("../../modules/planspielFassung/direkt/kontext.js");
    const E = (await teil.rechne(kontextNeu({ jetzt: J, profil: "chefin", sb: { rpc: async () => ({ data: [] }) } }))).ENTSCHIEDEN;
    expect(gefragt).toEqual(expect.arrayContaining(["assistent_anfrage_gesendet", "assistent_auftrag_zurueckgenommen"])); expect(E.wahlen.map((x) => x.titel)).toEqual(["Mit Josan: Aufgabe zuweisen"]);
  });
});
