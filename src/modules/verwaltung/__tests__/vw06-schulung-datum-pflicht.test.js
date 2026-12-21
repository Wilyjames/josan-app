// ============================================================
//  T44 · VW-06 — LA DATE D'UNE SCHULUNG, DÈS QU'ON TOUCHE AUTRE CHOSE QUE
//  « payé ». Durcissement, donc sous clé, AUS par défaut.
//
//  LA RÈGLE D'HIER (`logic.js:696`, 23.10, lot C ⑤) : la date n'est exigée que
//  du NEUF, ou quand `von`/`bis`/`datum` changent. Elle protège un cas réel :
//  « Als bezahlt markieren » renvoie l'enregistrement ENTIER à la porte, et une
//  garde trop stricte refusait de marquer payée une Schulung ancienne sans
//  date. Le durcissement ne rouvre pas ce trou : « payé » est l'exception
//  nommée, et la seule.
//
//  Données FICTIVES. Aucun nom de personne, aucune donnée de paie.
//  ROUGE ATTENDU sur 8b2c35a640 : la règle d'hier ne demande rien.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { schulungFehler } from "../logic.js";
import { datumFehlt, nurBezahltGeaendert, geaenderteFelder, schulungDatumPflichtSetzen,
  SCHULUNG_DATUM_PFLICHT_SCHALTER, SCHULUNG_DATUM_TEXT, BEZAHLT_FELD } from "../schulungDatumPflicht.js";

const AN = () => schulungDatumPflichtSetzen(true);
afterEach(() => { schulungDatumPflichtSetzen(null); });

//  Une Schulung ANCIENNE et sans date — c'est le cas qui existe en vrai.
const ALT = Object.freeze({ id: "s-1", thema: "Erste Hilfe", von: "", bis: "", datum: "",
  mitarbeiterId: "ma-test", ort: "Halle", kosten: 120, bezahlt: "offen" });
const DATUM_PFLICHT = SCHULUNG_DATUM_TEXT;

describe("VW-06 · ① ÉTEINT : la règle d'hier, à l'octet", () => {
  it("du NEUF sans date est refusé, comme hier", () => {
    expect(schulungFehler({ thema: "Erste Hilfe" })).toBe(DATUM_PFLICHT);
  });
  it("une date EFFACÉE est refusée, comme hier", () => {
    expect(schulungFehler({ ...ALT, von: "" }, { ...ALT, von: "2026-03-02" })).toBe(DATUM_PFLICHT);
  });
  it("« Als bezahlt markieren » sur un ancien SANS date passe — le trou du lot C ⑤ reste fermé", () => {
    expect(schulungFehler({ ...ALT, bezahlt: "bezahlt" }, ALT)).toBe(null);
  });
  it("et CHANGER LE THÈME d'un ancien sans date passe aussi — c'est ce que ce lot durcit", () => {
    expect(schulungFehler({ ...ALT, thema: "Brandschutz" }, ALT), "la règle d'hier ne demande rien").toBe(null);
  });
  it("le thème reste la première exigence, clé ou pas", () => {
    expect(schulungFehler({ ...ALT, thema: "  " }, ALT)).toBe("Thema ist Pflicht");
  });
});

describe("VW-06 · ② ALLUMÉ : la date dès qu'on touche autre chose que « payé »", () => {
  it("changer le THÈME d'un ancien sans date exige la date", () => {
    AN();
    expect(schulungFehler({ ...ALT, thema: "Brandschutz" }, ALT)).toBe(DATUM_PFLICHT);
  });
  it("le lieu, le coût, la personne : même règle", () => {
    AN();
    expect(schulungFehler({ ...ALT, ort: "Werkstatt" }, ALT)).toBe(DATUM_PFLICHT);
    expect(schulungFehler({ ...ALT, kosten: 200 }, ALT)).toBe(DATUM_PFLICHT);
    expect(schulungFehler({ ...ALT, mitarbeiterId: "ma-2" }, ALT)).toBe(DATUM_PFLICHT);
  });
  it("« PAYÉ » reste l'exception — et c'est la raison d'être de l'exception", () => {
    AN();
    expect(schulungFehler({ ...ALT, bezahlt: "bezahlt" }, ALT), "le trou du lot C ⑤ reste fermé, clé allumée").toBe(null);
  });
  it("rien de changé : rien n'est exigé", () => {
    AN();
    expect(schulungFehler({ ...ALT }, ALT)).toBe(null);
  });
  it("avec une date, on touche ce qu'on veut", () => {
    AN();
    const avec = { ...ALT, von: "2026-03-02", bis: "2026-03-02", datum: "2026-03-02" };
    expect(schulungFehler({ ...avec, thema: "Brandschutz" }, avec)).toBe(null);
  });
  it("du NEUF et la date effacée : inchangés, la clé n'y touche pas", () => {
    AN();
    expect(schulungFehler({ thema: "Erste Hilfe" })).toBe(DATUM_PFLICHT);
    expect(schulungFehler({ ...ALT, von: "" }, { ...ALT, von: "2026-03-02" })).toBe(DATUM_PFLICHT);
  });
});

describe("VW-06 · ③ ce qui compte comme « changé »", () => {
  it("un champ AJOUTÉ et un champ EFFACÉ sont des changements", () => {
    expect(geaenderteFelder({ ...ALT, notiz: "x" }, ALT)).toEqual(["notiz"]);
    const { ort, ...sansOrt } = ALT;
    expect(geaenderteFelder(sansOrt, ALT), "effacer le lieu compte aussi").toEqual(["ort"]);
    expect(ort).toBe("Halle");
  });
  it("« payé » ne compte jamais, dans les deux sens", () => {
    expect(nurBezahltGeaendert({ ...ALT, bezahlt: "bezahlt" }, ALT)).toBe(true);
    expect(nurBezahltGeaendert({ ...ALT, bezahlt: "offen" }, { ...ALT, bezahlt: "bezahlt" })).toBe(true);
    expect(BEZAHLT_FELD).toBe("bezahlt");
  });
  it("les espaces et les nombres écrits ne sont pas des changements", () => {
    expect(nurBezahltGeaendert({ ...ALT, thema: " Erste Hilfe " }, ALT), "clean() des deux côtés").toBe(true);
    expect(nurBezahltGeaendert({ ...ALT, kosten: "120" }, ALT), "120 et « 120 », c'est le même coût").toBe(true);
  });
  it("une liste ou un objet se comparent par leur texte, jamais par référence", () => {
    const a = { ...ALT, teilnehmer: ["ma-1", "ma-2"] };
    expect(nurBezahltGeaendert({ ...a, teilnehmer: ["ma-1", "ma-2"] }, a), "sinon la porte refuserait à chaque enregistrement").toBe(true);
    expect(geaenderteFelder({ ...a, teilnehmer: ["ma-1"] }, a)).toEqual(["teilnehmer"]);
  });
  it("sans ancien, il n'y a rien à comparer : c'est du neuf", () => {
    expect(datumFehlt({ thema: "x" }, null)).toBe(true);
    AN();
    expect(datumFehlt({ thema: "x" }, null)).toBe(true);
  });
});

describe("VW-06 · ④ la clé et les droits", () => {
  it("la clé porte son nom, et logic.js ne gagne AUCUNE ligne", () => {
    expect(SCHULUNG_DATUM_PFLICHT_SCHALTER).toBe("verwaltung:schulung_datum_pflicht");
    const logic = readFileSync(new URL("../logic.js", import.meta.url), "utf8");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(logic, "la règle vit dans son module").toContain("if (datumFehlt(x, alt)) return SCHULUNG_DATUM_TEXT;");
  });
  it("le texte du refus est celui d'hier, mot pour mot", () => {
    expect(SCHULUNG_DATUM_TEXT).toBe("Datum ist Pflicht — ohne Datum sperrt die Schulung keinen Tag und niemand wird benachrichtigt");
  });
  it("droits : aucun — aucune clé de droit neuve", () => {
    const roles = readFileSync(new URL("../../../lib/roles.js", import.meta.url), "utf8");
    expect(roles).not.toContain("schulung_datum_pflicht");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
