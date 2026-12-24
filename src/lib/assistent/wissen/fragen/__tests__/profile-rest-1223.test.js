// S1-FRAGEN · Kraftstoff, Material, Fahrgemeinschaft, Projekte, Statistik : ihre eigenen Fragen. Jede war vorher zu einer anderen Frage beantwortet. Ein Test je Frage. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../index.js";
import { schriftlich } from "../../../gesprochen.js";
import { welt } from "./welt.js";
import { mitMaterial } from "./welt-material.js";

const W = { baustellen: ["Bahnhof Muster", "Gleis Beispiel"], personen: ["Max Muster", "Beispiel Ben", "Anna Musterfrau"] };
const frag = (drole, t, w = mitMaterial(welt())) => fragenStellen(schriftlich(t, W, drole), { drole, person: { name: "Muster Büro" } }, w);
const text = (e) => (e.refus ? e.refus.text : [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n"));
const mit = (name, aendern) => { const w = mitMaterial(welt()), e = w.fragen[name]; return { ...w, fragen: new Proxy(w.fragen, { get: (t, k) => (k === name ? { ...e, wert: aendern(e.wert) } : t[k]) }) }; };

describe("Kraftstoff", () => {
  it("fuel-f6: wer getankt hat, ohne Betrag einer Person", () => {
    const e = frag("kraftstoff", "Wer hat am meisten getankt?"); expect(e.frageStand.id).toBe("fuel-f6"); expect(e.antwort.kopf).toBe("3 genehmigte Tankanfragen von 3 Personen. Alle gleich oft."); expect(text(e)).not.toContain("€");
    const m = frag("kraftstoff", "Was hat Max Muster getankt?"); expect(m.antwort.kopf).toBe("Max Muster hat 1 genehmigte Tankanfrage."); expect(text(m)).not.toContain("€");
    const oft = frag("kraftstoff", "Wer hat am meisten getankt?", mit("kraftstoff", (k) => ({ ...k, anfragen: [...k.anfragen, { ...k.anfragen[1], id: "f9" }] }))); expect(oft.antwort.kopf).toContain("Am häufigsten: Beispiel Ben.");
  });
  it("die genehmigten der Woche", () => expect(frag("kraftstoff", "Welche Anfragen habe ich diese Woche genehmigt?").antwort.kopf).toContain("Insgesamt sind 2 genehmigt."));
  it("fuel-f7: die Belege, die auf die Prüfung warten", () => { const e = frag("kraftstoff", "Welche Belege muss ich prüfen?"); expect(text(e)).toContain("1 Tankbeleg wartet auf die Prüfung.\nAnna Musterfrau: Bahnhof Muster, 15.12.2026"); });
  it("die Baustelle, das Auffällige, und der Preis, den niemand kennt", () => {
    expect(frag("kraftstoff", "Welche Baustelle braucht am meisten Sprit?").antwort.kopf).toContain("Am meisten Kraftstoff kostet Bahnhof Muster"); expect(frag("kraftstoff", "Wer hat zu viel getankt?").frageStand.id).toBe("fuel-f5");
    const p = frag("kraftstoff", "Wie teuer ist der Diesel gerade?"); expect(p.antwort.kopf).toBe("Den Preis an der Tankstelle kennt die App nicht."); expect(p.antwort.zeilen).toEqual([]);
  });
});

describe("Material", () => {
  it("mat-f8: defekt und verloren", () => {
    expect(frag("material", "Was ist kaputt?").antwort.kopf).toBe("Kein Artikel ist als defekt gebucht, kein Verlust ist eingetragen.");
    const w = mit("material", (m) => ({ ...m, bewegungen: [...m.bewegungen, { id: "s1", artikelId: "i1", typ: "schaden", menge: 2, zustand: "defekt", baustelle: "Bahnhof Muster", ts: "2026-12-15T08:00:00Z" }, { id: "v1", artikelId: "i1", typ: "verlust", menge: 1, baustelle: "Bahnhof Muster", ts: "2026-12-15T09:00:00Z" }] }));
    const t = text(frag("material", "Wer hat Material verloren?", w)); expect(t).toContain("1 Artikel ist als defekt gebucht, 1 Verlust ist eingetragen."); expect(t).toContain("Defekt: 2 Stück Warnbake"); expect(t).toContain("Verloren: 1 Stück Warnbake, Bahnhof Muster, 15.12.2026");
    expect(frag("material", "Welches Gerät muss geprüft werden?").antwort.grenze).toBe("Termine für die Prüfung von Geräten stehen nicht in der App.");
  });
  it("mat-f9: wie viele wir haben", () => { expect(text(frag("material", "Wie viele Warnbaken haben wir?"))).toContain("Warnbake: 20 Stück im Bestand, davon 14 Stück im Lager.\nAusgegeben: 6 Stück"); expect(frag("material", "Wie viel haben wir von einem Artikel?").antwort.rueckfrage).toBe(true); expect(frag("material", "Wie viele Mitarbeiter haben wir?").frageStand.id).toBe("pers-f9"); });
  it("was draußen liegt, was morgen gebraucht wird, was fehlt", () => {
    expect(text(frag("material", "Was liegt noch auf der Baustelle Bahnhof Muster?"))).toContain("Auf Bahnhof Muster ist 1 Position Material ausgegeben.\nMax Muster: 4 Stück Warnbake"); expect(text(frag("material", "Was braucht Gleis Beispiel morgen?"))).toContain("Geplant: Absperrband, 8 Rollen");
    expect(frag("material", "Ist für morgen alles bereit?").antwort.kopf).toBe("Donnerstag, 17.12.2026: 1 Artikel fehlt."); expect(frag("material", "Was ist noch nicht zurück?").frageStand.id).toBe("mat-f11"); expect(frag("material", "Was ist überfällig zurück?").frageStand.id).toBe("mat-f2"); expect(frag("material", "Was muss heute raus?").frageStand.id).toBe("mat-f1");
  });
});

describe("Fahrgemeinschaft", () => {
  it("fg-f5: die freien Plätze ; ohne Angabe nie „voll“", () => {
    expect(text(frag("fahrgemeinschaft", "Wo ist noch ein Platz frei?"))).toContain("2 Plätze sind noch frei, in 1 Auto.\nMax Muster nach Bahnhof Muster: 2 Plätze frei"); expect(frag("fahrgemeinschaft", "Welche Autos sind voll?").frageStand.id).toBe("fg-f5");
    const e = frag("fahrgemeinschaft", "Wo ist noch ein Platz frei?", mit("fahrtListe", (f) => ({ ...f, gemeinschaften: f.gemeinschaften.map((g) => ({ ...g, plaetze: null })) }))); expect(e.antwort.leer).toBe(true); expect(e.antwort.kopf).toContain("Bei keiner Fahrt sind die Plätze eingetragen");
    expect(frag("unterkunft", "Ist noch ein Bett frei?").frageStand.id).toBe("unt-f2");
  });
  it("fg-f6: was noch nicht bestätigt ist", () => {
    expect(frag("fahrgemeinschaft", "Welche Fahrt ist noch nicht bestätigt?").antwort.kopf).toBe("Ab heute: Keine eingetragene Fahrt wartet auf eine Bestätigung.");
    expect(text(frag("fahrgemeinschaft", "Welche Fahrt ist noch nicht bestätigt?", mit("fahrtListe", (f) => ({ ...f, gemeinschaften: f.gemeinschaften.map((g) => ({ ...g, status: "Vorschlag" })) }))))).toContain("1 Fahrt ist noch nicht bestätigt.\nDonnerstag, 17.12.2026: Max Muster nach Bahnhof Muster (Vorschlag)");
  });
  it("wer keine Fahrt hat, nicht wer fährt ; und wer einen Platz hat, bekommt keine Warnung", () => {
    const e = frag("fahrgemeinschaft", "Wer hat morgen noch keine Fahrt?"); expect(e.frageStand.id).toBe("fg-f2"); expect(e.antwort.kopf).toContain("noch keinen Platz im Auto"); expect(e.antwort.jetzt).toHaveLength(2);
    expect(frag("fahrgemeinschaft", "Wie kommt Anna Musterfrau morgen nach Bahnhof Muster?").antwort.jetzt).toBeUndefined();
  });
  it("eine Person: wann, mit wem, von wo", () => {
    expect(text(frag("fahrgemeinschaft", "Wann muss Anna Musterfrau morgen los?"))).toContain("Anna Musterfrau fährt um 05:15 Uhr mit Max Muster nach Bahnhof Muster.\nTreffpunkt: Tor Nord"); expect(text(frag("fahrgemeinschaft", "Wer holt Max Muster ab?"))).toContain("Max Muster fährt um 05:15 Uhr nach Bahnhof Muster.");
    expect(frag("fahrgemeinschaft", "Wie kommt Anna Musterfrau morgen nach Bahnhof Muster?").antwort.kopf).toBe("Donnerstag, 17.12.2026: Anna Musterfrau hat einen Platz."); expect(text(frag("fahrgemeinschaft", "Wo ist der Treffpunkt für Bahnhof Muster?"))).toContain("von Tor Nord");
  });
});

describe("Projekte", () => {
  it("pro-f6: Ende und Beginn", () => {
    expect(frag("projektmanager", "Wann endet das Muster-Projekt?").antwort.kopf).toBe("Muster-Projekt endet am 31.12.2026, in 15 Tagen."); expect(frag("projektmanager", "Welche Projekte starten bald?").antwort.kopf).toBe("Als Nächstes beginnt Beispiel-Projekt am 04.01.2027, in 19 Tagen.");
  });
  it("ein Projekt beim Namen: seine Stunden, seine Prüfung, nie die der anderen", () => {
    expect(frag("projektmanager", "Wie viele Stunden sind noch übrig bei Muster-Projekt?").antwort.kopf).toBe("Muster-Projekt liegt im Soll: 82,5 von 160 h, 77,5 h sind noch frei.");
    const t = text(frag("projektmanager", "Können wir das Beispiel-Projekt annehmen?")); expect(t).toContain("Fehlt im Projekt: Uhrzeit"); expect(t).not.toMatch(/Bahnhof Muster|Gleis Beispiel/);
  });
  it("was für eine Baustelle fehlt", () => { expect(frag("projektmanager", "Was fehlt für Gleis Beispiel?").frageStand.id).toBe("pro-f2"); expect(schriftlich("Was fehlt für morgen?", W, "projektmanager")).toBe("Was fehlt für morgen?"); expect(schriftlich("Was fehlt für Gleis Beispiel?", W)).toBe("Was fehlt für Gleis Beispiel?"); });
});

describe("Zahlen", () => {
  it("wi-f8: der Umsatz des Bildschirms ; für einen Monat nie eine Zahl, die es nicht gibt", () => {
    expect(frag("chefin", "Wie hoch ist der Umsatz?").antwort.kopf).toBe("Alle Baustellen, 2026 zusammen: 18.000,00 € Umsatz."); expect(frag("chefin", "Wie viel Umsatz haben wir diesen Monat?").antwort.kopf).toMatch(/^Umsatz nur für diesen Zeitraum: nicht berechnet\. /);
    const zu = frag("statistiker", "Wie hoch ist der Umsatz?", mit("wirtschaftBild", () => ({ verborgen: true, hinweis: "Verborgen." }))); expect(zu.refus.code).toBe("kein_recht"); expect(zu.refus.nur).toContain("chefin"); expect(text(zu)).not.toMatch(/€/);
    expect(frag("chefin", "Wie hoch ist der Umsatz?", mit("wirtschaftBild", (b) => ({ ...b, gesamt: { erloes: null } }))).antwort.kopf).toBe("Umsatz: nicht gelesen."); expect(frag("lohn", "Wie hoch ist der Umsatz?").refus.code).toBe("kein_recht");
  });
  it("plan-f13: die Schichten eines Zeitraums ; fehlt eine Woche, dann „mindestens“", () => {
    expect(frag("statistiker", "Wie viele Schichten haben wir diese Woche?").antwort.kopf).toBe("KW 51 (14.12.2026 bis 20.12.2026): 10 Schichten von 2 Personen."); const m = frag("statistiker", "Wie viele Schichten hatten wir im Dezember?"); expect(m.antwort.kopf).toContain("Dezember 2026: Mindestens "); expect(m.antwort.grenze).toContain("nicht geladen");
  });
});
