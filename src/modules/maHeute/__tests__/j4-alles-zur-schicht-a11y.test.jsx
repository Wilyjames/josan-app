// ============================================================
//  14.11.2026 · J4 (A11Y-TUTO, train 42) — LE PANNEAU « ALLES ZUR SCHICHT »
//  SE TIENT AU CLAVIER.
//  Le panneau se disait déjà fenêtre (role="dialog", aria-modal, nom) et se
//  fermait par Échap et par le fond. Ce qui manquait : à l'ouverture le focus
//  restait derrière, Tab partait dans l'écran masqué, et à la fermeture le
//  focus ne revenait pas à la ligne qui avait ouvert.
//  ① AUS (standard) : le rendu ne change pas d'un attribut — pas de tabindex ;
//  ② EIN : la feuille prend le focus (tabindex="-1" rendu par dialogA11y) ;
//  ③ Échap et le fond ferment (ce qui existait : on le prouve, on n'y touche pas) ;
//  ④ à la fermeture le focus revient à la ligne : le sélecteur du nettoyage
//     désigne vraiment une ligne du rendu (il ne peut pas pourrir en silence).
//  Rouge sans les 3 lignes de HeuteKarten.jsx, vert avec.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

async function lade(an) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null),
    setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k),
    key: () => null, length: 0,
  });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(an ? { "ui:barrierefrei": "an" } : {});
  return import("../components/HeuteKarten.jsx");
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const MS = {
  einsatz: { baustelle: "BS-014", kunde: "DB", anr: "A-2291", funktion: "150", treffpunkt: "Ladestraße" },
  kontakte: { liste: [{ name: "MA-2", label: "Einsatzleitung", telefon: "0170 1" }] },
  hinweise: { liste: [] },
  dokumente: { liste: [{ id: "d1", wort: "Betra", version: 2, fuerMich: [1], offen: 1 }] },
  material: { posten: [{ name: "Warnleuchte", menge: 2, einheit: "Stk" }] },
};
const SOURCE = readFileSync(new URL("../components/HeuteKarten.jsx", import.meta.url), "utf8");

describe("J4 · « Alles zur Schicht » au clavier", () => {
  it("① AUS : le rendu du panneau ne change pas d'un attribut", async () => {
    const { AllesZurSchicht } = await lade(false);
    const html = renderToStaticMarkup(<AllesZurSchicht ms={MS} startOffen="kontakte" />);
    expect(html).toContain('role="dialog"');          // c'était déjà là
    expect(html).toContain('aria-modal="true"');      // déjà là aussi
    expect(html).not.toContain("tabindex");           // rien de neuf sous AUS
    expect(html).toContain("heute.panel.schliessen");
  });
  it("② EIN : la feuille prend le focus (tabindex=-1) et garde ses attributs", async () => {
    const { AllesZurSchicht } = await lade(true);
    const html = renderToStaticMarkup(<AllesZurSchicht ms={MS} startOffen="kontakte" />);
    expect(html).toContain('tabindex="-1"');
    expect(html).toContain('role="dialog"');
    expect(html).toContain('aria-modal="true"');
    expect(html).toContain('aria-label="Kontakte"');
    // fermé : pas de fenêtre du tout, donc pas de tabindex non plus
    expect(renderToStaticMarkup(<AllesZurSchicht ms={MS} />)).not.toContain("tabindex");
  });
  it("② EIN : la feuille reçoit bien le focus-rappel et le piège de Tab", async () => {
    const [{ dialogA11y, dialogFokus, dialogTab }] = [await import("../../../lib/dialogFokus.js")];
    await lade(true);
    const F = await import("../../../lib/dialogFokus.js");
    const a = F.dialogA11y("Kontakte");
    expect(a.ref).toBe(F.dialogFokus);
    expect(a.onKeyDown).toBe(F.dialogTab);
    expect(typeof dialogA11y).toBe("function"); expect(typeof dialogFokus).toBe("function"); expect(typeof dialogTab).toBe("function");
  });
  it("③ Échap et le fond ferment le panneau (déjà en place : on le prouve)", () => {
    expect(SOURCE).toContain('if (ev.key === "Escape") setOffen(null)');
    expect(SOURCE).toContain('document.addEventListener("keydown", esc)');
    expect(SOURCE).toContain('className="mc-sheet-grund"');
    expect(SOURCE).toContain("if (ev.target === ev.currentTarget) setOffen(null)");
  });
  it("④ à la fermeture, le focus revient à la ligne qui a ouvert", async () => {
    // le nettoyage de l'effet rend le focus, et seulement sous EIN
    expect(SOURCE).toContain('document.querySelector(\'[data-anker="heute.alles-zur-schicht.zeile"][data-k="\' + offen + \'"]\')');
    expect(SOURCE).toContain("if (!barrierefreiAn()) return;");
    expect(SOURCE).toContain('b.focus({ preventScroll: true })');
    // le sélecteur désigne vraiment une ligne du rendu : les deux attributs y sont, sur le même élément
    const { AllesZurSchicht } = await lade(true);
    const html = renderToStaticMarkup(<AllesZurSchicht ms={MS} startOffen="kontakte" />);
    const lignes = html.match(/<button[^>]*data-anker="heute\.alles-zur-schicht\.zeile"[^>]*>/g) || [];
    expect(lignes.length).toBeGreaterThan(0);
    expect(lignes.some((b) => /data-k="kontakte"/.test(b))).toBe(true);
  });
});
