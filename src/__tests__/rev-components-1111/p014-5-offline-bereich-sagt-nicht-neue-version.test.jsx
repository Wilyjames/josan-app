// (repris de a/parcours-014-1111, vert depuis rev-components 12) : hors ligne, un écran pas encore téléchargé (ici Material-QR, chunk
// MaterialVerfolgung — les chunks hachés ne sont pas pré-cachés, public/sw.js) affiche
// « Neue Version verfügbar … Die App wurde soeben aktualisiert … Nichts ist verloren »
// alors qu'aucune version n'est sortie : la cause est la coupure réseau. Le bouton
// « Neu laden » proposé hors ligne mène à la page d'erreur du navigateur.
// — à verdir par la correction dans src/components/FaulerBildschirm.jsx (Grenze.render, l.111-130) :
//   si `navigator.onLine === false`, dire la coupure (« Keine Verbindung — dieser Bereich wird
//   geladen, sobald das Netz zurück ist. ») au lieu de la nouvelle version ; le rattrapage
//   automatique au retour du réseau existe déjà (planeNachholen, l.83-87).
//
// Parcours 014 (Teamleiter · Material), 11.11.2026 : app construite, monde de banc local,
// 390×844, réseau coupé puis Material-QR ouvert.
import { describe, it, expect, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { faul } from "../../components/FaulerBildschirm.jsx";

/** La barrière (`Grenze`) n'est pas exportée : on la lit sur l'élément que rend `faul()`. */
function grenzeKlasse() {
  let typ = null;
  const F = faul(() => new Promise(() => {}));
  const Fang = () => { typ = F({}).type; return null; };
  renderToStaticMarkup(createElement(Fang));
  return typ;
}
function anzeigeNachFehler(fehler) {
  const Grenze = grenzeKlasse();
  const g = new Grenze({ children: null });
  g.state = { fehler };
  return renderToStaticMarkup(g.render()).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
}
const CHUNK = new Error("Failed to fetch dynamically imported module: http://bank.staging.localhost/assets/MaterialVerfolgung-x.js");

afterEach(() => vi.unstubAllGlobals());

describe("Parcours 014 · ein Bereich, der offline nicht laden kann", () => {
  it("témoin EN LIGNE : un chunk disparu après un déploiement annonce la nouvelle version", () => {
    vi.stubGlobal("navigator", { onLine: true });
    expect(anzeigeNachFehler(CHUNK)).toContain("Neue Version verfügbar");
  });
  it("HORS LIGNE : le message ne prétend pas qu'une nouvelle version est sortie", () => {
    vi.stubGlobal("navigator", { onLine: false });
    const text = anzeigeNachFehler(CHUNK);
    expect(text).not.toContain("soeben aktualisiert");
    expect(text).not.toContain("Neue Version verfügbar");
  });
  it("HORS LIGNE : le message nomme la coupure du réseau", () => {
    vi.stubGlobal("navigator", { onLine: false });
    expect(anzeigeNachFehler(CHUNK)).toMatch(/Verbindung|offline|Netz/i);
  });
});

describe("P014-5 · hors ligne, pas de « Neu laden » vers la page d'erreur du navigateur", () => {
  it("le bouton n'est offert qu'en ligne", () => {
    vi.stubGlobal("navigator", { onLine: false });
    expect(anzeigeNachFehler(CHUNK)).not.toContain("Neu laden");
    expect(anzeigeNachFehler(CHUNK)).toContain("Keine Verbindung — dieser Bereich wird geladen, sobald das Netz zurück ist.");
    vi.stubGlobal("navigator", { onLine: true });
    expect(anzeigeNachFehler(CHUNK)).toContain("Neu laden");
  });
});
