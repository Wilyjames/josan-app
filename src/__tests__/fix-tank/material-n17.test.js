// FIX-TANK · inventaire n°17 — Material → « Ins Lager zurückbringen » (MaterialMaBereich) et ses toasts.
// ① Les emojis 📦 (sur-titre, tuile d'article) et 📷 (QR-Code scannen) deviennent l'icône au trait de la maison (secIkone : box, scan).
// ② Les toasts (.app-bg>.toasts, hors de .maapp) tombaient SUR la barre d'onglets palette (.maapp>.mx-tabbar) : la règle EXT-11 ne
//    connaissait que .maapp>.tabbar. Mesure navigateur (palette) : toast bas 772 / barre 784 à 390, 952 / 964 à 768 ; règle retirée →
//    toast bas 834 > 784 (sur la barre). Modale ouverte : la règle EXT-11 (toast en haut) reste maîtresse (:not(:has(.modal))).
// Mutants : un emoji remis → ROUGE ; la règle des toasts retirée → ROUGE ; la règle qui écrase « modale ouverte » → ROUGE.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const lies = (p) => readFileSync(fileURLToPath(new URL("../../" + p, import.meta.url)), "utf8");
const MMB = lies("modules/material/components/MaterialMaBereich.jsx"), SHELL = lies("modules/ma-design/ma-shell.css");
const ohneKommentar = (q) => q.replace(/^\s*\/\/.*$/gm, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
const icons = (q) => { const c = ohneKommentar(q); return c.includes('<span className="ma-mat-eyebrow">{secIkone("📦")} {tt("Mein Material")}</span>')
  && c.includes('<span>{secIkone("📷")}</span><b>{tt("QR-Code scannen")}</b>') && c.includes('<span className="ma-mat-card-icon">{secIkone("📦")}</span>')
  && !/>\s*📦 \{tt\("Mein Material"\)\}|<span>📷<\/span>|ma-mat-card-icon">📦</.test(c); };
const toast = (q) => /@media \(max-width:1023px\)\{\.app-bg:has\(\.maapp>\.mx-tabbar\):not\(:has\(\.modal\)\)>\.toasts\{bottom:calc\(60px \+ var\(--sp-3\) \+ env\(safe-area-inset-bottom\)\)\}\}/.test(q);

describe("n°17 · MaterialMaBereich et toasts", () => {
  it("① icônes au trait au lieu de 📦 / 📷", () => { expect(icons(MMB)).toBe(true); });
  it("② toasts au-dessus de la barre d'onglets palette, sauf modale ouverte", () => { expect(toast(SHELL)).toBe(true); });
  it("Mutant : 📷 remis → ROUGE", () => {
    const mut = MMB.replace('<span>{secIkone("📷")}</span>', "<span>📷</span>");
    expect(mut).not.toBe(MMB); expect(icons(mut)).toBe(false);
  });
  it("Mutant : règle des toasts retirée → ROUGE", () => {
    const mut = SHELL.replace(/@media \(max-width:1023px\)\{\.app-bg:has\(\.maapp>\.mx-tabbar\)[^\n]*\n/, "");
    expect(mut).not.toBe(SHELL); expect(toast(mut)).toBe(false);
  });
  it("Mutant : la règle écrase « modale ouverte » → ROUGE", () => {
    const mut = SHELL.replace(":not(:has(.modal))>.toasts", ">.toasts");
    expect(mut).not.toBe(SHELL); expect(toast(mut)).toBe(false);
  });
});
