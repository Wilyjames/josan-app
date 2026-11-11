// ============================================================
//  REV-COMPONENTS 8 (11.11.2026) — « ERNEUT LADEN » LAISSAIT FILER SA PANNE.
//
//  `LeseFehlerHinweis.erneut` n'avait qu'un `finally` : un `onErneut` (ou
//  `quelleNeuLaden`) qui JETTE — hors ligne, serveur muet — partait en
//  « unhandled rejection » depuis le clic. Le bouton se rallume, le texte
//  « Konnte nicht geladen werden » reste : c'est la bonne vérité, mais le
//  rejet ne doit pas s'échapper.
// ============================================================
import process from "node:process";
import { it, expect, vi } from "vitest";

vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useState: (v) => [typeof v === "function" ? v() : v, () => {}] };
});
vi.mock("../../lib/leseFehlerHook.js", () => ({ useLeseFehler: () => true, quelleNeuLaden: async () => { throw new Error("offline"); } }));

const finde = (el, typ) => {
  if (!el || typeof el !== "object") return null;
  if (el.type === typ) return el;
  for (const c of [].concat((el.props && el.props.children) || [])) { const r = finde(c, typ); if (r) return r; }
  return null;
};

it("une relecture qui jette ne s'échappe pas du clic", async () => {
  const { LeseFehlerHinweis } = await import("../../components/LeseFehler.jsx");
  const unbehandelt = [];
  const h = (e) => unbehandelt.push(e);
  process.on("unhandledRejection", h);
  const knopf = finde(LeseFehlerHinweis({ quelle: "state:x" }), "button");
  knopf.props.onClick();
  await new Promise((r) => setTimeout(r, 10));
  process.off("unhandledRejection", h);
  expect(unbehandelt).toEqual([]);
});
