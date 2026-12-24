// S1 (24.12.2026) — die Suche nennt, was sie nicht lesen konnte, und sagt dann nicht « Nichts gefunden. ». Daten erfunden.
import { describe, it, expect, afterEach } from "vitest";
import { sucheQuellen } from "../sucheLuecken.js";
import { sucheStand, sucheLuecke, maSucheStand } from "../sucheStand.js";
import { leseFehlerMelden, leseFehlerFrei } from "../leseFehler.js";
import { wocheUngelesenMelden, _planUngelesenVergessen } from "../planUngelesen.js";

const KEYS = ["state:antraege", "state:rechnreg", "app:stammdaten", "state:akten", "plan:index"], weg = (k, kopie = false) => leseFehlerMelden(k, { status: 503, message: "x" }, kopie);
const allow = ["plan", "stamm", "antr", "finanzen", "material", "projekte"], da = { data: [] }, W = [{ tag: "21.12-27.12.26", monday: new Date(2026, 11, 21) }];
const satz = (q, a = allow) => sucheStand({ quellen: q, allow: a, info: false });
afterEach(() => { KEYS.forEach((k) => leseFehlerFrei(k)); _planUngelesenVergessen(); });

describe("Suche bei Panne", () => {
  it("alles gelesen : kein Satz, keine Lücke", () => {
    const q = sucheQuellen({ weeks: W, material: { fehler: false }, akten: da, dokumente: da });
    expect(satz(q)).toEqual([]); expect(sucheLuecke({ quellen: q, allow })).toBe(false);
  });
  it("Plan, Material und Anträge gefallen : beim Namen, in einem Satz", () => {
    weg("plan:index"); weg("state:antraege");
    const q = sucheQuellen({ weeks: [], material: { fehler: true }, akten: da, dokumente: da });
    expect(satz(q)).toEqual(["Wochenplan, Material und Anträge: gerade nicht lesbar. Dort kann es noch Treffer geben."]);
    expect(sucheLuecke({ quellen: q, allow })).toBe(true);
  });
  it("eine einzelne gefallene Woche genügt", () => { wocheUngelesenMelden("28.12-03.01.27"); expect(satz(sucheQuellen({ weeks: W }))[0]).toMatch(/^Wochenplan: /); });
  it("die Akten fallen still (sGet wirft nicht) : trotzdem gesagt", () => { weg("state:akten"); expect(satz(sucheQuellen({ weeks: W, akten: da }))[0]).toMatch(/^Akten: /); });
  it("eine Kopie, die der Schirm hält, wird durchsucht : keine Lücke ; hält er nichts davon : Lücke", () => {
    weg("state:antraege", true);
    expect(satz(sucheQuellen({ weeks: W, antraege: [{ id: 1 }] }))).toEqual([]);
    expect(satz(sucheQuellen({ weeks: W, antraege: [] }))[0]).toMatch(/^Anträge: /);
  });
  it("was ein Profil nicht sehen darf, wird nicht genannt", () => {
    weg("state:rechnreg"); weg("app:stammdaten"); const q = sucheQuellen({ weeks: W });
    expect(satz(q, ["material"])).toEqual([]); expect(sucheLuecke({ quellen: q, allow: ["material"] })).toBe(false);
    expect(satz(q)).toEqual(["Stammdaten und Rechnungen: gerade nicht lesbar. Dort kann es noch Treffer geben."]);
  });
  it("Mitarbeiter-App : nur Plan, Material, Anträge", () => { weg("state:rechnreg"); weg("state:antraege"); expect(maSucheStand(sucheQuellen({ weeks: W, material: { fehler: true } }))).toEqual(["Material und Anträge: gerade nicht lesbar. Dort kann es noch Treffer geben."]); });
});
