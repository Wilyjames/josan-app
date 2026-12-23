// C2-PROFILE13 · 23.12.2026 — `merk` : viele Orte aus EINER Lesung. Was nur von der Lesung abhängt, wird einmal gerechnet ; jede Antwort bleibt Zeichen für Zeichen dieselbe.
import { describe, it, expect } from "vitest";
import { modell as baustelle } from "../baustelle.js";
import { modell as mitarbeiter } from "../mitarbeiter.js";
import { kontext, schichtenLesen, kaestenVon } from "../_w1.js";
import { opt, GELESEN, WEEKS } from "./_welt.js";

const p = (maId, gemeldet, d) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === d ? { gemeldet, maId, funktion: "100 SI", abgerechnet: "", abMaId: "" } : null)) });
const woche = (monday, titel, pers) => ({ tag: monday, monday, blocks: [{ titles: Array(7).fill(titel), days: Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-15:30" })), pers }, { titles: ["", ...Array(6).fill("Brücke Süd")], days: Array.from({ length: 7 }, () => ({ uhrzeit: "10:00-18:00" })), pers: [...pers].reverse() }] });
/** Fallen: dieselbe Person in jeder Woche anders geschrieben, nur ein Name ohne Kennung, eine Kennung ohne Namen, eine unbekannte Kennung. */
const VIEL = { ...GELESEN, weeks: [...WEEKS, woche("30.11.2026", "Gleis Nord", [p("m1", "Muster, A.", 0), p("", "Gast Eins", 1), p("fremd-1", "Frida Fremd", 2)]), woche("21.12.2026", "Weiche West", [p("fremd-1", "F. Fremd", 1), p("m2", "", 2), p("m1", "Anna M.", 3), p("", "Gast Zwei", 4)])] };
const NAMENLOS = { ...VIEL, weeks: [...VIEL.weeks, woche("23.11.2026", "Gleis Nord", [p("fremd-9", "", 0), p("fremd-9", "Neun Fremd", 1)])] };
const ORTE = [...new Set((GELESEN.baustellen || []).map((b) => b.id)), "gibt-es-nicht"], LEUTE = ["m1", "m2", "m3", "m4", "m5", "fremd-1", "fremd-9", "niemand"];
const PROFILE = [{}, { profil: "chefin" }, { profil: "einsatzleiter" }, { profil: "mitarbeiter", selbst: "m2" }, { profil: null }];

describe("merk: viele Orte aus einer Lesung", () => {
  it("Baustellen und Personen, jedes Profil, zwei Wochen, durcheinander und zweimal: gleich wie ohne", () => {
    let n = 0;
    for (const gelesen of [GELESEN, VIEL, NAMENLOS, { ...VIEL, weeks: null }, { ...VIEL, mitarbeiter: null, bestaetigungen: null, sperren: null }]) for (const P of PROFILE) {
      const mb = {}, mm = {};
      for (const kw of [null, "2026-W50", null]) for (const uhr of [undefined, "12:00"]) {
        const o = (x) => ({ ...opt(), gelesen, ...P, ...(kw ? { kw } : {}), ...(uhr ? { uhr } : {}), ...x });
        for (const ziel of [...ORTE, ...[...ORTE].reverse()]) { expect(JSON.stringify(baustelle({ ...o({ ziel }), merk: mb }))).toBe(JSON.stringify(baustelle(o({ ziel })))); n++; }
        for (const ma of [...LEUTE, ...[...LEUTE].reverse()]) { expect(JSON.stringify(mitarbeiter({ ...o({ ma }), merk: mm }))).toBe(JSON.stringify(mitarbeiter(o({ ma })))); n++; }
      }
    }
    expect(n).toBeGreaterThan(1000);
  });
  it("eine andere Lesung im selben Merk: nichts von der ersten bleibt", () => {
    const merk = {}, a = opt({ ziel: "nord", merk }), leer = { ...GELESEN, weeks: WEEKS.slice(0, 1) }; baustelle(a);
    expect(JSON.stringify(baustelle({ ...a, gelesen: leer }))).toBe(JSON.stringify(baustelle({ ...opt({ ziel: "nord" }), gelesen: leer })));
  });
  it("wer eine Schicht verändert, verändert sie nur für sich ; die Kästen einer Baustelle über alle Wochen", () => {
    const merk = {}, K = () => kontext({ ...opt(), gelesen: VIEL, merk }), a = schichtenLesen(K()); a[0].personen[0].name = "X"; a[0].von = "0"; const b = schichtenLesen(K()); expect(b[0].personen[0].name).not.toBe("X"); b[0].von = "1"; expect(schichtenLesen(K())[0].von).not.toMatch(/^[01]$/);
    expect(kaestenVon(K(), "nord")).toEqual(new Set(schichtenLesen(kontext({ ...opt(), gelesen: VIEL }), () => true).filter((s) => s.bauId === "nord").map((s) => `${s.montag}|${s.bi}`)));
  });
});
