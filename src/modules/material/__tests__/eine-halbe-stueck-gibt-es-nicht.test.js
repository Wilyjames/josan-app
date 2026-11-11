// ============================================================
//  11.11.2026 · REVUE c-material §17.22 — P004-01 (« une pièce se rend
//  entière ») JUGEAIT AVEC LE JUGE LE PLUS ÉTROIT, ET NE GARDAIT QU'UNE
//  PORTE SUR QUATRE.
//
//  ① LE JUGE. La règle demandait `normEinheit(einheit) === "stück"`.
//  `normEinheit` (logic.js:142) ne connaît que « stk », « stück », « stueck »,
//  « st », et elle NE PLIE PAS les accents. La table des familles
//  (`einheitFamilie`), que la maison nomme elle-même « l'élargissement de
//  `normEinheit` », connaît en plus « stck », « stuck » (sans tréma, tel qu'on
//  le tape vite), « stuecke », « stucke », « pcs ». Un article écrit « Stck »
//  ou « Stuck » échappait donc à la règle : 0,5 pièce passait, et c'était ÉCRIT.
//
//  ② LES PORTES. La règle vivait dans `rueckgabeEinreichen` SEULE. Le comptoir
//  (`bewegungBuchen`, les deux sens) et la perte (`verlustBuchen`) ne la
//  portaient pas : une demi-pièce pouvait sortir du Lager, y rentrer, ou être
//  déclarée perdue. Balayage de famille (§17.12) ; la phrase est celle qui
//  existait déjà, aucune phrase neuve n'entre.
//
//  AUCUN BANC NE TENAIT P004-01 — ni le juge, ni la porte. Celui-ci le tient.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { istStueckArtikel, stueckGanzFehler, normEinheit } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const PHRASE = "Stückzahl muss eine ganze Zahl sein";
const BS = "HALBE-Baustelle";
const RECHT = { rolle: "material" };

describe("§17.22 ① le juge connaît toutes les formes de la pièce", () => {
  for (const e of ["Stück", "stück", "Stk", "stk", "St", "Stck", "Stuck", "stueck", "Stücke", "pcs"])
    it(`« ${e} » se compte en pièces`, () => {
      expect(istStueckArtikel({ einheit: e })).toBe(true);
    });
  for (const e of ["Meter", "m", "lfm", "kg", "Rolle", "Box", "Set", "Paar"])
    it(`« ${e} » n'est pas une pièce — ses décimales sont légitimes`, () => {
      expect(istStueckArtikel({ einheit: e })).toBe(false);
    });
  it("sans unité écrite, le catalogue dit « Stück » (artikelEinheit)", () => {
    expect(istStueckArtikel({})).toBe(true);
    expect(istStueckArtikel(null)).toBe(true);
  });
});

describe("§17.22 ② LE TROU, MESURÉ : l'ancien juge ne voyait pas ces articles", () => {
  for (const e of ["Stck", "Stuck", "Stücke", "pcs"])
    it(`« ${e} » : l'ancien juge disait « pas une pièce », le nouveau dit « pièce »`, () => {
      expect(normEinheit(e)).not.toBe("stück");      // le juge étroit, tel qu'il est
      expect(istStueckArtikel({ einheit: e })).toBe(true);
      expect(stueckGanzFehler({ einheit: e }, 0.5)).toBe(PHRASE);
    });
});

describe("§17.22 ③ le motif, et ce qu'il ne dit pas", () => {
  it("une demi-pièce est refusée, et le refus NOMME sa raison", () => {
    expect(stueckGanzFehler({ einheit: "Stück" }, 0.5)).toBe(PHRASE);
    expect(stueckGanzFehler({ einheit: "Stück" }, 2.0001)).toBe(PHRASE);
  });
  it("une pièce entière passe ; une longueur garde ses décimales", () => {
    expect(stueckGanzFehler({ einheit: "Stück" }, 3)).toBe("");
    expect(stueckGanzFehler({ einheit: "Meter" }, 12.5)).toBe("");
  });
  it("zéro et le vide ne sont PAS son affaire — une autre règle les tient déjà", () => {
    expect(stueckGanzFehler({ einheit: "Stück" }, 0)).toBe("");
    expect(stueckGanzFehler({ einheit: "Stück" }, -1)).toBe("");
    expect(stueckGanzFehler({ einheit: "Stück" }, "")).toBe("");
  });
});

describe("§17.22 ④ une seule autorité — l'écran lit le juge de la porte", () => {
  it("`MaterialMaBereich` n'a plus sa copie étroite de la règle", () => {
    const src = fs.readFileSync(path.join(process.cwd(),
      "src/modules/material/components/MaterialMaBereich.jsx"), "utf8");
    expect(src).toContain("stueckGanzFehler(artikel, mengeNum)");
    expect(src).not.toMatch(/normEinheit\([^)]*\)\s*===\s*"stück"/);
  });
});

const halbeWelt = async (einheit) => {
  const art = await materialRepository.inventarSpeichern({ ...RECHT, name: "HALBE-Artikel " + einheit,
    kategorie: "signalmittel", einheit, bestand: 10, mindest: 0, preis: 12 });
  return art;
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material" });
});

describe("§17.22 ⑤ LES QUATRE PORTES refusent la demi-pièce — et n'écrivent rien", () => {
  it("le comptoir, à la SORTIE (`bewegungBuchen` ausgabe) — article écrit « Stck »", async () => {
    const art = await halbeWelt("Stck");
    await expect(materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 0.5,
      baustelle: BS, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" })).rejects.toThrow(PHRASE);
    expect((await materialRepository.uebersicht()).bewegungen).toHaveLength(0);
  });

  it("le comptoir, au RETOUR (`bewegungBuchen` rueckgabe)", async () => {
    const art = await halbeWelt("Stuck");
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 4,
      baustelle: BS, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
    await expect(materialRepository.bewegungBuchen({ artikelId: art.id, typ: "rueckgabe", menge: 1.5,
      baustelle: BS, wer: "Bertil" })).rejects.toThrow(PHRASE);
    expect((await materialRepository.uebersicht()).bewegungen).toHaveLength(1);
  });

  it("le retour du Mitarbeiter (`rueckgabeEinreichen`), la porte d'origine de P004-01", async () => {
    const art = await halbeWelt("Stck");
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 4,
      baustelle: BS, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
    await expect(materialRepository.rueckgabeEinreichen({ artikelId: art.id, baustelle: BS, menge: 0.5,
      maId: "p-bertil", maName: "Bertil", fotoId: "foto-1722" })).rejects.toThrow(PHRASE);
    expect((await materialRepository.uebersicht()).rueckgaben).toHaveLength(0);
  });

  it("la perte (`verlustBuchen`) — une demi-pièce ne se perd pas non plus", async () => {
    const art = await halbeWelt("pcs");
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 4,
      baustelle: BS, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
    await expect(materialRepository.verlustBuchen({ artikelId: art.id, art: "verlust", baustelle: BS,
      menge: 0.5, grund: "weg", wer: "Nadja Lager", ...RECHT })).rejects.toThrow(PHRASE);
    expect((await materialRepository.uebersicht()).bewegungen).toHaveLength(1);
  });

  it("témoin — une LONGUEUR garde ses décimales, aux quatre portes", async () => {
    const art = await halbeWelt("Meter");
    const a = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 7.5,
      baustelle: BS, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
    expect(a.menge).toBe(7.5);
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "rueckgabe", menge: 2.5, baustelle: BS, wer: "Bertil" });
    await materialRepository.verlustBuchen({ artikelId: art.id, art: "verlust", baustelle: BS,
      menge: 1.5, grund: "zerschnitten", wer: "Nadja Lager", ...RECHT });
    const r = await materialRepository.rueckgabeEinreichen({ artikelId: art.id, baustelle: BS, menge: 0.5,
      maId: "p-bertil", maName: "Bertil", fotoId: "foto-1722b" });
    expect(r.menge).toBe(0.5);
  });

  it("témoin — une pièce ENTIÈRE passe, article écrit « Stck »", async () => {
    const art = await halbeWelt("Stck");
    const a = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 3,
      baustelle: BS, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
    expect(a.menge).toBe(3);
  });
});
