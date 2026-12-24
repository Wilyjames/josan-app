// S1-FRAGEN · Gesprochenes Deutsch : was der Chef am Telefon tippt, wird die geschriebene Frage. Nur eindeutige Wörter, nur eindeutige Namen. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { schriftlich } from "../gesprochen.js";
import { fragenStellen } from "../wissen/fragen/index.js";
import { zahlFrage } from "../../../modules/planspielFassung/josan/zahlen.js";
import { frageLesen, flach } from "../../../modules/planspielFassung/josan/frage.js";
import { welt } from "../wissen/fragen/__tests__/welt.js";

const W = { baustellen: ["Beispielhausen Hbf", "Probeheim Nord", "Probeheim Süd", "Musterstadt", "Musterdorf"], personen: ["Joris Fernbach", "Max Muster"] };
const s = (t) => schriftlich(t, W);
const frag = (t, w = welt()) => fragenStellen(schriftlich(t, { baustellen: ["Bahnhof Muster", "Gleis Beispiel"], personen: ["Max Muster", "Beispiel Ben", "Anna Musterfrau"] }), { drole: "chefin", person: { name: "Muster Chefin" } }, w);

describe("gesprochen → geschrieben", () => {
  it("die Wörter von jeden Tag", () => {
    expect(s("wer hat noch nich zugesagt?")).toBe("wer hat noch nicht zugesagt?");
    expect(s("wieviel stunden ham wir diese woche")).toBe("wie viele stunden haben wir diese woche");
    expect(s("wer is grad krank")).toBe("wer ist gerade krank");
    expect(s("wie viele leute hab ich heute draussen?")).toBe("Wer arbeitet heute?");
    expect(s("was steht morgen an")).toBe("⇢ma-f1 morgen"); expect(schriftlich("was steht morgen an", null, "chefin")).toBe("⇢plan-f28 tageslage morgen");   // ohne Büro-Profil : seine eigene Schicht (S1, 24.12.)
    expect(s("was kann ich diese woche abrechnen")).toBe("Welche Baustellen haben noch keine Rechnung?"); expect(s("wer hat noch nich bezahlt")).toBe("Welche Rechnungen sind überfällig?");
  });
  it("ein abgekürzter Ort wird nur ganz, wenn es genau einer sein kann", () => {
    expect(s("wer ist morgen in beispielh.")).toBe("wer ist morgen in Beispielhausen");
    expect(s("wer ist morgen in must.")).toBe("wer ist morgen in must.");       // Musterstadt oder Musterdorf : nie geraten
    expect(s("wer ist morgen in musterstadt")).toBe("wer ist morgen in musterstadt");
    expect(s("wer kommt aus bei")).toBe("wer kommt aus bei");
  });
  it("eine geschriebene Frage und eine andere Sprache bleiben Zeichen für Zeichen", () => {
    for (const t of ["Wer kann am Freitag einspringen?", "Who is sick today?", "Qui est absent ?", "Kim jest chory?", "Was blockiert uns?", "", "Bus 5"]) expect(s(t)).toBe(t);
    expect(schriftlich(null)).toBe(""); expect(schriftlich("wer is da")).toBe("wer ist da");
  });
});

describe("und Wily weiß die Antwort", () => {
  it("wo jemand heute ist, und ob jemand morgen eine Schicht hat", () => {
    expect(frag("wo is der max heute").antwort.kopf).toBe("Max Muster arbeitet am Mittwoch, 16.12.2026.");
    expect(frag("wo is der max heute").antwort.zeilen[0].text).toContain("Bahnhof Muster, 06:00–14:00");
    expect(frag("hat anna morgen schicht").antwort.kopf).toBe("Anna Musterfrau hat am Donnerstag, 17.12.2026 keine Schicht.");
    expect(frag("wo ist der max heute", { ...welt(), data: { ...welt().data, weeks: null } }).antwort.kopf).toMatch(/nicht gelesen|keinen Wochenplan/);
  });
  it("wo ein Gerät ist, bleibt eine Frage ans Lager", () => { const e = frag("wo ist das gerät von max"); expect(e && e.frage).not.toBe("plan-f1"); });
  it("wer gerade krank ist : heute, nicht nächste Woche", () => { expect(frag("wer is grad krank").antwort.kopf).toContain("16.12.2026"); });
  it("wo die Leute einer Baustelle schlafen", () => {
    const e = frag("wo schlafen die leute vom bahnhof muster"), t = [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text)].join("\n");
    expect(e.antwort.kopf).toBe("1 von 1 Person auf Bahnhof Muster hat am 16.12.2026 ein Bett."); expect(t).toContain("Haus Muster: Max Muster");
  });
  it("Rechnungen und Stunden : jede Frage ihre Zahl", () => {
    const z = (t) => zahlFrage(flach(s(t)).replace(/[?!.]/g, "").trim());
    expect(z("welche rechnungen sind noch offn")).toBe("rechnung_offen"); expect(z("wie viele offene rechnungen haben wir")).toBe("rechnung_offen");
    expect(z("was kann ich diese woche abrechnen")).toBe("rechnung_fehlt"); expect(z("welche baustellen haben noch keine rechnung")).toBe("rechnung_fehlt");
    expect(z("wer hat noch nich bezahlt")).toBe("rechnung_ueberfaellig"); expect(z("wieviel stunden ham wir diese woche")).toBe("stunden_woche");
    expect(z("wieviel stunden hab ich diese woche")).toBe(null);   // die eigenen Stunden : eine andere Frage
  });
  it("was mach ich, wenn jemand ausfällt", () => { expect(frageLesen("was mach ich wenn Joris ausfällt")).toMatchObject({ art: "wenn" }); });
});
