// S1-FRAGEN · Qualität : das Register kommt mit der Welt ; ungelesen ist keine Null. Erfundene Namen und Beträge.
import { describe, it, expect } from "vitest";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";
import { fragenStellen } from "../index.js";
import { welt } from "./welt.js";
import { abweichungen } from "./welt-qualitaet.js";
import { wochenJeBaustelle } from "../werkzeug.js";
import { zustandSetzen, _zustandZuruecksetzen } from "../../../../../modules/zwillingZustand/zustand.js";
import { entscheidungenFuer, regelkreisLesen } from "../../../../entscheidungen.js";
import { nkQuellen } from "../../../../audit/nichtkonformitaeten.js";
import { baustellenAusWochen, wochenBefunde } from "../../../../../modules/audit/mappeQuellen.js";
const chefin = { drole: "chefin", person: { name: "Muster Chefin" } };
const frag = (t, w = welt(), k = chefin) => fragenStellen(t, k, w);
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n");
const W = () => ({ ...welt(), abweichungen: abweichungen() });

describe("S1-FRAGEN · Qualität", () => {
  it("die Kästen EINER Baustelle geben dieselben Nachweise wie der ganze Plan (schneller, nicht anders)", () => {
    const Q = welt().fragen.dokMappe.wert, B = baustellenAusWochen(Q.weeks), je = wochenJeBaustelle(Q.weeks, (l) => (baustellenAusWochen(l) || []).map((b) => b.aNummer)); expect(B.length).toBeGreaterThan(0);
    for (const b of B) { const a = { ...Q, aNummer: b.aNummer, stichtag: "2026-12-16", jetzt: new Date("2026-12-16T10:00:00") }, ganz = wochenBefunde(a); expect(Object.keys(ganz).length).toBeGreaterThan(0); expect(wochenBefunde({ ...a, weeks: je(b.aNummer) })).toEqual(ganz); }
  });
  it("qm-f1: offene Abweichungen, die schwerste zuerst, auch im Monat", () => {
    const e = frag("Welche Abweichungen sind offen?", W()); expect(e.antwort.kopf).toBe("3 Abweichungen sind offen, 1 davon mit hoher Schwere."); expect(e.antwort.zeilen[0].text).toContain("Schwere hoch");
    expect(frag("Welche Abweichungen sind im November offen?", W()).antwort.kopf).toBe("November 2026: 1 Abweichung ist offen.");
    const f = frag("Welche Abweichungen sind offen?", W(), { drole: "fuhrpark", person: { name: "Fuhrpark Muster" } }); expect(f.antwort.kopf).toMatch(/^Für dich sichtbar: /); expect(f.antwort.grenze).toContain("Du siehst nur Abweichungen, die dich betreffen");
  });
  it("qm-f1: wer nur seine sieht, hört die Zahl seiner Lage, ohne Inhalt ; ohne Messung bleibt der Satz von gestern", () => {
    _readFromFuerBank({ "qm:nk_bewertung_offen": "an" });
    const fremd = [{ id: "NK-9", titel: "Geheimer Titel", status: "erfasst", erfasstAm: "2026-12-15", ziel: { bezeichnung: "Gleis Beispiel" }, massnahmen: [] }], file = nkQuellen(fremd, { jetzt: "2026-12-16T09:00:00.000Z" }), k = { drole: "lohn", person: { name: "Lohn Muster" } };
    const zahl = regelkreisLesen("lohn", ["nk_bewertung_offen"], file).nk_bewertung_offen; expect(zahl).toMatchObject({ gemessen: true, faelle: 1 });
    const e = frag("Welche Abweichungen sind offen?", { ...welt(), abweichungen: fremd, file }, k); expect(e.antwort.kopf).toBe("Im ganzen Haus: 1 Abweichung ist noch nicht bewertet. Dich betrifft davon keine."); expect(text(e)).not.toContain("Geheimer Titel");
    expect(frag("Welche Abweichungen sind offen?", { ...welt(), abweichungen: fremd, file: null }, k).antwort.kopf).toMatch(/^Für dich sichtbar: /);
    _readFromFuerBank({});
  });
  it("qm-f1: das Gerät kennt den Fall nicht, ein anderer Platz hat ihn gemeldet : Josan zählt wie die Lage", () => {
    _readFromFuerBank({ "qm:nk_bewertung_offen": "an", "zwilling:ein_zustand_1213": "an" });
    const k = { drole: "lohn", person: { name: "Lohn Muster" } }, file = nkQuellen([], { jetzt: "2026-12-16T09:00:00.000Z" }), w = { ...welt(), abweichungen: [], file }, fakt = { id: "kompass:nk_bewertung_offen:nk-9", quelle: "kompass", regel: "nk_bewertung_offen", titel: "Geheimer Titel", schwere: "orange", daten: { ziel: "abweichungen", anzahl: 1 } };
    zustandSetzen({ fakten: [fakt], ich: ["lohn"] });
    expect(entscheidungenFuer("lohn", file).filter((e) => e.regel === "nk_bewertung_offen")).toHaveLength(1);
    const e = frag("Welche Abweichungen sind offen?", w, k); expect(e.antwort.kopf).toBe("Im ganzen Haus: 1 Abweichung ist noch nicht bewertet. Dich betrifft davon keine."); expect(text(e)).not.toContain("Geheimer Titel");
    zustandSetzen({ fakten: [], ich: ["lohn"] }); expect(frag("Welche Abweichungen sind offen?", w, k).antwort.kopf).toBe("Für dich sichtbar: Es ist keine Abweichung offen.");
    _zustandZuruecksetzen(); _readFromFuerBank({});
  });
  it("qm-f1 bis qm-f4: ohne Register « nicht gelesen »", () => {
    for (const t of ["Welche Abweichungen sind offen?", "Welche Maßnahmen sind überfällig?", "Welche Abweichungen gibt es auf einer Baustelle?", "Wessen Wirksamkeit ist noch zu prüfen?"]) { const e = frag(t, { ...welt(), abweichungen: undefined }); expect(e.antwort.gemessen, t).toBe(false); expect(e.antwort.kopf).toContain("nicht gelesen"); }
  });
  it("qm-f1: jede Zeile sagt, warum sie noch offen ist", () => {
    const l = frag("Welche Abweichungen sind offen?").antwort.zeilen.map((z) => z.text).join("\n"); expect(l).toContain("eine Maßnahme ist über der Frist"); expect(l).toContain("die Ursache ist noch nicht eingetragen");
  });
  it("qm-f2: überfällige Maßnahmen mit Frist und Person", () => {
    expect(text(frag("Welche Maßnahmen sind überfällig?", W()))).toContain("Absperrung fehlt: Gleis Beispiel, Frist war 12.12.2026, verantwortlich Beispiel Ben");
  });
  it("qm-f3: eine Baustelle, sonst je Baustelle", () => {
    const e = frag("Welche Abweichungen gibt es auf Gleis Beispiel?", W()); expect(e.antwort.kopf).toBe("2 Abweichungen sind offen auf Gleis Beispiel, 1 abgeschlossen."); expect(text(e)).toContain("Maßnahme überfällig");
    expect(frag("Welche Abweichungen gibt es auf einer Baustelle?", W()).antwort.kopf).toContain("verteilt auf 2 Baustellen");
  });
  it("qm-f4: wo die Wirksamkeit zu prüfen ist", () => {
    expect(text(frag("Wessen Wirksamkeit ist noch zu prüfen?", W()))).toContain("Absperrung fehlt: Bahnhof Muster");
  });
  it("qm-f5: die Lücken, die ein Prüfer fände ; was nicht gemessen ist, wird genannt", () => {
    const e = frag("Was würde ein Prüfer morgen in Gleis Beispiel finden?", W()); expect(e.antwort.kopf).toBe("Ein Prüfer würde auf Gleis Beispiel 3 Lücken finden."); expect(e.antwort.grenze).toContain("Nicht gemessen:"); expect(e.antwort.grenze).toContain("kein Urteil eines Prüfers");
  });
  it("qm-f6: was sich wiederholt, mit Lehre", () => {
    const e = frag("Was wiederholt sich auf vergleichbaren Baustellen?", W()); expect(text(e)).toContain("Abweichung „Absperrung fehlt“: 2 Mal (Gleis Beispiel, Bahnhof Muster)"); expect(text(e)).toContain("Lehre: Leistungsnachweis am selben Tag abgeben");
    expect(frag("Was wiederholt sich auf vergleichbaren Baustellen?", { ...welt(), abweichungen: undefined }).antwort.grenze).toContain("Nicht gelesen: Abweichungen.");
  });
  it("qm-f7: der erklärte Stand R1 bis R17, kein Urteil", () => {
    const e = frag("Wie steht die DB-Erklärung (R1 bis R17)?"); expect(e.antwort.kopf).toBe("Von 17 Punkten der DB-Erklärung sind 3 vorhanden, 11 teilweise und 3 noch nicht vorhanden."); expect(text(e)).toContain("R13: in der Matrix keinem Punkt zugeordnet"); expect(e.antwort.grenze).toContain("prüft ein Mensch");
  });
});
