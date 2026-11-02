// ============================================================
//  12.08 · DÉFAUT n°84 — DEUX POSITIONS AUX EFFETS OPPOSÉS S'AFFICHAIENT
//  À L'IDENTIQUE.
//
//  Les quatre modes de répartition jamais mesurés (`gleichverteilung`,
//  `schichtenanteil`, `nicht_umlegen`, `aufteilen`) l'ont été en production
//  le 12.08. **Le calcul est juste sur les quatre** — 700 € en parts égales
//  sur 7 chantiers, 500 € sur les 5 actifs, 1 111 € écartés et annoncés,
//  1 000 € coupés 70/30 au centime.
//
//  C'est l'ÉCRAN qui mentait. La liste des Eigene Kosten affichait
//  « 🎯 Pauschal / global » pour TOUTES ces positions — y compris celle
//  réglée « nicht umlegen », dont c'est exactement le contraire. Une seule
//  règle sur sept se disait, et elle se lisait sur le champ BRUT
//  `verteilungsregel` : le modèle de la catégorie pouvait trancher autrement
//  sans que l'écran change d'un mot (même faute que JOSAN-P1-024).
//
//  Ces bancs tiennent la seule chose qui compte : **deux réglages différents
//  ne peuvent pas produire le même libellé.**
// ============================================================
import { describe, it, expect } from "vitest";
import { wirkungFuer, wirkungMeta, kostenmodell, KOSTEN_WIRKUNG, WIRKUNG_META } from "../logic.js";

/** Ce que la ligne de liste affiche, extrait de la même décision que le JSX. */
function zeile(kp, einstellungen = null) {
  const w = wirkungFuer(kp, kostenmodell(einstellungen));
  const m = wirkungMeta(w);
  if (w === "aufteilen" && Array.isArray(kp.aufteilung) && kp.aufteilung.length)
    return `${m.ic} ` + kp.aufteilung.map((a) => `${a.baustelle} ${a.prozent}%`).join(" · ");
  if (w === "direkt") return `🎯 ${kp.baustelle || kp.zielAnr || "Baustelle fehlt"}`;
  return `${m.ic} ${m.label}`;
}

const pos = (o) => ({ id: "k1", kategorie: "frei", kategorieFrei: "FT-Test",
  bezeichnung: "FT", betrag: 1000, datum: "2026-08-11", baustelle: "", ...o });

describe("n°84 · la règle qui s'applique est celle qui s'affiche", () => {
  it("① « nicht umlegen » ne se lit plus « Pauschal / global » — c'était le contraire", () => {
    const t = zeile(pos({ verteilungsregel: "nicht_umlegen" }));
    expect(t).toContain("Nicht umlegen");
    expect(t, "le mot qui disait l'inverse du réglage").not.toContain("Pauschal auf alle");
  });

  it("② une répartition % NOMME ses chantiers et ses parts", () => {
    expect(zeile(pos({ verteilungsregel: "aufteilen",
      aufteilung: [{ baustelle: "BAU-001", prozent: 70 }, { baustelle: "BAU-002", prozent: 30 }] })))
      .toBe("✂ BAU-001 70% · BAU-002 30%");
  });

  it("③ les SEPT règles donnent sept libellés distincts", () => {
    const vus = KOSTEN_WIRKUNG.map((w) => zeile(pos({
      verteilungsregel: WIRKUNG_META[w].regel,
      baustelle: w === "direkt" ? "BAU-009" : "",
      aufteilung: w === "aufteilen" ? [{ baustelle: "BAU-001", prozent: 100 }] : null,
    })));
    expect(new Set(vus).size, `libellés : ${vus.join(" / ")}`).toBe(KOSTEN_WIRKUNG.length);
  });

  it("④ les quatre modes longtemps muets se distinguent entre eux", () => {
    const muets = ["pauschal_schichten", "pauschal_gleich", "aufteilen", "nicht_umlegen"];
    const vus = muets.map((w) => zeile(pos({ verteilungsregel: WIRKUNG_META[w].regel,
      aufteilung: w === "aufteilen" ? [{ baustelle: "B", prozent: 100 }] : null })));
    expect(new Set(vus).size).toBe(4);
  });

  it("⑤ le MODÈLE de la catégorie change le libellé — pas seulement le champ", () => {
    const kp = pos({ kategorie: "psa_kleidung", kategorieFrei: null, verteilungsregel: null });
    const parDefaut = zeile(kp);
    const regle = zeile(kp, { kostenmodell: { psa_kleidung: "pauschal_umsatz" } });
    expect(parDefaut, "le standard répartit la PSA aux jours").toContain("Einsatztagen");
    expect(regle, "réglé au chiffre d'affaires, l'écran doit suivre").toContain("Umsatz");
  });

  it("⑥ une position qui NOMME sa Baustelle l'affiche, elle, pas une clé", () => {
    expect(zeile(pos({ verteilungsregel: "direkt", baustelle: "FINALTEST-BAU-004" })))
      .toBe("🎯 FINALTEST-BAU-004");
  });

  it("⑦ « direkt » sans cible ne se tait pas — il réclame", () => {
    expect(zeile(pos({ verteilungsregel: "direkt", kategorie: "material", kategorieFrei: null })))
      .toContain("fehlt");
  });

  it("⑧ chaque règle du catalogue porte une icône et un libellé — aucun trou", () => {
    for (const w of KOSTEN_WIRKUNG) {
      expect(WIRKUNG_META[w].ic, w).toBeTruthy();
      expect(WIRKUNG_META[w].label, w).toBeTruthy();
    }
  });
});
