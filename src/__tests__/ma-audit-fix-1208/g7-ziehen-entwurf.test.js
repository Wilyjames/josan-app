// ============================================================
//  ma-audit-fix-1208 · G7 — TIRER POUR ACTUALISER (pwa/ziehenZumAktualisieren.js) RECHARGEAIT PAR-DESSUS UN TRAVAIL.
//  La garde ne lisait que `eingabeLaeuft() || eingabeImDom(d)` : un champ en focus. Une photo en cours de choix
//  (la caméra ouverte depuis un <input type=file>), ou un texte tapé puis quitté, ne retenait rien — le glissé
//  rechargeait la page et le brouillon était perdu. La mise à jour à l'ouverture, elle, les lit déjà :
//  `saisieLaeuftIrgendwo(d, { ohneHand: true })` (neue-version.js). Attendu : la même garde ici.
//  ROUGE sur c7856fce90, VERT après correctif. Fenêtre simulée.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { ziehenZumAktualisierenInstallieren } from "../../modules/pwa/ziehenZumAktualisieren.js";
import { aktivitaetBewachen, aktivitaetVergessen } from "../../modules/pwa/neue-version.js";

function fenster() {
  const h = {};
  const on = (ev, f) => { (h[ev] = h[ev] || []).push(f); };
  const body = { appendChild: () => {} };
  const document = { scrollingElement: { scrollTop: 0 }, body, activeElement: null, addEventListener: () => {}, querySelectorAll: () => [],
    createElement: () => ({ setAttribute() {}, style: {}, remove() {} }) };
  const w = { navigator: { standalone: true, onLine: true }, document, addEventListener: on, removeEventListener: () => {}, matchMedia: () => ({ matches: false }),
    feuern: (ev, e) => (h[ev] || []).forEach((f) => f(e)) };
  return w;
}
const ziehen = (w) => {
  const ziel = { nodeType: 1, scrollTop: 0, parentElement: null };
  w.feuern("touchstart", { touches: [{ clientY: 10, clientX: 0 }], target: ziel });
  w.feuern("touchmove", { touches: [{ clientY: 130, clientX: 0 }], target: ziel });
  w.feuern("touchend", {});
};
let ab = null;
afterEach(() => { if (ab) ab(); ab = null; aktivitaetVergessen(); });

describe("G7 — le glissé ne recharge pas pendant un choix de photo", () => {
  it("sans saisie : il recharge (comportement voulu)", () => {
    const w = fenster(); const neuladen = vi.fn();
    ab = ziehenZumAktualisierenInstallieren({ w, neuladen });
    ziehen(w);
    expect(neuladen).toHaveBeenCalledTimes(1);
  });
  it("retour de la caméra (photo choisie, formulaire pas encore envoyé) puis texte tapé : rien ne part", () => {
    const w = fenster(); const neuladen = vi.fn();
    aktivitaetBewachen(w);
    const datei = { tagName: "INPUT", type: "file" };
    w.feuern("click", { target: datei }); w.feuern("change", { target: datei });
    ab = ziehenZumAktualisierenInstallieren({ w, neuladen });
    ziehen(w);
    expect(neuladen).not.toHaveBeenCalled();
    aktivitaetVergessen();
    w.feuern("input", { target: { tagName: "TEXTAREA", value: "Gerüst fehlt an Achse 4", isConnected: true }, isTrusted: true });
    ziehen(w);
    expect(neuladen).not.toHaveBeenCalled();
  });
});

describe("CONFORT 4 (clé ma:audit_fix_1208) — les mots de la pastille", () => {
  it("passent par tt() sous la clé seulement ; AUS : le mot d'hier (aucun dictionnaire, allemand seul)", () => {
    const src = readFileSync(new URL("../../modules/pwa/ziehenZumAktualisieren.js", import.meta.url), "utf8");
    expect(src).toMatch(/const wort = \(s\) => \(typeof tt === "function" && typeof auditFix1208An === "function" && auditFix1208An\(\) \? tt\(s\) : s\);/);
  });
});
