// Z1 / AUTO-RES (14.12.2026) — l'exécuteur, avec un faux journal (même règles que la migration). Données inventées.
import { describe, it, expect, vi } from "vitest";
import { ressourcenAusfuehren, MAX_GESTEN_PRO_LAUF } from "../ausfuehren.js";

function journal() {
  const z = new Map();
  const rpc = vi.fn(async (name, a) => {
    if (name === "ressourcen_autopilot_1214_beanspruchen") {
      if (!z.has(a.p_schluessel)) z.set(a.p_schluessel, { id: a.p_schluessel, zustand: "wartet", faellig: a.p_stunden === 0, faellig_ab: "x" });
      return { data: z.get(a.p_schluessel) };
    }
    const r = z.get(a.p_id);
    if (r.zustand !== "wartet") return { data: { geaendert: false } };
    r.zustand = name.endsWith("ausgefuehrt") ? "ausgefuehrt" : "hinfaellig";
    return { data: { geaendert: true } };
  });
  return { rpc, z };
}
const g = (s, art = "aufgabe_anlegen", stunden = 0) => ({ schluessel: s, modul: "fuhrpark", katalog: "9c7259e6e5", stunden, profil: "fuhrpark", grund: "Automatisch: Banc", bezug: s, geste: { art } });

describe("exécuteur", () => {
  it("clé AUS : rien appelé", async () => {
    const { rpc } = journal();
    expect(await ressourcenAusfuehren([g("a")], { rpc, haende: {}, an: false })).toEqual({ lauf: "aus", ergebnisse: [] });
    expect(rpc).not.toHaveBeenCalled();
  });
  it("réserve, exécute une fois, trace « automatisch » ; rejeu = rien de plus", async () => {
    const { rpc } = journal();
    const hand = vi.fn(async () => "ok");
    const verlauf = vi.fn();
    const r1 = await ressourcenAusfuehren([g("a")], { rpc, haende: { aufgabe_anlegen: hand }, verlauf, an: true });
    expect(r1.ausgefuehrt).toBe(1);
    expect(verlauf).toHaveBeenCalledWith(expect.objectContaining({ akteur: "automatisch", aktion: "autopilot_ressourcen", grund: "Automatisch: Banc" }));
    const r2 = await ressourcenAusfuehren([g("a")], { rpc, haende: { aufgabe_anlegen: hand }, verlauf, an: true });
    expect(r2.ergebnisse[0].stand).toBe("ausgefuehrt");
    expect(hand).toHaveBeenCalledTimes(1);
    expect(verlauf).toHaveBeenCalledTimes(1);
  });
  it("Einspruch en cours : pas exécuté ; hinfällig ; sans main ; erreur isolée", async () => {
    const { rpc } = journal();
    const kaputt = vi.fn(async () => { throw new Error("x"); });
    const r = await ressourcenAusfuehren([g("w", "aufgabe_anlegen", 24), g("h", "hin"), g("o", "unbekannt"), g("k", "kaputt"), g("b")],
      { rpc, haende: { aufgabe_anlegen: async () => "ok", hin: async () => "hinfaellig", kaputt }, an: true });
    expect(r.ergebnisse.map((e) => e.stand)).toEqual(["einspruch_laeuft", "hinfaellig", "ohne_hand", "fehler", "ausgefuehrt"]);
  });
  it("plafond par passage", async () => {
    const { rpc } = journal();
    const viele = Array.from({ length: 40 }, (_, i) => g(`n${i}`));
    const r = await ressourcenAusfuehren(viele, { rpc, haende: { aufgabe_anlegen: async () => "ok" }, an: true, max: 99 });
    expect(r.ergebnisse).toHaveLength(MAX_GESTEN_PRO_LAUF);
  });
});
