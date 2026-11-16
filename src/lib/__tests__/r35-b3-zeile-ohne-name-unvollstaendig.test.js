// ============================================================
//  r35 B3 (27.10.2026, Écran-Tester) — EINE MA-ZEILE OHNE NAMEN.
//
//  Gemessen : im Kasten des Wochenplans blieb eine Zeile mit Funktion, aber
//  ohne Namen gespeichert — und zählte : ein offener Sakra-Posten machte das
//  Team « ⭐ Sakra ok », « 🚗 x/N mit Auto » und die Fahrgemeinschaft zählten
//  sie als Kopf. Die Zeile ist ein offener Posten (Saat, PraesenzKontrolle
//  « Schicht ohne Namen ») — sie bleibt, aber :
//   ① sie heißt « unvollständig » (zeileUnvollstaendig) und der Schirm markiert sie ;
//   ② sie zählt nicht im Plan (teamHatSakra, Köpfe), nicht im LN, nicht im Lohn
//     (weekEinsaetze, die einzige Quelle beider, legt kein Einsatz an).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { teamHatSakra, zeileUnvollstaendig, weekEinsaetze, UNVOLLSTAENDIG_TEXT } from "../woche.js";

const JOUR = 1;
const DATUM = new Date(2026, 9, 27);
const zeile = (funktion, gemeldet, abgerechnet = "") => {
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  perDay[JOUR] = { funktion, gemeldet, abgerechnet, auto: "" };
  return { perDay };
};
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

describe("r35 B3 · Zeile ohne Namen", () => {
  it("① unvollständig : Funktion ohne Person ; mit Person oder ganz leer nicht", () => {
    expect(zeileUnvollstaendig({ funktion: "150 SA", gemeldet: "", abgerechnet: "" })).toBe(true);
    expect(zeileUnvollstaendig({ funktion: "150 SA", gemeldet: "  ", abgerechnet: "" })).toBe(true);
    expect(zeileUnvollstaendig({ funktion: "150 SA", gemeldet: "Anna Muster" })).toBe(false);
    expect(zeileUnvollstaendig({ funktion: "150 SA", gemeldet: "", abgerechnet: "Bert Beispiel" })).toBe(false);
    expect(zeileUnvollstaendig({ funktion: "", gemeldet: "" })).toBe(false);
    expect(zeileUnvollstaendig(null)).toBe(false);
  });

  it("② Plan : ein offener Sakra-Posten ist kein Sakra (mit und ohne Absenzen)", () => {
    const team = [zeile("150 SA", ""), zeile("100 SI", "Peter Poser")];
    expect(teamHatSakra(team, JOUR)).toBe(false);
    expect(teamHatSakra(team, JOUR, { abs: new Map(), datum: DATUM })).toBe(false);
    // …ein benannter Sakra bleibt einer
    expect(teamHatSakra([zeile("150 SA", "Sonja Sakra")], JOUR)).toBe(true);
  });

  it("② LN und Lohn : die Zeile ohne Namen legt kein Einsatz an", () => {
    const titles = Array(7).fill(""); titles[JOUR] = "Nord";
    const days = Array.from({ length: 7 }, () => ({})); days[JOUR] = { uhrzeit: "07:00-15:00" };
    const week = { tag: "KW44", monday: "2026-10-26T00:00:00.000Z",
      blocks: [{ titles, days, pers: [zeile("150 SA", ""), zeile("100 SI", "Peter Poser")] }] };
    const e = weekEinsaetze(week);
    expect(e.map((x) => x.name)).toEqual(["Peter Poser"]);
  });

  it("② Schirm : « mit Auto » und die Fahrgemeinschaft zählen nur besetzte Zeilen", () => {
    expect(APP).toMatch(/const besetzt=team\.filter\(p=>!zeileUnvollstaendig\(p\.perDay\[d\]\)\)\.length;/);
    expect(APP).toContain("🚗 {autos}/{besetzt}");
    expect(APP).toContain("mitarbeiterZahl={besetzt}");
    expect(APP).not.toContain("🚗 {autos}/{team.length}");
  });

  it("① Schirm : die Funktionswahl der Zeile ist markiert und sagt warum", () => {
    expect(APP).toMatch(/data-anker="k2-funktion"[\s\S]{0,400}data-unvollstaendig=\{zeileUnvollstaendig\(pd\)\?"1":undefined\} title=\{zeileUnvollstaendig\(pd\)\?tt\(UNVOLLSTAENDIG_TEXT\):undefined\}/);
    expect(UNVOLLSTAENDIG_TEXT).toMatch(/Unvollständig/);
  });
});
