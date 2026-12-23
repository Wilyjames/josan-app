// mod-statistik 14..22 (11.11.2026) — L'ÉCRAN STATISTIK : SAISIE, MARQUES « OHNE LOHN », GESTES.
// Les fonctions pures sont celles que StatistikBereich.jsx appelle ; les rendus passent par le composant réel.
// Monde inventé.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { zahl, kostenFormWerte, satzVerteilung, zuruecksetzbar, ablageNurWiederholung, regZeitSchreiben, zeitraumVerkehrt, PeriodSwitch }
  from "../../modules/statistik/components/StatistikBereich.jsx";
import KundenAuswertung from "../../modules/statistik/components/KundenAuswertung.jsx";
import { eigeneKostenFehler, rentabilitaetCsv } from "../../modules/statistik/logic.js";

describe("mod-statistik 14 · Eigene Kosten : le montant et le Satz se lisent à l'allemande", () => {
  it("« 1.234,56 » vaut 1234,56 — plus 1,23", () => {
    expect(zahl("1.234,56")).toBe(1234.56);      // ROUGE avant : 1.234
    expect(zahl("2.500")).toBe(2500);
    expect(zahl("1 234,56")).toBe(1234.56);
    expect(zahl("12,5")).toBe(12.5);
    expect(zahl("12.5")).toBe(12.5);              // la valeur relue d'une position existante
    expect(zahl(80)).toBe(80);
  });
  it("ce qui n'est pas un nombre est refusé par la porte, jamais lu à moitié", () => {
    expect(zahl("12abc")).toBeNaN();              // ROUGE avant : 12 — rev-statistik (P098-8) : illisible = NaN (« keine Zahl »), le vide seul reste null
    expect(zahl("1,5,5")).toBeNaN();
    expect(zahl("")).toBeNull();
    expect(eigeneKostenFehler(kostenFormWerte({ kategorie: "leasing", betrag: "12abc" }))).toBe("Betrag ist keine Zahl");   // rev-statistik (P098-8) : refusé ET nommé « keine Zahl »
  });
  it("un Satz « 5,5 » est accepté (il était refusé « Satz ist Pflicht »)", () => {
    const w = kostenFormWerte({ kategorie: "verpflegung", satzModus: "satz", satz: "5,5", einheit: "einsatztag", betrag: "" });
    expect(w.satz).toBe(5.5);
    expect(eigeneKostenFehler(w)).toBeNull();     // ROUGE avant : « Satz ist Pflicht »
  });
  it("montant fixe : le champ Satz n'est pas touché", () => {
    const w = kostenFormWerte({ kategorie: "leasing", satzModus: "betrag", betrag: "300", satz: "" });
    expect(w).toMatchObject({ betrag: 300, satz: "" });
  });
});

describe("mod-statistik 15 · sans Lohn, Gewinn et Marge portent la marque — écran et exports", () => {
  const ZEILEN = [{ baustelle: "BAU-A", kunde: "Kunde Eins", erloes: 1000, lohn: 0, kraftstoff: 50, material: 0, unterkunft: 0, sonstige: 0,
    pauschalUmlage: 0, kfz: 0, sonstigeRest: 0, kosten: 50, gewinn: 950, marge: 95 }];
  it("tableau « nach Kunde » : Kosten, Gewinn ET Marge marqués d'une étoile", () => {
    const mit = renderToStaticMarkup(createElement(KundenAuswertung, { zeilen: ZEILEN, lohnUnbekannt: true }));
    expect((mit.match(/ \*/g) || []).length).toBe(3);       // ROUGE avant : 1 (Kosten seul)
    const ohne = renderToStaticMarkup(createElement(KundenAuswertung, { zeilen: ZEILEN, lohnUnbekannt: false }));
    expect(ohne).not.toContain(" *");
  });
  it("CSV : les en-têtes disent « ohne Lohn » ; avec Lohn, le fichier est celui d'avant, à l'octet", () => {
    const res = { zeilen: ZEILEN, summe: { ...ZEILEN[0], baustelle: undefined } };
    const kopfOhne = rentabilitaetCsv(res, { ohneLohn: true }).split("\r\n")[0];
    expect(kopfOhne).toBe("Baustelle;Kunde;Erloes;Lohn (nicht sichtbar);Kraftstoff;Material;Unterkunft;Sonstige;Pauschal-Umlage;Kosten (ohne Lohn);Gewinn mit Plan (ohne Lohn);Marge% (ohne Lohn)");
    expect(rentabilitaetCsv(res).split("\r\n")[0]).toBe("Baustelle;Kunde;Erloes;Lohn;Kraftstoff;Material;Unterkunft;Sonstige;Pauschal-Umlage;Kosten;Gewinn mit Plan;Marge%");
    expect(rentabilitaetCsv(res, { ohneLohn: true }).split("\r\n").slice(1)).toEqual(rentabilitaetCsv(res).split("\r\n").slice(1));
  });
});

describe("mod-statistik 16 · « schon versucht » n'efface pas le résultat du vrai essai", () => {
  it("reconnaît la répétition, et rien d'autre", () => {
    expect(ablageNurWiederholung({ geschrieben: false, grund: "auf dieser Seite schon versucht", fehler: null })).toBe(true);
    expect(ablageNurWiederholung({ geschrieben: false, fehler: "Keine Berechtigung" })).toBe(false);
    expect(ablageNurWiederholung({ geschrieben: true, periode: "2026-10" })).toBe(false);
    expect(ablageNurWiederholung({ geschrieben: false, grund: "unverändert", fehler: null })).toBe(false);
    expect(ablageNurWiederholung(null)).toBe(false);
  });
});

describe("mod-statistik 17 · deux « Übernehmen » rapprochés gardent les deux périodes", () => {
  it("le second geste part du même rendu que le premier : les deux factures restent", () => {
    const geschrieben = [];
    const finRef = { current: { rechnungen: [1], regZeit: { "RE-0": { von: "2026-08-01", bis: "2026-08-31", akzeptiert: true } } } };
    const setFin = (f) => geschrieben.push(f);   // le parent n'a pas encore re-rendu : `fin` reste celui d'avant
    regZeitSchreiben(finRef, setFin, "RE-A", { von: "2026-09-01", bis: "2026-09-30", akzeptiert: true });
    regZeitSchreiben(finRef, setFin, "RE-B", { von: "2026-10-01", bis: "2026-10-31", akzeptiert: true });
    const zuletzt = geschrieben[geschrieben.length - 1];
    expect(Object.keys(zuletzt.regZeit).sort()).toEqual(["RE-0", "RE-A", "RE-B"]);   // ROUGE avant : RE-A écrasée
    expect(zuletzt.rechnungen).toEqual([1]);                                           // le reste des Finanzen ne bouge pas
  });
  it("patch partiel fusionné ; `null` retire la période de la facture", () => {
    const finRef = { current: { regZeit: { "RE-A": { von: "2026-09-01", bis: "2026-09-30" } } } };
    const aus = [];
    regZeitSchreiben(finRef, (f) => aus.push(f), "RE-A", { akzeptiert: true });
    expect(aus[0].regZeit["RE-A"]).toEqual({ von: "2026-09-01", bis: "2026-09-30", akzeptiert: true });
    regZeitSchreiben(finRef, (f) => aus.push(f), "RE-A", null);
    expect(aus[1].regZeit).toEqual({});
  });
});

describe("mod-statistik 18 · « von » après « bis » est refusé avant la porte", () => {
  it("juge des jours ISO, laisse passer l'ordre juste, le même jour et les bornes vides", () => {
    expect(zeitraumVerkehrt("2026-10-15", "2026-10-01")).toBe(true);
    expect(zeitraumVerkehrt("2026-10-01", "2026-10-15")).toBe(false);
    expect(zeitraumVerkehrt("2026-10-01", "2026-10-01")).toBe(false);
    expect(zeitraumVerkehrt("", "2026-10-01")).toBe(false);
    expect(zeitraumVerkehrt(null, null)).toBe(false);
  });
});

describe("mod-statistik 20 · « Alle Zuordnungen zurücksetzen » ne compte que ce qui porte une décision", () => {
  it("une position « automatisch zugeordnet » n'entre ni dans le compte ni dans la somme", () => {
    const liste = [{ id: "a", status: "bestaetigt", betrag: 100, decision: { status: "bestaetigt" } },
      { id: "b", status: "manuell", betrag: 40, decision: { status: "manuell", baustelle: "BAU-A" } },
      { id: "c", status: "automatisch", betrag: 1000, decision: null },
      { id: "d", status: "abgelehnt", betrag: 5, decision: { status: "abgelehnt" } }];
    const r = zuruecksetzbar(liste);
    expect(r.map((x) => x.id)).toEqual(["a", "b", "d"]);                    // ROUGE avant : les quatre
    expect(r.reduce((s, x) => s + x.betrag, 0)).toBe(145);                  // ROUGE avant : 1145
    expect(zuruecksetzbar(null)).toEqual([]);
  });
});

describe("mod-statistik 22 · passer à « Satz » ne garde pas une répartition que le champ ne montre plus", () => {
  it("« direkt » et « aufteilen » retombent sur la clé par défaut ; les clés pauschales restent", () => {
    expect(satzVerteilung("aufteilen")).toBe("pro_kopf_tag");   // ROUGE avant : restait « aufteilen »
    expect(satzVerteilung("direkt")).toBe("pro_kopf_tag");
    expect(satzVerteilung("umsatzanteil")).toBe("umsatzanteil");
    expect(satzVerteilung("pro_kopf_tag")).toBe("pro_kopf_tag");
  });
});

describe("mod-statistik 23 · les flèches de période ont un nom", () => {
  it("‹ et › portent un aria-label", () => {
    const html = renderToStaticMarkup(createElement(PeriodSwitch, { periode: "monat", setPeriode: () => {}, anker: new Date(2026, 9, 15), setAnker: () => {} }));
    expect(html).toContain('aria-label="Vorherige Periode"');
    expect(html).toContain('aria-label="Nächste Periode"');
  });
});

describe("mod-statistik 15c · la recherche ne présente pas un Gewinn sans Lohn comme un fait", () => {
  it("profil sans Lohn : « Gewinn … (ohne Lohn) » ; sinon la ligne d'avant", async () => {
    const { controllingSuchQuellen } = await import("../../modules/statistik/sucheQuellen.js");
    const zeilen = [{ baustelle: "BAU-A", kunde: "Kunde Eins", gewinn: 950 }];
    const bezug = (opt) => { const q = controllingSuchQuellen({ zeilen, ...opt })[0]; return q.zeile(q.lesen()[0]).bezug; };
    expect(bezug({ ohneLohn: true })).toMatch(/^Kunde Eins · Gewinn 950,00\s€ \(ohne Lohn\)$/);   // ROUGE avant : sans la mention
    expect(bezug({})).toMatch(/^Kunde Eins · Gewinn 950,00\s€$/);
  });
});

describe("mod-statistik 16b · le résultat d'un dépôt ne s'affiche que sous sa période", () => {
  it("l'erreur du dépôt d'octobre ne reste pas sous novembre", async () => {
    const { ablageDerPeriode } = await import("../../modules/statistik/components/StatistikBereich.jsx");
    const stand = { ablageFehler: "Keine Berechtigung", ablageStand: { geschrieben: false, fehler: "Keine Berechtigung" } };
    expect(ablageDerPeriode(stand, "2026-10", "2026-10")).toEqual(stand);
    expect(ablageDerPeriode(stand, "2026-10", "2026-11")).toEqual({ ablageFehler: null, ablageStand: null });   // ROUGE avant : l'erreur restait
    expect(ablageDerPeriode({ ablageFehler: null, ablageStand: null }, null, "2026-11")).toEqual({ ablageFehler: null, ablageStand: null });
  });
});

describe("mod-statistik 9b · une liste de décisions non lue ne se dit pas « aucune »", () => {
  it("lecture en échec, lecture en route, liste lue et vide : trois mots", async () => {
    const { entscheidungenLeerWort } = await import("../../modules/statistik/kostenKategorien.js");
    expect(entscheidungenLeerWort({ isError: true, data: undefined })).toMatch(/nicht gelesen/);   // ROUGE avant : « Noch keine Entscheidung »
    expect(entscheidungenLeerWort({ isError: false, data: undefined })).toMatch(/geladen/);
    expect(entscheidungenLeerWort({ isError: false, data: [] })).toMatch(/^Noch keine Entscheidung/);
    expect(entscheidungenLeerWort({ isError: true, data: [] })).toMatch(/^Noch keine Entscheidung/);   // une relecture en échec garde la liste lue
  });
});
