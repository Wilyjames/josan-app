// K7 · 26.12.2026 — die Vorschau : was kommt, je Profil nach seinen Rechten, jede Sache einmal, nie eine leere Liste statt « nicht gelesen ».
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Vorschau from "../components/Vorschau1226.jsx";
import { mitAllem } from "../useKommt1226.js"; import { ZnGrosseKarte } from "../../zwillingNeu/kern/Karten.jsx";
import { fensterText, kommtNoch, vorschauDimension, vorschauFaecher } from "../vorschau1226.js";
import { scheineZwischen } from "../../verwaltung/scheineEnde1224.js";

const jetzt = Date.parse("2030-01-09T09:00:00Z"), plus = (n) => new Date(jetzt + n * 864e5).toISOString().slice(0, 10);   // ein Mittwoch
const typ = (id, kategorie, name) => ({ id, name, kategorie, warnungTage: [30, 7] }), dok = (id, m, t, ablaufAm) => ({ id, mitarbeiterId: m, typId: t, ablaufAm, pruefung: { status: "geprueft" }, createdAt: "2029-01-01" });
const vw = { laedt: false, lesefehler: null, dokumentTypen: [typ("t1", "schein", "Sicherungsposten"), typ("t2", "medizinisch", "Untersuchung")],
  maDokumente: [dok("d1", "m1", "t1", plus(5)), dok("d2", "m2", "t1", plus(5)), dok("d3", "m1", "t2", plus(5)), dok("d4", "m3", "t1", plus(60))] };
const sd = { mitarbeiter: [{ id: "m1", name: "Erika Beispiel" }, { id: "m2", name: "Max Muster" }, { id: "m3", name: "Rita Probe" }] };
const antraege = [{ id: "a1", typ: "urlaub", status: "genehmigt", name: "Erika Beispiel", von: plus(12), bis: plus(20) }, { id: "a2", typ: "urlaub", status: "eingereicht", name: "Max Muster", von: plus(4), bis: plus(6) }, { id: "a3", typ: "krank", status: "genehmigt", name: "Rita Probe", von: plus(3), bis: plus(4) }];
const plan = { weeks: [], sd, antraege, vw }, bei = (profil, mehr = {}) => kommtNoch({ profil, plan: { ...plan, ...mehr }, jetzt });
const e = (id, tag, mehr = {}) => ({ id, was: "Nachweis läuft ab", geste: "Öffnen", regel: "nachweis_laeuft_ab", tag, bis: tag, schwere: "orange", dringend: false, rang: 1, anzahl: 1, ids: [id], ziel: { view: "dokumente", pfad: "/dokumente" }, person: id, ...mehr });

describe("was noch kommt", () => {
  it("die Scheine : dieselbe Zahl wie die Karte « Scheine, die bald enden », nie ein medizinisches Papier", () => {
    const l = scheineZwischen({ ...vw, mitarbeiter: sd.mitarbeiter, jetzt: new Date(jetzt), von: plus(0), bis: plus(29) }), z = bei("verwaltung").zeilen.find((x) => x.id.startsWith("vorschau:scheine"));
    expect(z.anzahl).toBe(l.length); expect(z.was).toBe("2 Scheine von 2 Personen enden"); expect(z.tag).toBe(plus(5)); expect(JSON.stringify(bei("verwaltung").zeilen)).not.toContain("Untersuchung");
  });
  it("jedes Profil sieht nur, was seine Schirme zeigen ; eine Krankmeldung steht nie da", () => {
    const wer = (p) => bei(p).zeilen.map((x) => x.id.split(":")[1]);
    expect(wer("verwaltung")).toEqual(expect.arrayContaining(["scheine", "urlaub", "antrag"])); expect(wer("fuhrpark")).toEqual([]); expect(wer("material")).toEqual([]); expect(wer("mitarbeiter")).toEqual([]);
    expect(wer("unterkunft")).not.toContain("antrag"); expect(JSON.stringify(["master", "chefin", "einsatzleiter", "lohn", "qm", "verwaltung"].map((p) => bei(p)))).not.toContain("Rita Probe");
  });
  it("nicht gelesen heißt nicht leer", () => {
    expect(bei("verwaltung", { vw: { ...vw, lesefehler: true } }).nichtGelesen).toContain("Scheine und Nachweise"); expect(bei("einsatzleiter").nichtGelesen).toContain("Wochenplan"); expect(bei("verwaltung", { antraege: null }).nichtGelesen).toContain("Urlaub");
  });
});

describe("die Fächer", () => {
  const liste = { gelesen: true, nichtGelesen: [], eintraege: [e("alt", plus(-3), { vorbei: true }), e("ohne", null), e("w1", plus(3)), e("w2", plus(2)), e("w3", plus(2)), e("rot", plus(6), { schwere: "rot", was: "Pflicht fehlt" })], danach: [e("m", plus(20)), e("weit", plus(40))] };
  const F = vorschauFaecher(liste, bei("verwaltung"), jetzt);
  const faelle = (f) => f.zeilen.flatMap((x) => x.eintraege.map((y) => y.id));
  it("jede Sache genau einmal ; die Zahl zählt Sachen, Dringendes zuerst, dann der Tag", () => {
    const n = Object.values(F).reduce((x, f) => x + f.anzahl, 0); expect(n).toBe(8 + bei("verwaltung").zeilen.length);
    expect(F.woche.zeilen[0].id).toBe("rot"); expect(faelle(F.woche).filter((x) => /^w/.test(x))).toEqual(["w2", "w3", "w1"]); expect(F.woche.anzahl).toBe(6);
  });
  it("EINE Sache = EINE Zeile, auch wenn ihre Fälle verschieden heißen (« Fehlende Rechnungen » stand dreimal da) ; ein Titel, eine Zahl, ihre Orte", () => {
    const r = (id, was, anzahl, wo) => e(id, plus(-3), { regel: "rechnung_fehlt", was, anzahl, wo, person: null, vorbei: true }), l = { gelesen: true, eintraege: [r("r1", "Die Rechnung für diese Woche fehlt", 1, "Musterstadt Gbf"), r("r2", "Fehlende Rechnungen: 6", 6, "Testdorf BÜ"), r("r3", "Fehlende Rechnungen: 5", 5, "Übungstal Tunnel")], danach: [], zeilen: [["r1", "r2", "r3"]], gruppen: [{ regel: "rechnung_fehlt", thema: "Fehlende Rechnungen" }] };
    const f = vorschauFaecher(l, null, jetzt); expect(f.heute.zeilen).toHaveLength(1); expect(f.heute.anzahl).toBe(1);
    const h = renderToStaticMarkup(<Vorschau liste={l} kommt={null} jetzt={jetzt} oeffnen={() => {}} />); expect(h.split("Fehlende Rechnungen").length - 1).toBe(1); expect(h).toContain("Fehlende Rechnungen: 12"); expect(h).toContain("Musterstadt Gbf"); expect(h).toMatch(/Heute<b>1<small[^>]*> · 12 Fälle/); expect(h).not.toMatch(/\(\d+\)/);
  });
  it("gezählt wie der Satz oben : eine Zeile des Kompass mit drei Fällen ist EINE Sache ; jeder Fall bleibt darin", () => {
    const f = vorschauFaecher({ ...liste, zeilen: [["w1", "w2", "w3"], ["alt"], ["rot"]] }, null, jetzt);
    expect(f.woche.anzahl).toBe(2); expect(faelle(f.woche).sort()).toEqual(["rot", "w1", "w2", "w3"]); expect(f.heute.anzahl).toBe(1); expect(Object.values(f).flatMap(faelle)).toHaveLength(8);
  });
  it("eine Sache, die heute und nächste Woche trifft, steht in beiden Fächern, jeder Fall an seinem Tag", () => {
    const f = vorschauFaecher({ eintraege: [e("h", plus(0)), e("x1", plus(3)), e("x2", plus(4)), e("x3", plus(4))], danach: [], zeilen: [["h", "x1", "x2", "x3"]] }, null, jetzt);
    expect(f.heute.anzahl).toBe(1); expect(faelle(f.heute)).toEqual(["h"]); expect(f.woche.anzahl).toBe(1); expect(faelle(f.woche)).toHaveLength(3); expect([f.heute.mehrfach, f.woche.mehrfach, f.monat.mehrfach]).toEqual([true, true, false]);
  });
  it("die Dimension trägt nur, was noch kommt : nichts Überfälliges, nichts ohne Datum", () => {
    const d = vorschauDimension(liste, bei("verwaltung"), jetzt).flatMap((x) => x.eintraege.map((y) => y.id)); expect(d).not.toContain("alt"); expect(d).not.toContain("ohne"); expect(d).not.toContain("weit"); expect(d).toContain("w1"); expect(d).toContain("m");
  });
  it("die Fenster sagen, von wann bis wann", () => { expect(fensterText("woche", jetzt)).toBe("Do 10.01.2030 bis Di 15.01.2030"); expect(fensterText("monat", jetzt)).toBe("Mi 16.01.2030 bis Do 07.02.2030"); expect(fensterText("heute", jetzt)).toBe(""); });
  it("der Schirm : jede Zeile ist ein Knopf, « Ohne Datum » öffnet sich, was fehlt, wird gesagt", () => {
    const h = renderToStaticMarkup(<Vorschau liste={{ ...liste, nichtGelesen: ["Aufgaben"] }} kommt={bei("verwaltung")} jetzt={jetzt} oeffnen={() => {}} />);
    expect(h).toMatch(/<details class="lgn-ohne" data-horizont="ohne_frist">/); expect(h).toMatch(/<details class="lgn-ohne" data-horizont="spaeter">/); expect(h).not.toContain("Öffnen"); expect(h).toContain("Nicht gelesen: Aufgaben"); expect(h.split(/<li[ >]/).length - 1).toBe(h.split('class="lgn-reihe"').length - 1); expect(h).toContain("seit");
    const unterwegs = renderToStaticMarkup(<Vorschau liste={{ gelesen: true, nichtGelesen: ["Aufgaben"], laedt: ["Aufgaben"], eintraege: [], danach: [] }} kommt={null} jetzt={jetzt} oeffnen={() => {}} />); expect(unterwegs).toContain("Wird geladen … Aufgaben"); expect(unterwegs).not.toContain("Nicht gelesen"); expect(unterwegs).not.toContain("nichts offen");
    const leer = renderToStaticMarkup(<Vorschau liste={{ gelesen: true, nichtGelesen: ["Aufgaben"], eintraege: [], danach: [] }} kommt={null} jetzt={jetzt} oeffnen={() => {}} />); expect(leer).not.toContain("nichts offen"); expect(leer).toContain("Gerade ist nicht alles geladen");
  });
});

describe("« Mehr dazu » trägt alles, was die ältere Vorschau zu einer Zeile zeigte", () => {
  const getan = [], tueren = { onSpaeter: (x) => getan.push(["spaeter", x.eintrag.ids[0]]), onDossier: (x) => getan.push(["dossier", x.id]) };
  const roh = e("nachweis_laeuft_ab:p1", plus(3), { art: "meldung", warum: "Der Schein endet vor der Schicht.", dran: "verwaltung", spaeter: [{ id: "nachweis_laeuft_ab:p1", stand: "bald" }] }), x = mitAllem(roh, tueren);
  it("Warum, wer dran ist, « Abgeschlossen, wenn », die Dimension", () => { const h = renderToStaticMarkup(<ZnGrosseKarte eintrag={x} tun={() => {}} tunTeil={() => {}} />); expect(h).toContain("Mehr dazu"); expect(h).toContain("Später"); expect(h).toContain("Dossier öffnen"); expect(x.zusatz.map((z) => z.k)).toEqual(["fertig", "dimension"]); expect(x.zusatz[1].text).toContain("bevor es fehlt"); expect(roh.auch).toBeUndefined(); });
  it("Später und Dossier gehen durch dieselben Türen der Schale", () => { x.auch.forEach((a) => a.tun()); expect(getan).toEqual([["spaeter", "nachweis_laeuft_ab:p1"], ["dossier", "nachweis_laeuft_ab:p1"]]); });
  it("ohne Tür kein Knopf ; ein berechneter Fall hat kein Dossier ; was schon ein Auftrag an Wily war, bleibt", () => { expect(mitAllem(roh, {}).auch).toEqual([]); expect(mitAllem({ ...roh, art: "fall" }, tueren).auch.map((a) => a.geste)).toEqual(["Später"]); expect(mitAllem({ ...roh, auch: [{ geste: "Wily: Erinnern" }] }, tueren).auch.map((a) => a.geste)).toEqual(["Wily: Erinnern", "Später", "Dossier öffnen"]); });
});

describe("Wily sagt dasselbe wie die Lage", () => {
  it("« Was kommt diese Woche? » : dieselbe Zahl, dieselbe erste Zeile ; ohne gelesene Lage die Antwort von vorher", async () => {
    const karte = await import("../../../lib/schalterKarte.js"), { vi } = await import("vitest"); const an = vi.spyOn(karte, "schalterAn").mockImplementation((k) => k === "smart:vorschau_1226");
    try {
      const { wasKommtAntwort } = await import("../../assistent/dimensionen.js"), { lageQuelle } = await import("../lageQuelle.js"), { vorschauPlanMerken } = await import("../vorschau1226.js");
      const liste = { profil: "verwaltung", gelesen: true, nichtGelesen: ["Aufgaben"], zahlen: {}, vertagt: [], andere: null, eintraege: [e("w1", plus(3)), e("rot", plus(6), { schwere: "rot", was: "Pflicht fehlt" })], danach: [] };
      const ab = lageQuelle("verwaltung", { liste: () => liste, porten: () => new Promise(() => {}), erste: { direkt: async () => null } }).abonnieren(() => {}); vorschauPlanMerken("verwaltung", plan);
      const F = vorschauFaecher(liste, kommtNoch({ profil: "verwaltung", plan, liste, jetzt }), jetzt), a = wasKommtAntwort({ profil: "verwaltung", jetzt: new Date(jetzt), frage: "Was kommt diese Woche?" }).saetze.map((x) => x.text);
      expect(a[0]).toBe(`Diese Woche (Do 10.01.2030 bis Di 15.01.2030): ${F.woche.anzahl} Sachen.`); expect(a[1]).toContain("Pflicht fehlt"); expect(a.at(-1)).toBe("Nicht gelesen: Aufgaben.");
      expect(wasKommtAntwort({ profil: "verwaltung", jetzt: new Date(jetzt), frage: "Was kommt diesen Monat?" }).saetze[0].text).toMatch(/^Dieser Monat/); expect(wasKommtAntwort({ profil: "qm", jetzt: new Date(jetzt) }).saetze[0].text).toContain("nicht gelesen"); ab();
    } finally { an.mockRestore(); }
  });
});
