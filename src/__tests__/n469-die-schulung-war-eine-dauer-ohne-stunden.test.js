// ============================================================
//  n°469 — UNE FORMATION ÉTAIT UNE PÉRIODE SANS DURÉE, ET LA PAIE LUI
//  DONNAIT HUIT HEURES PAR JOUR.
//
//  Trouvé le 12.10.2026 en contrôlant l'héritage du lot K8 (constat VT2609
//  n°5 du 11.09.2026, jamais corrigé depuis), par lecture du code.
//
//  CE QUI SE PASSAIT. Le Nachweis compte les jours d'une Schulung comme des
//  journées « UP » et les paie :
//
//      jeTag(s.von, s.bis, (iso) => out.push({ … stunden: +s.stundenProTag || stundenProTag }))
//      (src/modules/lohn/nachweis.js, la clef par défaut valant 8)
//
//  Or RIEN n'écrivait `s.stundenProTag` : ni le formulaire de la Verwaltung
//  (`thema`, `von`, `bis`, `kosten`, `baustelle`, `bezahlt`, `notiz`), ni la
//  porte `schulungSpeichern`, qui ne gardait pas ce champ. Une
//  Sicherheitsunterweisung d'une heure et une formation de deux jours
//  pleins étaient donc payées à l'identique : huit heures par jour. De
//  l'argent, et toujours dans le même sens.
//
//  LE CORRECTIF. La durée d'une journée de formation se saisit, la porte la
//  garde, la règle refuse l'impossible, et la paie la lit. Vide reste permis
//  et garde le comportement d'avant (la journée du contrat) : aucune Schulung
//  déjà saisie ne change de valeur.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { MEM, setDemo } from "../lib/storage.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";
import { sGet } from "../lib/storage.js";
import { schulungFehler } from "../modules/verwaltung/logic.js";
import { kategorienAusDaten } from "../modules/lohn/nachweis.js";

const RACINE = join(import.meta.dirname, "..", "..");

describe("n°469 · une formation dit ce qu'elle dure, et la paie la suit", () => {
  beforeEach(() => { setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; });

  it("① la porte garde la durée, et la rend telle quelle", async () => {
    await verwaltungRepository.schulungSpeichern({
      mitarbeiterId: "m01", thema: "Sicherheitsunterweisung UP",
      von: "2026-12-02", bis: "2026-12-02", stundenProTag: 1.5,
    });
    const liste = (await sGet("state:verwaltung", {})).schulungen || [];
    expect(liste.length).toBe(1);
    expect(liste[0].stundenProTag).toBe(1.5);
  });

  it("② vide reste vide : la journée du contrat, comme avant le correctif", async () => {
    await verwaltungRepository.schulungSpeichern({ mitarbeiterId: "m01", thema: "Erste Hilfe", von: "2026-12-03" });
    await verwaltungRepository.schulungSpeichern({ mitarbeiterId: "m02", thema: "Kran", von: "2026-12-03", stundenProTag: "" });
    const liste = (await sGet("state:verwaltung", {})).schulungen || [];
    expect(liste.length).toBe(2);
    for (const s of liste) expect(s.stundenProTag, s.thema).toBe(null);
  });

  it("③ la règle refuse une durée impossible, et laisse passer le vide", () => {
    const basis = { thema: "Kran", von: "2026-12-02" };
    expect(schulungFehler({ ...basis })).toBe(null);
    expect(schulungFehler({ ...basis, stundenProTag: "" })).toBe(null);
    expect(schulungFehler({ ...basis, stundenProTag: 0 })).toBe(null);
    expect(schulungFehler({ ...basis, stundenProTag: 8 })).toBe(null);
    expect(schulungFehler({ ...basis, stundenProTag: 24 })).toBe(null);
    expect(schulungFehler({ ...basis, stundenProTag: -1 })).toMatch(/Stunden\/Tag/);
    expect(schulungFehler({ ...basis, stundenProTag: 25 })).toMatch(/Stunden\/Tag/);
  });

  it("④ la paie lit la durée saisie, et la journée du contrat quand elle est vide", () => {
    const ma = { id: "m01", name: "M01" };
    const kurz = kategorienAusDaten({ ma, monat: "2026-12", stundenProTag: 8,
      schulungen: [{ mitarbeiterId: "m01", von: "2026-12-02", bis: "2026-12-02", stundenProTag: 1.5 }] });
    const ganz = kategorienAusDaten({ ma, monat: "2026-12", stundenProTag: 8,
      schulungen: [{ mitarbeiterId: "m01", von: "2026-12-02", bis: "2026-12-02" }] });
    const up = (x) => x.filter((t) => t.kuerzel === "UP");
    expect(up(kurz).length).toBe(1);
    expect(up(kurz)[0].stunden, "la formation d'une heure et demie est payée une heure et demie").toBe(1.5);
    expect(up(ganz)[0].stunden, "sans durée saisie, la journée du contrat").toBe(8);
  });

  it("⑤ l'écran offre le champ, et dit ce que le vide veut dire", () => {
    const jsx = readFileSync(join(RACINE, "src/modules/verwaltung/components/VerwaltungBereich.jsx"), "utf8");
    expect(jsx).toContain('tt("Stunden/Tag")');
    expect(jsx).toContain("stundenProTag: e.target.value");
    expect(jsx, "le vide est expliqué, pas deviné").toContain('placeholder={tt("aus dem Vertrag")}');
    // Le formulaire neuf porte le champ : sans cela, `form.stundenProTag` ne
    // serait défini qu'après la première frappe.
    expect(jsx).toMatch(/setForm\(\{ mitarbeiterId: "", thema: "", von: "", bis: "", stundenProTag: ""/);
  });
});
