// S1-FRAGEN · Ich als Mitarbeiter : seulement ses données, le jour dit respecté, des heures sans montant. Noms inventés.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { fragenStellen, frageAntworten } from "../index.js";
import { GLOSSAR_MA, MITARBEITER } from "../leser/mitarbeiter.js";
import { stundenModule, stundenRechner } from "../../../../../modules/assistent/wissen/fragen-quellen/mitarbeiter.js";
import { welt as W, wochen } from "./welt.js";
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
    const w = welt(); w.jetzt = "2026-12-18T05:00:00"; w.fragen = {}; expect(frag("Was ist heute meine Schicht?", ich, w).antwort.kopf).toBe("Deine Nachtschicht läuft noch bis 06:00 Uhr: Gleis Beispiel.");
    const leer = { ...welt(), maWochen: wochen().slice(0, 1) }; expect(frag("Was ist heute meine Schicht?", ich, leer).antwort.gemessen).toBe(false);
  });
  it("ma-f11: was ich noch bestätigen muss, nur meine kommenden Schichten; ohne Antwortstand keine Null", () => {
    setBestaetigungsTor(null); expect(frag("Was muss ich noch bestätigen?").antwort.gemessen).toBe(false);
    setBestaetigungsTor({ ab: "2026-01-01", conf: {}, conf2: {} });
    try { const e = frag("Was muss ich noch bestätigen?"); expect(e.antwort.kopf).toMatch(/^Du musst noch \d+ Schichten bestätigen\.$/); expect(text(e)).not.toMatch(/Ben|Anna/); expect(e.antwort.zeilen[0].text).toContain("16.12.2026"); } finally { setBestaetigungsTor(null); }
  });
  it("ma-f12: fehlende Belege, nie „fehlt dir nichts“, solange sie nicht gelesen sind", () => {
    for (const t of ["Welche Belege fehlen von mir?", "Welche Tankbelege fehlen von mir?"]) { const e = frag(t); expect([t, e.frageStand.id, e.antwort.gemessen]).toEqual([t, "ma-f12", false]); expect(text(e)).toContain("nicht gelesen"); }
  });
  it("ma-f2: der Treffpunkt der nächsten Schicht, mit der Abfahrt; fehlend wird gesagt", () => {
    const e = frag("Wo ist der Treffpunkt?"); expect(e.antwort.kopf).toBe("Heute ist der Treffpunkt: Tor Nord."); expect(text(e)).toContain("Parkplatz Süd, 05:00 Uhr");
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
    expect(frag("Wie viele Stunden habe ich im März?").antwort.gemessen).toBe(false);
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
