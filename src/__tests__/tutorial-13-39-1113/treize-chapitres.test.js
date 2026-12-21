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

// ============================================================
//  14.11.2026 · J5 (A11Y-TUTO, train 40) — LES TROIS CHAPITRES QUI N'AVAIENT
//  AUCUNE GARDE. Registre TRAIN-40.txt l.32 : « les 13 chapitres qui
//  pointaient vers un élément absent sont corrigés ».
//
//  Lecture faite le 14.11 : les 13 sont corrigés et J5 est absorbé dans le gel
//  39 (58fdd91534 est ancêtre de fe28c08b14 ; fe28c08b14..58fdd91534 est vide).
//  MAIS ce banc n'en nommait que DIX. Trois — st-beitraege, st-reihen,
//  pm-machbarkeit (RAPPORT-a-mod-tutorial-1111.md § « Reste », lignes
//  « statistiker » et « projektmanager ») — étaient corrigés dans les données
//  SANS qu'aucune assertion ne les tienne : un retour en arrière sur l'un
//  d'eux ne faisait tomber aucun banc. C'est ce trou qu'on ferme ici.
//
//  Aucune donnée du tutoriel n'est touchée : on épingle ce qui existe déjà.
// ============================================================
const SANS_ANKER = {
  // chapitre : les étapes dont l'élément n'existe que si une donnée est là.
  // La correction retenue (rapport, § « Reste ») : l'étape DIT le geste, `anker: null`.
  "st-beitraege": ["ungedeckt"],                        // rapport : st-beitraege 3
  "st-reihen": ["kein", "ohne-datum"],                  // rapport : st-reihen 3, 6
  "pm-machbarkeit": ["optionen", "wirtschaft", "variante"], // rapport : pm-machbarkeit 5-7
};

/** Rend la liste des fautes d'un chapitre : une étape épinglée qui a retrouvé une ancre. */
const fautesOhneAnker = (kap, sids) => sids
  .map((sid) => {
    const s = (kap?.schritte || []).find((x) => x.id === sid);
    if (!s) return `${kap?.id}/${sid} : étape disparue — l'ancrage de cette garde est faux`;
    if (s.anker !== null) return `${kap.id}/${sid} : anker: ${JSON.stringify(s.anker)} au lieu de null`;
    return null;
  })
  .filter(Boolean);

describe("J5 · les trois chapitres que ce banc ne nommait pas", () => {
  for (const [kid, sids] of Object.entries(SANS_ANKER)) {
    it(`${kid} : ses étapes conditionnelles DISENT le geste (anker: null)`, () => {
      const kap = K.get(kid);
      expect(kap, `${kid} a disparu — l'ancrage de cette garde est faux`).toBeTruthy();
      expect(fautesOhneAnker(kap, sids), "une étape épinglée a retrouvé une ancre").toEqual([]);
      for (const sid of sids) expect(schritt(kid, sid).geste, `${kid}/${sid}`).toBe("lesen");
      expect(kapitelPruefen(kap), kid).toBe(null);
    });
  }

  // pm-machbarkeit ④ est le seul cas où l'ancre RESTE, et c'est voulu : l'étape ③
  // touche le bouton et sa preuve est l'apparition de cette ancre même. Si ce
  // toucher partait, l'étape ④ viserait de nouveau un élément absent — sans que
  // rien ne le dise. D'où cette garde, qui tient les deux bouts.
  it("pm-machbarkeit : l'étape ④ garde son ancre PARCE QUE ③ la fait apparaître", () => {
    const pruefen = schritt("pm-machbarkeit", "pruefen");
    const tabelle = schritt("pm-machbarkeit", "tabelle");
    expect(pruefen, "l'étape ③ a disparu").toBeTruthy();
    expect(pruefen.geste, "③ ne touche plus rien : ④ viserait un élément absent").toBe("tippen");
    expect(pruefen.anker).toBe("machbarkeit.pruefen");
    expect(pruefen.beweis, "③ n'a plus de preuve").toBeTruthy();
    expect(pruefen.beweis.art).toBe("anker_da");
    expect(pruefen.beweis.anker, "la preuve de ③ n'est plus l'ancre de ④").toBe("machbarkeit.stand");
    expect(tabelle.anker, "④ ne vise plus ce que ③ fait apparaître").toBe("machbarkeit.stand");
    // et l'élément existe vraiment à l'écran
    expect(quelle("modules/projekte/components/MachbarkeitPanel.jsx"))
      .toMatch(/data-anker="machbarkeit\.stand"/);
  });

  // LA CONTRE-ÉPREUVE, dans le banc : on remet une ancre sur une étape épinglée
  // et la garde doit tomber. Sans elle, on ne saurait pas si elle mord.
  it("contre-épreuve : une ancre remise sur une étape épinglée fait tomber la garde", () => {
    const vrai = K.get("st-reihen");
    expect(fautesOhneAnker(vrai, SANS_ANKER["st-reihen"]), "le vrai chapitre est déjà en faute").toEqual([]);
    const mutant = { ...vrai, schritte: vrai.schritte.map((s) => (s.id === "kein" ? { ...s, anker: "wirtschaft.reihen.kein" } : s)) };
    const fautes = fautesOhneAnker(mutant, SANS_ANKER["st-reihen"]);
    expect(fautes.length, "la garde ne mord pas : elle serait verte par construction").toBe(1);
    expect(fautes[0]).toContain("st-reihen/kein");
    // et une étape disparue est dite, elle aussi
    const ampute = { ...vrai, schritte: vrai.schritte.filter((s) => s.id !== "ohne-datum") };
    expect(fautesOhneAnker(ampute, SANS_ANKER["st-reihen"])[0]).toContain("étape disparue");
  });
});
