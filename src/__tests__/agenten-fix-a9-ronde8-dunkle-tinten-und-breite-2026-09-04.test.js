// ============================================================
//  04.09.2026 (07 h), session — COULOIR A, RONDE 8 : quatre sieges de style.
//
//  K-1923 (R01) : l ecran Lohn-Monat bascule en theme SOMBRE lisait « • »
//  en #8A5119 sur #1B222D = 2,49:1 et « ✓ » en #3E7A4C = 3,12:1 — la palette
//  C est UNIQUE pour les deux themes, et la reparation claire de K-1902
//  (l encre relevee) avait AGGRAVE le sombre. Le Chip des themes (App.jsx)
//  portait ses encres EN LIGNE : aucun jeton sombre ne pouvait le rattraper.
//  K-1927 (R17) : la croix du panneau de la cloche faisait 26 px de large.
//  K-1926 (R16) : « ✎ » 41 px et « × » 25 px dans les Mitteilungen.
//  K-1924 (R07) : le « · » de la matrice Dokumente faisait 32 px de large.
//  La loi globale du pouce (ronde 5) tenait la HAUTEUR, pas la LARGEUR.
//
//  Ce banc epingle les sieges ; la preuve a l ecran est la sonde du couloir A
//  (a9-r01-lohn-monat-themen, a9-r07, a9-r16, a9-r17), rejouee a la ronde 9.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const lire = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const styles = lire("src/styles.js");
const app = lire("src/legacy/App.jsx");

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const lum = (hex) => {
  const [r, g, b] = rgb(hex).map((c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const kontrast = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };

describe("K-1923 · le theme sombre a ses jetons pour l ambre et le vert", () => {
  it("les deux regles sombres existent, et gagnent sur une encre posee en ligne", () => {
    expect(styles).toMatch(/\[data-theme=dark\] \.wchip\.amber\{background:#2E2213;color:#D9A05B!important\}/);
    expect(styles).toMatch(/\[data-theme=dark\] \.wchip\.green\{background:#1E3524;color:#8FD19E!important\}/);
  });
  it("les encres sombres passent 4,5:1 sur leur fond ET sur le fond sombre de la page (#1B222D)", () => {
    expect(kontrast("#D9A05B", "#2E2213")).toBeGreaterThanOrEqual(4.5);
    expect(kontrast("#8FD19E", "#1E3524")).toBeGreaterThanOrEqual(4.5);
    expect(kontrast("#D9A05B", "#1B222D")).toBeGreaterThanOrEqual(4.5);
    expect(kontrast("#8FD19E", "#1B222D")).toBeGreaterThanOrEqual(4.5);
  });
  it("le filtre sombre des .wchip (brightness .92) ne fait pas retomber ces encres sous la loi", () => {
    const filtre = (hex) => "#" + rgb(hex).map((c) => Math.round(Math.min(255, c * 0.92)).toString(16).padStart(2, "0")).join("");
    expect(kontrast(filtre("#D9A05B"), filtre("#2E2213"))).toBeGreaterThanOrEqual(4.5);
    expect(kontrast(filtre("#8FD19E"), filtre("#1E3524"))).toBeGreaterThanOrEqual(4.5);
  });
  it("le Chip des themes du Lohn-Monat porte des CLASSES, plus aucune encre en ligne", () => {
    // 05.09.2026 (verificateur, vague « front-end premium ») — BANC ADAPTE SUR
    // SON MOTIF, JAMAIS SUR SA REGLE. La regle est « le Chip porte des CLASSES,
    // plus aucune encre en ligne » — elle est mesuree ici et a la ligne
    // suivante, entiere. Le motif epinglait AUSSI le contenu du chip, `{l}` ;
    // le libelle passe desormais par le traducteur (`{tt(l)}`, App.jsx l.2948),
    // ce qui est un GAIN et n'a rien a voir avec l'encre. Les deux formes sont
    // acceptees, l'encre en ligne reste interdite.
    expect(app).toMatch(/const Chip=\(\{on,l\}\)=><span className=\{"wchip "\+\(on\?"green":"amber"\)\}>\{on\?"✓":"·"\} \{(?:l|tt\(l\))\}<\/span>;/);
    expect(app).not.toMatch(/const Chip=\(\{on,l\}\)=><span className="wchip" style=/);
  });
});

describe("K-1924 / K-1926 / K-1927 · la LARGEUR de pouce, la ou seule la hauteur etait tenue", () => {
  const bloc = (styles.match(/@media\(max-width:820px\)\{\.nc-close\{[^}]*\}[^\n]*/) || [""])[0];
  it("la croix du panneau de la cloche fait 44 x 44 au telephone (K-1927)", () => {
    expect(bloc).toMatch(/\.nc-close\{width:44px;height:44px\}/);
  });
  it("✎ et × des Mitteilungen font au moins 44 px de large (K-1926)", () => {
    expect(bloc).toMatch(/\.bub-akt \.linkbtn,\.chat-anhang-chip \.linkbtn\{min-width:44px;min-height:44px/);
    // les deux boutons vivent bien sous ces classes
    const chat = lire("src/modules/chat/components/MaChatSchichten.jsx");
    // 23.12.2026 : les deux boutons ont un nom pour le lecteur d'écran (aria-label), posé avant la classe ; LES DEUX sont vérifiés
    expect(chat).toMatch(/className="bub-akt no-print">\s*<button aria-label=\{tt\("Bearbeiten"\)\} className="linkbtn"[\s\S]{0,300}?<button aria-label=\{tt\("Löschen"\)\} className="linkbtn"/);
    expect(chat).toMatch(/className="chat-anhang-chip">[\s\S]{0,300}?<button className="linkbtn"/);
  });
  it("le « · » de la matrice Dokumente (btn-ghost sm) fait au moins 44 px de large (K-1924)", () => {
    expect(bloc).toMatch(/\.btn-ghost\.sm\{min-width:44px\}/);
    const vw = lire("src/modules/verwaltung/components/VerwaltungBereich.jsx");
    // 11.09.2026 — le PRÉDICAT du bouton a changé de nom, pas sa forme. La
    // colonne s'appelle « Pflicht (sperrt alles) » et lit désormais le seul
    // drapeau `pflicht` : depuis l'ordre du CEO, un Prüfungsschein de fonction
    // est une Voraussetzung SANS être Pflicht, et le peindre enfoncé
    // promettrait un blocage global que la règle ne fait plus. La mesure de ce
    // banc ne bouge pas : c'est la largeur de pouce du `.btn-ghost.sm`.
    expect(vw).toMatch(/className=\{"btn-ghost sm no-print" \+ \(pflichtFuerAlle\(t\) \? " fp-typ-on" : ""\)\}/);
  });
  // 04.09 (08 h), ronde 9 — la croix « × » des Mitteilungen n est PAS un .linkbtn : la sonde a lu
  // la classe « edp-del » (K-1947), qui n avait ses 44 px que sous .pause-row.
  it("le « × » des Mitteilungen (.edp-del, hors .pause-row) fait au moins 44 px (K-1926, K-1947)", () => {
    expect(bloc).toMatch(/\.edp-del\{min-width:44px;min-height:44px\}/);
  });
});

// ============================================================
//  04.09.2026 (08 h), ronde 9 — K-1946 : la sonde a montre que le correctif de 07 h avait
//  rate ses cibles. Les glyphes « • » / « ✓ » du Lohn-Monat vivent dans MonatsAbschluss.jsx
//  (encre en ligne C.amber / C.green, PAS le Chip d App.jsx), et « ANSEHEN » est un
//  .kf-chip.orange dont l encre AMBER_LESBAR est posee en ligne : le jeton sombre doit gagner.
// ============================================================
describe("K-1946 · les vraies cibles du theme sombre du Lohn-Monat", () => {
  it("les glyphes • et ✓ du Monatsabschluss portent une CLASSE (ma-punkt), plus d encre en ligne", () => {
    const ma = lire("src/modules/abschluss/components/MonatsAbschluss.jsx");
    // 04.09 (21 h 55, ronde responsive) : la largeur de 20 px et la graisse ont rejoint la classe .ma-punkt — plus de style en ligne.
    expect(ma).toMatch(/className=\{"ma-punkt " \+ \(p\.offen \? "amber" : "green"\)\}/);
    expect(ma).not.toMatch(/ma-punkt[^\n]*style=\{\{/);
    expect(ma).not.toMatch(/style=\{\{ color: p\.offen \? C\.amber : C\.green/);
    expect(styles).toMatch(/\.ma-punkt\.amber\{color:\$\{C\.amber\}\}\.ma-punkt\.green\{color:\$\{C\.green\}\}\[data-theme=dark\] \.ma-punkt\.amber\{color:#D9A05B\}\[data-theme=dark\] \.ma-punkt\.green\{color:#8FD19E\}/);
    // sur le fond de carte sombre (#1B222D), la ou la sonde les a lus
    expect(kontrast("#D9A05B", "#1B222D")).toBeGreaterThanOrEqual(4.5);
    expect(kontrast("#8FD19E", "#1B222D")).toBeGreaterThanOrEqual(4.5);
  });
  it("« ANSEHEN » (.kf-chip.orange, encre en ligne) recoit l encre sombre par un jeton qui gagne", () => {
    expect(styles).toMatch(/\[data-theme=dark\] \.kf-chip\.orange\{color:#D9A05B!important\}/);
    expect(kontrast("#D9A05B", "#2E2213")).toBeGreaterThanOrEqual(4.5);
  });
});
