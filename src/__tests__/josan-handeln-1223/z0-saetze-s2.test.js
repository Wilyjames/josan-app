// Z0 24.12 — les phrases du concept V5 que Josan lisait à côté (prets/SMART-V5-SAETZE-1224.md, lignes de S2). Noms inventés.
import { describe, it, expect } from "vitest";
import { schickDas } from "../../modules/assistent/voll1224/schickDas.js";
import { personenImSatz } from "../../modules/assistent/handelnEmpfaenger.js";
import { orteImSatz } from "../../modules/assistent/handelnBueroHilfe.js";

const MA = [{ id: "m1", name: "Linus Tannreich" }, { id: "m3", name: "Cleo Abendroth" }, { id: "m4", name: "Bruno Falk" }, { id: "m5", name: "Bruno Hain" }];
const blk = (t) => ({ titles: Array(7).fill(t) }), welt = (...t) => ({ data: { weeks: [{ blocks: t.map(blk) }] } });

describe("« Schick das an <Abteilung> »", () => {
  const faden = [{ text: "Wer fehlt?", f: { saetze: [{ text: "Zwei Personen fehlen heute", kopf: true }] } }], gesagt = (x) => x.f.saetze[0].text, k = { drole: "einsatzleiter" };
  it("devient « Frag die … : Zur Kenntnis : … » avec ce que Wily vient de dire", () => {
    expect(schickDas("Schick das der Lohn", faden, k, gesagt)).toEqual({ satz: "Frag die Lohnbuchhaltung: Zur Kenntnis: Zwei Personen fehlen heute" });
    expect(schickDas("Schick das an Kraftstoff", faden, k, gesagt).satz).toMatch(/^Frag die Kraftstoffabteilung: /); expect(schickDas("Gib das bitte an die Verwaltung weiter.", faden, k, gesagt).satz).toMatch(/^Frag die Verwaltung: /);
  });
  it("sans réponse avant : Wily demande quoi ; son propre service : il le dit", () => { expect(schickDas("Schick das an Kraftstoff", [], k, gesagt).frage).toContain("Was soll ich"); expect(schickDas("Schick das an die Einsatzleitung", faden, k, gesagt).frage).toContain("eigenes Profil"); });
  it("une autre phrase reste une autre phrase", () => { for (const s of ["Gib das Material zurück", "Schick das Protokoll an Linus Tannreich", "Schick Linus eine Nachricht", "Gib das Material an das Lager"]) expect(schickDas(s, faden, k, gesagt), s).toBeNull(); });
});

describe("le génitif d'un prénom", () => {
  it("« Cleos Ausweis » nomme Cleo", () => { expect(personenImSatz("Fordere Cleos Ausweis an.", MA).personen.map((p) => p.name)).toEqual(["Cleo Abendroth"]); });
  it("un prénom porté par deux personnes reste une question", () => { const r = personenImSatz("Wie kommt Brunos Betrag zustande?", MA); expect(r.personen).toEqual([]); expect(r.mehrdeutig).toEqual(["Brunos"]); });
});

describe("le nom court d'une Baustelle", () => {
  it("« Musterstadt » désigne « Musterstadt Gbf » quand elle est seule", () => { expect(orteImSatz("Mahne die fehlenden LN von Musterstadt.", welt("Musterstadt Gbf", "Beispielhausen Bf"))).toEqual(["Musterstadt Gbf"]); });
  it("le nom entier passe d'abord ; deux Baustellen du même mot : aucune n'est devinée", () => {
    expect(orteImSatz("LN von Musterstadt Gbf", welt("Musterstadt Gbf", "Musterstadt Hbf"))).toEqual(["Musterstadt Gbf"]); expect(orteImSatz("LN von Musterstadt", welt("Musterstadt Gbf", "Musterstadt Hbf"))).toEqual([]); expect(orteImSatz("LN von Nirgendwo", welt("Musterstadt Gbf"))).toEqual([]);
  });
});

describe("le titre entre guillemets", () => {
  it("vaut le texte après « : »", async () => {
    const { mitZitat } = await import("../../modules/assistent/handelnBueroHilfe.js");
    expect(mitZitat("Weise die Aufgabe „Adresse erfassen“ der Verwaltung zu.")).toBe("Weise die Aufgabe der Verwaltung zu: Adresse erfassen");
    expect(mitZitat("Lege die Schulung „BÜP“ für Linus Tannreich am 23.10. an.")).toBe("Lege die Schulung für Linus Tannreich am 23.10. an: BÜP");
    expect(mitZitat("Weise der Verwaltung eine Aufgabe zu: „Schlüssel“ prüfen")).toBe("Weise der Verwaltung eine Aufgabe zu: „Schlüssel“ prüfen"); expect(mitZitat("Mahne die LN an")).toBe("Mahne die LN an");
  });
});
describe("« Plan » au milieu d'une phrase allemande est le nom, pas l'ordre", () => {
  it("« Öffne den 22.12. im Plan » et « das Recht „Plan schreiben“ » ne sont plus « Im Plan schreiben » ; « Plan Hanau … » le reste", async () => {
    const { lesen } = await import("../../lib/assistent/grammatik.js");
    expect(lesen("Öffne den 22.12. im Plan").verb).not.toBe("plane"); expect(lesen("Setz das Recht „Plan schreiben“ für den Teamleiter.").verb).not.toBe("plane");
    expect(lesen("Plan Hanau am Montag von 7 bis 15 Uhr").verb).toBe("plane"); expect(lesen("Plane Linus am Montag ein").verb).toBe("plane");
  });
});

describe("« Öffne den 22.12. im Plan »", () => {
  it("ouvre le plan sur la semaine de ce jour, le plus proche d'aujourd'hui ; semaine absente : dit", async () => {
    const { schalterLeserSetzen } = await import("../../lib/schalterKarte.js"); schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" })); const { unterwegs } = await import("../../modules/assistent/unterwegs.js");
    const W = { data: { stammdaten: { mitarbeiter: [] }, weeks: [{ tag: "KW52", monday: "2026-12-21", blocks: [] }, { tag: "KW53", monday: "2026-12-28", blocks: [] }] } }, o = (drole) => ({ welt: W, kontext: { drole, person: { name: "E" } }, faden: [], jetzt: new Date("2026-12-24T10:00:00Z") });
    expect(unterwegs("Öffne den 22.12. im Plan", o("einsatzleiter"))).toEqual({ oeffne: { view: "plan", weekTag: "KW52" } }); expect(unterwegs("Zeig mir den Plan am 29.12.", o("einsatzleiter"))).toEqual({ oeffne: { view: "plan", weekTag: "KW53" } });
    expect(JSON.stringify(unterwegs("Öffne den 02.03. im Plan", o("einsatzleiter")).f)).toContain("nicht angelegt"); schalterLeserSetzen(null);
  });
});
describe("ce qui était refusé après le Ja se dit avant", () => {
  it("le mot court qui finit le nom d'un seul type de document : « Ausweis » → « Personalausweis »", async () => {
    const { schalterLeserSetzen } = await import("../../lib/schalterKarte.js"); schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" })); const { bueroBefehl, bueroLesen } = await import("../../modules/assistent/handelnBuero.js");
    const W = { wissen: { r_verwaltung: { dokumentTypen: [{ id: "t1", name: "Personalausweis" }, { id: "t2", name: "Führerschein" }], maDokumente: [] } }, data: { stammdaten: { mitarbeiter: [{ id: "m3", name: "Cleo Abendroth" }] }, weeks: [] } }, kontext = { drole: "verwaltung", person: { name: "E" } }, JETZT = new Date("2026-12-24T10:00:00Z");
    const b = bueroBefehl("Fordere Cleos Ausweis an.", { welt: W, kontext, jetzt: JETZT }); expect(b && b.buero.id).toBe("dokument"); const k = await bueroLesen(b, { welt: W, kontext, jetzt: JETZT }); expect(k.entwurf.zeilen.slice(0, 2)).toEqual([["An", "Cleo Abendroth"], ["Dokument", "Personalausweis"]]); schalterLeserSetzen(null);
  });
});

describe("les dernières phrases de Z0 (24.12., soir)", () => {
  it("« Lehn das ab, weil … » : Wily demande quoi, avec le motif dit ; « Erinnere die 4 an die Bestätigung » devient l'ordre connu", async () => {
    const { kurzSatz } = await import("../../modules/assistent/voll1224/schickDas.js");
    expect(kurzSatz("Lehn das ab, weil die Zeit nicht stimmt.").frage).toBe("Was soll ich ablehnen? Sag zum Beispiel: Lehn die Aufgabe „Zeiten prüfen“ ab, weil die Zeit nicht stimmt");
    expect(kurzSatz("Erinnere die 4 an die Bestätigung").satz).toBe("Erinnere alle, die noch nicht bestätigt haben, an die Bestätigung");
    for (const s of ["Lehn die Aufgabe „Vertrag prüfen“ ab: dafür fehlt die Zeit", "Erinnere Linus Tannreich an die Bestätigung"]) expect(kurzSatz(s)).toBeNull();
  });
  it("« Setz das Recht „Plan schreiben“ für den Teamleiter » : le domaine est « Plan »", async () => {
    const { rechtTeile } = await import("../../modules/assistent/voll1224/geldRechte.js");
    expect(rechtTeile("Setz das Recht „Plan schreiben“ für den Teamleiter.")).toEqual({ rolle: "den Teamleiter", bereich: "Plan", an: true });
    expect(rechtTeile("Gib der Rolle Fuhrpark das Schreibrecht für Material")).toEqual({ rolle: "der Rolle Fuhrpark", bereich: "Material", an: true });
  });
  it("« Schließ Musterstadt ab » : le nom court d'une Baustelle trouve son projet ; deux projets du même mot : aucun n'est deviné", async () => {
    const { projektFinden } = await import("../../modules/assistent/voll1224/projektHilfe.js");
    const p1 = { id: "p1", titel: "Projekt Übung Eins", baustellen: ["Musterstadt Gbf"] }, p2 = { id: "p2", titel: "Projekt Übung Zwei", baustellen: ["Beispielhausen Bf"] };
    expect(projektFinden("Schließ Musterstadt ab.", [p1, p2]).projekt).toBe(p1);
    expect(projektFinden("Schließ Musterstadt ab.", [p1, { id: "p3", baustellen: ["Musterstadt Nord"] }]).mehrere.length).toBe(2);
    expect(projektFinden("Schließ das Projekt ab.", [p1, p2]).projekt).toBeUndefined();
  });
  it("« Nimm Enno Sandmark auf » est l'accueil d'une personne ; « Nimm … aus dem Plan » ne l'est pas", async () => {
    const { PERSONEN_GESTEN } = await import("../../modules/assistent/voll1224/geldPersonen.js"); const re = PERSONEN_GESTEN[0].re;
    for (const s of ["Nimm Enno Sandmark auf", "Nimm Frau Ada Winter auf.", "Nimm Enno Sandmark neu auf"]) expect(re.test(s), s).toBe(true);
    for (const s of ["Nimm Enno Sandmark aus dem Plan", "Nimm das Material auf die Baustelle mit", "Nimm Enno Sandmark in die Gruppe Nord auf Wunsch"]) expect(re.test(s), s).toBe(false);
  });
});

describe("« Bereite die Entscheidung über Ennos Anfrage vor » (Kraftstoff)", () => {
  it("chez Kraftstoff, l'Anfrage est une Tankanfrage ; ailleurs, seule la Tankanfrage nommée l'est", async () => {
    const { bueroBefehl } = await import("../../modules/assistent/handelnBuero.js"); const { schalterLeserSetzen } = await import("../../lib/schalterKarte.js"); schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" }));
    const id = (s, drole) => { const b = bueroBefehl(s, { welt: welt(), kontext: { drole, person: { name: "Eva Test" } }, jetzt: new Date("2026-12-24T10:00:00Z") }); return b ? JSON.stringify(b).includes("Tankanfrage vorbereiten") : false; };
    expect(id("Bereite die Entscheidung über Linus Anfrage vor.", "kraftstoff")).toBe(true); expect(id("Bereite die Entscheidung über die Tankanfrage vor.", "kraftstoff")).toBe(true); expect(id("Bereite die Entscheidung über Linus Anfrage vor.", "verwaltung")).toBe(false);
    schalterLeserSetzen(null);
  });
});
