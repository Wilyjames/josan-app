// ============================================================
//  QCM PK.1 — DIE LISTE DER ERSATZLEUTE, UND NUR SIE.
//
//  DER ENTSCHEID. Inhaber-QCM vom 30.10.2026, Zeile PK.1
//  (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md:144): « Plan : « facturé
//  comme » et remplacements — a) Oui, seulement la liste des remplaçants ;
//  le reste comme votre décision ». Also: die Liste JA, und sonst nichts.
//
//  WAS EIN ERSATZ IST. Die Zelle eines Plantages trägt zwei Namen
//  (lib/woche.js:781): `gemeldet` und `abgerechnet` — « facturé comme »,
//  die Person, die in Plan, LN und Lohn zählt. Beide da und verschieden =
//  jemand ist für jemanden eingesprungen (logic.js:3917: « Un remplaçant
//  déjà écrit en « Abgerechnet als » n'est jamais écrasé »).
//
//  WAS DIESE BANK HÄLT:
//   ① der Ersatz wird erkannt, und nur er;
//   ② eine Zelle mit nur EINEM Namen ist kein Ersatz — auch die, die nur
//     `abgerechnet` trägt (dort ist nichts gemeldet worden);
//   ③ ein zusätzliches Leerzeichen ist nicht ein anderer Mensch
//     (`gleicherName`, Gesetz n°321);
//   ④ die Liste liegt in einer festen Ordnung (Tag, Baustelle, Posten);
//   ⑤ das Maß zählt Zellen UND Köpfe getrennt;
//   ⑥ der Satz nennt beides und schweigt, wenn niemand einsprang;
//   ⑦ KEINE ZWEITE AUTORITÄT: die Zahlen stimmen mit `weekEinsaetze`, und
//     eine Schicht ohne Namen zählt nirgends;
//   ⑧ NICHTS WIRD GESCHRIEBEN: die Woche kommt unverändert zurück;
//   ⑨ SCHIRM: die Liste trägt beide Namen je Zeile;
//   ⑩ SCHIRM: ohne Ersatz rendert nichts — der Plan bleibt frei;
//   ⑪ QUELLE: sie hängt im Plan, und sie liest nur.
//
//  ERFUNDENE DATEN: „Baustelle Muster", Personen „Muster".
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ErsatzListe from "../components/ErsatzListe.jsx";
import { ersatzListe, ersatzSatz, ersatzZeilen, istErsatz } from "../ersatzListe.js";
import { weekEinsaetze } from "../../../lib/woche.js";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const MODUL = readFileSync("src/modules/einsatzsteuerung/ersatzListe.js", "utf8");
const SCHIRM = readFileSync("src/modules/einsatzsteuerung/components/ErsatzListe.jsx", "utf8");

const TAG = "19.10-25.10.26";
/** Eine Woche mit vier Zellen am Montag und einer am Dienstag:
 *   · Anna gemeldet, Bero abgerechnet  → Ersatz
 *   · Cleo gemeldet, niemand sonst     → kein Ersatz
 *   · niemand gemeldet, Dora fakturiert→ kein Ersatz (nichts gemeldet)
 *   · Emil gemeldet UND abgerechnet    → kein Ersatz (derselbe Mann)
 *   · (Di) Anna gemeldet, Bero abger.  → zweiter Ersatz, derselbe Kopf */
const woche = () => ({
  tag: TAG, monday: "2026-10-19",
  blocks: [
    { titles: ["Baustelle Muster", "Baustelle Zwei"],
      days: [{ uhrzeit: "07:00-15:00" }, { uhrzeit: "08:00-16:00" }],
      pers: [
        { perDay: [{ funktion: "MO", gemeldet: "Anna Muster", abgerechnet: "Bero Muster", abMaId: "ma-bero" },
          { funktion: "MO", gemeldet: "Anna Muster", abgerechnet: "Bero Muster" }] },
        { perDay: [{ funktion: "Helfer", gemeldet: "Cleo Muster" }, {}] },
        { perDay: [{ funktion: "Helfer", abgerechnet: "Dora Muster" }, {}] },
        { perDay: [{ funktion: "Polier", gemeldet: "Emil Muster", abgerechnet: "Emil Muster" }, {}] },
      ] },
  ],
});

const leer = () => ({
  tag: TAG, monday: "2026-10-19",
  blocks: [{ titles: ["Baustelle Muster"], days: [{ uhrzeit: "07:00-15:00" }],
    pers: [{ perDay: [{ funktion: "Monteur", gemeldet: "Cleo Muster" }] }] }],
});

describe("QCM PK.1 — die Liste der Ersatzleute", () => {
  it("① der Ersatz wird erkannt, und nur er", () => {
    const z = ersatzZeilen(woche());
    expect(z, "zwei Zellen mit Ersatz").toHaveLength(2);
    expect(z[0]).toMatchObject({
      tag: 0, baustelle: "Baustelle Muster", funktion: "275 MO LF",   // normFunktion gibt das Hausetikett (lib/funktionen.js:358)
      gemeldet: "Anna Muster", abgerechnet: "Bero Muster", maId: "ma-bero",
    });
    expect(z.map((x) => x.gemeldet)).toEqual(["Anna Muster", "Anna Muster"]);
  });

  it("② eine Zelle mit nur EINEM Namen ist kein Ersatz", () => {
    expect(istErsatz({ gm: "Cleo Muster", ab: "" }), "nur gemeldet").toBe(false);
    expect(istErsatz({ gm: "", ab: "Dora Muster" }), "nur abgerechnet — nichts gemeldet").toBe(false);
    expect(istErsatz({ gm: "", ab: "" })).toBe(false);
    expect(istErsatz(null)).toBe(false);
    expect(istErsatz({ gm: "Emil Muster", ab: "Emil Muster" }), "derselbe Mann").toBe(false);
    const namen = ersatzZeilen(woche()).map((z) => z.abgerechnet);
    expect(namen, "Dora ist kein Ersatz").not.toContain("Dora Muster");
    expect(namen, "Emil ist kein Ersatz").not.toContain("Emil Muster");
  });

  it("③ ein zusätzliches Leerzeichen ist nicht ein anderer Mensch", () => {
    expect(istErsatz({ gm: "Emil Muster", ab: " Emil  Muster " })).toBe(false);
    expect(istErsatz({ gm: "Emil Muster", ab: "emil muster" })).toBe(false);
    expect(istErsatz({ gm: "Emil Muster", ab: "Emil Mustermann" }), "ein anderer Name schon").toBe(true);
  });

  it("④ die Liste liegt in einer festen Ordnung", () => {
    const z = ersatzZeilen(woche());
    expect(z.map((x) => x.tag), "Montag vor Dienstag").toEqual([0, 1]);
    expect(z.map((x) => x.baustelle)).toEqual(["Baustelle Muster", "Baustelle Zwei"]);
    // zweimal gelesen, zweimal dieselbe Reihenfolge
    expect(ersatzZeilen(woche()).map((x) => x.id)).toEqual(z.map((x) => x.id));
  });

  it("⑤ das Maß zählt Zellen UND Köpfe getrennt", () => {
    const l = ersatzListe(woche());
    expect(l.anzahl, "zwei Schichten").toBe(2);
    expect(l.leute, "ein einziger Ersatzmann").toBe(1);
    expect(l.fuer, "für einen einzigen Kollegen").toBe(1);
    expect(ersatzListe(leer())).toMatchObject({ anzahl: 0, leute: 0, fuer: 0 });
    expect(ersatzListe(null)).toMatchObject({ anzahl: 0, zeilen: [] });
    expect(ersatzListe(undefined).zeilen).toEqual([]);
  });

  it("⑥ der Satz nennt beides, und schweigt, wenn niemand einsprang", () => {
    const satz = ersatzSatz(ersatzListe(woche()));
    expect(satz).toContain("2 Schichten mit Ersatz");
    expect(satz).toContain("1 Person springt");
    expect(ersatzSatz(ersatzListe(leer()))).toBe("Diese Woche springt niemand für jemanden ein.");
    expect(ersatzSatz(null)).toBe("Diese Woche springt niemand für jemanden ein.");
  });

  it("⑦ KEINE ZWEITE AUTORITÄT: die Zahlen stimmen mit `weekEinsaetze`", () => {
    const w = woche();
    const alle = weekEinsaetze(w);
    expect(alle.length, "fünf Zellen mit Namen — die ohne gemeldet zählt mit (Dora wird fakturiert)").toBe(5);
    expect(ersatzZeilen(w).length).toBe(alle.filter((e) => e.gm && e.ab && e.gm !== e.ab).length);
    expect(MODUL, "der Richter wird gelesen, nicht nachgebaut").toContain("weekEinsaetze");
    expect(MODUL, "und die Namensregel auch").toContain("gleicherName");
    expect(MODUL, "kein eigener Lauf über die Blöcke").not.toMatch(/\.blocks/);
  });

  it("⑧ NICHTS WIRD GESCHRIEBEN", () => {
    const w = woche();
    const vorher = JSON.stringify(w);
    ersatzListe(w); ersatzZeilen(w); ersatzSatz(ersatzListe(w));
    expect(JSON.stringify(w), "die Woche kommt unverändert zurück").toBe(vorher);
    expect(MODUL).not.toMatch(/sSet\(|writeWeek|updateWeek|\.rpc\(/);
    expect(SCHIRM, "der Schirm schreibt auch nichts").not.toMatch(/sSet\(|onChange|updateWeek/);
  });

  it("⑨ SCHIRM — jede Zeile trägt beide Namen", () => {
    const html = renderToStaticMarkup(createElement(ErsatzListe, { woche: woche() }));
    expect(html).toContain('data-testid="plan-ersatz"');
    expect((html.match(/data-testid="plan-ersatz-zeile"/g) || []).length).toBe(2);
    expect(html, "gemeldet").toContain("Anna Muster");
    expect(html, "abgerechnet").toContain("Bero Muster");
    expect(html, "die beiden Spalten sind benannt").toContain("Gemeldet als");
    expect(html).toContain("Abgerechnet als");
    expect(html, "mit Tag").toContain("Mo");
    expect(html, "und Baustelle").toContain("Baustelle Muster");
    expect(html, "wer nicht ersetzt wurde, steht nicht da").not.toContain("Cleo Muster");
    expect(html).not.toContain("Emil Muster");
  });

  it("⑩ SCHIRM — ohne Ersatz rendert nichts", () => {
    expect(ErsatzListe({ woche: leer() })).toBe(null);
    expect(ErsatzListe({ woche: null })).toBe(null);
    expect(renderToStaticMarkup(createElement(ErsatzListe, { woche: leer() }))).toBe("");
  });

  it("⑪ QUELLE — die Liste hängt im Plan, und nur dort", () => {
    expect(APP, "importiert").toContain('from "../modules/einsatzsteuerung/components/ErsatzListe.jsx"');
    const zeile = APP.split("\n").find((l) => l.includes("<ErsatzListe woche="));
    expect(zeile, "gerendert").toBeTruthy();
    expect(zeile, "beim Plan, neben den Konflikten").toContain("setPlanKonflikte");
    expect((APP.match(/<ErsatzListe /g) || []).length, "genau einmal gerendert").toBe(1);
    expect(APP, "kein neuer data-anker").not.toContain('data-anker="plan-ersatz"');
  });
});
