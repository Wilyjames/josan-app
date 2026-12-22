// AUDIT DU CHEF 22.12 (§3, §4, §5) — une confirmation tardive n'est pas une perte ; la fiche courte mot pour mot ; huit conditions ; quatre comptes.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { antwortVon, berlinMs, gesendetAm, zeitpunkt } from "../antwort.js";
import { schichtLage, vierZahlen } from "../lage.js";
import { graphBauen, anleuchten } from "../graph.js";
import { schichtZoom, bedingungWort } from "../schicht.js";
import { bauTafel, lichtAmBahnhof, zahlAmGlied } from "../stadtModell.js";
import { StadtOrt, StadtWoche } from "../StadtAnsicht.jsx";
import { ersatzAktion } from "../handObjekt.js";
import { dingeMerken } from "../halten.js";

const TAG = "2026-12-21", b = (hm, iso = TAG) => berlinMs(iso, +hm.slice(0, 2) * 60 + +hm.slice(3));
const JA = { 1: "ja", 2: "ja", 3: "ja" }, OFFEN = { 1: "ja", 2: "ja", 3: "nein" };
const antwort = (art, mehr = {}) => ({ art, gesendet: null, frist: null, beginn: b("06:00"), ende: b("13:30"), ...mehr });
const schicht = (mehr = {}) => ({ id: "KW|0|0", baustelle: "Baustelle A", projekt: "p1", datum: TAG, von: 360, bis: 810, zeit: "06:00–13:30", beginnMs: b("06:00"), endeMs: b("13:30"), fahrzeuge: [], unterkuenfte: [], material: [], bedingungen: {}, ln: null,
  einsaetze: [{ id: "e1", person: "m1", funktion: "100 SI", stunden: 7.5, stufen: OFFEN, antwort: antwort("spaet", { frist: b("10:26", "2026-12-19") }) }], posten: [{ funktion: "100 SI", person: "m1", kandidaten: [] }], ...mehr });
const leer = (mehr = {}) => schicht({ einsaetze: [], posten: [{ funktion: "100 SI", person: null, kandidaten: [], zelle: { weekTag: "KW", block: 0, tag: 0, pi: 0 }, antwortBis: b("05:48") }], ...mehr });
const welt = (schichten, mehr = {}) => ({ kw: "KW 52", von: TAG, bis: "2026-12-27", heute: TAG, jetzt: b("05:40"), gelesen: {}, projekte: [{ id: "p1", name: "Musterprojekt", baustellen: ["Baustelle A"], lv: [{ nr: "01", text: "Sicherung", codes: ["100"] }] }], schichten, personen: [{ id: "m1", name: "Person 1" }, { id: "m2", name: "Person 2" }], fahrzeuge: [], unterkuenfte: [], material: [], nachweise: [], vorgaenge: [], ...mehr });

describe("la réponse d'une personne", () => {
  const f = (x) => antwortVon({ status: { st: "offen" }, gesendet: b("10:26", "2026-12-18"), beginn: b("06:00"), jetzt: b("05:40"), fristH: 24, ...x }).art;
  it("délai passé, réponse attendue, plan pas envoyé, refus, pas lu : cinq mots différents", () => {
    expect(f({})).toBe("spaet");
    expect(f({ jetzt: b("10:00", "2026-12-19") })).toBe("wartet");
    expect(f({ gesendet: null })).toBe("ungesendet");
    expect(f({ gesendet: undefined })).toBe("unbekannt");
    expect(f({ status: { st: "abgelehnt" } })).toBe("nein");
    expect(f({ status: null })).toBe("unbekannt");
    expect(f({ status: { st: "nicht gelesen" } })).toBe("unbekannt");
    expect(f({ status: { st: "offen", neueVersion: true } })).toBe("geaendert");
  });
  it("le délai ne va jamais plus loin que le début de la Schicht", () => {
    expect(antwortVon({ status: { st: "offen" }, gesendet: b("20:00", "2026-12-20"), beginn: b("06:00"), jetzt: b("05:00"), fristH: 24 }).frist).toBe(b("06:00"));
  });
  it("l'heure est celle de Berlin, hiver, été et changement d'heure, quel que soit le fuseau de la machine", () => {
    expect(new Date(b("06:00")).toISOString()).toBe("2026-12-21T05:00:00.000Z");
    expect(new Date(b("06:00", "2026-07-01")).toISOString()).toBe("2026-07-01T04:00:00.000Z");
    expect(new Date(b("06:00", "2026-10-25")).toISOString()).toBe("2026-10-25T05:00:00.000Z");
    expect(zeitpunkt(b("05:48"), TAG)).toBe("05:48"); expect(zeitpunkt(b("10:26", "2026-12-19"), TAG)).toBe("19.12.2026, 10:26");
  });
  it("l'envoi : la clé par nom, sinon par maId ; l'envoi non lu n'est pas « pas envoyé »", () => {
    const am = "2026-12-18T09:26:00.000Z";
    expect(gesendetAm(null, "KW", "x", "m1")).toBeUndefined(); expect(gesendetAm({}, "KW", "x", "m1")).toBeNull();
    expect(gesendetAm({ "KW#m1": { am, s: ["1"] } }, "KW", "x", "m1")).toBe(Date.parse(am));
  });
});

describe("la fiche courte", () => {
  it("audit §4, mot pour mot, avec UNE action", () => {
    const l = schichtLage(leer(), { jetzt: b("05:40") });
    expect(l.saetze.join(" ")).toBe("Baustelle A · Montag 06:00–13:30 · 7,5 Std. offen. Ersatz fehlt. Rückmeldung bis 05:48. Zuständig ist die Einsatzleitung.");
    expect(l.aktion).toMatchObject({ art: "ersatz", text: "Ersatz prüfen" });
  });
  it("la case vide du plan : « Person einplanen » par la main, sans personne à remplacer", () => {
    const g = graphBauen(welt([leer({ posten: [{ funktion: "100 SI", person: null, zelle: { weekTag: "KW", block: 0, tag: 0, pi: 0 }, kandidaten: [{ person: "m2", art: "sofort", gruende: [] }] }] })])), e = schichtZoom(g, "schicht:KW|0|0").ersatz[0];
    expect(ersatzAktion(e.hand, e.sofort[0])).toMatchObject({ art: "plan.besetzen", werte: { weekTag: "KW", block: 0, tag: 0, pi: 0, name: "Person 2", maId: "m2" } }); expect(ersatzAktion(e.hand, e.sofort[0]).werte).not.toHaveProperty("statt");
  });
  it("sans référence du poste : le Wochenplan, et ce qui sera refait ; jamais « niemand da »", () => {
    expect(schichtLage(leer({ posten: [{ funktion: "100 SI", person: null, kandidaten: [] }] }), { jetzt: b("05:40") }).aktion.art).toBe("wochenplan");   // des candidats, mais aucune case
    const l = schichtLage(leer({ posten: [{ funktion: "100 SI", person: null, kandidaten: null }] }), { jetzt: b("05:40") });
    expect(l.aktion.text).toBe("Schicht im Wochenplan prüfen"); expect(l.aktion.danach).toContain("neu gesucht");
    expect(l.saetze.join(" ")).toContain("Rückmeldung bis 06:00.");
  });
  it("audit §3, mot pour mot : le retard dit que le poste est tenu et que rien n'est perdu", () => {
    const l = schichtLage(schicht(), { jetzt: b("05:40") }), t = l.saetze.join(" ");
    expect(l.zeile).toBe("7,5 Std. noch nicht bestätigt · Frist überschritten · Einsatzleitung");
    expect(t).toContain("Die Frist lief bis 19.12.2026, 10:26."); expect(t).toContain("nicht verloren"); expect(t).not.toContain("Ersatz fehlt");
  });
  it("un refus, lui, libère le poste", () => {
    const s = schicht(); s.einsaetze[0].antwort = antwort("nein");
    const l = schichtLage(s, { jetzt: b("05:40") }); expect(l.zeile).toBe("7,5 Std. offen · Ersatz fehlt · Einsatzleitung"); expect(l.saetze.join(" ")).toContain("1 Person hat abgesagt.");
  });
  it("une absence accordée aussi : la Schicht n'est plus « voll besetzt », le motif ne sort pas", () => {
    expect(antwortVon({ abwesend: true, status: { st: "bestaetigt" } }).art).toBe("abwesend");
    const s = schicht(); s.einsaetze[0].antwort = antwort("abwesend"); const g = graphBauen(welt([s])), z = schichtZoom(g, "schicht:KW|0|0");
    expect(z.lage.saetze.join(" ")).toContain("Ersatz fehlt. 1 Person ist abwesend gemeldet."); expect(z.gedeckt.text).toContain("0 von 1 besetzt"); expect(g.dinge.get("schicht:KW|0|0").zustand).toBe("rot");
  });
  it("après la Schicht : ni « Rückmeldung bis », ni remplaçant", () => {
    expect(schichtLage(schicht(), { jetzt: b("20:00") }).saetze.join(" ")).toContain("Der Posten war besetzt.");
    const l = schichtLage(leer(), { jetzt: b("20:00") }); expect(l.saetze.join(" ")).not.toContain("Rückmeldung"); expect(l.aktion.text).toBe("Schicht im Wochenplan prüfen");
  });
  it("tout est confirmé : rien à dire", () => { const s = schicht(); s.einsaetze[0].stufen = JA; expect(schichtLage(s).ruhig).toBe(true); });
});

describe("quatre comptes à part", () => {
  it("un cas où les quatre diffèrent ; l'absent et son poste vide : une fois", () => {
    const e = (id, person, stufen, stunden, a) => ({ id, person, funktion: "100 SI", stunden, stufen, antwort: antwort(a) });
    const s1 = schicht({ id: "KW|0|0", einsaetze: [e("a", "m1", { 1: "ja", 2: "nein" }, 7.5, "unbekannt"), e("b", "m2", OFFEN, 7.5, "wartet")], posten: [{ funktion: "100 SI", person: null, fehlt: "m1", kandidaten: [] }, { funktion: "100 SI", person: null, kandidaten: [] }, { funktion: "150 SA", person: "m2" }] });
    const s2 = schicht({ id: "KW|0|1", einsaetze: [e("c", "m2", OFFEN, 6, "spaet")], posten: [{ funktion: "100 SI", person: "m2" }] });
    const s3 = schicht({ id: "KW|0|2", einsaetze: [], posten: [{ funktion: "100 SI", person: null, kandidaten: [] }] });
    expect(vierZahlen([s1, s2, s3], { jetzt: b("05:40") })).toEqual({ ab: false, posten: 3, gruppen: 2, personen: 2, stunden: 36 });
  });
  it("besoin non lu : les postes ne sont pas 0", () => { expect(vierZahlen([schicht()], { bedarfGelesen: false })).toMatchObject({ posten: null, gruppen: null, personen: 1, stunden: 7.5 }); });
});

describe("une Schicht choisie", () => {
  it("les huit conditions, chacune avec son mot ; « Bedarf unbekannt » n'est pas « nicht nötig »", () => {
    const g = graphBauen(welt([schicht({ bedingungen: { person_regel: { zustand: "ok" }, einweisung: { zustand: "unbekannt" }, fahrzeug: { zustand: "rot", text: "kein Fahrer" }, fahrt: { zustand: "offen" }, unterkunft: { zustand: "ohne" }, material: { zustand: "unbekannt" } } })]));
    expect(schichtZoom(g, "schicht:KW|0|0").bedingungen.map((x) => x.wort)).toEqual(["gesichert", "nötig, Stand nicht gelesen", "blockiert", "wartet", "nicht nötig", "Bedarf unbekannt", "Bedarf unbekannt", "nötig, Stand nicht gelesen"]);
    expect(bedingungWort({ fahrzeuge: ["f1"] }, "kraftstoff", "unbekannt")).toContain("nötig");
  });
  it("sa position LV allume aussi « Beauftragt »", () => {
    const a = anleuchten(graphBauen(welt([schicht()])), "schicht:KW|0|0");
    expect(a.glieder.map((x) => x.nr)).toContain(1); expect(a.dinge).toContain("lv:p1|01");
  });
  it("la gare 3 isole la Baustelle concernée, d'abord ce qu'elle compte déjà ; aucun « verloren »", () => {
    const danach = schicht({ id: "KW|1|3", baustelle: "Baustelle B", datum: "2026-12-24" });
    const g = graphBauen(welt([schicht(), danach], { istBis: TAG, istText: "bis gestern" })), tafel = bauTafel({ wochen: [{ mit: [{ id: "bau.1", name: "Baustelle A" }, { id: "bau.2", name: "Baustelle B" }] }] });
    expect(lichtAmBahnhof(g, "g3", tafel)).toMatchObject({ haeuser: ["bau.1"], orte: ["g3", "prof.einsatzleiter"] });
    expect(zahlAmGlied(g, 3).verloren).toEqual({ n: 1, stunden: 7.5 });
    const app = {}; dingeMerken(app, g);
    const stadt = { app, profil: "chefin", zustand: { zoom: { stufe: "schicht", id: "schicht:KW|0|0" }, wahl: "schicht:KW|0|0", sicht: "netz", weg: [{}] }, stand: () => null, montag: () => null, tafel: () => tafel, licht() {}, oeffnen() {}, woche() {}, merken() {}, zurueck() {} };
    const ort = renderToStaticMarkup(<StadtOrt stadt={stadt} id="g3" />);
    expect(ort).toContain("Wie am Bahnhof, bis gestern: 1 Einsatz (7,5 Std.) noch nicht bestätigt."); expect(ort).toContain("Frist überschritten"); expect(ort).not.toMatch(/\) verloren/);
    const zoom = renderToStaticMarkup(<StadtWoche stadt={stadt} />);
    expect(zoom).toContain("Zurück"); expect(zoom).toContain("7,5 Std. noch nicht bestätigt · Frist überschritten · Einsatzleitung"); expect(zoom).toContain("Antwort klären"); expect(zoom.split("pdg-lage\"").length).toBe(2);
  });
});
