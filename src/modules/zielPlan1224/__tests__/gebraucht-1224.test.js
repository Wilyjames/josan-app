// T6 : les hypothèses du plan apprennent de ce qui a vraiment tourné (« 12 statt 10 Leute, wie zuletzt gebraucht »). Monde inventé.
import { describe, it, expect, afterEach } from "vitest";
import { gebrauchtAus, hypothesenLernen, tageText } from "../gebraucht.js";
import { dreiPlaene } from "../dreiPlaene.js";
import { welt4Wochen } from "../../v2/ziel/__tests__/_welt4wochen.js";
import { wocheEntpacken } from "../../v2/ziel/lesen/wocheEntpacken.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

afterEach(() => schalterLeserSetzen(null));
const zelle = (ab) => ({ funktion: "100 SI", gemeldet: "x", abgerechnet: ab ? "x" : "", maId: "m" });
const woche = (monday, tage, n, uhr = "22:00-06:00") => ({ tag: monday, monday, blocks: [{ titles: [0, 1, 2, 3, 4, 5, 6].map((d) => (tage.includes(d) ? "Baustelle 07" : "")), days: [0, 1, 2, 3, 4, 5, 6].map(() => ({ uhrzeit: uhr })), pers: Array.from({ length: 14 }, (_, i) => ({ perDay: [0, 1, 2, 3, 4, 5, 6].map((d) => zelle(tage.includes(d) && i < n)) })) }] });

describe("gebrauchtAus : la dernière fois que le chantier a tourné", () => {
  it("personnes abgerechnet par Schicht, jours, heures — de la dernière semaine passée", () => {
    const g = gebrauchtAus([woche("2026-12-07", [0, 1, 2, 3, 4], 10), woche("2026-12-14", [0, 1, 2, 3], 12)], "Baustelle 07", "2026-12-24");
    expect(g).toEqual({ montag: "2026-12-14", kw: 51, personen: 12, tage: [0, 1, 2, 3], von: "22:00", bis: "06:00", schichten: 4 });
  });
  it("une semaine à venir ou sans rien d'abgerechnet ne compte pas ; un chantier inconnu : null", () => {
    expect(gebrauchtAus([woche("2026-12-07", [0, 1], 3), woche("2026-12-14", [0, 1], 0), woche("2026-12-28", [0], 9)], "Baustelle 07", "2026-12-24").montag).toBe("2026-12-07");
    expect(gebrauchtAus([woche("2026-12-07", [0], 3)], "Baustelle 99", "2026-12-24")).toBe(null);
    expect(gebrauchtAus([woche("2026-12-21", [0, 1, 2, 3, 4], 5)], "Baustelle 07", "2026-12-23").tage).toEqual([0, 1]);   // les jours pas encore passés ne comptent pas
  });
  it("tageText", () => { expect([tageText([0, 1, 2, 3]), tageText([0, 2]), tageText([5])]).toEqual(["Montag bis Donnerstag", "Montag, Mittwoch", "Samstag"]); });
});

describe("hypothesenLernen : avant → après, dit en clair", () => {
  const g = { kw: 51, personen: 12, tage: [0, 1, 2, 3], von: "22:00", bis: "06:00" }, plan = { personen: 10, tage: [0, 1, 2, 3, 4], von: "07:00", bis: "15:00" };
  it("rien de dit : les trois hypothèses suivent ce qui a tourné", () => {
    const h = hypothesenLernen(g, { plan });
    expect([h.personen, h.tage, h.von, h.bis]).toEqual([12, [0, 1, 2, 3], "22:00", "06:00"]);
    expect(h.gelernt.map((x) => x.text)).toEqual(["Gelernt: 12 statt 10 Leute je Schicht, wie zuletzt gebraucht (KW 51).", "Gelernt: Montag bis Donnerstag statt Montag bis Freitag, wie zuletzt gelaufen (KW 51).", "Gelernt: 22:00–06:00 Uhr statt 07:00–15:00 Uhr, wie zuletzt gelaufen (KW 51)."]);
    expect(h.gelernt[0]).toMatchObject({ feld: "team", vorher: 10, nachher: 12, gilt: true });
  });
  it("ce que la personne dit elle-même n'est jamais écrasé : c'est dit, pas appliqué", () => {
    const h = hypothesenLernen(g, { plan, gesagt: { personen: 10, tage: true, zeit: true } });
    expect([h.personen, h.tage, h.von]).toEqual([10, [0, 1, 2, 3, 4], "07:00"]);
    expect(h.gelernt).toEqual([{ feld: "team", vorher: 10, nachher: 12, gilt: false, text: "Zuletzt wirklich gebraucht: 12 Leute je Schicht (KW 51). Du hast 10 gesagt, das gilt." }]);
  });
  it("pareil qu'avant, ou jamais tourné : rien n'est dit", () => {
    expect(hypothesenLernen({ ...g, personen: 10, tage: [0, 1, 2, 3, 4], von: "07:00", bis: "15:00" }, { plan }).gelernt).toEqual([]);
    expect(hypothesenLernen(null, { plan })).toMatchObject({ personen: 10, gelernt: [] });
  });
});

describe("dans les trois plans", () => {
  const W = welt4Wochen({ wochen: 2 }), heute = "2026-11-30";
  const weeks = W.wochen.map((w) => JSON.parse(JSON.stringify(wocheEntpacken(w))));
  // la première semaine a vraiment tourné : sur « Baustelle 01 », UNE personne abgerechnet par Schicht
  for (const b of weeks[0].blocks) for (let d = 0; d < 7; d++) { if (b.titles[d] !== "Baustelle 01") continue; const r = b.pers.find((p) => p.perDay[d] && p.perDay[d].gemeldet); if (r) r.perDay[d].abgerechnet = r.perDay[d].gemeldet; }
  const STAND = { weeks, sd: W.stammdaten, verf: null }, ZIEL = { baustelle: "Baustelle 01", montag: "2026-11-30" };
  it("mémoire éteinte : les hypothèses d'hier, à l'identique", () => {
    const a = dreiPlaene(STAND, { heute, ziel: ZIEL, rolle: "chefin" }), b = dreiPlaene(STAND, { heute, ziel: ZIEL, rolle: "chefin", lernen: false });
    expect(a.ziel.gelernt).toEqual([]); expect(a.ziel.annahmen).toEqual(b.ziel.annahmen); expect(a.ziel.personenJeSchicht).toBe(b.ziel.personenJeSchicht);
  });
  it("A1 : une leçon écrite pour ce Kunde change l'équipe et l'heure du plan suivant, et le dit ; sans leçon, le même plan qu'hier", () => {
    const w2 = JSON.parse(JSON.stringify(weeks)); for (const w of w2) for (const b of w.blocks) b.days.forEach((d, i) => { if (b.titles[i] === "Baustelle 01") d.kunde = "Kunde Eins"; });
    const S2 = { ...STAND, weeks: w2 }, l = [{ id: "l1", text: "Dort immer 2 Leute, 21 bis 5 Uhr", bereich: "plan", geltung: { kunde: "Kunde Eins" }, quelle: { verlaufIds: ["v"] }, am: "2026-11-29T10:00:00Z", ereignisse: [] }];
    const ohne = dreiPlaene(S2, { heute, ziel: ZIEL, rolle: "chefin" }), mit = dreiPlaene(S2, { heute, ziel: ZIEL, rolle: "chefin", lehren: l });
    expect(ohne.ziel.gelernt).toEqual([]); expect(dreiPlaene(S2, { heute, ziel: ZIEL, rolle: "chefin", lehren: [] }).ziel).toEqual(ohne.ziel);
    expect(ohne.ziel.personenJeSchicht).not.toBe(2); expect(mit.ziel.personenJeSchicht).toBe(2); expect(mit.ziel.schicht).toMatchObject({ von: "21:00", bis: "05:00" });
    expect(mit.ziel.gelernt.map((x) => x.text).join(" ")).toMatch(/Wegen einer Lehre: 21:00–05:00 statt .* Uhr\. Wegen einer Lehre: 2 statt \d+ Leute je Schicht\./u);
    expect(dreiPlaene(S2, { heute, ziel: { ...ZIEL, anzahl: 3 }, rolle: "chefin", lehren: l }).ziel.personenJeSchicht).toBe(3);
  });
  it("mémoire allumée : l'équipe suit ce qui a été gebraucht, avec l'avant et l'après", () => {
    const vor = dreiPlaene(STAND, { heute, ziel: ZIEL, rolle: "chefin", lernen: false });
    schalterLeserSetzen(() => ({ "zwilling:ein_gedaechtnis_1224": "an" }));
    const r = dreiPlaene(STAND, { heute, ziel: ZIEL, rolle: "chefin" }), t = r.ziel.gelernt.find((x) => x.feld === "team");
    expect(vor.ziel.personenJeSchicht).toBeGreaterThan(1);
    expect(t).toMatchObject({ vorher: vor.ziel.personenJeSchicht, nachher: 1, gilt: true });
    expect(t.text).toBe(`Gelernt: 1 statt ${vor.ziel.personenJeSchicht} Leute je Schicht, wie zuletzt gebraucht (KW 48).`);
    expect(r.ziel.personenJeSchicht).toBe(1);
    expect(r.ziel.annahmen.some((a) => a.text === t.text && a.gelernt)).toBe(true);
    // dit par la personne : rien n'est écrasé
    const s = dreiPlaene(STAND, { heute, ziel: { ...ZIEL, anzahl: 3 }, rolle: "chefin" });
    expect(s.ziel.personenJeSchicht).toBe(3); expect(s.ziel.gelernt.find((x) => x.feld === "team")).toMatchObject({ gilt: false, nachher: 1 });
  }, 60000);
});
