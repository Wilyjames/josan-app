// La liste commune « Was jetzt bei dir liegt », sur un monde inventé.
import { describe, it, expect } from "vitest";
import { wasLiegtBei, zielVon, zielAusGeste, VORN } from "../liste.js";
import { BEISPIEL_JETZT as jetzt, BEISPIEL_TEILE as teile } from "../beispiel.js";
import { WORTE } from "../worte.js";
import { berlinInstant, isoTag, wannText } from "../zeit.js";
import { zwillingNeuAn } from "../schalter.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { aufschubNeu } from "../../../../lib/smart/aufschub.js";
import * as EN from "../../../../lib/entscheidungen.js";
import { DROLE_LABEL } from "../../../../lib/roles.js";

const el = (t = teile) => wasLiegtBei({ profil: "einsatzleiter", teile: t, jetzt });
const FELDER = ["id", "art", "was", "wo", "wann", "warumDu", "folge", "bis", "dringend", "ziel", "quelle"];

describe("die Form", () => {
  it("vier Teile, und jeder Eintrag mit allen Feldern des Vertrags", () => {
    const r = el(); for (const k of ["eintraege", "gruppen", "danach", "nichtGelesen"]) expect(Array.isArray(r[k])).toBe(true);
    for (const e of [...r.eintraege, ...r.danach]) { for (const k of FELDER) expect(e).toHaveProperty(k); expect(e.id).toBeTruthy(); expect(e.was).toBeTruthy(); expect(e.ziel.pfad).toMatch(/^\/[a-z]/); expect(typeof e.dringend).toBe("boolean"); }
    for (const g of r.gruppen) expect(g).toMatchObject({ thema: expect.any(String), anzahl: expect.any(Number), geste: expect.any(String), ziel: expect.any(Object) });
  });
  it("jedes der 15 Profile bekommt eine Antwort, auch ganz ohne Lesung: dann null, nie 0", () => {
    const P = Object.keys(DROLE_LABEL); expect(P.length).toBe(15);
    for (const p of [...P, "mitarbeiter"]) { const r = wasLiegtBei({ profil: p, teile: {}, jetzt }); expect(r.eintraege).toEqual([]); expect(r.zahlen.offen).toBe(null); expect(r.nichtGelesen.length).toBeGreaterThan(0); }
  });
  it("ohne Uhrzeit wird nichts geraten", () => { expect(() => wasLiegtBei({ profil: "qm", teile })).toThrow(/jetzt/); });
});

describe("die Reihenfolge und die Fälle", () => {
  it("die Schicht von heute Abend steht vor allem, was schon vorbei ist", () => {
    const r = el(), i = (id) => r.eintraege.findIndex((e) => e.ids.includes(id)); expect(r.eintraege[0].id).toBe("niemand-musterstadt-nord");
    expect(r.eintraege[0]).toMatchObject({ wo: "Musterstadt Nord", wann: "Mi 09.01.2030, 21:00 Uhr", bis: "heute, 21:00 Uhr", folge: "Die Schicht findet so nicht statt.", geste: "Schicht besetzen", dringend: true });
    expect(r.eintraege[0].ziel.pfad).toBe("/plan/kw02-2030/kasten-3"); expect(i("einweisung_fehlt:p7")).toBeLessThan(i("aufgabe_ueberfaellig:t1"));
  });
  it("ein Fall des Planspiels nimmt den Platz seiner Meldungen, keine Sache steht zweimal da", () => {
    const r = el(), ids = [...r.eintraege, ...r.danach].flatMap((e) => e.ids); expect(new Set(ids).size).toBe(ids.length);
    const z = r.eintraege.find((e) => e.id === "zusage-fehlt"); expect(z.anzahl).toBe(3); expect(r.eintraege.filter((e) => e.regel === "schicht_unbestaetigt").length).toBe(1);
    expect(ids).not.toContain("k9");   // der Schritt steht schon als Meldung da
    const f = wasLiegtBei({ profil: "fuhrpark", teile, jetzt }); expect([...f.eintraege, ...f.danach].map((e) => e.id).sort()).toEqual(["fahrzeug_tuev_laeuft_ab:f2", "tuev-mu-st-1"]);
  });
  it("Später auf einen Fall nimmt ihn und seine Meldungen weg ; sind seine Meldungen schon weg, kommt er nicht allein zurück", () => {
    const z = el().eintraege.find((e) => e.id === "zusage-fehlt"), auf = z.spaeter.map((a) => aufschubNeu({ aufgabe: a, art: "vertagt", grund: "Später", bis: "2030-01-10T05:00:00Z", jetzt: "2030-01-09T08:00:00Z" })); expect(auf.length).toBe(4);
    for (const S of [auf, auf.slice(1)]) { const r = el({ ...teile, SPAETER: S }); expect([...r.eintraege, ...r.danach].some((e) => e.regel === "schicht_unbestaetigt")).toBe(false); expect(r.vertagt.length).toBeGreaterThan(0); expect(r.zahlen.offen).toBe(5); }
    const nur = el({ ...teile, SPAETER: auf.slice(0, 1) }); expect(nur.eintraege.filter((e) => e.regel === "schicht_unbestaetigt").length).toBe(3);
  });
  it("jeder Knopf hat sein Wort", () => { const r = el(); for (const e of [...r.eintraege, ...r.danach]) expect(e.ziel.text).toBe(e.geste); });
  it("vorn: höchstens fünf, höchstens zwei vom selben Thema", () => {
    const viele = { FILES: { einsatzleiter: { faelle: [...Array(9)].map((_, i) => ({ id: `ln_fehlt:b${i}`, regel: "ln_fehlt", schwere: "rot", text: "LN fehlt", tag: "2030-01-09" })).concat(teile.FILES.einsatzleiter.faelle) } } };
    const r = el(viele); expect(r.vorn.length).toBe(VORN); expect(r.vorn.filter((e) => e.regel === "ln_fehlt").length).toBe(2);
    expect(el({ FILES: { einsatzleiter: { faelle: viele.FILES.einsatzleiter.faelle.slice(0, 9) } } }).vorn.length).toBe(5);
  });
  it("was weit weg ist, kommt danach und bleibt gezählt", () => { const r = el(); expect(r.danach.map((e) => e.id)).toEqual(["t5", "nachweis_laeuft_ab:p8"]); expect(r.danach[0].warumDu).toBe("Du vertrittst heute Projektmanager."); });
});

describe("der Mitarbeiter", () => {
  const ma = { schichten: [{ tag: "2030-01-10", von: "06:00", baustelle: "Musterstadt Nord", unbestaetigt: true }, { tag: "2030-01-11", von: "06:00", baustelle: "Beispielheim", unbestaetigt: false }], naechste: null,
    horizonte: [{ kompass: { gelesen: true, punkte: [{ id: "einweisung_fehlt:x", regel: "einweisung_fehlt", schwere: "rot", tag: "2030-01-10", baustelle: "Musterstadt Nord" }] }, nachweise: { gelesen: true, liste: [{ stueck: { name: "Ersthelfer", gueltigBis: "2030-01-02", stand: "abgelaufen" } }, { stueck: { name: "Führerschein", gueltigBis: "2030-02-01" } }] } }] };
  it("sieht seine Zusagen, seine Punkte und seine Nachweise, mit einem Weg zu jedem", () => {
    const r = wasLiegtBei({ profil: "mitarbeiter", personId: "p7", teile: { MA: ma }, jetzt });
    expect(r.eintraege.map((e) => e.regel)).toEqual(["einweisung_fehlt", "schicht_unbestaetigt", "nachweis_laeuft_ab"]); expect(r.danach.map((e) => e.was)).toEqual(["Führerschein: läuft ab"]);
    expect(r.eintraege.every((e) => /^\/ma\/[a-z]+$/.test(e.ziel.pfad))).toBe(true); expect(r.nichtGelesen).toEqual([]); expect(r.zahlen).toMatchObject({ offen: 4, rot: 2 });
  });
});

describe("Zahlen, Rechte, nicht gelesen", () => {
  it("offen ohne Lohn, Lohn nur als Anzahl, Gruppen mit derselben Zählung wie das Planspiel", () => {
    const r = el(); expect(r.zahlen).toMatchObject({ offen: 8, rot: 2, lohn: 1 }); const g = Object.fromEntries(r.gruppen.map((x) => [x.regel, x.anzahl]));
    expect(g).toEqual({ schicht_unbestaetigt: 3, einweisung_fehlt: 1, aufgabe_ueberfaellig: 1, kette_schritt_wartet: 1, abwesenheit_offen: 2, nachweis_laeuft_ab: 1 });
  });
  it("Lohn und geschützte Fälle zeigen weder Person noch Grund", () => {
    const t = JSON.stringify(el()); expect(t).not.toMatch(/Max Muster|geheim|lohn_/); expect(JSON.stringify(wasLiegtBei({ profil: "lohn", teile, jetzt }).eintraege)).toBe("[]");
  });
  it("was fehlt, wird genannt ; eine gelesene leere Liste ist wirklich 0", () => {
    expect(el().nichtGelesen).toEqual(["Schichttausch", "Unterkunft"]); expect(wasLiegtBei({ profil: "qm", teile, jetzt }).zahlen.offen).toBe(0);
    const c = wasLiegtBei({ profil: "chefin", teile, jetzt }); expect(c.zahlen.offen).toBe(null); expect(c.nichtGelesen).toContain("Offene Fälle");
    expect(el({ FILES: teile.FILES }).nichtGelesen).toEqual(["Schichttausch", "Laufende Abläufe", "Aufgaben", "Berechnete Fälle der Woche"]);
  });
});

describe("Worte, Ziele, Zeit, Schlüssel", () => {
  it("jede Regel der App hat Thema, Satz und Knopf in einfachem Deutsch", () => {
    for (const n of ["ENTSCHEIDUNG_REGELN", "SCHALTER_REGELN", "C2_REGELN", "N3_REGELN", "Q2_REGELN"]) for (const r of EN[n]) { const w = WORTE[r.regel]; expect(w, r.regel).toBeTruthy(); expect(w.thema && w.was && w.geste, r.regel).toBeTruthy(); }
    for (const w of Object.values(WORTE)) expect(`${w.thema} ${w.was} ${w.folge} ${w.geste}`).not.toMatch(/[;—]|Netz|Radar|Kompass|Eskalation/);
  });
  it("der Knopf öffnet die Schicht selbst", () => {
    expect(zielVon({ regel: "schicht_problem", sid: "07.01-13.01.30_3_3_0", tag: "2030-01-10" }, "einsatzleiter").pfad).toMatch(/^\/plan\/kw0?2-2030\/kasten-3$/);
    expect(zielAusGeste({ ziel: "/?ort=%2Ffzzuord" }).view).toBe("fzzuord"); expect(zielAusGeste({ ziel: "https://x.invalid/?ort=//boese" })).toBe(null); expect(zielAusGeste(null)).toBe(null);
  });
  it("Datum in Berlin, TT.MM.JJJJ", () => { expect(wannText("2030-01-09T23:30:00.000Z")).toBe("Do 10.01.2030, 00:30 Uhr"); expect(wannText(null, "05.10.26")).toBe("Mo 05.10.2026"); expect(isoTag("unklar")).toBe(null);
    expect(berlinInstant("2030-01-09T21:00")).toBe("2030-01-09T20:00:00.000Z"); expect(berlinInstant("2030-07-09T21:00")).toBe("2030-07-09T19:00:00.000Z"); });
  it("die Clé ist aus, außer sie steht genau auf „an“", () => {
    for (const [v, an] of [[undefined, false], ["aus", false], ["ein", false], ["an", true]]) { schalterLeserSetzen(() => ({ "zwilling:nach_planspiel_1223": v })); expect(zwillingNeuAn()).toBe(an); } schalterLeserSetzen(null);
  });
});
