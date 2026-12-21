// BANC (rouge sur la prod 145305cc56, vert avec le correctif P005-05) : au bureau (1366×768), Échap ferme le formulaire Urlaub (AntragModal) mais PAS la
// Krankmeldung, le Gespräch, le Sonstiger Antrag ni le Vorschuss (MaC2Antrag) — à verdir par la correction
// dans src/modules/ma-einreichen/MaC2Antrag.jsx:31 (aucun écouteur `keydown`).
// ============================================================
//  PARCOURS 005 (11.11.2026) — Mitarbeiter, bureau 1366×768, Anträge / Abwesenheit.
//
//  GESTE JOUÉ : Team › Anträge & Belege › Urlaub & Abwesenheit, Échap → la feuille se ferme
//  (App.jsx AntragModal, « 2c (recette APRÈS-A) : la feuille se ferme à Échap »). Même geste sur
//  Krankmeldung → la feuille reste ouverte ; il faut viser la croix. MaC2Antrag se dit pourtant
//  « monté à la place de AntragModal (même ligne, même repli, mêmes props) ».
//
//  LE BANC JOUE LE COMPOSANT : les crochets de React sont remplacés par un petit moteur qui
//  enregistre les effets ; le banc rend MaC2Antrag, exécute ses effets, puis envoie un vrai
//  événement `keydown` « Escape » sur window et document. (Pas de DOM dans ce dépôt : ni jsdom ni
//  testing-library — même contrainte que les bancs voisins.) Un composant témoin qui porte l'écouteur
//  d'AntragModal prouve que le moteur sait voir la fermeture.
//
//  CORRECTION PROPOSÉE (domaine ma-einreichen), après la ligne 31 :
//    useEffect(() => { if (typeof window === "undefined") return undefined;
//      const esc = (e) => { if (e.key === "Escape" || e.key === "Esc") onClose && onClose(); };
//      window.addEventListener("keydown", esc); return () => window.removeEventListener("keydown", esc); }, [onClose]);
//  (placé AVANT le `if (!Sicht) return null;` : un crochet ne suit jamais un retour anticipé).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const effekte = [];
vi.mock("react", async (orig) => {
  const echt = await orig();
  const useState = (v) => [typeof v === "function" ? v() : v, () => {}];
  const useRef = (v) => ({ current: v });
  const useEffect = (fn) => { effekte.push(fn); };
  return { ...echt, default: { ...echt, useState, useRef, useEffect }, useState, useRef, useEffect };
});

const { default: MaC2Antrag } = await import("../../modules/ma-einreichen/MaC2Antrag.jsx");
const { useEffect } = await import("react");

let aufraeumen = [];
function montieren(Komp, props) {
  effekte.length = 0;
  Komp(props);
  for (const fn of effekte.splice(0)) { const r = fn(); if (typeof r === "function") aufraeumen.push(r); }
}
function escape() {
  for (const ziel of [globalThis.window, globalThis.document]) {
    const e = new Event("keydown"); Object.defineProperty(e, "key", { value: "Escape" });
    ziel.dispatchEvent(e);
  }
}

let altWindow, altDocument;
beforeEach(() => {
  altWindow = globalThis.window; altDocument = globalThis.document;
  globalThis.window = new EventTarget();
  globalThis.document = Object.assign(new EventTarget(), { getElementById: () => null });
  aufraeumen = [];
});
afterEach(() => { for (const f of aufraeumen) f(); globalThis.window = altWindow; globalThis.document = altDocument; });

/** Le témoin : l'écouteur d'AntragModal (App.jsx), tel quel. */
function MitEscape({ onClose }) {
  useEffect(() => { const esc = (e) => { if (e.key === "Escape" || e.key === "Esc") onClose && onClose(); }; window.addEventListener("keydown", esc); return () => window.removeEventListener("keydown", esc); }, [onClose]);
  return null;
}

describe("P005-05 · Échap ferme aussi les formulaires C2 (Krank, Gespräch, Sonstige, Vorschuss)", () => {
  it("témoin (vert) : le moteur voit la fermeture d'un composant qui écoute Échap (règle d'AntragModal)", () => {
    const onClose = vi.fn();
    montieren(MitEscape, { onClose });
    escape();
    expect(onClose).toHaveBeenCalled();
  });
  for (const typ of ["krank", "gespraech", "sonstige", "vorschuss"]) {
    it(`${typ} : Échap appelle onClose`, () => {
      const onClose = vi.fn();
      montieren(MaC2Antrag, { typ, onClose, onSubmit: () => {} });
      escape();
      expect(onClose).toHaveBeenCalled();
    });
  }
});
