// JOSAN · DIE VERWALTUNG, WEITER (A6, 25.12.2026) : Nachweise prüfen und löschen, Schutzausrüstung, Kosten, Dokumenttypen, Papierkorb, Einsatz-Freigabe,
// Funktionen, Check-in. Jeder Satz : Karte, « Ja », Bestand gelesen, Rückgängig. Auf einem Speicher im Test, erfundene Namen.
import { it, describe, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo, sSet } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { personalOrdre } = await import("../../modules/assistent/personalOrdre1224.js");
const { notificationsRepository } = await import("../../modules/notifications/repository.js");
const { MEHR_GESTEN, MEHR_TUER, mehrPersonalTueren } = await import("../../modules/assistent/voll1224/personalMehr1224.js");
const { PERSONAL_WIDERRUF } = await import("../../lib/assistent/widerruf1224/personal.js");

const NAMEN = ["Joris Fernbach", "Bruno Probst-Probe", "Dario Beispiel", "Enno Sandmark"], MA = NAMEN.map((name, i) => ({ id: `m${i}`, name, eintritt: "2020-05-02", vertrag: "vollzeit_168" })), id = (n) => MA.find((m) => m.name.startsWith(n)).id;
MA[0].funktionen = ["100 SI"];
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [{ tag: "21.12-27.12", monday: "2026-12-21", blocks: [{ titles: Array(7).fill("Testdorf BÜ"), days: Array(7).fill({}), pers: [] }] }] } }, JETZT = new Date("2026-12-24T09:00:00Z");
const V = { drole: "verwaltung", person: { name: "Vera Büro" } }, E = { drole: "einsatzleiter", person: { name: "Ede Leiter" } };
const sag = async (q, k = V) => { setVerlaufAkteur({ name: k.person.name, drole: k.drole }); const b = bueroBefehl(q, { welt: WELT, kontext: k, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt: WELT, kontext: k, jetzt: JETZT }) : b; };
const T = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} }), akteur = (k) => ({ name: k.person.name, rolle: k.drole });
const ja = async (b, k = V) => { expect(b.blockiert, JSON.stringify(b.pruefungen)).toBe(false); const l = await auftragAusfuehren(b.auftrag, { akteur: akteur(k), tueren: T(), speicher: null, frage: "x" }); return l; }, zurueck = (l, k = V) => rueckgaengigAusfuehren(l, { akteur: akteur(k), tueren: T() });
const halt = (b) => { expect(b && b.blockiert, JSON.stringify(b)).toBe(true); return b.pruefungen.at(-1).text; }, karte = (b) => JSON.stringify([b.entwurf, b.pruefungen, b.auftrag]), VW = () => MEM["state:verwaltung"];
beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an", "smart.staffelstab_lage": "ein" });
  await sSet("app:stammdaten", { mitarbeiter: MA, kunden: [] });
  await sSet("state:sonstige_antraege", { antraege: [], checkins: [{ id: "c1", mitarbeiterId: id("Joris"), baustelle: "Testdorf BÜ", startIso: "2026-12-23T05:00:00.000Z", am: "2026-12-23T05:20:00.000Z", minuten: 20, stufe: "spaet" }] });
  await sSet("state:verwaltung", { dokumentTypen: [{ id: "t1", name: "Erste Hilfe", kategorie: "schein" }, { id: "t2", name: "G25", kategorie: "medizinisch" }, { id: "t3", name: "Führerschein", kategorie: "schein", pflicht: true }, { id: "t4", name: "Kranschein", kategorie: "schein" }],
    maDokumente: [{ id: "d1", mitarbeiterId: id("Dario"), typId: "t3", ablaufAm: "2027-12-01" }, { id: "d2", mitarbeiterId: id("Enno"), typId: "t2", ablaufAm: "2027-12-01" }, { id: "d3", mitarbeiterId: id("Bruno"), typId: "t1", ablaufAm: "2027-05-01", deletedAt: "2026-12-20T08:00:00Z" }], schulungen: [], urlaubKonto: {}, maFunktionen: {},
    urlaubFreigaben: { u1: { antragId: "u1", maId: id("Bruno"), maName: "Bruno Probst-Probe", von: "2027-01-11", bis: "2027-01-12", status: "offen", schichten: [{ baustelle: "Testdorf BÜ", datum: "2027-01-11" }] } },
    psaArtikel: [{ id: "p1", name: "Stiefel", groesse: "44", bestand: 5, rev: 2 }, { id: "p2", name: "Stiefel", groesse: "45", bestand: 1 }, { id: "p3", name: "Helm", groesse: null, bestand: 3, mindest: 2 }],
    psaBestellungen: [{ id: "b1", artikelId: "p3", artikelName: "Helm", menge: 4, betrag: 80, datum: "2026-12-20", status: "offen" }],
    kostenPositionen: [{ id: "k1", kategorie: "frei", kategorieFrei: "Miete", bezeichnung: "Miete Büro", betrag: 250, datum: "2026-12-12" }, { id: "k2", kategorie: "leasing", bezeichnung: "Leasing Drucker", betrag: 90, datum: "2026-12-12" }] });
  vi.restoreAllMocks(); vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => n);
});

describe("Papierkorb : legen und zurückholen", () => {
  for (const [q, was, liste, sorteId] of [["Lösch den Nachweis Führerschein von Dario: falsche Datei", "Führerschein von Dario Beispiel, gültig bis 01.12.2027", () => VW().maDokumente.filter((d) => !d.deletedAt), "d1"], ["Lösch den Artikel Stiefel Größe 45: gibt es nicht mehr", "Stiefel Größe 45", () => VW().psaArtikel, "p2"],
    ["Entferne die Bestellung Helm: doppelt", "4 × Helm vom 20.12.2026", () => VW().psaBestellungen, "b1"], ["Lösch die Kosten Miete Büro: doppelt eingetragen", "Miete Büro, 250,00 €, 12.12.2026", () => VW().kostenPositionen, "k1"], ["Lösch die Kosten über 90 € vom 12.12.: Versehen", "Leasing Drucker", () => VW().kostenPositionen, "k2"], ["Lösch den Dokumenttyp Kranschein: brauchen wir nicht", "Kranschein", () => VW().dokumentTypen, "t4"]])
    it(q, async () => { const da = () => liste().some((x) => x.id === sorteId), b = await sag(q); expect(karte(b)).toContain(was); expect(da()).toBe(true); const l = await ja(b); expect(da()).toBe(false); await zurueck(l); expect(da()).toBe(true); });
  it("ohne Grund, mehrdeutig, Gesundheit, noch benutzt : es wird nichts gelöscht", async () => {
    expect(halt(await sag("Lösch die Kosten Miete Büro"))).toContain("Es fehlt der Grund"); expect(halt(await sag("Lösch den Artikel Stiefel: alt"))).toContain("Das sind mehrere"); const g = await sag("Lösch den Nachweis G25 von Enno: alt"); expect(halt(g)).toContain("Gesundheits-Nachweise bearbeitest du selbst"); expect(karte(g)).not.toContain("2027");
    expect(halt(await sag("Lösch den Dokumenttyp Führerschein: alt"))).toContain("Dazu gibt es noch ein Dokument"); expect(halt(await sag("Lösch die Kosten Yacht: alt"))).toContain("findet Wily so nicht"); expect(await sag("Lösch die Kosten Miete Büro: alt", E)).toBe(null);   // kein Auftrag für dieses Profil
  });
  it("aus dem Papierkorb, und wieder hinein", async () => { const da = () => !VW().maDokumente.find((d) => d.id === "d3").deletedAt, l = await ja(await sag("Hol den Nachweis Erste Hilfe von Bruno aus dem Papierkorb: war ein Versehen")); expect(da()).toBe(true); await zurueck(l); expect(da()).toBe(false); });
});

describe("Anlegen und ändern", () => {
  it("Artikel mit Größe, Bestand und Mindestbestand", async () => { const n = () => VW().psaArtikel.filter((a) => a.name === "Warnweste"), l = await ja(await sag("Leg einen Artikel für Schutzausrüstung an: Warnweste, Größe XL, Bestand 10, Mindestbestand 4")); expect(n()[0]).toMatchObject({ groesse: "XL", bestand: 10, mindest: 4 }); await zurueck(l); expect(n()).toHaveLength(0); });
  it("Kosten mit und ohne Baustelle ; doppelt und ohne Betrag nicht", async () => {
    const n = () => VW().kostenPositionen, l = await ja(await sag("Trag Kosten ein: Miete Lager 1.250,50 €, am 15.12.")); expect(n().at(-1)).toMatchObject({ kategorie: "frei", kategorieFrei: "Miete Lager", bezeichnung: "Miete Lager", betrag: 1250.5, datum: "2026-12-15", verteilungsregel: "pro_kopf_tag" }); await zurueck(l); expect(n()).toHaveLength(2);
    await ja(await sag("Trag Kosten ein: Verpflegung 45 € für Testdorf BÜ, gestern")); expect(n().at(-1)).toMatchObject({ kategorie: "verpflegung", betrag: 45, baustelle: "Testdorf BÜ", datum: "2026-12-23", verteilungsregel: "direkt" }); expect(halt(await sag("Trag Kosten ein: Miete Büro 250 €, am 12.12."))).toContain("stehen schon so da"); expect(halt(await sag("Trag Kosten ein: Miete am 12.12."))).toContain("den Betrag");
  });
  it("Dokumenttyp, und die Pflicht", async () => {
    const t = (n) => VW().dokumentTypen.find((x) => x.name === n), l = await ja(await sag("Leg einen Dokumenttyp an: Staplerschein")); expect(t("Staplerschein")).toMatchObject({ kategorie: "schein" }); await zurueck(l); expect(t("Staplerschein")).toBeUndefined();
    const b = await sag("Mach den Nachweis Erste Hilfe zur Pflicht"); expect(karte(b)).toContain("fehlt es bei 4 Personen"); const m = await ja(b); expect(t("Erste Hilfe").pflicht).toBe(true); await zurueck(m); expect(!!t("Erste Hilfe").pflicht).toBe(false); await ja(await sag("Mach den Führerschein nicht mehr zur Pflicht")); expect(!!t("Führerschein").pflicht).toBe(false);
  });
  it("Bestand und Mindestbestand : die alte Zahl kommt zurück", async () => { const a = (i) => VW().psaArtikel.find((x) => x.id === i), l = await ja(await sag("Setz den Bestand von Stiefel Größe 44 auf 12")); expect(a("p1").bestand).toBe(12); await zurueck(l); expect(a("p1").bestand).toBe(5); await ja(await sag("Setz den Mindestbestand von Helm auf 6")); expect(a("p3")).toMatchObject({ mindest: 6, bestand: 3 }); });
  it("Bestellung geliefert : Bestand und Kosten, und zurück", async () => { const b = await sag("Trag die Bestellung Helm als geliefert ein"); expect(karte(b)).toContain("3 → 7"); const l = await ja(b); expect(VW().psaArtikel.find((x) => x.id === "p3").bestand).toBe(7); expect(VW().kostenPositionen).toHaveLength(3); await zurueck(l); expect(VW().psaArtikel.find((x) => x.id === "p3").bestand).toBe(3); expect(VW().kostenPositionen).toHaveLength(2); });
  it("Nachweis geprüft und ungültig", async () => { const d = () => VW().maDokumente[0].pruefung, b = await sag("Markier den Führerschein von Dario als geprüft"); expect(karte(b)).toContain("Du entscheidest"); const l = await ja(b); expect(d().status).toBe("geprueft"); await zurueck(l); expect(d().status).toBe("unklar"); expect(halt(await sag("Markier den Führerschein von Dario als ungültig"))).toContain("Es fehlt der Grund"); await ja(await sag("Markier den Führerschein von Dario als ungültig: nicht lesbar")); expect(d().status).toBe("ungueltig"); });
});

describe("Einsatz, Funktion, Check-in", () => {
  it("die Freigabe entscheidet die Einsatzleitung, niemand sonst", async () => { const f = () => VW().urlaubFreigaben.u1.status; expect(halt(await sag("Gib Bruno für den Urlaub frei", V))).toContain("Einsatzleitung"); const b = await sag("Gib Bruno für den Urlaub frei", E); expect(karte(b)).toContain("Testdorf BÜ 11.01.2027"); const l = await ja(b, E); expect(f()).toBe("freigegeben"); await zurueck(l, E); expect(f()).toBe("offen"); expect(halt(await sag("Lehne die Freigabe von Bruno ab", E))).toContain("Es fehlt der Grund"); await ja(await sag("Lehne die Freigabe von Bruno ab: sonst niemand da", E), E); expect(f()).toBe("abgelehnt"); });
  it("Funktion eintragen, wegnehmen, zurück", async () => { const F = () => MEM["app:stammdaten"].mitarbeiter[0].funktionen, l = await ja(await sag("Trag bei Joris die Funktion SA ein")); expect(F()).toHaveLength(2); await zurueck(l); expect(F()).toEqual(["100 SI"]); expect(halt(await sag("Nimm Joris die Funktion SI weg"))).toContain("Es fehlt der Grund"); const w = await ja(await sag("Nimm Joris die Funktion SI weg: Schein ist abgelaufen")); expect(F()).toEqual([]); await zurueck(w); expect(F()).toEqual(["100 SI"]); expect(halt(await sag("Trag bei Joris die Funktion Kaffeekocher ein"))).toContain("nicht im Katalog"); });
  it("Check-in : die Berliner Uhrzeit, und zurück", async () => { const c = () => MEM["state:sonstige_antraege"].checkins[0], b = await sag("Korrigier den Check-in von Joris am 23.12. auf 6:00: Handy war aus", E); expect(karte(b)).toContain("06:20 → 06:00"); const l = await ja(b, E); expect(c().am).toBe("2026-12-23T05:00:00.000Z"); await zurueck(l, E); expect(c().am).toBe("2026-12-23T05:20:00.000Z"); expect(halt(await sag("Korrigier den Check-in von Joris am 23.12. auf 6:00: Handy war aus", V))).toContain("Einsatzleitung"); });
  it("Urlaubsänderung : annehmen gibt die Tage zurück, ablehnen braucht den Grund, ohne Rückweg gesagt", async () => {
    const U = (i, n, ae) => ({ id: i, typ: "urlaub", art: "Urlaub", name: NAMEN.find((x) => x.startsWith(n)), maId: id(n), von: "2027-01-11", bis: "2027-01-15", status: "genehmigt", aenderung: { grund: "Familie", am: "2026-12-23T08:00:00Z", status: "offen", ...ae } }), a = (i) => MEM["state:antraege"].find((x) => x.id === i);
    await sSet("state:antraege", [U("x1", "Dario", { art: "storno" }), U("x2", "Joris", { art: "kuerzen", von: "2027-01-11", bis: "2027-01-12" })]); await sSet("plan:index", []);
    expect(halt(await sag("Genehmige die Urlaubsänderung von Dario"))).toContain("ausgeschaltet"); KARTE["abwesenheit:aenderung_nach_genehmigung"] = "an";
    const b = await sag("Genehmige die Urlaubsänderung von Dario"); expect(karte(b)).toContain("ganz stornieren"); expect(karte(b)).toContain("lässt sich nicht zurücknehmen"); expect(a("x1").status).toBe("genehmigt"); await ja(b); expect(a("x1")).toMatchObject({ status: "storniert", aenderung: { status: "angenommen" } });
    expect(halt(await sag("Lehne die Urlaubsänderung von Joris ab"))).toContain("Es fehlt der Grund"); await ja(await sag("Lehne die Urlaubsänderung von Joris ab: Ersatz ist schon eingeplant")); expect(a("x2")).toMatchObject({ status: "genehmigt", bis: "2027-01-15", aenderung: { status: "abgelehnt", entscheidGrund: "Ersatz ist schon eingeplant" } });
    expect(halt(await sag("Genehmige die Urlaubsänderung von Dario"))).toContain("wartet keine"); expect(halt(await sag("Genehmige die Urlaubsänderung von Joris", { drole: "fuhrpark", person: { name: "F" } }))).toMatch(/andere Abteilung/);
  });
  it("jede Tür hat ihren Rückweg, und der Rückweg gibt es", () => { const D = mehrPersonalTueren(); for (const t of Object.values(MEHR_TUER)) { expect(D[t], t).toBeTypeOf("function"); expect(D[PERSONAL_WIDERRUF[t].porte], t).toBeTypeOf("function"); } expect(new Set(MEHR_GESTEN.map((x) => x.id)).size).toBe(MEHR_GESTEN.length); });
});

describe("kurz gesagt", () => {
  const kurz = (q, k = V) => personalOrdre(q, { welt: WELT, kontext: k, jetzt: JETZT });
  for (const [q, soll] of [
    ["schmeiß den führerschein von dario weg, war falsch", "Lösch den Nachweis Führerschein von Dario Beispiel: War falsch"], ["hol den gelöschten führerschein von dario zurück: versehen", "Hol den Nachweis Führerschein von Dario Beispiel aus dem Papierkorb: Versehen"],
    ["führerschein von dario ist geprüft", "Markier den Nachweis Führerschein von Dario Beispiel als geprüft"], ["stiefel 44 sind jetzt noch 12 da", "Setz den Bestand von stiefel 44 auf 12"], ["wir haben noch 12 helme", "Setz den Bestand von helme auf 12"],
    ["helme sind gekommen", "Trag die Bestellung Helme als geliefert ein"], ["250 € miete büro als kosten eintragen", "Trag Kosten ein: 250 € miete büro"], ["lösch die 250 € miete büro, doppelt", "Lösch die Kosten 250 € miete büro: Doppelt"], ["neuer dokumenttyp kranschein", "Leg einen Dokumenttyp an: Kranschein"],
    ["kranschein als pflicht für alle", "Mach Kranschein zur Pflicht"], ["dario darf in den urlaub, einsatz freigeben", "Gib Dario Beispiel für den Urlaub frei"], ["urlaubsänderung von dario passt", "Genehmige die Urlaubsänderung von Dario Beispiel"], ["urlaubsänderung von dario ablehnen, ersatz ist da", "Lehne die Urlaubsänderung von Dario Beispiel ab: Ersatz ist da"], ["dario kann jetzt auch SA", "Trag bei Dario Beispiel die Funktion SA ein"], ["joris darf kein SA mehr machen: schein weg", "Nimm Joris Fernbach die Funktion SA weg: Schein weg"],
    ["dario war am 23.12. schon um 6 da, handy war aus", "Korrigier den Check-in von Dario Beispiel am 23.12. auf 6: Handy war aus"], ["neuer artikel helm größe M bestand 10", "Leg einen Artikel für Schutzausrüstung an: Helm, größe M, bestand 10"],
  ]) it(q, () => expect(kurz(q)).toBe(soll));
  it("eine Frage, der Plan, der Lohn, eine andere Abteilung : nichts wird umgeschrieben", () => {
    for (const q of ["sind die helme gekommen?", "ist joris jetzt sipo", "joris ist heute sipo", "die helme sind noch nicht gekommen", "dario kriegt 200 € vorschuss", "führerschein von dario ist nicht geprüft", "wer hat keinen führerschein", "wir haben noch 3 autos", "das hotel kostet 80 €", "kosten zuordnen"]) expect(kurz(q), q).toBe(null);
    for (const q of ["helme sind gekommen", "250 € miete büro als kosten eintragen", "dario kann jetzt auch SA"]) expect(kurz(q, E), q).toBe(null);
  });
  it("vom kurzen Satz bis zur Karte", async () => { expect(karte(await sag(kurz("helme sind gekommen")))).toContain("3 → 7"); expect(karte(await sag(kurz("stiefel 44 sind jetzt noch 12 da")))).toContain("Stiefel Größe 44"); expect(halt(await sag(kurz("lösch die 250 € miete büro")))).toContain("Es fehlt der Grund"); const l = await ja(await sag(kurz("250 € miete lager als kosten eintragen"))); expect(VW().kostenPositionen.at(-1)).toMatchObject({ bezeichnung: "Miete lager", betrag: 250 }); await zurueck(l); });
});
describe("Urlaubsverfall", () => {
  it("nur mit Grund und nur, was gebucht ist ; Ja nimmt die Marke, Rückgängig bucht sie wieder", async () => {
    expect(halt(await sag("Heb den Urlaubsverfall auf: falsch gebucht"))).toContain("kein Verfall gebucht"); MEM["state:verwaltung"].uebertragVerfallGebucht = { 2026: "2026-04-01T06:00:00.000Z" }; expect(halt(await sag("Heb den Urlaubsverfall 2026 auf"))).toContain("Es fehlt der Grund");
    const b = await sag("Heb den Urlaubsverfall 2026 auf: falsch gebucht"); expect(karte(b)).toContain("gilt für alle Urlaubskonten"); const l = await ja(b); expect(l.ok, JSON.stringify(l)).toBe(true); expect(VW().uebertragVerfallGebucht[2026]).toBeUndefined(); expect((await zurueck(l)).ok).toBe(true); expect(VW().uebertragVerfallGebucht[2026]).toBeTruthy();
    expect(await sag("Heb den Urlaubsverfall 2026 auf: x", E)).toBe(null);
  });
  it("ein halber Urlaubstag wird nie als ganzer eingetragen", async () => { expect(halt(await sag("Trag für Dario Beispiel einen halben Tag Urlaub am 30.12.2026 ein"))).toContain("Halbe Urlaubstage kennt die App nicht"); });
});
