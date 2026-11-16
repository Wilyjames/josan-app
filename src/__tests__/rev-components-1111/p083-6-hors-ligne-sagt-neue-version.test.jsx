// (repris de a/parcours-083-1111, vert depuis rev-components 12 / 2052d16012) — était ROUGE VOULU : hors ligne, un écran paresseux jamais ouvert dit « Neue Version verfügbar … Die App wurde soeben aktualisiert » au lieu de dire qu'il n'y a pas de réseau — à verdir par la correction dans src/components/FaulerBildschirm.jsx:115-124 (Grenze.render)
//
// Parcours 083 (Material / Lager), 11.11.2026, bureau 1366×768 : réseau coupé, menu › Josan-Assistent (jamais ouvert
// avant) → « Neue Version verfügbar — dieser Bereich muss neu geladen werden. Die App wurde soeben aktualisiert,
// während dieses Fenster offen war. Nichts ist verloren. [Neu laden] » ; navigator.onLine === false ; aucune version
// n'a été publiée. Les chunks hachés ne sont PAS pré-cachés (public/sw.js, cf. audit2 F2) : c'est le cas réel de tout
// écran pas encore ouvert. `planeNachholen` (l.76) sait déjà attendre le réseau ; seul le TEXTE ment.
//
// Banc de RENDU : la vraie barrière `Grenze` de faul() (récupérée par l'élément que rend faul()), son état d'erreur posé
// par sa propre `getDerivedStateFromError`, rendue côté serveur.
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { faul } from "../../components/FaulerBildschirm.jsx";

const IMPORT_FEHLER = new TypeError("Failed to fetch dynamically imported module: http://app.test/assets/AssistentFrage-x.js");
const echtesNavi = Object.getOwnPropertyDescriptor(globalThis, "navigator");
const netz = (an) => Object.defineProperty(globalThis, "navigator", { value: { onLine: an }, configurable: true, writable: true });
afterEach(() => { if (echtesNavi) Object.defineProperty(globalThis, "navigator", echtesNavi); });

function grenzeText() {
  const F = faul(() => Promise.resolve({ default: () => null }), { still: true });
  let Grenze = null;
  const Spion = () => { Grenze = F({}).type; return null; };   // l'élément racine de faul() est <Grenze>
  renderToStaticMarkup(h(Spion));
  const g = new Grenze({ children: null });
  g.state = Grenze.getDerivedStateFromError(IMPORT_FEHLER);
  return renderToStaticMarkup(g.render());
}

describe("P083-6 · hors ligne, la barrière dit « pas de réseau », pas « nouvelle version »", () => {
  it("témoin : en ligne, un chunk introuvable reste « Neue Version verfügbar »", () => {
    netz(true);
    expect(grenzeText()).toMatch(/Neue Version verfügbar/);
  });
  it("hors ligne : pas de « Die App wurde soeben aktualisiert »", () => {
    netz(false);
    const t = grenzeText();
    expect(t).not.toMatch(/soeben aktualisiert/);
    expect(t).not.toMatch(/Neue Version verfügbar/);
  });
});
