// ============================================================
//  F22b (eslint) — fichiers de la PART A de src/lib.
//   ankunft.js : `let alt = null;` — valeur initiale jamais lue.
//   excel.js   : trois `eslint-disable-line no-unused-vars` cachaient une
//                fonction morte (geldAusZelle) et deux « omettre une clé »
//                écrits avec une variable morte (pin, dispoPin).
//  Le banc : ① les deux fichiers passent la configuration du dépôt, SANS
//  aucune désactivation en ligne ; ② l'omission rend le même résultat.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";
import { stammdatenZusammenfuehren } from "../../lib/excel.js";
import { ankunftGemerkt } from "../../lib/ankunft.js";

const WURZEL = fileURLToPath(new URL("../../../", import.meta.url));
const datei = (n) => fileURLToPath(new URL("../../lib/" + n, import.meta.url));

describe("F22b · part A — ankunft.js, excel.js", () => {
  it("① aucune erreur ESLint, désactivations en ligne ignorées", async () => {
    const rs = await new ESLint({ cwd: WURZEL, allowInlineConfig: false }).lintFiles([datei("ankunft.js"), datei("excel.js")]);
    const fehler = rs.flatMap((r) => r.messages.filter((m) => m.severity === 2).map((m) => `${r.filePath.split("/").pop()}:${m.line}: ${m.ruleId}`));
    expect(fehler).toEqual([]);
    for (const n of ["ankunft.js", "excel.js"]) expect(readFileSync(datei(n), "utf8"), n).not.toMatch(/eslint-disable/);
  }, 120000);

  it("② premier import : dispoPin et pin n'entrent pas, le reste de la fiche si", () => {
    const neu = { dispoPin: "9999", verbrauch: 7, mitarbeiter: [{ id: "m1", name: "Max Muster", pin: "1234", tel: "0170" }] };
    const r = stammdatenZusammenfuehren(null, neu, { dateiName: "a.xlsx", wochen: 1, jetzt: new Date("2026-11-11T08:00:00Z") });
    expect("dispoPin" in r).toBe(false);
    expect(r.verbrauch).toBe(7);
    expect(r.mitarbeiter).toEqual([{ id: "m1", name: "Max Muster", tel: "0170", sprache: "de" }]);
    expect(neu.dispoPin).toBe("9999");
    expect(neu.mitarbeiter[0].pin).toBe("1234");   // l'entrée n'est pas modifiée
  });

  it("② ré-import : le PIN du fichier n'écrase pas, celui de la fiche connue reste", () => {
    const alt = { mitarbeiter: [{ id: "m1", name: "Max Muster", pin: "0000" }], imports: [] };
    const neu = { mitarbeiter: [{ id: "m1", name: "Max Muster", pin: "1234", tel: "0170" }, { id: "m2", name: "Erika Beispiel", pin: "5678" }] };
    const r = stammdatenZusammenfuehren(alt, neu, { dateiName: "a.xlsx" });
    expect(r.mitarbeiter[0]).toEqual({ id: "m1", name: "Max Muster", pin: "0000", tel: "0170" });
    expect(r.mitarbeiter[1]).toEqual({ id: "m2", name: "Erika Beispiel", sprache: "de" });
  });

  it("② ankunftGemerkt sans fenêtre : rien retenu, rien jeté", () => {
    expect(ankunftGemerkt()).toEqual({ art: null, fehler: null });
  });
});
