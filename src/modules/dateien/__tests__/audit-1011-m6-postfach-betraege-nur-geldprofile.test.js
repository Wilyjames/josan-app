// ============================================================
//  Audit métier 10.11.2026 · écrans M6 — décision de le propriétaire (10.11) : dans le Baustellen-Postfach, les montants en €
//  (Rechnung, Kraftstoff & Tankbelege, Unterkunft) ne s'affichent qu'aux profils argent — la règle du bloc 04 de la
//  Wochenbilanz (GF, Statistiker, Kraftstoff, Fuhrpark) plus le Lohn. Les autres lisent les messages, pas les montants
//  (« ••• »). ROUGE sur b3166c1009 (aucune règle), VERT après.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { postfachBetraegeSichtbar, betragFormat, BETRAG_VERDECKT } from "../postfachGeld.js";
import { postfachStueckeBauen } from "../components/BaustellenPostfach.jsx";

const src = readFileSync(new URL("../components/BaustellenPostfach.jsx", import.meta.url), "utf8");

describe("décision le propriétaire 10.11 — les montants du Postfach aux profils argent", () => {
  it("profils argent : master, chefin, statistiker, kraftstoff, fuhrpark (bloc 04) + lohn", () => {
    for (const d of ["master", "chefin", "statistiker", "kraftstoff", "fuhrpark", "lohn"]) expect(postfachBetraegeSichtbar(d), d).toBe(true);
  });
  it("les autres : aucun montant ; un profil inconnu ou vide non plus", () => {
    for (const d of ["einsatzleiter", "material", "unterkunft", "fahrgemeinschaft", "verwaltung", "teamleiter", "qm", "lnb", "projektmanager", "", "toString", "mitarbeiter"])
      expect(postfachBetraegeSichtbar(d), d || "(vide)").toBe(false);
  });
  it("le formateur : le montant ou « ••• »", () => {
    expect(betragFormat("material", (v) => v + " €")(980)).toBe(BETRAG_VERDECKT);
    expect(betragFormat("kraftstoff", (v) => v + " €")(980)).toBe("980 €");
  });
  it("la liste des pièces (Tankbeleg) suit le formateur du profil", () => {
    const k = { belege: [{ belegId: "b1", maName: "Timon", belegBetrag: 32.5, dateien: ["d1"] }] };
    const verdeckt = postfachStueckeBauen({ kraftstoff: k, betrag: betragFormat("material", () => "x") });
    expect(verdeckt[0].notiz).toBe(BETRAG_VERDECKT);
    expect(postfachStueckeBauen({ kraftstoff: k })[0].notiz).toMatch(/32/);
  });
  it("l'écran : tous les montants des sections Rechnung, Kraftstoff, Unterkunft et des boîtes passent par le formateur", () => {
    expect(src).toMatch(/const eurG = betragFormat\(drole, eur\), euroG = betragFormat\(drole, euro\);/);
    for (const re of [/<span className="mono">\{eurG\(r\.brutto != null \? r\.brutto : r\.betrag\)\}<\/span>/, /<span className="mono">\{eurG\(r\.betrag\)\}<\/span>/,
      /chip=\{<span className="wchip blue">\{eurG\(kraftstoff\.betrag\)\}<\/span>\}/, /<span className="mono">\{eurG\(b\.belegBetrag\)\}<\/span>/,
      /\{u\.kostenMonat \? euroG\(u\.kostenMonat\)/, /`\$\{tt\("Betrag"\)\}: \$\{eurG\(/, /\$\{tt\("Kosten"\)\}: \$\{euroG\(u\.kostenMonat\)\}/])
      expect(src).toMatch(re);
    // plus aucun montant brut affiché dans le rendu
    expect(src).not.toMatch(/\{eur\((r|b|kraftstoff)\.|\{euro\(u\.kostenMonat\)|\$\{eur\((summe|manuellSumme|b\.belegBetrag|r\.)/);
  });
});
