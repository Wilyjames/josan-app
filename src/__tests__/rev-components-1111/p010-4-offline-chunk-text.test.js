// (repris de a/parcours-010-1111, vert avec rev-components 12 / 2052d16012) — était ROUGE VOULU : hors ligne, un écran pas encore sur l'appareil (chunk absent du cache du SW) affiche « Neue
// Version verfügbar — dieser Bereich muss neu geladen werden. Die App wurde soeben aktualisiert, während dieses
// Fenster offen war. » — faux : il n'y a pas de nouvelle version, il n'y a pas de réseau — à verdir par la
// correction dans src/components/FaulerBildschirm.jsx (Grenze#render, l.112-128).
//
// PARCOURS 010 (Mitarbeiter · hors ligne / PWA), 11.11.2026. Joué dans l'app locale (build de prod, SW autorisé,
// monde PGlite, 390×844) : PREMIER lancement de la PWA, connexion, 15 s, réseau coupé, nouvel onglet → l'app ne
// monte pas et l'écran entier dit « Neue Version verfügbar … Die App wurde soeben aktualisiert » avec « Neu
// laden » (sonde : pwa-offline-neuer-tab.schirm.mjs --erstbesuch). `planeNachholen` sait déjà attendre le
// réseau (l.76-80) ; seul le TEXTE ignore `navigator.onLine`.
// Attendu hors ligne : dire « Kein Netz » (cet écran n'est pas encore sur l'appareil, il se charge dès le retour
// du réseau) — jamais « nouvelle version ». Témoin vert : EN LIGNE, le texte « Neue Version » reste.
// Banc de COMPORTEMENT : le vrai `faul()` rend sa vraie Grenze, qui reçoit l'erreur réelle d'un import
// dynamique échoué ; on lit ce qu'elle affiche.
import { describe, it, expect, vi, afterEach } from "vitest";

vi.mock("react", async (orig) => {
  const R = await orig();
  const useState = (init) => [typeof init === "function" ? init() : init, () => {}];
  return { ...R, useState, default: { ...R.default, useState } };
});
vi.mock("../../i18n.js", async (orig) => ({ ...(await orig()), tt: (s) => s }));
const { faul } = await import("../../components/FaulerBildschirm.jsx");

const FEHLER = new TypeError("Failed to fetch dynamically imported module: http://bank.staging.localhost/assets/MaPlan-Xy12.js");
function anzeige() {
  const F = faul(() => Promise.reject(FEHLER));
  const grenze = F({});
  const G = grenze.type;
  const g = new G(grenze.props);
  g.state = G.getDerivedStateFromError(FEHLER);
  const tx = (el) => (el == null || typeof el === "boolean" ? "" : typeof el === "string" || typeof el === "number" ? String(el)
    : Array.isArray(el) ? el.map(tx).join(" ") : el.props ? tx(el.props.children) : "");
  return tx(g.render());
}
afterEach(() => vi.unstubAllGlobals());

describe("Parcours 010 · hors ligne, un écran absent du cache ne se dit pas « nouvelle version »", () => {
  it("navigator.onLine = false : pas de « Neue Version », pas de « soeben aktualisiert » ; le mot « Netz » (aujourd'hui : faux texte)", () => {
    vi.stubGlobal("navigator", { onLine: false });
    const t = anzeige();
    expect(t).not.toMatch(/Neue Version|soeben aktualisiert/);
    expect(t).toMatch(/Netz/);
  });
  it("témoin vert : EN LIGNE, un chunk périmé dit toujours « Neue Version verfügbar »", () => {
    vi.stubGlobal("navigator", { onLine: true });
    expect(anzeige()).toMatch(/Neue Version verfügbar/);
  });
});
