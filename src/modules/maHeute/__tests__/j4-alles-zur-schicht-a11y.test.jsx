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
//  ④ à la fermeture le focus revient au bouton, par sheetOeffnen (P104, réutilisé).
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
  //  14.11, P104 (M3.ma-b) demandait LA MEME chose que J4 par un autre chemin :
  //  sheetOeffnen (src/modules/ma-design/sheetFokus.js), deja prouve par
  //  src/__tests__/mod-rev-ma-design-1111/sheet-fokus.test.js. Doublon regle en
  //  gardant la REUTILISATION (une seule ecoute d'Echap pour la vie de la feuille,
  //  focus sur « Schliessen », focus rendu a l'element d'avant) ET l'interrupteur :
  //  sous AUS l'Echap d'aujourd'hui, mot pour mot.
  it("④ à la fermeture, le focus revient au bouton : EIN passe par sheetOeffnen", async () => {
    expect(SOURCE).toContain('if (barrierefreiAn()) return sheetOeffnen({ doc: document, zuRef, knopf: xRef.current });');
    expect(SOURCE).toContain('import { sheetOeffnen } from "../../ma-design/sheetFokus.js"');
    expect(SOURCE).toContain('zuRef.current = () => setOffen(null)');
    expect(SOURCE).toContain('data-anker="heute.panel.schliessen" ref={xRef}');
    // AUS : l'ecoute d'Echap d'aujourd'hui est toujours la, intacte
    expect(SOURCE).toContain('const esc = (ev) => { if (ev.key === "Escape") setOffen(null); }; document.addEventListener("keydown", esc); return () => document.removeEventListener("keydown", esc);');
    // le bouton « Schliessen » porte vraiment la reference dans le rendu
    const { AllesZurSchicht } = await lade(true);
    const html = renderToStaticMarkup(<AllesZurSchicht ms={MS} startOffen="kontakte" />);
    expect(html).toContain("heute.panel.schliessen");
    const lignes = html.match(/<button[^>]*data-anker="heute\.alles-zur-schicht\.zeile"[^>]*>/g) || [];
    expect(lignes.some((b) => /data-k="kontakte"/.test(b))).toBe(true);
  });
  it("④ sheetOeffnen fait bien le travail : Échap ferme, le focus va au bouton et revient", async () => {
    const { sheetOeffnen } = await import("../../ma-design/sheetFokus.js");
    const avant = { focus() { doc.activeElement = avant; } };
    const knopf = { focus() { doc.activeElement = knopf; } };
    const ecoutes = {};
    const doc = { activeElement: avant, contains: () => true,
      addEventListener: (t, f) => { ecoutes[t] = f; }, removeEventListener: (t) => { delete ecoutes[t]; } };
    let ferme = 0;
    const zu = sheetOeffnen({ doc, zuRef: { current: () => { ferme++; } }, knopf });
    expect(doc.activeElement).toBe(knopf);          // a l'ouverture : « Schliessen »
    ecoutes.keydown({ key: "Escape" });
    expect(ferme).toBe(1);                           // Echap ferme
    zu();
    expect(doc.activeElement).toBe(avant);           // a la fermeture : l'element d'avant
    expect(ecoutes.keydown).toBeUndefined();         // une seule ecoute, retiree
  });
});
