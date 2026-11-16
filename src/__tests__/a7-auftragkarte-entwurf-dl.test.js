// ============================================================
//  A7 (défaut ancien, train 39) — le bloc « Entwurf » de la carte de commande
//  (AuftragKarte, « Entwurf — so nicht möglich ») rend un <dl> libellé / valeur
//  qu'AUCUNE règle de la feuille ne vise : le navigateur lui donne son retrait
//  par défaut (40 px sur dd), libellé et valeur sur deux lignes — « liste brute »
//  (passe écran nav37, visuel-38). Une liste sans règle ne casse rien : elle a
//  l'air oubliée.
//  ROUGE AVANT : ni `.jab dl`, ni `.jab dt`, ni `.jab dd` dans le CSS.
//  VERT APRÈS : la carte nomme sa liste (grille libellé · valeur, sans retrait).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AuftragKarte from "../modules/assistent/components/AuftragKarte.jsx";
import { css } from "../styles.js";
import { REFONTE_ASSISTENZ_CSS } from "../styles/refonte/assistenz.js";

const FEUILLE = css + "\n" + REFONTE_ASSISTENZ_CSS;
const befehl = {
  titel: "Erinnerung",
  auftrag: { id: "erinnern", vorschau: ["Eine Nachricht geht an niemanden."] },
  pruefungen: [{ art: "empfaenger", stand: "rot", text: "Empfänger unbekannt: niemand bekäme die Nachricht." }],
  wartetAufJa: true,
  blockiert: true,
  entwurf: { art: "nachricht", zeilen: [["Betreff", "Erinnere Probe an den Leistungsnachweis"], ["Empfänger", "—"]] },
  fehlt: [],
};
const html = renderToStaticMarkup(createElement(AuftragKarte, { befehl }));
/** Une règle dont un sélecteur finit par `.jab <tag>` (avec ou sans parent devant). */
const regelFuer = (tag) => new RegExp(`\\.jab\\s+${tag}(?![\\w-])[^{}]*\\{`).test(FEUILLE);

describe("A7 · le Entwurf de la carte de commande a un style", () => {
  it("le bloc Entwurf est bien rendu, avec sa liste libellé · valeur", () => {
    expect(html).toContain('data-anker="assistent.befehl.entwurf"');
    expect(html).toContain("Entwurf — so nicht möglich");
    expect(html).toMatch(/<dl>[\s\S]*<dt>Betreff<\/dt><dd>/);
  });
  it("dl, dt et dd de la carte ont chacun une règle (pas le retrait du navigateur)", () => {
    expect(regelFuer("dl"), ".jab dl").toBe(true);
    expect(regelFuer("dt"), ".jab dt").toBe(true);
    expect(regelFuer("dd"), ".jab dd").toBe(true);
  });
  it("la valeur ne garde pas le retrait de 40 px : dd remis à zéro", () => {
    const m = FEUILLE.match(/\.jab\s+dd(?![\w-])[^{}]*\{([^}]*)\}/);
    expect(m && m[1]).toMatch(/margin(-left|-inline-start)?:\s*0/);
  });
});
