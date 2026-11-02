// ============================================================
//  12.08 · DÉFAUT n°89 — DEUX CHIFFRES DE PROJET QUI DISAIENT MOINS QUE
//  LE FAIT.
//
//  Mesuré en production, carte de FINALTEST-PROJEKT-001 :
//
//      📁 FINALTEST-PROJEKT-001 · DB Netz · 📋 P-001
//      0 Schichten · 70.0 h          ← (a)
//      100 % · Rest: -1150,00 €      ← (b)
//
//  (a) Un compteur de vacations à ZÉRO à côté de soixante-dix heures. Les
//      heures venaient d'une correction manuelle (`istKorrektur`), les
//      Schichten du plan. `mitIstKorrektur` recalcule `gesamtStunden` et
//      `verbraucht` mais garde `schichten` tel quel — c'est juste, et c'est
//      justement pour ça qu'il faut le DIRE. Le drapeau `korrigiert` existait
//      déjà ; il n'était lu qu'au fond du détail, jamais là où la
//      contradiction se voit.
//
//  (b) Budget 600 €, consommé 1 750 € : **292 %**. L'écran affichait 100 %.
//      Le `Math.min(100, …)` est juste pour la LARGEUR d'une barre — une barre
//      ne déborde pas de son cadre. Appliqué au TEXTE, il transformait un
//      dépassement de presque trois fois en « tout juste plein ».
// ============================================================
import { describe, it, expect } from "vitest";
import { mitIstKorrektur, budgetStand } from "../logic.js";

/** Le texte de l'en-tête, extrait de la même décision que le JSX. */
const istKopf = (ist) => (ist.korrigiert
  ? `✎ ${ist.gesamtStunden.toFixed(1)} h (von Hand korrigiert) · ${ist.schichten} Schichten im Plan`
  : `${ist.schichten} Schichten · ${ist.gesamtStunden.toFixed(1)} h`);

/** Ce que la barre affiche, et ce qu'elle mesure — deux choses distinctes. */
const balken = (stand) => ({
  text: Math.round((stand.quote || 0) * 100),
  breite: Math.min(100, Math.max(0, Math.round((stand.quote || 0) * 100))),
});

describe("n°89 (a) · un Ist corrigé à la main le dit", () => {
  it("① le cas mesuré : 0 Schicht, 70 h — l'en-tête ne se contredit plus", () => {
    const ist = mitIstKorrektur({ schichten: 0, gesamtStunden: 0, verbraucht: 0, stunden: {} },
      { istKorrektur: { "100 SI": 70 }, preise: { "100 SI": 25 } });
    expect(ist.korrigiert).toBe(true);
    expect(ist.gesamtStunden).toBe(70);
    expect(istKopf(ist)).toBe("✎ 70.0 h (von Hand korrigiert) · 0 Schichten im Plan");
  });

  it("② sans correction, l'en-tête reste celui d'avant — rien de gratuit", () => {
    const ist = mitIstKorrektur({ schichten: 3, gesamtStunden: 22.5, verbraucht: 500, stunden: { "100 SI": 22.5 } }, {});
    expect(ist.korrigiert).toBe(false);
    expect(istKopf(ist)).toBe("3 Schichten · 22.5 h");
  });

  it("③ une correction VIDE n'est pas une correction", () => {
    const ist = mitIstKorrektur({ schichten: 2, gesamtStunden: 15, verbraucht: 300, stunden: { "100 SI": 15 } },
      { istKorrektur: { "100 SI": "" } });
    expect(ist.korrigiert).toBe(false);
    expect(ist.gesamtStunden, "et le total ne bouge pas").toBe(15);
  });

  it("④ jamais « 0 Schichten » collé à des heures sans un mot", () => {
    for (const korr of [{ "100 SI": 70 }, { "100 SI": 0.5 }]) {
      const ist = mitIstKorrektur({ schichten: 0, gesamtStunden: 0, verbraucht: 0, stunden: {} },
        { istKorrektur: korr });
      const txt = istKopf(ist);
      if (ist.gesamtStunden > 0 && ist.schichten === 0)
        expect(txt, txt).toContain("korrigiert");
    }
  });
});

describe("n°89 (b) · le pourcentage dit le dépassement", () => {
  it("① le cas mesuré : 1 750 € sur 600 € → 292 %, plus 100 %", () => {
    const b = balken(budgetStand({ budget: { gesamt: 600 } }, { verbraucht: 1750 }));
    expect(b.text).toBe(292);
    expect(b.breite, "la barre, elle, reste dans son cadre").toBe(100);
  });

  it("② le reste négatif et le pourcentage racontent la MÊME histoire", () => {
    const s = budgetStand({ budget: { gesamt: 600 } }, { verbraucht: 1750 });
    expect(s.rest).toBe(-1150);
    expect(balken(s).text, "un reste négatif ne peut pas coexister avec 100 %").toBeGreaterThan(100);
  });

  it("③ un budget tenu affiche son vrai pourcentage", () => {
    expect(balken(budgetStand({ budget: { gesamt: 1000 } }, { verbraucht: 250 })).text).toBe(25);
  });

  it("④ pile au budget : 100 %, et la barre pleine", () => {
    const b = balken(budgetStand({ budget: { gesamt: 800 } }, { verbraucht: 800 }));
    expect(b.text).toBe(100);
    expect(b.breite).toBe(100);
  });

  it("⑤ la barre n'est jamais négative, même sur un Ist aberrant", () => {
    expect(balken(budgetStand({ budget: { gesamt: 500 } }, { verbraucht: -100 })).breite).toBe(0);
  });
});
