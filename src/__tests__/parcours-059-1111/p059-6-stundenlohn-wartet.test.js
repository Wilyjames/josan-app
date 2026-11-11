// ============================================================
//  P059-6 (parcours 059, 11.11.2026) — PARTIE MODULE, verte : la saisie d'un
//  Stundenlohn reste visible tant que son écriture court, et sans réseau le
//  champ dit « ⏳ wird gesendet ».
//
//  Mesuré au téléphone (390×844, réseau coupé) : Grundlohn 16 → « 15,5 », Tab —
//  le champ revenait aussitôt à « 16 » pendant toute la coupure, rien ne disait
//  « wartet » ; au retour du réseau 15,5 était bien écrit. Cause :
//  `stundenlohnAlteTabelle` attend `lesen()` (Konditionen + Abschlüsse, au
//  réseau) AVANT d'écrire, et le champ contrôlé reprend la valeur du magasin.
//
//  Ce banc joue le VRAI `stundenlohnAlteTabelle` (portes du réseau doublées et
//  tenues en attente) et rend le vrai `StundenlohnFeld`. Il prouve aussi que la
//  porte des mois clos n'est pas contournée : `basis()` n'est jamais appelé
//  avant la fin de `lesen()`.
//  Le branchement dans App.jsx (fermé au lot) est prouvé par le banc rouge
//  voisin `p059-6-stundenlohn-wartet-app.rouge.test.js`. Données fabriquées.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const netz = { konditionen: null };
const warten = () => { let los, ab; const p = new Promise((a, b) => { los = a; ab = b; }); return { p, los, ab }; };
const fragen = vi.fn(async () => true);
vi.mock("../../modules/lohn/repository.js", () => ({ lohnRepository: { konditionen: () => netz.konditionen.p, konditionenSetzen: vi.fn() } }));
vi.mock("../../modules/abschluss/repository.js", () => ({ abschlussRepository: { list: async () => ({}) } }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: async (_k, d) => d }));
vi.mock("../../lib/frage.js", () => ({ frage: (a) => fragen(a) }));

const { stundenlohnAlteTabelle, stundenlohnWartend, stundenlohnWartendAbo } = await import("../../modules/lohn/stundenlohnTabelle.js");
const { default: StundenlohnFeld } = await import("../../modules/lohn/stundenlohnFeld.js");

const MA = "p059-ma";
const feld = (value, f = "std") => renderToStaticMarkup(createElement(StundenlohnFeld, { maId: MA, feld: f, value, className: "inp cell lohn" }));

beforeEach(() => { netz.konditionen = warten(); fragen.mockClear(); });
afterEach(() => { vi.unstubAllGlobals(); });

describe("P059-6 · la saisie d'un Stundenlohn ne disparaît plus pendant la coupure", () => {
  it("sans réseau : le champ garde « 15,5 » et dit « ⏳ wird gesendet » ; rien n'est écrit avant la lecture ; au retour, écrit une fois et la marque tombe", async () => {
    vi.stubGlobal("navigator", { onLine: false });
    const basis = vi.fn(async () => {});
    const gemeldet = vi.fn(); const ab = stundenlohnWartendAbo(gemeldet);
    expect(feld(16)).toContain('value="16"');
    const lauf = stundenlohnAlteTabelle({ maId: MA, feld: "std", wert: "15.5", basis });
    // — pendant la coupure —
    expect(stundenlohnWartend(MA, "std")).toEqual({ wert: "15.5", ohneNetz: true });
    expect(gemeldet, "l'écran est prévenu tout de suite").toHaveBeenCalledTimes(1);
    const html = feld(16);
    expect(html, "la saisie reste visible").toContain('value="15,5"');
    expect(html).toContain("⏳ wird gesendet");
    expect(html).toContain('data-testid="stundenlohn-wartet"');
    expect(feld(21, "SA W"), "un autre champ de la même ligne ne bouge pas").not.toContain("wird gesendet");
    await new Promise((r) => setTimeout(r, 20));
    expect(basis, "la porte des mois clos n'est pas contournée : rien n'est écrit avant `lesen()`").not.toHaveBeenCalled();
    // — le réseau revient —
    netz.konditionen.los([]);
    expect(await lauf).toEqual({ weg: "stammdaten" });
    expect(basis).toHaveBeenCalledTimes(1);
    expect(stundenlohnWartend(MA, "std")).toBeUndefined();
    expect(gemeldet).toHaveBeenCalledTimes(2);
    const danach = feld(15.5);
    expect(danach).toContain('value="15,5"');
    expect(danach).not.toContain("wird gesendet");
    ab();
  });

  it("avec réseau : la saisie tient le temps de l'écriture, sans le mot d'attente", async () => {
    vi.stubGlobal("navigator", { onLine: true });
    const lauf = stundenlohnAlteTabelle({ maId: MA, feld: "std", wert: "17", basis: async () => {} });
    expect(stundenlohnWartend(MA, "std")).toEqual({ wert: "17", ohneNetz: false });
    const html = feld(16);
    expect(html).toContain('value="17"');
    expect(html).not.toContain("wird gesendet");
    netz.konditionen.los([]);
    await lauf;
    expect(stundenlohnWartend(MA, "std")).toBeUndefined();
  });

  it("refusé (lecture tombée) : la marque tombe AVANT la boîte, le champ redit le magasin, le refus est montré", async () => {
    vi.stubGlobal("navigator", { onLine: false });
    const basis = vi.fn(async () => {});
    let beiFrage = "nie";
    fragen.mockImplementationOnce(async () => { beiFrage = stundenlohnWartend(MA, "std"); return true; });
    const lauf = stundenlohnAlteTabelle({ maId: MA, feld: "std", wert: "15.5", basis });
    netz.konditionen.ab(new Error("Konditionen nicht lesbar"));
    expect(await lauf).toBeNull();
    expect(fragen).toHaveBeenCalledTimes(1);
    expect(fragen.mock.calls[0][0].titel).toBe("Stundenlohn nicht gespeichert");
    expect(beiFrage, "pendant la boîte, plus de marque").toBeUndefined();
    expect(basis).not.toHaveBeenCalled();
    expect(feld(16)).toContain('value="16"');
  });

  it("deux saisies du même champ : la plus récente garde sa marque quand la première finit", async () => {
    vi.stubGlobal("navigator", { onLine: false });
    const erste = netz.konditionen;
    const l1 = stundenlohnAlteTabelle({ maId: MA, feld: "std", wert: "15.5", basis: async () => {} });
    await new Promise((r) => setTimeout(r, 20));   // la première a pris sa lecture
    netz.konditionen = warten();
    const l2 = stundenlohnAlteTabelle({ maId: MA, feld: "std", wert: "15.75", basis: async () => {} });
    await new Promise((r) => setTimeout(r, 20));
    erste.los([]); await l1;
    expect(stundenlohnWartend(MA, "std")).toEqual({ wert: "15.75", ohneNetz: true });
    netz.konditionen.los([]); await l2;
    expect(stundenlohnWartend(MA, "std")).toBeUndefined();
  });

  it("un Zusatz par Mitarbeiter a sa propre marque (clé « zusatz:CODE » de setMaZusatz)", async () => {
    vi.stubGlobal("navigator", { onLine: false });
    const lauf = stundenlohnAlteTabelle({ maId: MA, feld: "zusatz:SA", wert: "1.5", basis: async () => {} });
    expect(feld("", "zusatz:SA")).toContain("⏳ wird gesendet");
    expect(feld(16, "std")).not.toContain("wird gesendet");
    netz.konditionen.los([]); await lauf;
  });
});
