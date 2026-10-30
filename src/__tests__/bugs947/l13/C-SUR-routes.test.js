// ============================================================
//  BUGS-947 · L13 — LES CINQ C-SUR DE LA PARTIE C, ROUTES DEPUIS L14.
//
//  Le classeur de la coordination prefixait « src/ » aveuglement : la
//  partie C cite ses chemins sans « src/modules/ », donc
//  « statistik/logic.js » est devenu « src/statistik/logic.js », n a
//  correspondu a aucun perimetre, et est tombe dans L14. Ils sont a L13.
//
//  JOSAN-V2-L01 (P1) · un cout mensuel date du 29, 30 ou 31 debordait :
//    fevrier n avait rien, mars etait compte DEUX fois.
//  JOSAN-V2-L10 (P1) · retirer le premier jour d un sejour OUVERT
//    supprimait tout le sejour.
//  JOSAN-V2-L17 (P3) · la navigation mois par mois sautait fevrier, ou ne
//    bougeait pas du tout.
//  JOSAN-V2-L16 (P3) · les Nachtraege en « pruefung » n etaient pas
//    comptes ouverts.
//  (JOSAN-V2-L09 est traite dans son propre fichier, avec les quatre
//   constats prioritaires du brief.)
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { expandRecurring } from "../../../modules/statistik/logic.js";
import { unterkunftRepository } from "../../../modules/unterkunft/repository.js";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

// ------------------------------------------------------------
//  JOSAN-V2-L01 — le 31 ne deborde plus
// ------------------------------------------------------------
describe("JOSAN-V2-L01 — un loyer du 31 ne saute plus fevrier", () => {
  const miete = (datum, rhythmus = "monatlich", guelltigBis = null) => ([{
    id: "kp-1", kategorie: "leasing", bezeichnung: "Buero", betrag: 900,
    datum, rhythmus, ...(guelltigBis ? { guelltigBis } : {}),
  }]);

  it("le defaut, mesure sans le code : Date deborde, il ne refuse pas", () => {
    // 2026-01-31 + 1 mois « a la main » : le 31 fevrier = le 3 mars.
    const d = new Date(2026, 0 + 1, 31, 12);
    expect(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`)
      .toBe("2026-03-03");
  });

  it("douze mois depuis le 31 janvier : un par mois, aucun double", () => {
    const out = expandRecurring(miete("2026-01-31", "monatlich", "2026-12-31"));
    const monate = out.map((x) => x.datum.slice(0, 7));
    expect(monate).toEqual(["2026-01", "2026-02", "2026-03", "2026-04", "2026-05",
      "2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"]);
    expect(new Set(monate).size, "aucun mois compte deux fois").toBe(12);
  });

  it("le jour se plafonne au dernier du mois, puis revient", () => {
    const out = expandRecurring(miete("2026-01-31", "monatlich", "2026-05-31"));
    expect(out.map((x) => x.datum)).toEqual([
      "2026-01-31",
      "2026-02-28",   // 2026 n'est pas bissextile
      "2026-03-31",
      "2026-04-30",
      "2026-05-31",
    ]);
  });

  it("une annee bissextile donne bien le 29", () => {
    const out = expandRecurring(miete("2028-01-31", "monatlich", "2028-02-29"));
    expect(out.map((x) => x.datum)).toEqual(["2028-01-31", "2028-02-29"]);
  });

  it("le 30 deborde aussi, et ne deborde plus", () => {
    const out = expandRecurring(miete("2026-01-30", "monatlich", "2026-03-30"));
    expect(out.map((x) => x.datum)).toEqual(["2026-01-30", "2026-02-28", "2026-03-30"]);
  });

  it("trimestriel depuis le 31 : quatre echeances, quatre mois distincts", () => {
    const out = expandRecurring(miete("2026-01-31", "quartalsweise", "2026-12-31"));
    expect(out.map((x) => x.datum)).toEqual([
      "2026-01-31", "2026-04-30", "2026-07-31", "2026-10-31"]);
  });

  it("un jour sans piege ne bouge pas d un cran", () => {
    const out = expandRecurring(miete("2026-01-15", "monatlich", "2026-04-15"));
    expect(out.map((x) => x.datum)).toEqual([
      "2026-01-15", "2026-02-15", "2026-03-15", "2026-04-15"]);
  });

  it("une ligne non recurrente passe telle quelle", () => {
    const out = expandRecurring(miete("2026-01-31", "einmalig"));
    expect(out).toHaveLength(1);
    expect(out[0].datum).toBe("2026-01-31");
  });
});

// ------------------------------------------------------------
//  JOSAN-V2-L10 — le sejour ouvert survit a son premier jour
// ------------------------------------------------------------
describe("JOSAN-V2-L10 — retirer un jour ne supprime plus le sejour", () => {
  const haus = () => unterkunftRepository.anlegen(
    { name: "P-L10-HAUS", adresse: "P-L10-WEG 1", plaetze: 4 }, "banc");

  it("sejour OUVERT : le premier jour part, les nuits suivantes restent", async () => {
    const u = await haus();
    await unterkunftRepository.belegen(u.id,
      { maId: "m1", name: "P-L10-MANN", von: "2026-10-05", bis: "" }, "banc");

    await unterkunftRepository.tagSetzen(
      { maId: "m1", name: "P-L10-MANN", datum: "2026-10-05", unterkunftId: null }, "banc");

    const nach = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(nach.belegungen, "le sejour est toujours la").toHaveLength(1);
    expect(nach.belegungen[0].von, "il repart au lendemain").toBe("2026-10-06");
    expect(nach.belegungen[0].bis, "et il reste ouvert").toBe("");
  });

  it("sejour D UN SEUL JOUR : il ne reste rien, et c'est juste", async () => {
    const u = await haus();
    await unterkunftRepository.belegen(u.id,
      { maId: "m1", name: "P-L10-MANN", von: "2026-10-05", bis: "2026-10-05" }, "banc");

    await unterkunftRepository.tagSetzen(
      { maId: "m1", name: "P-L10-MANN", datum: "2026-10-05", unterkunftId: null }, "banc");

    const nach = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(nach.belegungen).toHaveLength(0);
  });

  it("sejour BORNE : le premier jour part, la fin ne bouge pas", async () => {
    const u = await haus();
    await unterkunftRepository.belegen(u.id,
      { maId: "m1", name: "P-L10-MANN", von: "2026-10-05", bis: "2026-10-09" }, "banc");

    await unterkunftRepository.tagSetzen(
      { maId: "m1", name: "P-L10-MANN", datum: "2026-10-05", unterkunftId: null }, "banc");

    const nach = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(nach.belegungen).toHaveLength(1);
    expect(nach.belegungen[0].von).toBe("2026-10-06");
    expect(nach.belegungen[0].bis).toBe("2026-10-09");
  });
});

// ------------------------------------------------------------
//  JOSAN-V2-L17 — la navigation mois par mois
// ------------------------------------------------------------
describe("JOSAN-V2-L17 — un pas de mois se compte en mois", () => {
  // `verschiebe` n'est pas exporte (c'est un detail de l'ecran) : on mesure
  // la regle sur le TEXTE de la source, et l arithmetique a cote.
  const SRC = readFileSync(
    new URL("../../../modules/statistik/components/StatistikBereich.jsx", import.meta.url),
    "utf8");

  it("le defaut, mesure sans le code : setMonth deborde", () => {
    const d = new Date("2026-01-31T12:00:00");
    d.setMonth(d.getMonth() + 1);
    expect(d.getMonth(), "fevrier etait INATTEIGNABLE").toBe(2);  // mars
    const e = new Date("2026-03-31T12:00:00");
    e.setMonth(e.getMonth() - 1);
    expect(e.getMonth(), "le bouton ne changeait pas de mois").toBe(2);  // mars
  });

  it("avec le premier du mois pose d abord, chaque pas tombe juste", () => {
    for (const [start, pas, erwartet] of [
      ["2026-01-31T12:00:00", +1, 1],   // fevrier
      ["2026-03-31T12:00:00", -1, 1],   // fevrier
      ["2026-05-31T12:00:00", +1, 5],   // juin
      ["2026-08-31T12:00:00", -1, 6],   // juillet
    ]) {
      const d = new Date(start);
      d.setDate(1);
      d.setMonth(d.getMonth() + pas);
      expect(d.getMonth()).toBe(erwartet);
    }
  });

  it("la source pose bien `setDate(1)` avant de changer de mois", () => {
    // K4-Lücke G16 : le pas vaut 3 mois en « quartal » — `setDate(1)` reste AVANT `setMonth`.
    expect(SRC).toMatch(/d\.setDate\(1\);\s*\n\s*d\.setMonth\(d\.getMonth\(\) \+ richtung \* \(periode === "quartal" \? 3 : 1\)\);/);
  });

  it("et avant de changer d annee — le 29 fevrier a le meme piege", () => {
    expect(SRC).toMatch(/d\.setDate\(1\);\s*\n\s*d\.setFullYear\(d\.getFullYear\(\) \+ richtung\);/);
    const d = new Date("2028-02-29T12:00:00");
    d.setFullYear(d.getFullYear() + 1);
    expect(d.getMonth(), "sans le correctif : mars").toBe(2);
  });
});

// ------------------------------------------------------------
//  JOSAN-V2-L16 — « pruefung » est ouvert
// ------------------------------------------------------------
describe("JOSAN-V2-L16 — un Nachtrag en relecture est ouvert", () => {
  const SRC = readFileSync(
    new URL("../../../modules/projekte/components/ProjekteBereich.jsx", import.meta.url),
    "utf8");

  it("les trois statuts non regles sont comptes", () => {
    const m = SRC.match(/\["erfasst", "pruefung", "eingereicht"\]\.includes\(n\.status\)/);
    expect(m, "la carte compte aussi la Prüfung").toBeTruthy();
  });

  it("le circuit du 9.3 place bien pruefung AVANT eingereicht", async () => {
    const { NACHTRAG_STATUS } = await import("../../../modules/projekte/logic.js");
    expect(NACHTRAG_STATUS).toContain("pruefung");
    expect(NACHTRAG_STATUS.indexOf("pruefung"))
      .toBeLessThan(NACHTRAG_STATUS.indexOf("eingereicht"));
  });

  it("et les statuts REGLES ne sont pas comptes ouverts", () => {
    for (const st of ["genehmigt", "abgelehnt", "abgerechnet", "storniert"])
      expect(["erfasst", "pruefung", "eingereicht"].includes(st)).toBe(false);
  });
});
