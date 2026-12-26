// S1-FRAGEN · Ich als Mitarbeiter : seulement ses données, le jour dit respecté, des heures sans montant. Noms inventés.
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import { fragenStellen, frageAntworten } from "../index.js";
import { GLOSSAR_MA, MITARBEITER } from "../leser/mitarbeiter.js";
import { stundenModule, stundenRechner } from "../../../../../modules/assistent/wissen/fragen-quellen/mitarbeiter.js";
import { welt as W, wochen } from "./welt.js";
import { maFrageArt } from "../../../../../modules/assistent/maHeute.js";
import { schalterLeserSetzen } from "../../../../schalterKarte.js";
import { setBestaetigungsTor } from "../../../../woche.js";
import { mappe, quellen } from "./welt-mitarbeiter.js";

const ich = { drole: null, person: { name: "Max Muster", maId: "m1" } };
const welt = () => { const w = W(); return { jetzt: w.jetzt, fragen: w.fragen, maWochen: w.data.weeks, mappe: mappe() }; };   // comme l'hôte du Mitarbeiter : ni Stammdaten, ni plan du bureau
const frag = (t, k = ich, w = welt()) => { const e = fragenStellen(t, k, w); return e && e.antwort && e.frageStand ? frageAntworten({ ...e.frageStand, verstanden: e.verstanden, text: t }, k, w, new Date(w.jetzt)) : e; };
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n");
const mit = (name, wert) => { const w = welt(), alt = w.fragen; w.fragen = new Proxy({}, { get: (_, k) => (String(k).split("|")[0] === name ? { wert, stand: new Date("2026-12-16T09:59:50").toISOString() } : alt[k]) }); return w; };
const direkt = (id, t, w = welt()) => MITARBEITER[id].leser({ f: { text: t, zeit: {} }, welt: w, person: ich.person, weeks: w.maWochen, q: {}, heute: "2026-12-16", jetzt: new Date(w.jetzt), sd: {}, leute: [] });

describe("S1-FRAGEN · Mitarbeiter", () => {
  it("ma-f1: heute, morgen, Woche, freier Tag, ungeladene Woche", () => {
    expect(frag("Was ist heute meine Schicht?").antwort.kopf).toBe("Heute arbeitest du 06:00–14:00, Bahnhof Muster, Sakra.");
    expect(frag("Was ist morgen meine Schicht?").antwort.kopf).toBe("Morgen hast du 2 Schichten."); expect(frag("Was ist am Samstag meine Schicht?").antwort.kopf).toContain("hast du keine Schicht im Plan");
    expect(text(frag("Was ist heute meine Schicht?"))).not.toMatch(/Ben|Anna/); expect(frag("Was ist heute meine Schicht?").antwort.ziel).toMatchObject({ tab: "plan", weekTag: "KW51", tag: 2 });
    const w = welt(); w.jetzt = "2026-12-18T05:00:00+01:00"; w.fragen = {}; expect(frag("Was ist heute meine Schicht?", ich, w).antwort.kopf).toBe("Deine Nachtschicht läuft noch bis 06:00 Uhr: Gleis Beispiel.");
    const leer = { ...welt(), maWochen: wochen().slice(0, 1) }; expect(frag("Was ist heute meine Schicht?", ich, leer).antwort).toMatchObject({ leer: true, kopf: expect.stringContaining("noch keinen Wochenplan") }); expect(frag("Was ist heute meine Schicht?", ich, { ...leer, ungelesen: { fehlt: (n) => n === "plan", teil: () => "" } }).antwort.gemessen).toBe(false);
  });
  it("ma-f1: « Wann habe ich diese Woche frei? » nennt die freien Tage, nicht die Schichten", async () => {
    const { schriftlich } = await import("../../../gesprochen.js"), e = (t) => frag(schriftlich(t)).antwort;
    for (const t of ["Wann habe ich diese Woche frei?", "An welchen Tagen habe ich diese Woche frei?"]) expect([t, e(t).kopf, e(t).zeilen.map((z) => z.text)]).toEqual([t, "KW 51 (14.12.2026 bis 20.12.2026): Frei hast du an 2 Tagen.", ["Frei: Samstag, 19.12.2026", "Frei: Sonntag, 20.12.2026"]]);
    expect(e("Wann habe ich nächste Woche frei?").kopf).toBe("KW 52 (21.12.2026 bis 27.12.2026): Du hast keine Schicht im Plan."); expect(schriftlich("Wann habe ich frei?")).toMatch(/^⇢ma-f19/);
  });
  describe("ma-f1: die nächste Schicht, ab jetzt", () => {
    const plan = (montag, tage) => [{ tag: "KW", monday: `${montag}T00:00:00.000Z`, blocks: tage.map(([d, uhrzeit]) => ({ titles: Array.from({ length: 7 }, (_, i) => (i === d ? "Bahnhof Muster" : "")), days: Array.from({ length: 7 }, (_, i) => (i === d ? { uhrzeit, tp: "Tor Nord" } : {})), pers: [{ perDay: Array.from({ length: 7 }, (_, i) => (i === d ? { gemeldet: "Max Muster", maId: "m1", funktion: "SAKRA" } : {})) }] })) }];
    const um = (jetzt, wochen, t = "Wann ist meine nächste Schicht?") => { const w = { jetzt, fragen: {}, maWochen: wochen }, e = frag(t, ich, w); expect(e.frageStand.id).toBe("ma-f1"); return e.antwort.kopf; };
    const tag = plan("2026-12-14", [[2, "07:00-15:00"], [3, "07:00-15:00"]]), nacht = plan("2026-12-14", [[2, "22:00-06:00"], [3, "22:00-06:00"]]);
    it("06:30: die um 07:00 am selben Tag, in sechs Sprachen", () => {
      for (const t of ["Wann ist meine nächste Schicht?", "Wann arbeite ich?", "meine kommende Schicht", "ma prochaine vacation", "my next shift", "benim sıradaki vardiyam", "moja następna zmiana", "tura mea următoare"]) expect([t, um("2026-12-16T06:30:00+01:00", tag, t)]).toEqual([t, "Deine nächste Schicht ist heute, 07:00–15:00, Bahnhof Muster, Sakra."]);
      expect(um("2026-12-15T23:50:00+01:00", tag)).toBe("Deine nächste Schicht ist morgen, 07:00–15:00, Bahnhof Muster, Sakra.");
    });
    it("00:10: der neue Tag zählt schon", () => { expect(um("2026-12-16T00:10:00+01:00", tag)).toContain("ist heute, 07:00"); expect(um("2026-12-16T00:10:00+01:00", tag, "Was ist heute meine Schicht?")).toBe("Heute arbeitest du 07:00–15:00, Bahnhof Muster, Sakra."); });
    it("eine Nachtschicht, die schon läuft, vor und nach Mitternacht; zu Ende ist sie um 06:00", () => {
      expect(um("2026-12-16T23:00:00+01:00", nacht)).toBe("Deine Schicht läuft gerade, noch bis morgen 06:00 Uhr: Bahnhof Muster. Die nächste ist morgen, 22:00–06:00, Bahnhof Muster, Sakra.");
      expect(um("2026-12-17T00:10:00+01:00", nacht)).toBe("Deine Schicht läuft gerade, noch bis 06:00 Uhr: Bahnhof Muster. Die nächste ist heute, 22:00–06:00, Bahnhof Muster, Sakra.");
      expect(um("2026-12-17T00:10:00+01:00", nacht, "Was ist heute meine Schicht?")).toBe("Deine Nachtschicht läuft noch bis 06:00 Uhr: Bahnhof Muster."); expect(um("2026-12-17T05:59:00+01:00", nacht)).toContain("läuft gerade"); expect(um("2026-12-17T06:00:00+01:00", nacht)).toBe("Deine nächste Schicht ist heute, 22:00–06:00, Bahnhof Muster, Sakra.");
      expect(um("2026-12-18T06:00:00+01:00", nacht)).toBe("In den geladenen Wochen steht keine Schicht mehr für dich.");
    });
    it("Zeitumstellung: die Uhr an der Wand zählt, im Herbst und im Frühjahr", () => {
      const herbst = plan("2026-10-19", [[5, "22:00-06:00"], [6, "07:00-15:00"]]), fruehjahr = plan("2027-03-22", [[5, "22:00-06:00"], [6, "07:00-15:00"]]);
      for (const j of ["2026-10-25T02:30:00+02:00", "2026-10-25T02:30:00+01:00", "2026-10-25T05:59:00+01:00"]) expect([j, um(j, herbst)]).toEqual([j, "Deine Schicht läuft gerade, noch bis 06:00 Uhr: Bahnhof Muster. Die nächste ist heute, 07:00–15:00, Bahnhof Muster, Sakra."]);
      expect(um("2026-10-25T06:30:00+01:00", herbst)).toContain("ist heute, 07:00"); expect(um("2027-03-28T03:10:00+02:00", fruehjahr)).toContain("läuft gerade, noch bis 06:00 Uhr"); expect(um("2027-03-28T06:30:00+02:00", fruehjahr)).toContain("ist heute, 07:00"); expect(um("2027-03-28T00:10:00+01:00", fruehjahr)).toContain("läuft gerade");
    });
    it("die alte Regel (erst ab morgen) antwortet nur noch, wenn der Schlüssel aus ist", () => { schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" })); try { expect(maFrageArt("Wann ist meine nächste Schicht?")).toBe(null); } finally { schalterLeserSetzen(null); } expect(maFrageArt("Wann ist meine nächste Schicht?")).toBe("meine_schicht"); });
  });
  it("ma-f11: was ich noch bestätigen muss, nur meine kommenden Schichten; ohne Antwortstand keine Null", () => {
    setBestaetigungsTor(null); expect(frag("Was muss ich noch bestätigen?").antwort.gemessen).toBe(false);
    setBestaetigungsTor({ ab: "2026-01-01", conf: {}, conf2: {} });
    try { const e = frag("Was muss ich noch bestätigen?"); expect(e.antwort.kopf).toMatch(/^Du musst noch \d+ Schichten bestätigen\.$/); expect(text(e)).not.toMatch(/Ben|Anna/); expect(e.antwort.zeilen[0].text).toContain("16.12.2026"); } finally { setBestaetigungsTor(null); }
  });
  it("ma-f1: heute und morgen sind zwei Tage, « heute Morgen » nur einer", () => {
    for (const t of ["Meine Schicht heute und morgen", "ma vacation aujourd'hui et demain", "my shift today and tomorrow", "bugün ve yarın vardiyam", "moja zmiana dziś i jutro", "tura mea azi și mâine"]) { const e = frag(t); expect([t, e.antwort.kopf]).toEqual([t, "Heute und morgen: Du hast 3 Schichten."]); expect(e.antwort.zeilen).toHaveLength(3); }
    expect(frag("Meine Schicht heute Morgen").antwort.kopf).toMatch(/^Heute arbeitest du/);
  });
  it("kurze Frage mit eigenem Thema ist keine Fortsetzung; « und am Samstag? » schon", () => {
    const vor = frag("Wo arbeite ich morgen?").frageStand, nach = (t) => fragenStellen(t, ich, { ...welt(), fragenVorher: vor }).frageStand.id;
    expect(nach("Wer fährt morgen?")).toBe("ma-f8"); expect(nach("und am Samstag?")).toBe("ma-f1"); expect(nach("Am Samstag?")).toBe("ma-f1"); expect(frag("Schicht heute und morgen").verstanden.map((v) => v.text)).toContain("heute und morgen");
  });
  it("ma-f8: ohne bestätigte Fahrgemeinschaft sagt der Plan, wer mit Auto eingetragen ist", () => {
    const lauf = (name) => { const w = welt(); w.fragen = mit("maFahrten", { fahrten: [], hand: [] }).fragen; for (const b of w.maWochen[1].blocks) for (const p of b.pers) for (const d of p.perDay) if (d.gemeldet === name) d.auto = "x"; return frag("Wer fährt am Donnerstag?", ich, w); };
    expect(lauf("Max Muster").antwort.kopf).toBe("Morgen laut Plan: du fährst selbst."); const b = lauf("Beispiel Ben"); expect(b.antwort.kopf).toBe("Morgen laut Plan: mit Auto ist Beispiel Ben eingetragen."); expect(b.antwort.grenze).toContain("Fahrgemeinschaft"); expect(lauf("").antwort.kopf).toContain("in keiner bestätigten Fahrgemeinschaft");
  });
  it("ma-f12: die fehlenden Belege wie auf « Tanken »; nicht gelesen ist keine Null", () => {
    for (const t of ["Welche Belege fehlen von mir?", "Welche Tankbelege fehlen von mir?"]) { const e = frag(t); expect([t, e.frageStand.id, e.antwort.kopf]).toEqual([t, "ma-f12", "Von dir fehlt noch 1 Tankbeleg."]); expect(text(e)).toContain("14.12.2026: Bahnhof Muster, Beleg fehlt"); expect(text(e)).toContain("Gleis Beispiel, du kannst den Beleg schon schicken"); expect(text(e)).not.toContain("01.12.2026"); expect(e.antwort.ziel).toEqual({ tab: "tank" }); }
    expect(frag("Welche Belege fehlen von mir?", ich, mit("maBelege", null)).antwort.gemessen).toBe(false); expect(frag("Welche Belege fehlen von mir?", ich, mit("maBelege", [])).antwort.kopf).toContain("keine Tankanfrage");
  });
  it("ma-f12: die Quelle gibt nur seine Anfragen heraus, ohne Betrag", async () => {
    vi.resetModules(); const zeile = (id, maId, mehr) => ({ id, maId, status: "angenommen", betragFreigegeben: 77, schichtInfo: { datum: "2026-01-05", baustelle: "Bahnhof Muster" }, transaktion: { id: `x${id}`, betrag: 77, gesendetAm: "2026-01-04" }, beleg: null, ...mehr });
    vi.doMock("../../../../../modules/kraftstoff/repository.js", () => ({ FUELREQ_KEY: "state:fuelreq", kraftstoffRepository: { uebersicht: async () => ({ anfragen: [zeile("a", "m1"), zeile("b", "m1", { beleg: { status: "hochgeladen" } }), zeile("c", "m2")] }) } }));
    const { QUELLEN } = await import("../../../../../modules/assistent/wissen/fragen-quellen/mitarbeiter.js"), l = await QUELLEN.maBelege({ person: { name: "Max Muster", maId: "m1" } });
    expect(l.map((a) => [a.id, a.fehlt])).toEqual([["a", true], ["b", false]]); expect(JSON.stringify(l)).not.toMatch(/77|betrag/); expect(await QUELLEN.maBelege({ person: { name: "Max Muster", maId: "" } })).toBe(null); vi.doUnmock("../../../../../modules/kraftstoff/repository.js");
  });
  it("ma-f13: ob die Lohnabrechnung da ist, nie ein Betrag", () => {
    const e = frag("Ist meine Lohnabrechnung da?"); expect(e.antwort.kopf).toBe("Deine neueste Lohnabrechnung ist November 2026."); expect(text(e)).toContain("Oktober 2026, bereitgestellt am 12.11.2026, Datei nicht mehr vorhanden"); expect(text(e)).not.toMatch(/€|EUR/); expect(e.antwort.ziel).toEqual({ tab: "profil" });
    expect(frag("Lohnabrechnung November").antwort.kopf).toBe("Ja, deine Lohnabrechnung November 2026 ist da."); expect(frag("Lohnabrechnung Dezember").antwort.kopf).toBe("Nein, deine Lohnabrechnung Dezember 2026 ist noch nicht da.");
    expect(frag("Ist meine Lohnabrechnung da?", ich, mit("maAbrechnungen", null)).antwort.gemessen).toBe(false);
    for (const t of ["Wie viel verdient Ben?", "Wer hat welchen Lohn?"]) expect([t, frag(t)?.frageStand?.id ?? null]).toEqual([t, null]);
  });
  it("ma-f13: in der geliehenen Ansicht (ohne eigenes Konto) wird keine Lohnabrechnung gelesen", async () => {
    vi.resetModules(); const lesen = vi.fn(async () => [{ id: "l", monat: "2026-11", ts: "2026-12-11", fileId: "f", fname: "GEHEIM.pdf" }]); vi.doMock("../../../../../modules/lohn/meineAbrechnungen.js", () => ({ meineLohnabrechnungen: lesen }));
    const { QUELLEN } = await import("../../../../../modules/assistent/wissen/fragen-quellen/mitarbeiter.js"), person = { name: "Max Muster", maId: "m1" };
    expect(await QUELLEN.maAbrechnungen({ person, kontoId: null })).toBe(null); expect(lesen).not.toHaveBeenCalled(); expect(await QUELLEN.maAbrechnungen({ person, kontoId: "k1" })).toEqual([{ id: "l", monat: "2026-11", ts: "2026-12-11", datei: true }]); vi.doUnmock("../../../../../modules/lohn/meineAbrechnungen.js");
  });
  it("ma-f14: was abgelaufen ist und bald abläuft; ein ärztlicher Titel wird nicht genannt", () => {
    const e = frag("Läuft ein Nachweis von mir ab?"); expect(e.antwort.kopf).toBe("1 Nachweis ist abgelaufen, 1 läuft in den nächsten 30 Tagen ab."); expect(text(e)).toContain("Ersthelfer: abgelaufen am 10.12.2026"); expect(text(e)).toContain("gültig bis 30.12.2026, noch 14 Tage"); expect(text(e)).toContain("als ungültig geprüft"); expect(text(e)).not.toMatch(/Tauglich|G25/);
    expect(frag("Wann läuft mein Führerschein ab?").antwort.kopf).toBe("Führerschein: gültig bis 31.01.2030."); const N = quellen().maNachweise;
    const ohne = frag("Wann läuft mein Führerschein ab?", ich, mit("maNachweise", { ...N, fuehrerschein: undefined })); expect(ohne.antwort.gemessen).toBe(false); expect(frag("Wann läuft mein Führerschein ab?", ich, mit("maNachweise", { ...N, fuehrerschein: null })).antwort.kopf).toBe("Für dich ist kein Führerschein hinterlegt.");
    expect(frag("Läuft ein Nachweis von mir ab?", ich, mit("maNachweise", { liste: [], fuehrerschein: undefined })).antwort).toMatchObject({ gemessen: false, kopf: "Mein Führerschein: nicht gelesen." });   // MA-1 24.12 : jamais « kein Nachweis » quand le Fuhrpark n'est pas lu
    expect(frag("Läuft ein Nachweis von mir ab?", ich, mit("maNachweise", { liste: [], fuehrerschein: null })).antwort.kopf).toBe("In deinem Profil ist kein Nachweis hinterlegt."); expect(frag("Läuft ein Nachweis von mir ab?", ich, mit("maNachweise", { liste: [N.liste[2]], fuehrerschein: null })).antwort.kopf).toBe("In den nächsten 30 Tagen läuft kein Nachweis ab. Der nächste am 01.08.2027.");
  });
  it("ma-f15: krank melden zeigt den Weg und schickt nichts; der Auftrag geht vor, wenn er an ist", () => {
    const e = frag("Ich möchte mich krank melden"); expect(e.antwort.kopf).toContain("Krankmeldung"); expect(e.antwort.ziel).toEqual({ tab: "chat" }); expect(text(e)).toContain("schickt nichts"); expect(frag("Wie viele Tage war ich krank?")?.frageStand?.id).not.toBe("ma-f15");
    schalterLeserSetzen(() => ({ "josan.antrag_arten": "ein" })); try { expect(frag("Ich bin krank")).toBe(null); expect(frag("Wie melde ich mich krank?").frageStand.id).toBe("ma-f15"); } finally { schalterLeserSetzen(null); }
  });
  it("ma-f6: ob der Urlaub genehmigt ist", () => {
    expect(frag("Ist mein Urlaub genehmigt?").antwort.kopf).toBe("1 Urlaubsantrag wartet noch auf Antwort.");
    const U = quellen().maUrlaub, e = frag("Ist mein Urlaub genehmigt?", ich, mit("maUrlaub", { ...U, antraege: [{ ...U.antraege[0], status: "abgelehnt" }] })); expect(e.antwort.kopf).toBe("Vor dir liegt gerade kein genehmigter Urlaub."); expect(text(e)).toContain("Abgelehnt: 28.12.2026 bis 29.12.2026");
  });
  it("ma-f2: der Treffpunkt der nächsten Schicht, mit der Abfahrt; fehlend wird gesagt", () => {
    const e = frag("Wo ist der Treffpunkt?"); expect(e.antwort.kopf).toBe("Heute ist der Treffpunkt auf der Baustelle: Tor Nord."); expect(text(e)).toContain("Parkplatz Süd, 05:00 Uhr");
    const w = welt(); for (const b of w.maWochen[1].blocks) for (const d of b.days) d.tp = ""; expect(frag("Wo ist der Treffpunkt?", ich, w).antwort.kopf).toContain("noch kein Treffpunkt eingetragen");
  });
  it("ma-f3: was für morgen offen ist, mit der Kette seines Bildschirms", () => {
    const e = frag("Was fehlt mir noch für morgen?"); expect(e.antwort.kopf).toBe("Morgen (06:00–14:00, Bahnhof Muster, Sakra) sind noch 2 Punkte offen."); expect(text(e)).toContain("Führerschein abgelaufen"); expect(text(e)).toContain("1 zum Unterschreiben");
    expect(text(frag("Was fehlt mir noch für morgen?", ich, mit("maFahrzeug", null)))).toContain("nicht");
  });
  it("ma-f4: nur was er jetzt unterschreibt zählt; ohne Mappe nicht gelesen", () => {
    const e = frag("Was muss ich unterschreiben?"); expect(e.antwort.kopf).toBe("Du musst 1 Dokument unterschreiben."); expect(e.antwort.zeilen[0].ziel).toEqual({ tab: "heute", dokument: "dok1" }); expect(text(e)).not.toContain("Hinweis");
    const w = welt(); delete w.mappe; expect(frag("Was muss ich unterschreiben?", ich, w).antwort.gemessen).toBe(false);
  });
  it("ma-f5: Stunden, nie ein Betrag; ein Monat ohne Plan ist keine Null", () => {
    const e = frag("Wie viele Stunden habe ich in diesem Monat?"); expect(e.antwort.kopf).toBe("Dezember 2026: Du hast 45,5 h."); expect(text(e)).not.toMatch(/€|EUR/);
    expect(frag("Wie viele Stunden habe ich im März?").antwort).toMatchObject({ leer: true, kopf: expect.stringContaining("noch keinen Wochenplan") });
  });
  it("ma-f5: der Rechner nimmt die Funktionen des Blattes « Stunden », nur seine Schichten", async () => {
    const r = stundenRechner({ ...(await stundenModule()), karte: null, sd: { mitarbeiter: [{ id: "m1", name: "Max Muster" }] } }), jetzt = new Date("2026-12-16T10:00:00");
    const x = r({ weeks: wochen(), name: "Max Muster", maId: "m1", jetzt, von: "2026-12-01", bis: "2026-12-31" });
    expect(x.schichten).toBe(7); expect((x.netto + x.wartet) % 7).toBe(0); expect(x.netto + x.wartet).toBeGreaterThan(7 * 400); expect(x.geplant).toBeGreaterThan(0);
    expect(r({ weeks: wochen(), name: "Max Muster", maId: "m1", jetzt, von: "2026-12-14", bis: "2026-12-14" }).schichten).toBe(1);
  });
  it("ma-f6: der Rest seines Kontos; ohne Anspruch oder ohne Akte keine Zahl", () => {
    const f = "Wie viel Urlaub habe ich noch?", U = quellen().maUrlaub; expect(frag(f).antwort.kopf).toBe("Du hast 2026 noch 4 Tage Urlaub."); expect(text(frag(f))).toContain("Wartet auf Antwort: 28.12.2026 bis 29.12.2026");
    expect(frag(f, ich, mit("maUrlaub", { ...U, ma: null })).antwort.gemessen).toBe(false);
  });
  it("ma-f7: heute, eine andere Baustelle, keine", () => {
    expect(frag("Wo wohne ich auf dieser Baustelle?").antwort.kopf).toBe("Heute wohnst du in Haus Beispiel."); expect(frag("Wo wohne ich auf Gleis Beispiel?").antwort.kopf).toContain("ab 04.01.2027 wohnst du in Pension Muster");
    expect(frag("Wo wohne ich auf dieser Baustelle?", ich, mit("maUnterkunft", [])).antwort.kopf).toBe("Heute ist dir keine Unterkunft zugeordnet.");
  });
  it("ma-f8: wer mitfährt, wer abgesagt hat, nie warum", () => {
    expect(frag("Wer fährt mit mir?").antwort.kopf).toBe("Heute: Du fährst mit Beispiel Ben."); const e = frag("Wer fährt morgen mit mir?"); expect(e.antwort.kopf).toBe("Morgen: Du fährst, mit dir Beispiel Ben."); expect(text(e)).toContain("Abgesagt hat: Anna Musterfrau");
    expect(frag("Wer fährt mit mir?", ich, mit("maFahrten", { fahrten: [], hand: [] })).antwort.kopf).toContain("in keiner bestätigten Fahrgemeinschaft");
    const h = frag("Wer fährt mit mir?", ich, mit("maFahrten", { fahrten: [], hand: [{ id: "h1", datum: "2026-12-16", baustelle: "Bahnhof Muster", abfahrtZeit: "07:00", treffpunkt: "", binFahrer: true }] })); expect(h.antwort.kopf).toContain("Du fährst"); expect(h.antwort.grenze).toContain("steht bei einer von Hand eingetragenen Fahrt nicht hier");
  });
  it("ma-f9: das Glossar steht Wort für Wort im Handbuch; ein fremdes Wort wird nicht geraten", () => {
    const html = fs.readFileSync("docs/handbuch/mitarbeiter-de.html", "utf8").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&laquo;/g, "«").replace(/&raquo;/g, "»").replace(/\s+/g, " ");
    for (const [k, v] of Object.entries(GLOSSAR_MA)) { expect(html, k).toContain(k); expect(html, k).toContain(v); }
    expect(direkt("ma-f9", "Was bedeutet Ausfallschicht?").kopf).toMatch(/^Ausfallschicht: nicht durchgeführte/); expect(direkt("ma-f9", "Was bedeutet HIB?").kopf).toBe("HIB heißt Hilfsbediener (Funktion 375)."); expect(direkt("ma-f9", "Was bedeutet Quantenflux?").kopf).toContain("steht nichts"); expect(direkt("ma-f9", "").rueckfrage).toBe(true);
  });
  it("ma-f10: die Schritte des Tutorials, sonst die Liste", () => {
    const e = direkt("ma-f10", "Wie mache ich einen Urlaubsantrag?"); expect(e.zeilen[0].text).toContain("Anträge & Belege"); expect(e.ziel).toEqual({ tab: "chat" });
    expect(direkt("ma-f10", "Wie bestätige ich meine Schicht?").ziel).toEqual({ tab: "plan" }); expect(direkt("ma-f10", "Wie schalte ich Push ein?").grenze).toContain("Benachrichtigungen einschalten"); expect(direkt("ma-f10", "Wie mache ich das?").rueckfrage).toBe(true);
  });
  it("ohne Person keine Antwort", () => { expect(frag("Was ist heute meine Schicht?", { drole: null, person: null })?.antwort ?? null).toBe(null); });
});
