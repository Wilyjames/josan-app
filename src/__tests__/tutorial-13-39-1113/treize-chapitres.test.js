// ============================================================
//  tutorial-13-39-1113 · LES 13 CHAPITRES DONT UNE ÉTAPE N'AVAIT PAS SON
//  ÉLÉMENT À L'ÉCRAN (RAPPORT-a-mod-tutorial-1111.md, « Reste »).
//  Sans navigateur : on lit les chapitres (données) et la source des écrans.
//  Une étape ne vise plus un élément qui n'existe qu'avec une donnée absente
//  du monde d'exercice ; elle DIT le geste (`anker: null`) ou le précède
//  d'un toucher. Le rejeu à l'écran (360/820/1440) se fait à part (nav37).
// ============================================================
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { alleKapitel } from "../../lib/tutorial/kapitel/index.js";
import { kapitelPruefen } from "../../lib/tutorial/lauf.js";
import { tippZiel } from "../../modules/tutorial/hostGesten.js";

const quelle = (p) => fs.readFileSync(path.join(process.cwd(), "src", p), "utf8");
const K = new Map(alleKapitel().map((k) => [k.id, k]));
const schritt = (kid, sid) => (K.get(kid)?.schritte || []).find((s) => s.id === sid);
const anker = (kid) => (K.get(kid)?.schritte || []).map((s) => s.anker).filter(Boolean);

// Les ancres qui ne se rendent qu'avec une donnée, ou après un geste préalable.
const BEDINGT = {
  "fp-fahrzeuge": ["fp.unnoetig"],
  "fp-protokolle": ["fp.anfragen", "fp.protokolle", "fp.protokoll-unterschrift"],
  "vw-nachweis-pruefen": ["verwaltung.dokument-geprueft"],
  "tl-abweichungen-lesen": ["df.abschluss", "df.abweichungen", "df.widersprueche"],
  "tl-durchfuehrung-pruefen": ["df.zuruecknehmen"],
  "tl-lnw-vorbereiten": ["lnwv.vorlage", "lnwv.unterschreitung"],
  "lohn-abweichung-klaeren": ["ze-chip-abweichung", "ze-abr-minuten"],
  "lohn-stunden-pruefen": ["ze-chip-abweichung", "ze-abr-minuten"],
};

describe("tutorial-13 · aucune étape ne vise un élément conditionnel", () => {
  for (const [kid, liste] of Object.entries(BEDINGT)) {
    it(kid, () => {
      expect(K.has(kid)).toBe(true);
      for (const a of liste) expect(anker(kid)).not.toContain(a);
      expect(kapitelPruefen(K.get(kid))).toBe(null);
    });
  }
});

describe("tutorial-13 · fp-protokolle : la signature sur le bouton de la carte", () => {
  it("l'ancre neuve existe dans la source (bouton « Protokoll unterschreiben »)", () => {
    expect(schritt("fp-protokolle", "unterschrift").anker).toBe("fuhrpark-protokoll-unterschreiben");
    expect(quelle("modules/fuhrpark/components/FuhrparkBereich.jsx")).toMatch(/data-anker="fuhrpark-protokoll-unterschreiben"/);
  });
  it("une étape anker null est acceptée par le moteur (texte seul, sans halo)", () => {
    for (const kid of ["fp-protokolle", "vw-nachweis-pruefen", "tl-lnw-vorbereiten"]) {
      expect(K.get(kid).schritte.some((x) => x.anker === null && x.geste === "lesen"), kid).toBe(true);
      expect(kapitelPruefen(K.get(kid)), kid).toBe(null);
    }
    expect(quelle("modules/tutorial/TutorialSpieler.jsx")).toContain("if (!rahmen || !schritt.anker) return null;");
  });
});

describe("tutorial-13 · le toucher préalable est là", () => {
  it("vw-nachweis-erfassen / -pruefen : la personne d'abord", () => {
    for (const kid of ["vw-nachweis-erfassen", "vw-nachweis-pruefen"]) {
      const s = K.get(kid).schritte;
      const i = s.findIndex((x) => x.anker === "verwaltung.uebersicht.zeile" && x.geste === "tippen");
      expect(i, kid).toBeGreaterThan(-1);
      const j = s.findIndex((x) => /^verwaltung\.dokument/.test(x.anker || ""));
      expect(j === -1 || i < j, kid).toBe(true);
    }
  });
  it("tl-lnw-vorbereiten : le Bereich « Vorbereitung » d'abord ; Vorlage et Unterschreitung DITES", () => {
    expect(K.get("tl-lnw-vorbereiten").schritte[0].anker).toBe("ln.bereich-vorbereitung");
    expect(schritt("tl-lnw-vorbereiten", "vorlage").anker).toBe(null);
    expect(schritt("tl-lnw-vorbereiten", "unterschreitung").anker).toBe(null);
    expect(schritt("tl-lnw-vorbereiten", "vorlage").satz).toMatch(/Baustelle gewählt/);
  });
  it("vw-nachweis-pruefen 3 : « Geprüft » dit, avec la condition du bouton", () => {
    expect(schritt("vw-nachweis-pruefen", "geprueft").anker).toBe(null);
    expect(schritt("vw-nachweis-pruefen", "geprueft").satz).toMatch(/noch nicht geprüft/);
    // la condition qui justifie l'étape dite : le bouton n'existe que pour une pièce pas encore prüft
    expect(quelle("modules/verwaltung/components/VerwaltungBereich.jsx")).toMatch(/pr !== "geprueft"/);
  });
});

describe("tutorial-13 · el-planungsassistent au téléphone (360 px)", () => {
  const k = K.get("el-planungsassistent");
  it("une étape ouvre le tiroir avant « Woche vorschlagen »", () => {
    const ids = k.schritte.map((s) => s.id);
    expect(ids.indexOf("oeffnen")).toBeGreaterThan(-1);
    expect(ids.indexOf("oeffnen")).toBeLessThan(ids.indexOf("vorschlagen"));
    const s = schritt("el-planungsassistent", "oeffnen");
    expect(s.anker).toBe("planung.panel");
    expect(s.geste).toBe("tippen");
    expect(s.beweis).toEqual({ art: "anker_da", anker: "planung.woche-vorschlagen" });
    expect(kapitelPruefen(k)).toBe(null);
  });
  it("la ligne du téléphone se désigne comme le geste du panneau", () => {
    const src = quelle("modules/einsatzsteuerung/components/PlanungsPanel.jsx");
    expect(src).toMatch(/dispo-falte-kopf" data-anker="planung\.tiroir-oeffnen" data-tut-tipp=""/);
    expect((src.match(/data-tut-tipp/g) || []).length).toBe(1);
    // « Woche vorschlagen » vit dans le tiroir au téléphone (raison de l'étape)
    expect(src).toMatch(/telefon && !nurLesen \? <div className="pa2-akt pa2-tiroir-geste">\{vorschlagKnopf\}/);
  });
  it("« Zeig es mir » touche la ligne visible désignée, sinon l'élément lui-même", () => {
    const rect = (v) => () => (v ? { width: 100, height: 40 } : { width: 0, height: 0 });
    const zeile = { tagName: "BUTTON", getBoundingClientRect: rect(true) };
    const panel = { tagName: "SECTION", querySelectorAll: (s) => (s === "[data-tut-tipp]" ? [zeile] : []) };
    expect(tippZiel(panel)).toBe(zeile);
    const versteckt = { tagName: "BUTTON", getBoundingClientRect: rect(false) };
    const buero = { tagName: "SECTION", querySelectorAll: () => [versteckt] };
    expect(tippZiel(buero)).toBe(buero);
    expect(tippZiel({ tagName: "SECTION" }).tagName).toBe("SECTION");
  });
});
