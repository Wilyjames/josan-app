// ============================================================
//  LOT J · 11.11.2026 — quatre fautes de la file « Anfragen » (audit du groupe 3,
//  mitteilungen H2–H5), fichier src/modules/mitteilungen/warteschlange.js.
//  Comportement mesuré sur la fonction publique ; données inventées.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { anfragenWarteschlange, dringlichkeit, gruppiereWarteschlange, GRUPPEN } from "../../modules/mitteilungen/warteschlange.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

beforeEach(() => { setRechteZeilen(null); _readFromFuerBank(null); });

describe("H2 — « heute » est le jour de Berlin, pas le jour UTC", () => {
  it("le 13.11 à 00:30 à Berlin (12.11 23:30 UTC), une échéance au 14.11 est DEMAIN : dringend", () => {
    const jetzt = new Date("2026-11-12T23:30:00Z");
    expect(dringlichkeit({ faellig: "2026-11-14" }, jetzt)).toBe(3);
    expect(dringlichkeit({ faellig: "2026-11-15" }, jetzt), "dans deux jours : bald").toBe(2);
  });
  it("en plein jour rien ne change (12.11 midi : le 14.11 est dans deux jours)", () => {
    expect(dringlichkeit({ faellig: "2026-11-14" }, new Date("2026-11-12T11:00:00Z"))).toBe(2);
    expect(dringlichkeit({ faellig: "2026-11-13" }, new Date("2026-11-12T11:00:00Z"))).toBe(3);
  });
  it("l'été aussi (UTC+2) : le 02.07 à 01:00 à Berlin, une échéance au 03.07 est demain", () => {
    expect(dringlichkeit({ faellig: "2026-07-03" }, new Date("2026-07-01T23:00:00Z"))).toBe(3);
  });
});

describe("H3 — un LN ne « wartet » pas depuis le lundi de sa semaine de chantier", () => {
  const jetzt = new Date("2026-11-12T09:00:00Z");
  const ln = (o) => anfragenWarteschlange({ drole: "lnb", ansichten: ["ln"], jetzt,
    quellen: { ln: [{ id: "r:w46:b0", titel: "LN 09.11.–13.11.", baustelle: "Mannheim Rbf", datum: "2026-11-09", kws: ["2026-W46"], ohneDatum: true, meta: [], box: { wer: "Anna Muster", ...o } }] } })
    .zeilen.find((z) => z.id === "ln:r:w46:b0");
  it("remis ce matin (boxRec.ts) : attend depuis ce matin, pas dringend", () => {
    const z = ln({ boxRec: { ts: "2026-11-12T07:30:00Z" } });
    expect(z, "la ligne LN est dans la file").toBeTruthy();
    expect(z.seit).toBe("2026-11-12T07:30:00Z");
    expect(z.prioritaet).toBe(1);
  });
  it("sans date de remise connue : seit null (aucune attente inventée), la semaine reste dite", () => {
    const z = ln({});
    expect(z.seit).toBe(null);
    expect(z.prioritaet).toBe(1);
    expect(z.kw).toBe("KW 46");
  });
  it("Kraftstoff et Material gardent leur date (elle EST la date de la demande)", () => {
    const z = anfragenWarteschlange({ drole: "kraftstoff", ansichten: ["fuel"], jetzt,
      quellen: { kraftstoff: [{ id: "k1", datum: "2026-11-09T08:00:00Z", meta: [], anfrage: { name: "Bert Beispiel" } }] } }).zeilen.find((x) => x.id === "kraftstoff:k1");
    expect(z && z.seit).toBe("2026-11-09T08:00:00Z");
  });
});

describe("H4 — le montant d'un Vorschuss dans la file", () => {
  const detail = (betrag) => anfragenWarteschlange({ drole: "chefin", ansichten: ["antr"], jetzt: new Date("2026-11-11T08:00:00Z"),
    quellen: { sonstige: [{ id: "v1", typ: "vorschuss", name: "Anna Muster", betrag, grund: "Auto", status: "beantragt", createdAt: "2026-11-10T08:00:00Z" }] } })
    .zeilen.find((z) => z.id === "sonstig:v1").detail;
  it("« 5,5 » (virgule allemande) : 5,50 € ; « 1.250,00 » : 1.250,00 €", () => {
    expect(detail("5,5")).toMatch(/^5,50.*€ · Auto$/);
    expect(detail("1.250,00")).toMatch(/^1\.250,00.*€ · Auto$/);
  });
  it("vide, absent, illisible : aucun montant affiché (jamais « 0,00 € »)", () => {
    for (const b of ["", "   ", null, undefined, "abc"]) expect(detail(b), JSON.stringify(b)).toBe("Auto");
  });
  it("un nombre reste ce qu'il était", () => { expect(detail(431.5)).toMatch(/^431,50.*€ · Auto$/); });
});

describe("H5 — la bande « Neu » dit ce qu'elle contient", () => {
  it("elle reçoit aussi les lignes sans date : son sous-titre le dit", () => {
    const neu = GRUPPEN.find((g) => g.id === "neu");
    expect(neu.unter).toBe("neu oder ohne Datum");
    const b = gruppiereWarteschlange([{ id: "x", prioritaet: 1, seit: null }]);
    expect(b.map((g) => [g.id, g.unter, g.zeilen.length])).toEqual([["neu", "neu oder ohne Datum", 1]]);
  });
});
