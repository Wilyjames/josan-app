// ============================================================
//  QCM LOS-D1 (30.10.2026) — D1, D14, D15, D1.b.
//  Die reinen Funktionen von `src/lib/d1Bereinigung.js`: die bezifferte Liste
//  OHNE NAMEN, die Vorschau, die Sicherung, der Rückweg — und die Wache, die
//  anhält, wenn die Zahl abweicht.
//
//  ROT AUF DER BASIS `ad11ace5f`: `src/lib/d1Bereinigung.js` gibt es dort
//  nicht; jeder Fall hier ist rot.
//
//  Kein Lauf, kein Netz, kein Token: dieses Banc rechnet nur.
// ============================================================
import { describe, it, expect } from "vitest";
import * as D from "../../lib/d1Bereinigung.js";

// Zwei Doubletten (Anna zweimal, Bert zweimal), eine leere Probe-Akte-Gruppe,
// eine doppelte Personalnummer, ein Konto, das ins Leere zeigt.
const MA = [
  { id: "anna-1", name: "Anna Arndt", email: "anna@firma", personalnummer: "0017" },
  { id: "anna-2", name: "anna  arndt", email: "" },
  { id: "bert-1", name: "Bert Brandt", personalnummer: "17" },
  { id: "bert-2", name: "Bert Brandt" },
  { id: "clara-1", name: "Clara Cordes", tel: "555" },
  { id: "f-1", name: "F Probe 1" },
  { id: "f-2", name: "F Probe 2" },
  { id: "f-3", name: "F Probe 3" },
];
const PROFILE = [
  { id: "k-anna-1", email: "anna@firma", mitarbeiter_id: "anna-1", aktiv: true },
  { id: "k-anna-2", email: "anna.alt@firma", mitarbeiter_id: "anna-1", aktiv: true },
  { id: "k-bert", email: "bert@firma", mitarbeiter_id: "bert-1", aktiv: true },
  { id: "k-weg", email: "weg@firma", mitarbeiter_id: "gibt-es-nicht", aktiv: true },
  { id: "k-test", email: "probe+test@firma", mitarbeiter_id: "", aktiv: true },
  { id: "k-still", email: "still@firma", mitarbeiter_id: "bert-2", aktiv: false },
];

describe("QCM D1 · die leeren Probe-Akten", () => {
  it("findet die leeren Akten und lässt die mit Inhalt stehen", () => {
    const p = D.probeAkten(MA).map((x) => x.id);
    expect(p).toEqual(["anna-2", "bert-2", "f-1", "f-2", "f-3"]);
    expect(p).not.toContain("anna-1");   // hat E-Mail
    expect(p).not.toContain("clara-1");  // hat Telefon
    expect(p).not.toContain("bert-1");   // hat Personalnummer
  });

  it("eine Akte MIT Bezug ist nie leer, auch wenn ihre Felder leer sind", () => {
    const p = D.probeAkten(MA, new Set(["f-1", "bert-2"])).map((x) => x.id);
    expect(p).toEqual(["anna-2", "f-2", "f-3"]);
  });
});

describe("QCM D14 · die bezifferte Liste, für den Inhaber, OHNE NAMEN", () => {
  // K1E-02 : ohne Angabe ist der Konto-Bezug ungeprüft ; hier ist er ausdrücklich leer.
  const liste = D.bezifferteListe({ mitarbeiter: MA, profile: PROFILE, testMuster: ["+test"], kontoBezug: [] });

  it("sie trägt Zahlen und IDs", () => {
    expect(liste.zahlen).toMatchObject({
      doppelteAkten: 2, betroffeneAkten: 4, doppeltePersonalnummern: 1,
      kontenOhneAkte: 1, testKonten: 1, aktenMitMehrerenKonten: 1,
    });
    expect(liste.stand).toEqual({ akten: 8, konten: 6 });
  });

  it("sie trägt KEINEN Namen und keine E-Mail — der Wächter schlägt sonst an", () => {
    const w = D.ohneNamen(liste, ["Arndt", "Brandt", "Cordes", "Anna", "Bert", "@firma"]);
    expect(w.treffer).toEqual([]);
    expect(w.sauber).toBe(true);
  });

  it("und sie trägt auch keine Klartext-ID: die IDs dieses Hauses sind aus dem Namen gebildet", () => {
    // `anna-1`, `bert-2` … — eine Liste der IDs wäre KEINE Liste ohne Namen.
    const w = D.ohneNamen(liste, MA.map((m) => m.id));
    expect(w.treffer).toEqual([]);
    // was dort steht, sind Kürzel
    expect(liste.leereProbeAkten[0].akte).toMatch(/^K-[0-9a-f]{8}$/);
    expect(liste.doppelteAkten[0].bleibt).toBe(D.kuerzel("anna-1"));
  });

  it("das Kürzel ist stabil und unterscheidet", () => {
    expect(D.kuerzel("anna-1")).toBe(D.kuerzel("anna-1"));
    expect(D.kuerzel("anna-1")).not.toBe(D.kuerzel("anna-2"));
  });

  it("die Zuordnung Nummer → ID steht GETRENNT und bleibt im Haus (Korrektur von Hand)", () => {
    const t = D.schluesselTabelle(["bert-2", "anna-2", "anna-2"]);
    expect(t).toEqual([
      { nr: 1, kuerzel: D.kuerzel("anna-2"), id: "anna-2" },
      { nr: 2, kuerzel: D.kuerzel("bert-2"), id: "bert-2" },
    ]);
    // sie ist NICHT Teil der Liste, die das Haus verlässt
    expect(Object.keys(liste)).not.toContain("schluesselTabelle");
  });

  it("der Wächter ist scharf: eine Liste MIT Namen fällt durch", () => {
    const w = D.ohneNamen({ wer: "Anna Arndt" }, ["Arndt"]);
    expect(w.sauber).toBe(false);
    expect(w.treffer).toEqual(["Arndt"]);
  });

  it("doppelte Personalnummern: führende Nullen zählen nicht", () => {
    expect(D.doppeltePersonalnummern(MA)).toEqual([
      { gruppe: 1, akten: 2, akten_ids: ["anna-1", "bert-1"] },
    ]);
  });

  it("Fälle ohne Bezug: das Konto ins Leere und die Akte, auf die nichts zeigt", () => {
    const o = D.ohneBezug(MA, PROFILE, new Set(["clara-1"]));
    expect(o.kontoOhneAkte).toEqual([{ konto_id: "k-weg", zeigt_auf: "gibt-es-nicht" }]);
    expect(o.akteOhneAlles.map((x) => x.id)).toEqual(["anna-2", "f-1", "f-2", "f-3"]);
    expect(o.akteOhneAlles.map((x) => x.id)).not.toContain("clara-1");   // Bezug
    expect(o.akteOhneAlles.map((x) => x.id)).not.toContain("bert-2");    // stillgelegtes Konto zeigt darauf
  });

  it("von Hand: die Liste korrigiert nichts selbst — sie gibt nur Befunde", () => {
    const vorher = JSON.stringify(MA);
    D.bezifferteListe({ mitarbeiter: MA, profile: PROFILE, testMuster: ["+test"] });
    expect(JSON.stringify(MA)).toBe(vorher);
  });
});

describe("QCM D15 · Testkonten", () => {
  it("findet sie nur nach einem ausdrücklichen Merkmal", () => {
    expect(D.testKonten(PROFILE, ["+test"])).toEqual([{ konto_id: "k-test", merkmal: "+test" }]);
  });

  it("ohne Merkmal wird NICHTS geraten", () => {
    expect(D.testKonten(PROFILE, [])).toEqual([]);
    expect(D.testKonten(PROFILE)).toEqual([]);
  });
});

describe("QCM D1.b · Login vor Akte, Sicherung, Rückweg", () => {
  const akten = [{ id: "anna-2", grund: "Doublette" }, { id: "bert-2", grund: "Doublette" }, { id: "f-1", grund: "Probe" }];

  it("eine Akte mit AKTIVEM Konto wandert nicht in den Korb: erst das Konto regeln", () => {
    const v = D.vorschau({ akten: [{ id: "anna-1" }, ...akten], profile: PROFILE });
    expect(v.gesperrt).toEqual([
      { id: "anna-1", grund: "Konto zuerst regeln (D1.b)", konto_ids: ["k-anna-1", "k-anna-2"] },
    ]);
    expect(v.inDenKorb.map((x) => x.id)).toEqual(["anna-2", "bert-2", "f-1"]);
  });

  it("ein stillgelegtes Konto hält die Akte nicht zurück", () => {
    const v = D.vorschau({ akten: [{ id: "bert-2" }], profile: PROFILE });
    expect(v.inDenKorb.map((x) => x.id)).toEqual(["bert-2"]);
    expect(v.gesperrt).toEqual([]);
  });

  it("die Vorschau sagt, ob die erwartete Zahl stimmt (D1: sechs Probe-Akten)", () => {
    const v = D.vorschau({ akten, profile: PROFILE, erwartet: 3 });
    expect(v.zahlStimmt).toBe(true);
    expect(D.vorschau({ akten, profile: PROFILE, erwartet: 6 }).zahlStimmt).toBe(false);
  });

  it("die Sicherung trägt die vollen Zeilen und sagt, wenn eine fehlt", () => {
    const v = D.vorschau({ akten, profile: PROFILE });
    const s = D.sicherung({ mitarbeiter: MA, vorschau: v, version: 42 });
    expect(s.anzahl).toBe(3);
    expect(s.vollstaendig).toBe(true);
    expect(s.version).toBe(42);
    expect(s.zeilen.map((m) => m.id)).toEqual(["anna-2", "bert-2", "f-1"]);
    const luecke = D.sicherung({ mitarbeiter: MA.filter((m) => m.id !== "f-1"), vorschau: v });
    expect(luecke.vollstaendig).toBe(false);
    expect(luecke.fehlend).toEqual(["f-1"]);
  });

  it("der Rückweg nennt den Korb zuerst und die Sicherung als zweiten Weg", () => {
    const v = D.vorschau({ akten, profile: PROFILE });
    const r = D.rueckwegPlan(D.sicherung({ mitarbeiter: MA, vorschau: v, version: 42 }));
    expect(r.weg1_korb.wie).toMatch(/papierkorb_wiederherstellen/);
    expect(r.weg1_korb.anzahl).toBe(3);
    expect(r.weg2_sicherung.version_vorher).toBe(42);
    expect(r.vollstaendig).toBe(true);
  });

  it("§8 — weicht die Zahl vom Stand ab, darf der Lauf nicht gehen", () => {
    const v = D.vorschau({ akten, profile: PROFILE });
    expect(D.zahlStimmt(v, ["anna-2", "bert-2", "f-1"]).darfGehen).toBe(true);
    const weg = D.zahlStimmt(v, ["anna-2", "bert-2"]);
    expect(weg.darfGehen).toBe(false);
    expect(weg.fehlt).toEqual(["f-1"]);
    const dazu = D.zahlStimmt(v, ["anna-2", "bert-2", "f-1", "f-2"]);
    expect(dazu.darfGehen).toBe(false);
    expect(dazu.neu).toEqual(["f-2"]);
  });
});

describe("QCM C12 · die Liste ohne Datenbank, Spiegel von c12_doppelte_konten()", () => {
  it("nennt die Akte mit zwei Konten, mit Zahlen und IDs", () => {
    expect(D.doppelteKonten(PROFILE)).toEqual([
      { mitarbeiter_id: "anna-1", konten: 2, aktive_konten: 2, konto_ids: ["k-anna-1", "k-anna-2"] },
    ]);
  });
});
