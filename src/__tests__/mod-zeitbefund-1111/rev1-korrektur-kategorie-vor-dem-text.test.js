// ============================================================
//  rev-zeitbefund 1111 · ① — LA BOÎTE « Korrektur » JUGE LA CATÉGORIE AVANT
//  DE DEMANDER LE TEXTE.
//
//  Avant : la première boîte est un champ libre (« tippfehler · zeit_falsch · … »).
//  Qui tapait « Zeit_falsch » ou le libellé « Uhrzeit war falsch erfasst »
//  passait à la seconde boîte, écrivait sa Begründung — puis la porte refusait
//  « Unbekannte Kategorie » et le texte était perdu.
//  Après : la casse et le libellé désignent le même motif ; un mot inconnu est
//  refusé tout de suite, la seconde boîte ne s'ouvre pas.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { sGet } from "../../lib/storage.js";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";
import { ZEITBEFUND_KEY, KORREKTUR_KATEGORIEN, korrekturKategorieAus,
  KORREKTUR_KATEGORIE_UNBEKANNT } from "../../modules/zeitbefund/logic.js";
import { monde } from "../lauf4/_didem-banc.js";

const BASIS = { sid: "s-rev1", tag: "2026-09-15", person: { name: "Erika Erfunden", maId: "ma-r1" },
  text: "Ende war 17:00, nicht 16:00", akteur: "Theo Test", rolle: "teamleiter" };

describe("rev-zeitbefund ① — la catégorie tapée se reconnaît, et se juge avant le texte", () => {
  beforeEach(() => monde());

  it("chaque identifiant, en toute casse, et chaque libellé ramènent au même motif", () => {
    for (const k of KORREKTUR_KATEGORIEN) {
      expect(korrekturKategorieAus(k.id)).toBe(k.id);
      expect(korrekturKategorieAus(`  ${k.id.toUpperCase()} `)).toBe(k.id);
      expect(korrekturKategorieAus(k.label)).toBe(k.id);
      expect(korrekturKategorieAus(k.label.toLowerCase())).toBe(k.id);
    }
  });

  it("un mot inconnu ou vide ne devient jamais un motif", () => {
    for (const x of ["", "  ", null, undefined, "zeit", "falsch", "irgendwas 😀"]) expect(korrekturKategorieAus(x)).toBe("");
  });

  it("la porte range l'identifiant, quelle que soit la graphie ; un mot inconnu reste refusé", async () => {
    await expect(zeitbefundRepository.korrigieren({ ...BASIS, kategorie: "Zeit_irgendwas" }))
      .rejects.toThrow(KORREKTUR_KATEGORIE_UNBEKANNT);
    const e = await zeitbefundRepository.korrigieren({ ...BASIS, kategorie: korrekturKategorieAus("Uhrzeit war falsch erfasst") });
    expect(e.kategorie).toBe("zeit_falsch");
    const z = Object.values(await sGet(ZEITBEFUND_KEY, {}));
    expect(z.flatMap((x) => x.korrekturen || []).map((k) => k.text)).toEqual([BASIS.text]);
  });

  it("l'écran tranche la catégorie AVANT d'ouvrir la boîte du texte, et envoie l'identifiant", () => {
    const src = readFileSync(new URL("../../modules/zeitbefund/components/Zeiterfassung.jsx", import.meta.url), "utf8");
    const geste = src.slice(src.indexOf("const korrigieren = (z) =>"), src.indexOf("const nachtragen ="));
    const pruefung = geste.indexOf("korrekturKategorieAus(kat.text)");
    const zweiteBox = geste.indexOf("const txt = await frage(");
    expect(pruefung).toBeGreaterThan(0);
    expect(pruefung).toBeLessThan(zweiteBox);
    expect(geste).toContain("kategorie: katId");
    expect(geste).not.toContain("kategorie: clean(kat.text)");
  });
});
