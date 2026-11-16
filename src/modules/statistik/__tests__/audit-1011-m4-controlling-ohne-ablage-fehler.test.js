// ============================================================
//  Audit métier 10.11.2026 · écrans M4 — à l'ouverture de Controlling › Rentabilität, TL, Statistiker, PM et QM lisaient
//  « Lohnkosten konnten nicht für die Statistik abgelegt werden … (Keine Berechtigung … Lohnkosten-Ablage) » : l'écran
//  tentait le dépôt de l'agrégat pour un profil qui n'en a pas le droit. Désormais l'effet ne le tente QUE si la porte
//  le permet (même jugement : torWache("lohnkosten_ablage").still) ; lohn, chefin, master déposent comme avant.
//  ROUGE sur b3166c1009 (aucune garde avant le dépôt), VERT après.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { torWache } from "../../../lib/torwache.js";

afterEach(() => setVerlaufAkteur(null));
const src = readFileSync(new URL("../components/StatistikBereich.jsx", import.meta.url), "utf8");

describe("audit 10.11 écrans M4 — pas de dépôt tenté sans le droit", () => {
  it("le jugement : TL, Statistiker, PM, QM n'ont pas le droit ; lohn, chefin, master l'ont", () => {
    for (const drole of ["teamleiter", "statistiker", "projektmanager", "qm"]) {
      setVerlaufAkteur({ name: "T", drole });
      expect(torWache("lohnkosten_ablage").still("hinterlegen"), drole).toMatch(/Berechtigung/);
    }
    for (const drole of ["lohn", "chefin", "master"]) {
      setVerlaufAkteur({ name: "T", drole });
      expect(torWache("lohnkosten_ablage").still("hinterlegen"), drole).toBeNull();
    }
  });
  it("l'effet de dépôt sort AVANT lohnkostenAblegen quand la porte dirait non", () => {
    const i = src.indexOf("const [ablageFehler, setAblageFehler]");
    const effekt = src.slice(i, src.indexOf("}, [ablegen, ankerKey", i));
    const garde = effekt.indexOf('if (torWache("lohnkosten_ablage").still("hinterlegen")) return;');
    expect(garde).toBeGreaterThan(0);
    expect(garde).toBeLessThan(effekt.indexOf("lohnkostenAblegen("));
  });
});
