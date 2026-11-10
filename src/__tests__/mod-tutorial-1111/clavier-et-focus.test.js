// ============================================================
//  mod-tutorial-1111 · F4 — LE LECTEUR ET LA LISTE PRENNENT LE FOCUS, ÉCHAP LES QUITTE.
//
//  MESURÉ le 11.11.2026 (vite + Playwright, 360 × 740) : à l'ouverture du
//  lecteur d'un chapitre comme de la liste des chapitres, `document.activeElement`
//  restait BODY (derrière le voile) et Échap ne faisait rien. Après correction :
//  le focus est sur « Weiter » à chaque étape, sur « Zur Übersicht » à la fin,
//  sur le ✕ de la liste ; Échap quitte le chapitre et ferme la liste.
// ============================================================
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { escapeVerlaesst, fokusAuf } from "../../modules/tutorial/tasten.js";

const taste = (key, tag = "BUTTON", mehr = {}) => ({ key, target: { tagName: tag, ...mehr } });

describe("F4 · Échap quitte, sauf quand la touche appartient à l'écran", () => {
  it("Échap depuis la carte (un bouton, le corps) : on quitte", () => {
    expect(escapeVerlaesst(taste("Escape"))).toBe(true);
    expect(escapeVerlaesst(taste("Esc", "DIV"))).toBe(true);
    expect(escapeVerlaesst({ key: "Escape", target: null })).toBe(true);
  });
  it("une autre touche ne quitte jamais", () => {
    for (const k of ["Enter", " ", "ArrowRight", "Tab", "e"]) expect(escapeVerlaesst(taste(k)), k).toBe(false);
    expect(escapeVerlaesst(null)).toBe(false);
  });
  it("pendant « Ich probiere es », Échap reste à l'écran que la personne manipule", () => {
    expect(escapeVerlaesst(taste("Escape"), { probiert: true })).toBe(false);
  });
  it("depuis un champ (saisie, liste, zone éditable), Échap ne quitte pas", () => {
    for (const tag of ["INPUT", "TEXTAREA", "SELECT"]) expect(escapeVerlaesst(taste("Escape", tag)), tag).toBe(false);
    expect(escapeVerlaesst(taste("Escape", "DIV", { isContentEditable: true }))).toBe(false);
  });
});

describe("F4 · le focus se donne sans faire défiler, et ne casse rien", () => {
  it("l'élément reçoit le focus avec preventScroll", () => {
    const appels = [];
    expect(fokusAuf({ focus: (o) => appels.push(o) })).toBe(true);
    expect(appels).toEqual([{ preventScroll: true }]);
  });
  it("rien à focaliser, ou un élément qui jette : faux, sans exception", () => {
    expect(fokusAuf(null)).toBe(false);
    expect(fokusAuf({})).toBe(false);
    expect(fokusAuf({ focus: () => { throw new Error("detached"); } })).toBe(false);
  });
});

describe("F4 · les deux écrans passent par ces gestes", () => {
  const lire = (f) => fs.readFileSync(path.resolve(process.cwd(), "src/modules/tutorial", f), "utf8");
  it("le lecteur : focus au montage de chaque étape, Échap sur ses trois cartes, jamais d'écouteur de clavier sur le document", () => {
    const q = lire("TutorialSpieler.jsx");
    expect(q).toContain("useEffect(() => { fokusAuf(hauptRef.current); }, []);");
    expect((q.match(/onKeyDown=\{beiTaste\}/g) || []).length).toBe(3);
    expect((q.match(/ref=\{hauptRef\}/g) || []).length).toBe(3);
    expect(q).toMatch(/escapeVerlaesst\(e, \{ probiert: modus === "probiert" \}\)/);
    expect(q).not.toMatch(/addEventListener\("keydown"/);
  });
  it("la liste des chapitres : le ✕ prend le focus à l'ouverture, Échap la ferme", () => {
    const q = lire("TutorialStart.jsx");
    expect(q).toContain("ref={fokusBeimOeffnen} onClick={onSchliessen}");
    expect(q).toMatch(/onKeyDown=\{\(e\) => \{ if \(escapeVerlaesst\(e\) && typeof onSchliessen === "function"\)/);
  });
});
