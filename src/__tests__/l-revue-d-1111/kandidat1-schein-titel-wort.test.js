// ============================================================
//  l-revue-d (relève) — CANDIDATE 1 : le titre d'un Schein se jugeait par
//  SOUS-CHAÎNE (pflichten/deckung.js `passt`, planungsAssistent.js
//  `scheineFuer`) : « LF » dans « HELFER », « MO » dans « Motorsägenschein »,
//  « ARB » dans « Arbeitsschutzunterweisung », « HELFER » dans « Ersthelfer ».
//  Un homme SANS le titre était affiché couvert / qualifié.
//  Règle unique (pflichten/scheinTitel.js) : le mot-clé commence un MOT du nom ;
//  un mot-clé de trois lettres ou moins doit être le mot ENTIER.
//  Monde inventé : noms des onze Prüfungsscheine standard (repository.js
//  `pruefungsscheinName`) et quelques titres libres.
// ============================================================
import { describe, it, expect } from "vitest";
import { deckungVon, pflichtenFuer, PFLICHT_ART, DECKUNG } from "../../lib/pflichten/index.js";
import { qualifikationFuer, scheineFuer, FUNKTION_SCHEIN } from "../../lib/planungsAssistent.js";
import { FUNKTIONS_KATALOG } from "../../lib/funktionen.js";

const jetzt = new Date("2026-10-01T10:00:00Z");
const objekt = { art: "person", id: "ma-muster", name: "Anna Muster" };
const pflicht = (code) => pflichtenFuer({ objekt, taetigkeit: code, zeitraum: null,
  quellen: { qualis: [] }, arten: [PFLICHT_ART.QUALIFIKATION], jetzt })
  .pflichten.find((p) => p.art === PFLICHT_ART.QUALIFIKATION);
const deckt = (code, titel) => deckungVon(pflicht(code), [{ id: "dok:1", titel, gueltigBis: "2027-12-31" }]).ergebnis;
const quali = (code, name) => qualifikationFuer([{ maId: "ma-muster", name, ablauf: "2027-12-31" }],
  "Anna Muster", code, new Date("2026-10-01T10:00:00Z"), "ma-muster");
const standard = (code) => { const f = FUNKTIONS_KATALOG.find((x) => x.code === code);
  return `Prüfungsschein ${f.code} ${f.kuerzel} ${f.name}`; };

const FALSCH = [
  ["275", "Prüfungsschein 200 HELFER Helfer"],
  ["275", "Ersthelfer"],
  ["275", "Motorsägenschein"],
  ["200", "Arbeitsschutzunterweisung"],
  ["200", "Ersthelfer"],
  ["250", "Prüfungsschein 375 HIB Hilfsbediener"],
  ["325", "Prüfungsschein 350 HBÜP Hilfs-Bahnübergangsposten"],
];

describe("candidate 1 · un titre ne se juge pas par sous-chaîne", () => {
  for (const [code, titel] of FALSCH) {
    it(`deckung : « ${titel} » ne couvre pas ${code}`, () => {
      expect(deckt(code, titel)).toBe(DECKUNG.FEHLT);
    });
    it(`planungsAssistent : « ${titel} » ne qualifie pas pour ${code}`, () => {
      expect(quali(code, titel)).toBe("fehlt");
    });
  }

  // TÉMOINS : chaque Prüfungsschein standard couvre SA fonction, par son nom seul.
  for (const code of Object.keys(FUNKTION_SCHEIN).filter((c) => FUNKTIONS_KATALOG.some((f) => f.code === c))) {
    const ziel = code === "175" ? "150" : code === "225" ? "200" : code;   // PRUEFUNGSSCHEIN_FUSIONEN
    it(`TÉMOIN : « ${standard(ziel)} » couvre ${code}`, () => {
      expect(deckt(code, standard(ziel))).toBe(DECKUNG.GEDECKT);
      expect(quali(code, standard(ziel))).toBe("ja");
    });
  }
  it("TÉMOIN : les écritures d'avant et les titres libres usuels restent lus", () => {
    for (const [code, titel] of [["200", "Prüfungsschein 200 ARB Arbeiter"], ["275", "LF-Schein"],
      ["275", "Lokführerschein"], ["275", "MO/LF"], ["100", "SiPo-Schein"], ["150", "Sakra-Ausweis"],
      ["425", "Weichenschließer"], ["400", "ATWS-Einweisung"]]) {
      expect(deckt(code, titel), titel).toBe(DECKUNG.GEDECKT);
      expect(quali(code, titel), titel).toBe("ja");
    }
  });
  it("TÉMOIN : `fuerFunktionen` couvre toujours sans mot-clé", () => {
    const r = scheineFuer([{ maId: "ma-muster", name: "Nachweis", fuerFunktionen: ["275"] }], "Anna Muster", "275", "ma-muster");
    expect(r.passt.length).toBe(1);
  });
});
