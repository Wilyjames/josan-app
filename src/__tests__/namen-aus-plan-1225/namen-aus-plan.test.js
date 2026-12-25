// Z2, 25.12.2026 — eine bekannte Person, im Plan anders geschrieben : Lohn-Monat, Statistik und Server finden sie allein ; sind zwei möglich, niemand. Erfundene Namen.
import { describe, expect, it } from "vitest";
import { mitNamenAusStamm, namenFinder } from "../../lib/namenAusPlan1225.js";
import { emptyBlock } from "../../lib/woche.js";
import { normSd } from "../../lib/lohn.js";
import { buildGeld, normFin } from "../../lib/geld.js";
import { lohnEinsaetzeAus } from "../../modules/lohn/lohnMonatQuelle.js";
import { berechneLohnMonat, normLohnKonfig } from "../../modules/lohn/logic.js";
import { wochenLohnSchaetzung } from "../../lib/lohnWocheSchaetzung.js"; import { allEinsaetze } from "../../lib/woche.js";
import { ohneSatzDinge } from "../../modules/statistik/ohneSatz1225.js";

const P = (id, name, mehr = {}) => ({ id, name, vertrag: "vollzeit", ...mehr });
const LEUTE = [P("a", "Nora Erfunden"), P("b", "Yves Fabrice Muster Probemann"), P("c", "Jörg Beispiel"), P("d", "Karl Doppelt"), P("e", "Karla Doppelt")];
const sdVon = (mitarbeiter = LEUTE, mehr = {}) => normSd({ mitarbeiter, loehne: Object.fromEntries(LEUTE.map((m, i) => [m.id, { std: 20 + i }])), ...mehr });
const woche = (zellen) => { const b = emptyBlock(); for (let d = 0; d < 5; d += 1) { b.titles[d] = "Probe Nord"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:30" }; } b.pers = zellen.map(([name, tag, maId = ""]) => ({ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: d === tag ? "100 SI" : "", gemeldet: d === tag ? name : "", maId: d === tag ? maId : "", abgerechnet: "", auto: "" })) })); return { tag: "07.09-13.09.26", monday: new Date(2026, 8, 7), blocks: [b] }; };

describe("die Regel des Plans, für die Rechnung", () => {
  const f = namenFinder(sdVon()), id = (n, m) => (f(n, m) || {}).id || null;
  it("andere Ordnung, Komma, Umlaut, unvollständig", () => {
    expect(["Erfunden, Nora", "erfunden  nora", "Beispiel Joerg", "Probemann Yves", "Muster"].map((n) => id(n))).toEqual(["a", "a", "c", "b", "b"]);
  });
  it("wer schon richtig steht, bleibt unberührt : dieselbe Liste", () => {
    expect(id("Nora Erfunden")).toBe(null); expect(id("nora erfunden")).toBe(null); const l = [{ name: "Nora Erfunden" }, { name: "Niemand Bekannt" }]; expect(mitNamenAusStamm(l, sdVon())).toBe(l);
  });
  it("nie geraten : zwei möglich, Tippfehler, zu kurz, ein Wort zu viel, Bemerkung", () => {
    for (const n of ["Doppelt", "Nora Erfundem", "Jo", "Nora Erfunden Neuwort", "Kein Bestellung", "", "N.N.", "Kar"]) expect(id(n), n).toBe(null);
    expect((namenFinder(sdVon([...LEUTE, P("x", "Erfunden Nora")]))("Erfunden, Nora") || {}).id).toBe(undefined);
  });
  it("die Nummer in der Zelle geht vor ; eine Nummer, die es nicht mehr gibt, wird nicht über den Namen geraten", () => { expect(id("Nora Frueher", "a")).toBe("a"); expect(id("Erfunden, Nora", "weg")).toBe(null); });
  it("ausgetreten zählt mit ; wer zurückkam, ist EINE Person ; mit einem Namensvetter im Personal niemand", () => {
    const weg = { austritte: { z: { name: "Tilda Fortgang", datum: "2026-09-30", satz: { std: 18 } } } }; expect((namenFinder(sdVon(LEUTE, weg))("Fortgang, Tilda") || {}).id).toBe("z");
    expect((namenFinder(sdVon([...LEUTE, P("z2", "Tilda Fortgang")], weg))("Fortgang, Tilda") || {}).id).toBe("z2"); expect(namenFinder(sdVon([...LEUTE, P("z3", "Tilda Anders")], weg))("Tilda")).toBe(null);
  });
  it("was ein Mensch gesagt hat, gilt zuerst, auch für einen Tippfehler", () => { const g = namenFinder(sdVon(LEUTE.map((m) => (m.id === "e" ? { ...m, planNamen: ["nora erfundem"] } : m)))); expect(g("Nora Erfundem").id).toBe("e"); expect(g("Nora Erfundem", "weg").id).toBe("e"); });
});

describe("Lohn und Statistik", () => {
  const sd = sdVon(), data = { weeks: [woche([["Nora Erfunden", 0], ["Erfunden, Nora", 1], ["Nora Erfundem", 2]])], stammdaten: sd };
  it("Statistik : die Schicht kostet, die Person fehlt nicht mehr in « ohne Stundensatz » ; der Tippfehler steht mit seinem Knopf da", () => {
    const g = buildGeld(data, normFin(null), {}), je = g.all.map((e) => [e.name, g.rateBy[e.id]]); expect(je).toEqual([["Nora Erfunden", 20], ["Nora Erfunden", 20], ["Nora Erfundem", 0]]);
    expect(ohneSatzDinge({ geld: g, sd, drole: "master", periode: "monat", anker: "2026-09-15" })).toEqual([{ id: "lohnschritt:satzperson:nora erfundem", name: "Nora Erfundem", grund: "Name anders geschrieben", hinweis: "im Plan anders geschrieben als Nora Erfunden" }]);
  });
  it("Lohn-Monat : EINE Zeile für die Person, beide Tage bezahlt", () => {
    const e = lohnEinsaetzeAus(data), r = berechneLohnMonat({ einsaetze: e, sd, konfig: normLohnKonfig({ nurBestaetigt: false }), monat: "2026-09" }), zeile = r.rows.filter((x) => x.maId === "a"); expect(zeile).toHaveLength(1); expect(zeile[0]).toMatchObject({ name: "Nora Erfunden", count: 2, ohneSatz: 0 }); expect(e[1].planName).toBe("Erfunden, Nora");
    expect(data.weeks[0].blocks[0].pers[1].perDay[1].gemeldet).toBe("Erfunden, Nora");
  });
});

describe("der geschätzte Lohn der Woche im Wochenplan", () => {
  it("zählt die anders geschriebene Person mit und fragt Tag und Ist am Einsatz des Plans", () => {
    const sd = sdVon(), summe = (name) => { const l = allEinsaetze({ weeks: [woche([[name, 1]])] }), gefragt = []; return { t: wochenLohnSchaetzung(sd, l, (x) => { gefragt.push(x.name); return new Date(2026, 8, 8); }, () => undefined), gefragt }; };
    const recht = summe("Nora Erfunden"), anders = summe("Erfunden, Nora"); expect(recht.t).toBeGreaterThan(0); expect(anders.t).toBe(recht.t); expect(new Set(anders.gefragt)).toEqual(new Set(["Erfunden, Nora"])); expect(summe("Niemand Bekannt").t).toBe(0);
  });
});
