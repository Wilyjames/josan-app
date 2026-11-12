// ============================================================
//  03.09.2026 — NACHSPIEL (rejeu) · « Le Werksreset se croit dans le réel : sa
//  garde lit le drapeau SERVEUR, ses écritures suivent le drapeau LOCAL »
//  (demo/global.js `werksReset`).
//
//  POURQUOI CE BANC EXISTE. Le 02-03.09 le cas a été écarté à la LECTURE :
//  « DiagnoseView grise le bouton tant que `istGlobalDemo()` est vrai ». le propriétaire
//  n'accepte plus un verdict rendu à la lecture. On ne relit donc pas l'écran :
//  on MET LES DEUX DRAPEAUX EN DÉSACCORD à la main (local levé, serveur baissé —
//  c'est l'état exact que le scénario décrit) et ON APPELLE `werksReset`. Puis
//  on demande au magasin ce qui a été vidé, et où.
//
//  CE QUE LE REJEU MESURE :
//   ① le désaccord des drapeaux EXISTE (la mécanique du scénario est réelle) ;
//   ② `werksReset` appelé dans cet état écrit bien dans le monde `demo:` — le
//     réel n'est PAS remis à zéro, et le journal ne peut donc pas mentir sur un
//     effacement qui n'a pas eu lieu dans le réel ;
//   ③ la porte de l'app est fermée par le MÊME drapeau que celui auquel
//     obéissent les écritures (le LOCAL) : sans divergence, pas de chemin ;
//   ④ le geste normal (les deux drapeaux baissés) vide bien le réel.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo, istGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { werksReset, GLOBAL_DEMO_KEY } from "../global.js";

const JSX = readFileSync(
  new URL("../../diagnose/components/DiagnoseView.jsx", import.meta.url), "utf8");

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setGlobalDemo(false);
});

describe("NACHSPIEL demo — les deux drapeaux mis en désaccord, puis on appuie", () => {
  it("① le désaccord est RÉEL : le drapeau local se lève sans que le serveur bouge", async () => {
    await sSet(GLOBAL_DEMO_KEY, { aktiv: false });
    setGlobalDemo(true);
    expect(istGlobalDemo(), "la page se croit en démo").toBe(true);
    const serveur = await sGet(GLOBAL_DEMO_KEY, null);
    expect(serveur && serveur.aktiv, "le serveur, lui, dit non").toBe(false);
    setGlobalDemo(false);
  });

  it("② dans cet état, le Werksreset n'atteint PAS le monde réel", async () => {
    await sSet(GLOBAL_DEMO_KEY, { aktiv: false });
    // Une saisie d'exploitation dans le RÉEL, avant tout.
    await sSet("state:antraege", { antraege: [{ id: "a1", typ: "urlaub" }] });
    const echtVorher = await sGet("state:antraege", null);
    expect(echtVorher.antraege.length, "le réel porte bien la saisie").toBe(1);

    // Le désaccord exact du scénario : local levé, serveur baissé.
    setGlobalDemo(true);
    try {
      await werksReset("Administrator", "master");
    } finally {
      setGlobalDemo(false);
    }

    const echtNachher = await sGet("state:antraege", null);
    expect(echtNachher && echtNachher.antraege && echtNachher.antraege.length,
      "le RÉEL est intact — les écritures sont parties dans le monde demo:")
      .toBe(1);
    expect(MEM["demo:state:antraege"],
      "et c'est bien la copie demo: qui a été vidée").toBeDefined();
  });

  it("③ la porte de l'app est fermée par le MÊME drapeau que les écritures", () => {
    // Le composant n'est pas rendu (le dépôt n'a ni jsdom ni testing-library) :
    // on lit la source, comme le font n°302, n°307 et Q22.
    expect(JSX).toMatch(/const\s+demoAn\s*=\s*istGlobalDemo\(\)/);
    expect(JSX, "le bouton du reset est grisé par ce même drapeau LOCAL")
      .toMatch(/disabled=\{busy6\s*\|\|\s*demoAn/);
  });

  it("④ les deux drapeaux baissés : le geste normal vide bien le réel", async () => {
    await sSet(GLOBAL_DEMO_KEY, { aktiv: false });
    await sSet("state:antraege", { antraege: [{ id: "a1", typ: "urlaub" }] });
    await werksReset("Administrator", "master");
    const nach = await sGet("state:antraege", null);
    expect((nach && nach.antraege) || [], "les saisies d'exploitation sont parties")
      .toEqual([]);
  });

  it("la garde de rôle et celle du drapeau SERVEUR tiennent toutes les deux", async () => {
    await sSet(GLOBAL_DEMO_KEY, { aktiv: false });
    await expect(werksReset("Nicht-Master", "einsatzleiter")).rejects.toThrow(/Master/);
    await sSet(GLOBAL_DEMO_KEY, { aktiv: true, ts: "2026-09-03T10:00:00.000Z" });
    await expect(werksReset("Administrator", "master")).rejects.toThrow(/Demo/);
  });
});
