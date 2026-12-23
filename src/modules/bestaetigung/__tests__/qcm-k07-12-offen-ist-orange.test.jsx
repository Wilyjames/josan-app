// ============================================================
//  QCM K07.12 — „OFFEN" IM PLAN IST ORANGE, NICHT ROT.
//
//  DER ENTSCHEID. Inhaber-QCM vom 30.10.2026, Zeile K07.12
//  (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md:181):
//  « Couleur de « ouvert » dans le plan — a) Orange, comme la description ».
//  Die Beschreibung der App sagt seit immer „orange für offen"; der Schirm
//  malte rot. Der Inhaber entscheidet für die Beschreibung.
//
//  WAS SICH ÄNDERT, UND WAS NICHT. Genau eine Farbe: `offen`. Das Rot
//  bleibt dem Refus (`abgelehnt`) — der Inhaber-Entscheid nennt es selbst
//  („le rouge reste pour « refusé »", COCKPIT-TEST/STAND.md:607). Grün
//  bleibt grün, `pendeln` und `geaendert` bleiben orange.
//
//  ZWEI STELLEN, EIN RICHTER. Die Tafel der Farben lebt an einer Stelle
//  (`FARBE`, bestaetigung/logic.js:255) und alle Schirme lesen sie über
//  `farbeFuer`. Eine einzige Stelle malte daneben von Hand: die Puce der
//  offenen Schichten im Wochenbrett (UnbestaetigtBoard.jsx:587). Beide
//  werden hier gehalten, damit keine dritte Autorität entsteht.
//
//  DER RÜCKFALL. `farbeFuer` gab einem unbekannten Zustand „rot", während
//  der Schirm für denselben Zustand das WORT „offen" schreibt
//  (`ST_WORT[st] || ST_WORT.offen`, UnbestaetigtBoard.jsx:737). Wort und
//  Farbe widersprachen sich. Der Rückfall ist jetzt die Farbe von `offen`.
//
//  ERFUNDENE DATEN: „Baustelle Muster", Personen „Muster".
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import BestaetigungsStand from "../components/BestaetigungsStand.jsx";
import { FARBE, STAND_WORT, farbeFuer } from "../logic.js";

const LOGIC = readFileSync("src/modules/bestaetigung/logic.js", "utf8");
const BRETT = readFileSync("src/modules/bestaetigung/components/UnbestaetigtBoard.jsx", "utf8");
const STYLES = readFileSync("src/styles.js", "utf8");

const TAG = "19.10-25.10.26";

/** Anna hält zwei fällige Schichten, Bero eine. Nichts ist beantwortet,
 *  solange `stati` leer bleibt: beide stehen auf `offen`. */
const woche = () => ({
  tag: TAG, monday: "2026-10-19",
  blocks: [
    { titles: ["Baustelle Muster", "Baustelle Muster"],
      days: [{ uhrzeit: "07:00-15:00" }, { uhrzeit: "07:00-15:00" }],
      pers: [
        { perDay: [{ gemeldet: "Anna Muster" }, { gemeldet: "Anna Muster" }] },
        { perDay: [{ gemeldet: "Bero Muster" }, {}] },
      ] },
  ],
});

const rendre = (statusMap = new Map()) => renderToStaticMarkup(
  createElement(BestaetigungsStand, { week: woche(), statusMap }));

describe("QCM K07.12 — « offen » ist orange", () => {
  it("① die Tafel der Farben malt `offen` orange", () => {
    expect(FARBE.offen).toBe("orange");
    expect(farbeFuer("offen")).toBe("orange");
  });

  it("② das Rot bleibt dem Refus — und nur ihm", () => {
    expect(FARBE.abgelehnt).toBe("rot");
    expect(farbeFuer("abgelehnt")).toBe("rot");
    const rote = Object.entries(FARBE).filter(([, f]) => f === "rot").map(([st]) => st);
    expect(rote, "genau ein roter Zustand").toEqual(["abgelehnt"]);
  });

  it("③ die drei anderen Zustände bleiben, wie sie waren", () => {
    expect(FARBE.bestaetigt).toBe("gruen");
    expect(FARBE.pendeln).toBe("orange");
    expect(FARBE.geaendert).toBe("orange");
  });

  it("④ ein unbekannter Zustand trägt die Farbe von `offen` — Wort und Farbe sagen dasselbe", () => {
    // Der Schirm schreibt für einen unbekannten Zustand das Wort „offen"
    // (`ST_WORT[st] || ST_WORT.offen`). Gäbe `farbeFuer` dazu rot, stünde
    // ein oranges Wort in roter Farbe.
    expect(farbeFuer("was-auch-immer")).toBe(FARBE.offen);
    expect(farbeFuer(undefined)).toBe(FARBE.offen);
    expect(farbeFuer("")).toBe(FARBE.offen);
  });

  it("⑤ fünf Antworten und « abwesend » (23.12.2026), je ein Wort — der Vertrag von SIM5 A16 bleibt", () => {
    expect(Object.keys(FARBE)).toHaveLength(6);
    expect(Object.keys(STAND_WORT).sort()).toEqual(Object.keys(FARBE).sort());
    expect(new Set(Object.values(FARBE))).toEqual(new Set(["gruen", "orange", "rot", "blau"]));
  });

  it("⑥ das Wochenbrett malt seine Puce der offenen Schichten orange, das Refus bleibt rot", () => {
    const zeile = BRETT.split("\n").find((l) => l.includes("chip(z.offen.length"));
    expect(zeile, "die Zeile existiert").toBeTruthy();
    expect(zeile, "orange").toContain('"orange"');
    expect(zeile, "kein Rot mehr").not.toMatch(/"rot"/);
    const refus = BRETT.split("\n").find((l) => l.includes("chip(z.abgelehnt.length"));
    expect(refus, "das Refus behält sein Rot").toContain('"rot2"');
  });

  it("⑦ keine zweite Farbtafel: der Schirm liest `farbeFuer`", () => {
    expect(BRETT).toMatch(/farbeFuer\(/);
    expect(BRETT, "keine eigene Tafel der fünf Zustände").not.toMatch(/const ST_FARBE\s*=/);
  });

  it("⑧ die Quelle behauptet nicht mehr, das Haus male `offen` rot", () => {
    // logic.js:445 erklärte das Wort `offen`: « GRIS là où la maison le
    // peint rouge ». Der Satz war der Grund, warum die Personalakte ihr
    // Grau aufgab — er muss jetzt die neue Farbe nennen.
    const satz = LOGIC.split("\n").filter((l) => /peint|malt/.test(l)).join("\n");
    expect(satz, "der Satz steht noch da").toBeTruthy();
    expect(satz, "und nennt orange").toMatch(/orange/);
    expect(satz, "nicht mehr rouge/rot").not.toMatch(/rouge|rot\b/);
  });

  it("⑨ SCHIRM — eine Woche, in der nichts beantwortet ist, trägt keine rote Pille", () => {
    const html = rendre();
    expect(html, "die offenen Schichten stehen da").toContain("offen");
    expect(html, "orange").toContain("bst-pill orange");
    expect(html, "und nirgends rot").not.toContain("bst-pill rot");
  });

  it("⑩ SCHIRM — sobald jemand ablehnt, ist das Rot wieder da", () => {
    const html = rendre(new Map([[`${TAG}_0_0_0`, { st: "abgelehnt" }]]));
    expect(html, "abgelehnt").toContain("abgelehnt");
    expect(html, "rot für das Refus").toContain("bst-pill rot");
  });

  it("⑪ die Klassen, die die Puce braucht, stehen in styles.js", () => {
    expect(STYLES).toContain(".bst-pill.orange");
    expect(STYLES).toContain(".ub-chip.orange");
  });
});
