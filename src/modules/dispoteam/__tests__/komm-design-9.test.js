// KOMM-DESIGN-9 · bancs des rubriques : E3 (fonction), E4 (couleur d'Abteilung), E8 (source d'une Anforderung), contraste par jetons.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { postZeile, anforderungUnterzeile, ABT_FARBE, antragRegeln } from "../komm/kommRubriken.js";
import { AVC } from "../komm/kommAnsicht.js";

describe("komm-design-9 · rubriques", () => {
  it("E8 : une Anforderung avec sa source se lit « Quelle · n von m »", () => {
    expect(anforderungUnterzeile({ titel: "Aushang", empfaenger: [], stand: "4/8" }, { name: "Schwarzes Brett", n: 4, m: 8 })).toBe("Schwarzes Brett · 4 von 8");
  });
  it("E8 · mutants : sans lire quelle, ou sans la source du seed, la ligne de l'image disparaît (rouge)", () => {
    const r = { titel: "Aushang mit Lesebestätigung", empfaenger: [], stand: "4/8" };
    const q = { name: "Schwarzes Brett", n: 4, m: 8 };
    const ohneQuelle = (x) => anforderungUnterzeile(x, null);   // M1 : le panneau ignore quelle
    expect(ohneQuelle(r, q)).not.toBe("Schwarzes Brett · 4 von 8");
    const ohneZahl = (x, y) => anforderungUnterzeile(x, { ...y, n: null });   // M2 : n/m perdus (lecture côté MA)
    expect(ohneZahl(r, q)).not.toBe("Schwarzes Brett · 4 von 8");
    const seed = readFileSync("src/lib/demo/kommWelt.js", "utf8");
    expect(seed.replace(/quelle: \{ konv: "brett"[^}]*\}/, "")).not.toContain('name: "Schwarzes Brett", gruppe_typ');   // M3 : seed sans source
    // le panneau lit bien quelle par Anforderung (sinon M1 en vrai)
    expect(readFileSync("src/modules/dispoteam/komm/KommRubriken.jsx", "utf8")).toMatch(/anforderungUnterzeile\(r, quelleVon\[r\.id\], tt\)/);
  });
  it("E8 : sans source (ou n/m absents, côté MA), l'ancienne ligne", () => {
    const r = { titel: "Aushang mit Lesebestätigung", empfaenger: [], stand: "4/8" };
    expect(anforderungUnterzeile(r, null)).toBe("Aushang mit Lesebestätigung · 4/8 erledigt");
    expect(anforderungUnterzeile(r, { name: "Alle", n: null, m: null })).toBe("Aushang mit Lesebestätigung · 4/8 erledigt");
    expect(anforderungUnterzeile({ ...r, empfaenger: [{ name: "MA-13" }], stand: "0/1" }, null)).toBe("MA-13 · 0/1 erledigt");
  });
  it("E4 : la couleur vient de l'Abteilung (jetons, aucun hex), le Posteingang a la boîte", () => {
    const z = postZeile({ konvId: "k", abteilungId: "kraftstoff", abteilung: { label: "Kraftstoff" } });
    expect(z.farbe).toBe(ABT_FARBE.kraftstoff);
    expect(postZeile({ konvId: "p", abteilungId: "posteingang", abteilung: { label: "Posteingang der Mitarbeiter" } }).ikone).toBe("inbox");
    for (const v of Object.values(ABT_FARBE)) expect(v).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });
  it("contraste : AVC lit d'abord la teinte assombrie des rubriques, sinon la palette", () => {
    expect(AVC[1]).toBe("var(--km-av-1,var(--tm-av-1))");
    const css = readFileSync("src/modules/dispoteam/komm/kommRubriken.css", "utf8");
    // KOMM-11 · inventaire 31 (A) : la teinte assombrie GARDE la teinte et la saturation de la palette (oklch relatif, luminosité seule) ;
    // l'ancien mélange vers la nuit (color-mix) les éteignait. Contraste, teinte et saturation : team-taps « avatar » (mutants avfarbe, avkontrast).
    for (let i = 0; i < 12; i++) expect(css).toContain(`--km-av-${i}:oklch(from var(--tm-av-${i}) `);
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(css).not.toMatch(/\d+px/);
  });
  it("seed : la Geschäftsführung décide le Schicht-Tausch (standard réel), MA-13 a sa fonction, deux sources posées", () => {
    const src = readFileSync("src/lib/demo/kommWelt.js", "utf8");
    expect(src).toContain('tausch: ["einsatzleiter", "chefin"]');
    expect(src).toContain('{ name, funktion: "Sakra" }');
    expect(src).toContain('name: "Schwarzes Brett", gruppe_typ: null, nachricht: null, n: 4, m: 8');
    const r = antragRegeln("chefin", { entscheidet: (d, k) => ({ tausch: ["einsatzleiter", "chefin"] }[k] || []).includes(d), entscheider: (k) => ({ tausch: ["einsatzleiter", "chefin"] }[k] || []) });
    expect(r.meine).toContain("Schicht-Tausch");
  });
  it("D1 : KommRubriken.jsx sans style en ligne hors des variables --ab / --h / --c", () => {
    const src = readFileSync("src/modules/dispoteam/komm/KommRubriken.jsx", "utf8");
    const stile = [...src.matchAll(/style=\{\{([^}]*)\}\}/g)].map((m) => m[1].trim());
    for (const s of stile) expect(s).toMatch(/^"--(ab|h|c)":/);
  });
});
