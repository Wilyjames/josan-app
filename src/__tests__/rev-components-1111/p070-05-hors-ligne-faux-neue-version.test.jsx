// (repris de a/parcours-070-1111, vert depuis rev-components 12 / 2052d16012) — était ROUGE VOULU : hors ligne, un écran pas encore chargé annonce « Neue Version verfügbar … Die App wurde soeben aktualisiert » — faux, il n'y a pas de version neuve, il n'y a pas de réseau — à verdir par la correction dans src/components/FaulerBildschirm.jsx (Grenze.render, l. 112-133)
// ============================================================
//  PARCOURS 070 (Geschäftsführung · hors ligne / PWA), 11.11.2026.
//
//  JOUÉ AU NAVIGATEUR (build de prod, SW actif) : GF connectée, réseau
//  coupé, menu → Verlauf, Dokumente (le Papierkorb), Fahrzeugliste,
//  GF-Cockpit, Unterkunft, Baustellen-Postfach — tout écran jamais ouvert en
//  ligne (le Vorrat du SW ne précache que les écrans du MA,
//  scripts/lib/ma-vorrat.mjs). Console : « Failed to fetch dynamically
//  imported module ». À l'écran : « Neue Version verfügbar — dieser Bereich
//  muss neu geladen werden. Die App wurde soeben aktualisiert, während
//  dieses Fenster offen war. Nichts ist verloren. [Neu laden] ».
//  La GF croit à une mise à jour ; le bouton, hors ligne, tuait l'app
//  (P070-01).
//
//  CAUSE : `istVeralteterChunk` reconnaît le message du moteur, qui est le
//  même pour « fichier disparu après déploiement » et « pas de réseau » ;
//  le rendu de la Grenze ne regarde pas `navigator.onLine`. La branche
//  automatique (planeNachholen) le regarde déjà : elle attend `online`.
//
//  Le banc rend la VRAIE Grenze de `faul()` (sa méthode render, après
//  getDerivedStateFromError) avec un `navigator.onLine` posé.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("react", async (orig) => {
  const echt = await orig();
  const useState = (init) => [typeof init === "function" ? init() : init, () => {}];
  return { ...echt, useState, default: { ...echt, useState } };
});
const { renderToStaticMarkup } = await import("react-dom/server");
const { faul } = await import("../../components/FaulerBildschirm.jsx");

function grenzeText(onLine) {
  vi.stubGlobal("navigator", { onLine });
  const F = faul(() => Promise.reject(new Error("nie")));
  const Grenze = F({}).type;
  const g = new Grenze({ children: null });
  g.state = Grenze.getDerivedStateFromError(new TypeError("Failed to fetch dynamically imported module: https://x/assets/VerlaufView-abc.js"));
  return renderToStaticMarkup(g.render()).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
}
afterEach(() => vi.unstubAllGlobals());

describe("P070-05 · hors ligne, l'écran manquant dit « pas de réseau », pas « nouvelle version »", () => {
  it("navigator.onLine === false : aucune annonce de mise à jour", () => {
    const t = grenzeText(false);
    expect(t).not.toMatch(/Neue Version|soeben aktualisiert/);
    expect(t).toMatch(/Netz/);
  });
  it("en ligne : inchangé — le fichier disparu se dit « Neue Version verfügbar »", () => {
    expect(grenzeText(true)).toMatch(/Neue Version verfügbar/);
  });
});
