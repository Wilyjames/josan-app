// ============================================================
//  LOT 524 (09.10.2026, audit LAUF 3, BEFUNDE-AUDIT-7). Deux defauts du
//  module Unterkunft, mesures au code avant correction.
//
//  ① CLASSE B. `planErzeugen` parcourait les mois du contrat et appelait
//  `planen` pour chacun ; `planen` refuse un mois clos (verrou du mois, juste)
//  et ce refus sortait de la boucle. Un mois clos au milieu du contrat privait
//  donc tous les mois OUVERTS suivants de leur echeance de loyer. Le banc pose
//  un mois clos au milieu et compte les echeances avant et apres.
//
//  ③ CLASSE C. « 💶 erfassen » faisait `if (!(+betrag > 0)) return;` : un
//  montant nul, negatif ou illisible fermait la boite en silence. Un refus
//  exige son motif : la phrase existe en cinq langues, la boite revient avec la
//  saisie, et rien n'est ecrit.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository, unterkunftVertragRepository,
  unterkunftZahlungRepository } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { zahlungBetragFehler, ZAHLUNG_BETRAG_NICHT_POSITIV } from "../logic.js";
import I18N from "../../../i18n.auto.js";

const AKTEUR = "P-L524-UNTERKUNFT";
const NL = String.fromCharCode(10);
const SRC = readFileSync(fileURLToPath(new URL("../components/UnterkunftVertraege.jsx", import.meta.url)), "utf8");
const CODE = SRC.split(NL).filter((l) => !/^\s*(\/\/|\{\/\*|\*)/.test(l)).join(NL);

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Unterkunft" });
});

async function vertragMaerzBisJuli() {
  const u = await unterkunftRepository.anlegen(
    { name: "L524-Haus", adresse: "Teststr. 24", plaetze: 4, kostenMonat: 0 }, AKTEUR);
  const v = await unterkunftVertragRepository.anlegen(
    { unterkunftId: u.id, partner: "P-L524-VERMIETER", von: "2026-03-01", bis: "2026-07-31",
      betrag: 800, nebenkosten: 50 }, AKTEUR);
  return v;
}

describe("Lot 524 ① le mois clos est saute, la suite du plan est posee", () => {
  it("un mois clos au milieu : deux echeances avant, deux apres, le mois clos nomme", async () => {
    const v = await vertragMaerzBisJuli();
    await abschlussRepository.schliessen({ monat: "2026-05", akteur: AKTEUR, rolle: "master" });
    expect(await abschlussRepository.istGeschlossen("2026-05"), "le mois est bien clos").toBe(true);

    const plan = await unterkunftZahlungRepository.planErzeugen(v.id, "2026-07", AKTEUR);
    const monate = plan.map((z) => z.monat);
    expect(monate.filter((m) => m < "2026-05"), "avant le mois clos").toEqual(["2026-03", "2026-04"]);
    expect(monate.filter((m) => m > "2026-05"), "apres le mois clos").toEqual(["2026-06", "2026-07"]);
    expect(monate).not.toContain("2026-05");
    expect(plan.every((z) => z.betragSoll === 850)).toBe(true);

    expect(plan.uebersprungen).toHaveLength(1);
    expect(plan.uebersprungen[0].monat).toBe("2026-05");
    expect(plan.uebersprungen[0].grund).toMatch(/2026-05 ist geschlossen/);

    const gespeichert = (await unterkunftZahlungRepository.liste()).filter((z) => z.vertragId === v.id);
    expect(gespeichert.map((z) => z.monat).sort()).toEqual(["2026-03", "2026-04", "2026-06", "2026-07"]);
  });

  it("sans mois clos, rien n'est saute et le retour reste une liste", async () => {
    const v = await vertragMaerzBisJuli();
    const plan = await unterkunftZahlungRepository.planErzeugen(v.id, "2026-07", AKTEUR);
    expect(Array.isArray(plan)).toBe(true);
    expect(plan).toHaveLength(5);
    expect(plan.uebersprungen).toEqual([]);
  });

  it("une autre panne s'arrete comme avant", async () => {
    await expect(unterkunftZahlungRepository.planErzeugen("existiert-nicht", "2026-07", AKTEUR))
      .rejects.toThrow(/Vertrag nicht gefunden/);
  });

  it("l'ecran nomme les mois sautes, en cinq langues", () => {
    expect(CODE).toMatch(/plan\.uebersprungen/);
    expect(CODE).toMatch(/tt\("Monat geschlossen, keine Fälligkeit angelegt"\)/);
    for (const l of ["fr", "en", "tr", "pl", "ro"])
      expect(I18N[l]["Monat geschlossen, keine Fälligkeit angelegt"], l).toBeTruthy();
  });
});

describe("Lot 524 ③ un montant refuse dit son motif", () => {
  it("le motif : vide, zero, negatif, illisible refuses ; positif accepte, virgule comprise", () => {
    for (const x of ["", "  ", "0", "0,00", "-5", "abc", null, undefined])
      expect(zahlungBetragFehler(x), String(x)).toBe(ZAHLUNG_BETRAG_NICHT_POSITIV);
    for (const x of ["1", "850", "12,50", " 0.01 "])
      expect(zahlungBetragFehler(x), String(x)).toBe("");
  });

  it("la phrase existe en cinq langues", () => {
    for (const l of ["fr", "en", "tr", "pl", "ro"])
      expect(I18N[l][ZAHLUNG_BETRAG_NICHT_POSITIV], l).toBeTruthy();
  });

  it("l'ecran ne refuse plus en silence : la boite revient avec la saisie et le motif", () => {
    expect(CODE).not.toMatch(/if \(!\(\+betrag > 0\)\) return;/);
    expect(CODE).toMatch(/const grund = zahlungBetragFehler\(a\.text\);/);
    expect(CODE).toMatch(/fehler = tt\(grund\);\s*letzte = String\(a\.text\);\s*toast && toast\(fehler, "err"\);/);
    expect(CODE).toMatch(/letzte != null \? \{ vorgabe: letzte \} : \{ vorgabe: String\(zahlungVorgabe\(z\)\) \}/);
    expect(CODE).toMatch(/details: fehler,/);
    // l'ecriture ne vient qu'apres un montant accepte
    const i = CODE.indexOf("const grund = zahlungBetragFehler");
    const j = CODE.indexOf("unterkunftZahlungRepository.erfassen(z.id");
    expect(i).toBeGreaterThan(0);
    expect(j).toBeGreaterThan(i);
  });
});
