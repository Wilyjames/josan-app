// ============================================================
//  C3 · K-DOSSIER-AUDIT-5 (réserve R1 d'A9) — les 5 hôtes de fix:dossier_audit_3_1219 ne changent QUE par leurs compléments connus
//  (listes fermées _hoteKomplemente.js). Le double rendu de dossier-audit-3-aus ne voit pas un écart AUTOUR d'un appel ; ce banc, si.
//  Le diff vient de `git merge-base HEAD <réf>` (réf par son NOM, calculée ; absente → NON PROUVÉ). Contre-épreuves ROUGES : un objet
//  changé autour d'un appel, une ligne neuve, un doublon. Aucune paie lue. À lancer sous wache, TZ=UTC et Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { HOTE, vorher, diffFremd, blockZeilen, basis, hoteDiff, prodSha, ESSAI_REF } from "./_hoteKomplemente.js";

const WURZEL = path.resolve(__dirname, "../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const echt = (datei) => {
  const d = hoteDiff(WURZEL, datei);
  expect(d, `NON PROUVÉ : ${ESSAI_REF} ou la base de la prod (PROD-SHA) est absente`).not.toBeNull();
  return d;
};
const ersteLignePlus = (d, liste) => String(d).split("\n").find((l) => l.startsWith("+") && !l.startsWith("+++") && liste.some(([n]) => l.includes(n)));

describe("la base : calculée par son nom, jamais un sha du banc", () => {
  it("les deux réfs se lisent ; la base retenue est un commit ancêtre de HEAD", () => {
    expect(prodSha(WURZEL), "NON PROUVÉ : PROD-SHA illisible").not.toBeNull();
    const b = basis(WURZEL);
    expect(b, "NON PROUVÉ : réf absente").not.toBeNull();
    expect(["essai", "prod", "lot"]).toContain(b.art);   // « lot » : la prod contient déjà le lot (30f6256a3f) → base = son parent, calculée
    expect(/^[0-9a-f]{40}$/.test(b.mb)).toBe(true);
  });
  it("contre-épreuve : une réf absente → null (le banc dit NON PROUVÉ, jamais un vert)", () => {
    expect(basis(WURZEL, "origin/nicht-da-1219")).toBeNull();
    expect(basis(WURZEL, ESSAI_REF, "origin/nicht-da-1219")).toBeNull();
    expect(hoteDiff(WURZEL, HOTE.LnDossier.datei, null)).toBeNull();
  });
});

for (const [name, { datei, liste }] of Object.entries(HOTE)) {
  describe(`${name} : seulement ses compléments connus`, () => {
    it("chaque complément présent exactement une fois ; le diff depuis la base ne porte que la liste ; aucun complément superflu", () => {
      const t = lies(datei);
      expect(vorher(t, liste, name).split("\n")).toHaveLength(t.split("\n").length - blockZeilen(liste));
      const d = echt(datei);
      expect(d.length, `${name} : le lot doit avoir changé ce fichier`).toBeGreaterThan(0);
      expect(diffFremd(d, liste)).toEqual([]);
      for (let i = 0; i < liste.length; i++) {   // retirer UN complément de la liste → ROUGE (aucun n'est de trop)
        expect(diffFremd(d, liste.filter((_, j) => j !== i)), `complément superflu : ${liste[i][0].slice(0, 70)}`).not.toEqual([]);
      }
    });
    it("contre-épreuve : objet changé autour d'un appel, ligne neuve, ligne retirée, doublon, complément absent → ROUGE", () => {
      const d = echt(datei);
      const zeile = ersteLignePlus(d, liste);
      expect(zeile).toBeTruthy();
      expect(diffFremd(d.replace(zeile, `+/*x*/${zeile.slice(1)}`), liste)).not.toEqual([]);          // l'objet / l'appel change autour du complément
      expect(diffFremd(d.replace(zeile, `${zeile.replace(/\)\s*;?\s*$/, "")}, 1)`), liste)).not.toEqual([]);   // un argument de plus
      expect(diffFremd(`${d}+// neu\n`, liste)).not.toEqual([]);                                      // une ligne neuve
      expect(diffFremd(`${d}-  const x = 1;\n`, liste)).not.toEqual([]);                             // une ligne retirée en plus
      const t = lies(datei);
      expect(() => vorher(`${t}\n${liste[0][0]}`, liste, name)).toThrow(/2 fois/);                  // un doublon
      expect(() => vorher(t.replace(liste[liste.length - 1][0], liste[liste.length - 1][1]), liste, name)).toThrow(/0 fois/);   // un complément absent
    });
  });
}

describe("DispoPosteingang : le hook useQueryClient ajouté figure dans la liste", () => {
  const { datei, liste } = HOTE.DispoPosteingang;
  it("l'import ET l'appel sont des compléments ; sans eux le diff est ROUGE", () => {
    const hook = liste.filter(([n]) => n.includes("useQueryClient"));
    expect(hook.length).toBeGreaterThanOrEqual(2);
    const d = echt(datei);
    expect(d).toContain("useQueryClient");
    expect(diffFremd(d, liste)).toEqual([]);
    expect(diffFremd(d, liste.filter((e) => !hook.includes(e)))).not.toEqual([]);
  });
});
