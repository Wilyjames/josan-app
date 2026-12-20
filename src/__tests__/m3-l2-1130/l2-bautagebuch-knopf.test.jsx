// ============================================================
//  M3 · LOT L2 (30.11.2026) · C13 — le bouton Bautagebuch de Heute dit le refus et arme le rejeu.
//   ① un jour refusé au rejeu : le bouton le dit (« Vom Server abgelehnt ») sans rouvrir la feuille
//   ② un jour en attente de réseau : ⏳ ; un AUTRE jour refusé ne marque pas celui-ci
//   ③ monter le bouton renvoie le brouillon resté sur l'appareil (avant : seulement à l'ouverture de la feuille)
//   ④ témoin : AUS, viewAs, non-Sakra — rien n'est rendu, rien ne part
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, default: R, useEffect: (f) => { globalThis.__l2Effekte?.push(f); } };
});

function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m };
}
const SCHICHT = { weekTag: "KW49-L2", block: 0, tag: 1, baustelle: "Baustelle Probe", binSakra: true, funktion: "SAKRA", team: [] };
const K = "KW49-L2|0|1";
let R, client, ls;

beforeEach(async () => {
  ls = stubLocalStorage();
  vi.stubGlobal("localStorage", ls);
  vi.stubGlobal("window", { addEventListener: vi.fn() });
  vi.stubGlobal("navigator", { onLine: true });
  globalThis.__l2Effekte = [];
  vi.resetModules();
  R = await import("../../modules/bautagebuch/repository.js");
  client = { rufe: [], rpc: async (name, args) => { client.rufe.push({ name, args }); return { data: { id: "e-1", neue_behinderungen: [] }, error: null }; } };
  R._bancClientSetzen(client);
  R._wacheZuruecksetzen();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); delete globalThis.__l2Effekte; });

const knopf = async () => (await import("../../modules/bautagebuch/components/BautagebuchKnopf.jsx")).default;

describe("M3 L2 · C13 — le bouton Bautagebuch", () => {
  it("① un jour refusé au rejeu : le bouton le dit, sans rouvrir la feuille", async () => {
    ls.setItem(R.ABGELEHNT_LAGER, JSON.stringify([{ schluessel: K, grund: "Keine Schicht", eintrag: { leistung: "x" }, ts: "t", konto: null }]));
    const Knopf = await knopf();
    const h = renderToStaticMarkup(<Knopf schicht={SCHICHT} an={true} />);
    expect(h).toContain("Bautagebuch");
    expect(h).toContain("Vom Server abgelehnt");
    expect(h).toContain('data-stand="abgelehnt"');
  });

  it("② en attente de réseau : ⏳ ; un AUTRE jour refusé ne marque pas celui-ci", async () => {
    ls.setItem(R.AUSSTEHEND_LAGER, JSON.stringify([{ id: "id-1", ...SCHICHT, eintrag: { leistung: "x" }, ts: "t", konto: null }]));
    ls.setItem(R.ABGELEHNT_LAGER, JSON.stringify([{ schluessel: "KW49-L2|0|4", grund: "x", eintrag: {}, ts: "t", konto: null }]));
    const Knopf = await knopf();
    const h = renderToStaticMarkup(<Knopf schicht={SCHICHT} an={true} />);
    expect(h).toContain('data-stand="wartet"');
    expect(h).toContain("⏳");
    expect(h).not.toContain("Vom Server abgelehnt");
  });

  it("③ monter le bouton renvoie le brouillon resté sur l'appareil", async () => {
    ls.setItem(R.AUSSTEHEND_LAGER, JSON.stringify([{ id: "id-1", ...SCHICHT, eintrag: { wetter: "Regen", leistung: "Gleis gestopft", behinderungen: [], maengel: [], fotos: [], personal: [] }, ts: "t", konto: null }]));
    const Knopf = await knopf();
    renderToStaticMarkup(<Knopf schicht={SCHICHT} an={true} />);
    for (const f of globalThis.__l2Effekte) f();
    for (let i = 0; i < 6; i++) await Promise.resolve();
    expect(client.rufe.map((x) => x.name)).toEqual(["bautagebuch_schreiben"]);
    expect(R.ausstehend()).toEqual([]);
  });

  it("④ témoin : AUS, viewAs, non-Sakra — rien n'est rendu, rien ne part", async () => {
    ls.setItem(R.AUSSTEHEND_LAGER, JSON.stringify([{ id: "id-1", ...SCHICHT, eintrag: { leistung: "x" }, ts: "t", konto: null }]));
    const Knopf = await knopf();
    expect(renderToStaticMarkup(<Knopf schicht={SCHICHT} an={false} />)).toBe("");
    expect(renderToStaticMarkup(<Knopf schicht={SCHICHT} an={true} nurLesen />)).toBe("");
    expect(renderToStaticMarkup(<Knopf schicht={{ ...SCHICHT, binSakra: false }} an={true} />)).toBe("");
    for (const f of globalThis.__l2Effekte) f();
    for (let i = 0; i < 6; i++) await Promise.resolve();
    expect(client.rufe).toEqual([]);
  });
});
