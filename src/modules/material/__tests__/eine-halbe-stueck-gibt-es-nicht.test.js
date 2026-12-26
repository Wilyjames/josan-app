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
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import MaterialAktionSheet from "../components/MaterialAktionSheet.jsx";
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

// ============================================================
//  §17.22 (suite, même jour) — ET L'ÉCRAN LE DIT AVANT LE CLIC.
//  Étendre la règle aux quatre portes rouvrait, au comptoir, le silence que
//  S41 / n°288 / n°394 ont fermé : « l'écran ne découvre plus le refus au
//  dernier clic ». La feuille d'action porte donc la cause, à sa PLACE dans
//  l'ordre (juste après « une Menge > 0 », avant le plafond du Lager), et le
//  banc S41 l'exige lui-même — il compte les causes de la serrure et du motif
//  et les tient terme pour terme.
// ============================================================
describe("§17.22 ⑥ la feuille du comptoir dit la pièce entière AVANT le clic", () => {
  const SHEET = fs.readFileSync(path.join(process.cwd(),
    "src/modules/material/components/MaterialAktionSheet.jsx"), "utf8");

  it("elle lit le juge de la porte, pas une copie", () => {
    expect(SHEET).toContain("const stueckFehler = stueckGanzFehler(artikel, mengeNum);");
  });

  it("la serrure de l'Ausgabe la porte, à sa place dans l'ordre", () => {
    expect(SHEET).toContain("disabled={busy || !baustelleGueltig || !(mengeNum > 0) || !!stueckFehler || !!ausgabeWarnung");
  });

  it("le motif de l'Ausgabe la nomme, au même rang", () => {
    const i = SHEET.indexOf("const ausgabeSperrgrund =");
    const bloc = SHEET.slice(i, i + 700);
    expect(bloc.indexOf("stueckFehler")).toBeGreaterThan(bloc.indexOf('${tt("Menge")}'));
    expect(bloc.indexOf("stueckFehler")).toBeLessThan(bloc.indexOf("ausgabeWarnung"));
  });

  it("au RETOUR, la phrase se dit NUE — pas de calcul de plafond sur un refus qui n'en parle pas", () => {
    expect(SHEET).toContain(": stueckFehler ? tt(stueckFehler)");
    const i = SHEET.indexOf("const rueckgabeWarnung");
    // La fenêtre couvre la chaîne ENTIÈRE jusqu'au destinataire qui la suit —
    // §17.27 y a intercalé la cause « aucune Baustelle choisie » et son motif
    // écrit ; une fenêtre comptée en caractères se serait tue en silence.
    const bloc = SHEET.slice(i, SHEET.indexOf("const geplant ="));
    expect(bloc.indexOf("stueckFehler")).toBeLessThan(bloc.indexOf('${tt("gewählt")}'));
  });
});

// ============================================================
//  §17.22 ⑦ — ET LA FEUILLE EST RENDUE, PAS SEULEMENT LUE.
//
//  AVEU, écrit ici parce qu'il m'appartient : les quatre témoins ⑥ ci-dessus
//  LISENT la source de la feuille. Ils l'ont tous vue verte pendant que la
//  feuille, elle, JETAIT à chaque rendu — j'avais déclaré `stueckFehler`
//  APRÈS le motif du retour qui le lit (zone morte temporelle). C'est un banc
//  du voisin (`corr-g3-divers-1111/p074-1`, qui rend la feuille) qui l'a dit,
//  pas le mien. Un témoin qui lit un fichier ne tient pas un écran.
//
//  Ces trois cas-ci RENDENT la feuille, dans les deux sens, et mesurent ce
//  que l'homme au comptoir voit : le bandeau ⚠️, le bouton mort, et la cause
//  dans son `title` (S38). Le troisième est le témoin : avec une pièce
//  ENTIÈRE la phrase disparaît et la serrure nomme une AUTRE cause — preuve
//  que ces cas lisent bien la demi-pièce et non une serrure bloquée partout.
// ============================================================
describe("§17.22 ⑦ la feuille RENDUE dit la demi-pièce aux deux portes", () => {
  const ART = { id: "a-halb", name: "Halber Pfosten", einheit: "Stck", bestand: 10, kategorie: "signalmittel" };
  const BEW = [{ id: "b1", artikelId: "a-halb", typ: "ausgabe", menge: 4, baustelle: "BS-Nord",
    wer: "Lager", empfaenger: "Bertil", datum: "2026-11-01" }];
  const feuille = (startModus, menge) => renderToStaticMarkup(createElement(MaterialAktionSheet, {
    artikel: ART, bewegungen: BEW, baustellen: ["BS-Nord"], mitarbeiter: [{ id: "p1", name: "Bertil" }],
    wer: "Lager", mat: { rueckgaben: [] }, onClose: () => {}, toast: () => {},
    vorgabe: { baustelle: "BS-Nord", menge }, startModus, darfSchreiben: true }));

  it("à la SORTIE : bandeau, bouton mort, cause dans le title", () => {
    const html = feuille("ausgabe", 0.5);
    // 26.12.2026 : gezeichnetes Zeichen statt Emoji ; « § » = genau diese Ikone.
    expect(html.replace(/<span class="zeichen"[^>]*>.*?<\/span>/g, "§")).toContain(`<div class="warnrow" style="grid-column:1 / -1">§ <b>${PHRASE}</b></div>`);
    expect(html).toContain(`<button class="btn-prim" disabled="" title="${PHRASE}" data-anker="material.ausgabe-buchen">`);
  });

  it("au RETOUR : la même phrase, NUE — aucun calcul de plafond dessus", () => {
    const html = feuille("rueckgabe", 0.5);
    expect(html).toContain(`<button class="btn-prim" disabled="" title="${PHRASE}">✓ Zurücknehmen</button>`);
    expect(html, "« gewählt … möglich … zu viel … » parlerait d'un plafond ; le refus n'en parle pas")
      .not.toMatch(new RegExp(PHRASE + ":"));
  });

  it("TÉMOIN — 2 pièces entières : la phrase s'en va, et la serrure nomme sa vraie cause", () => {
    const html = feuille("ausgabe", 2);
    expect(html).not.toContain(PHRASE);
    expect(html).toContain('title="Fehlt: Wer nimmt es mit? (für die Rückverfolgung)"');
  });
});
