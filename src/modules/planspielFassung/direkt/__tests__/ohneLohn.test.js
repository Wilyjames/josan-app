import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { zeileOhneLohn, leserOhneLohn } from "../hilfe/ohneLohn.js";
import { teil } from "../teile/bau.js";
import { innenLesen } from "../../../planspiel1215/host/innen.js";
import { ergebnisseAuszug } from "../../../planspiel1215/host/innenW3Auszug1222.js";
import * as W from "../../../statistik/wirtschaft.js";

const auszug = (z) => ergebnisseAuszug({ zeilen: [z] }, [], { stufen: W.erloesStufenJeBaustelle, luecken: W.lueckenJeBaustelle, vollstaendigkeit: W.vollstaendigkeit, urteil: W.defizitUrteil, zeitraum: "Jahr 2026" })[0];
const roh = { baustelle: "Alpha Bf", anzahl: 3, kosten: 120.5, erloes: 100, eingegangen: 100, _ct: { pauschal: 250 } };

describe("planspielFassung · direkt · ohne Lohn", () => {
  it("die hinterlegte Summe der Arbeit ist da: Kosten und Ergebnis stimmen auf den Cent", () => {
    expect(zeileOhneLohn({ ...roh, arbeitFehlt: false })).toMatchObject({ kosten: 120.5, gewinn: -20.5, pauschalUmlage: 2.5, erloesFehlt: false, lohnkostenFehlen: false });
    expect(auszug(zeileOhneLohn({ ...roh, arbeitFehlt: false }))).toMatchObject({ kosten: 120.5, gewinn: -20.5, kostenFehlen: false });
  });
  it("fehlt sie, sind Kosten und Ergebnis nicht gelesen: keine zu kleine Summe, kein Urteil", () => {
    const z = zeileOhneLohn({ ...roh, arbeitFehlt: true }); expect(z).toMatchObject({ kosten: null, gewinn: null, lohnkostenFehlen: true });
    expect(auszug(z)).toMatchObject({ kosten: null, gewinn: null, kostenFehlen: true, sicher: false, urteil: "unbekannt" });
  });
  it("ohne Erlös und mit Kosten: der Erlös fehlt", () => { expect(zeileOhneLohn({ ...roh, erloes: 0, arbeitFehlt: false })).toMatchObject({ erloesFehlt: true, gewinn: -120.5 }); });
  it("beide Lesungen laufen einmal je Durchgang (K.einmal), nicht einmal je Tag wie im Haus der App", () => {
    const namen = [], K = { heute: "2026-12-23", einmal: (n) => { namen.push(n); return Promise.resolve(null); } }, L = leserOhneLohn(K);
    L.statistik({ von: "2026-01-01" }); expect(namen).toEqual(["bau:kosten:2026"]);
  });
  it("nichts, wovon bau abhängt, und keine Zeile der Hilfe nennt Sätze, Ausnahmen oder Stundenkonto einer Person", () => {
    const PERSON = /lohn(satz|saetze|konfig|sonderfall|abrechnung)|azk/i; expect(teil.tabellen.filter((t) => PERSON.test(t))).toEqual([]);
    for (const f of ["ohneLohn.js", "innenLauf.js"]) expect(PERSON.test(fs.readFileSync(`src/modules/planspielFassung/direkt/hilfe/${f}`, "utf8")), f).toBe(false);
  });
});

describe("planspiel1215 · innenLesen nimmt andere Lesungen an", () => {
  it("die Lesung des Aufrufers ersetzt die der Statistik; ohne sie bleibt alles beim Alten", async () => {
    let n = 0; const an = (k) => ["planspiel:innen_modell_1222", "planspiel:innen_finanzen_1218"].includes(k);
    const r = await innenLesen({ domaene: "finanzen" }, { profil: "chefin", heute: "2026-12-23", quellen: { profilNamen: {} }, an, leser: { statistik: async (s) => { n++; expect(s.von).toBe("2026-01-01"); return { rent: { zeilen: [zeileOhneLohn({ ...roh, arbeitFehlt: false })] }, rechnungen: [], kostenListe: [] }; }, wirtschaft: async () => null, rechnreg: async () => null, belege: async () => null } });
    expect(n).toBe(1); expect(JSON.stringify(r.modell.modell1222)).toContain("Alpha Bf");
  });
});
