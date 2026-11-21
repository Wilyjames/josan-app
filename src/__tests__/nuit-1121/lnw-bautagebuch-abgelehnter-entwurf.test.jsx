// ============================================================
//  NUIT 1121 · M8.lnw — BAUTAGEBUCH : LE BROUILLON REFUSÉ REVIENT AU FORMULAIRE.
//
//  Circuit : le Sakra écrit sa journée hors ligne (HeuteHeld → BautagebuchKnopf →
//  BautagebuchEintrag) ; à la reconnexion le serveur la REFUSE ; le magasin local
//  « abgelehnt » garde l'entrée entière. Constat (base 3858760959) : la feuille
//  rouverte dit « Vom Server abgelehnt: … » au-dessus d'un formulaire VIDE, et
//  « Verstanden » efface le seul exemplaire de ce qu'il avait écrit.
//   ① clé AN : la feuille rouverte porte son texte (ROUGE sur la base) ;
//   ② témoin, clé AUS : aujourd'hui — le motif, le formulaire vide ;
//   ③ la règle pure : un autre lieu, une entrée sans texte, la clé AUS → rien.
//  Rendu statique, comme t48-bautagebuch-client. Données inventées.
// ============================================================
import "../_ln-abgleich-aus.js";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
const TUNNEL = () => new TypeError("Failed to fetch");
const SCHICHT = { weekTag: "KW46-N21", block: 0, tag: 2, baustelle: "Bahnhof Probe", binSakra: true, funktion: "SAKRA",
  team: [{ name: "Ben Bauer", funktion: "BUE" }], dd: new Date(2026, 10, 11) };
const ME = { id: "n21-sakra", name: "Anna Arndt" };
const EINTRAG = { wetter: "Regen", temperatur: 7.5, leistung: "Gleis 4 km 12,3 bis 12,8 gestopft",
  behinderungen: [], maengel: [{ id: "m1", text: "Schwelle 12,41 gerissen" }], fotos: [], personal: [{ name: "Anna Arndt", funktion: "SAKRA" }] };
const KLE = "bautagebuch:abgelehnt_entwurf_1121";

let R, F, Blatt;
async function refusAuRejeu() {
  const c = { netz: false, fehler: null };
  c.rpc = async () => { if (!c.netz) throw TUNNEL(); if (c.fehler) return { data: null, error: c.fehler }; return { data: null, error: null }; };
  R._bancClientSetzen(c);
  const r = await R.bautagebuchRepository.speichern({ id: "00000000-0000-4000-8000-00000000n021".replace("n", "0"), ...{ weekTag: SCHICHT.weekTag, block: 0, tag: 2 }, eintrag: EINTRAG });
  expect(r).toEqual({ gespeichert: false, wartet: true });
  c.netz = true; c.fehler = { message: "Nur der Sakra dieser Schicht darf das Bautagebuch schreiben" };
  expect(await R.bautagebuchRepository.ausstehendeSenden()).toEqual({ gesendet: 0, abgelehnt: 1, offen: 0 });
}
const blatt = () => renderToStaticMarkup(<Blatt schicht={SCHICHT} me={ME} onClose={() => {}} />);

beforeEach(async () => {
  vi.stubGlobal("localStorage", stubLocalStorage());
  vi.resetModules();
  R = await import("../../modules/bautagebuch/repository.js");
  F = await import("../../data/backendFlag.js");
  Blatt = (await import("../../modules/bautagebuch/components/BautagebuchEintrag.jsx")).default;
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("Bautagebuch · le brouillon refusé", () => {
  it("① clé AN : la feuille rouverte porte ce qu'il avait écrit, sous le motif du refus", async () => {
    F._readFromFuerBank({ [KLE]: "an" });
    await refusAuRejeu();
    const html = blatt();
    expect(html).toContain("Vom Server abgelehnt");
    expect(html).toContain("Sakra dieser Schicht");
    expect(html, "son texte est rendu").toContain("Gleis 4 km 12,3 bis 12,8 gestopft");
    expect(html).toContain("Schwelle 12,41 gerissen");
  });

  it("② témoin, clé AUS : aujourd'hui — le motif, et le formulaire vide", async () => {
    F._readFromFuerBank({});
    await refusAuRejeu();
    const html = blatt();
    expect(html).toContain("Vom Server abgelehnt");
    expect(html).not.toContain("Gleis 4 km 12,3 bis 12,8 gestopft");
    expect(html).not.toContain("Schwelle 12,41 gerissen");
  });

  it("③ la règle : le lieu exact, une entrée qui porte son texte, la clé AN — sinon rien", async () => {
    const { abgelehnterEntwurf } = await import("../../modules/bautagebuch/abgelehntEntwurf.js");
    const liste = [{ schluessel: "A|0|1", grund: "x", eintrag: EINTRAG }, { schluessel: "A|0|2", grund: "x" }];
    F._readFromFuerBank({ [KLE]: "an" });
    expect(abgelehnterEntwurf(liste, "A|0|1")).toBe(liste[0]);
    expect(abgelehnterEntwurf(liste, "A|0|2")).toBeNull();
    expect(abgelehnterEntwurf(liste, "A|1|1")).toBeNull();
    expect(abgelehnterEntwurf(null, "A|0|1")).toBeNull();
    F._readFromFuerBank({});
    expect(abgelehnterEntwurf(liste, "A|0|1")).toBeNull();
  });
});
