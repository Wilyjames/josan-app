// A5, 25.12.2026 (A-COTE-176B) : was die neuen Leser neben der Hauptantwort sagen. Erfundene Namen und Zahlen.
import { describe, expect, it } from "vitest"; import { mitDaneben } from "../../lib/assistent/wissen/fragen/leser/daneben1225.js";
const LEER = { leser: () => ({ kopf: "Alte Antwort.", zeilen: [] }) }, bau = (id, kopf = "Alte Antwort.") => mitDaneben({ "unt-f17": { leser: () => ({ kopf: "Pension Probe: 40 je Nacht", zeilen: [] }) }, [id]: { ...LEER, leser: () => ({ kopf, zeilen: [] }) } })[id];
const H = "2026-12-25", ZEIT = { heute: H, genannt: null, woche: { montag: "2026-12-21", sonntag: "2026-12-27" } }, LEUTE = [{ name: "Enno Sandmark", tel: "0000 111" }, { name: "Bruno Probst-Probe" }, { name: "Alba Testmann" }];
const x = (roh, m = {}) => ({ f: { roh, text: roh, zeit: ZEIT, ...(m.f || {}) }, heute: H, leute: LEUTE, menu: m.menu || [], q: m.q || {}, weeks: m.weeks || [], welt: m.welt || {} }), alles = (r) => [r.kopf, ...(r.zeilen || []).map((z) => z.text || z), r.grenze || ""].join(" | ");
describe("neue Leser", () => {
  const fahrt = (fahrer, mit) => ({ datum: "2026-12-22", status: "Bestätigt", baustelle: "Testdorf BÜ", fahrer: { name: fahrer }, mitfahrer: mit.map((name) => ({ name })) });
  it("zusammen fahren : ja und nein", () => {
    const L = bau("fg-f1"), q = "Fahren Enno Sandmark und Bruno Probst-Probe diese Woche zusammen #zusammen";
    expect(alles(L.leser(x(q, { q: { fahrtListe: { gemeinschaften: [fahrt("Enno Sandmark", ["Bruno Probst-Probe"])] } } })))).toMatch(/Ja, .*1 Tag zusammen/u);
    expect(alles(L.leser(x(q, { q: { fahrtListe: { gemeinschaften: [fahrt("Enno Sandmark", ["Alba Testmann"])] } } })))).toMatch(/Nein, .*keiner gemeinsamen Fahrt/u);
  });
  it("die Telefonnummer nur für den, der die Personalliste sieht", () => {
    const L = bau("fz-f6", "Enno Sandmark fährt mit Enno Sandmark."), q = "Wer fährt heute mit Kombi 3 #telefon"; expect(alles(L.leser(x(q, { menu: ["stamm"] })))).toContain("0000 111"); const n = alles(L.leser(x(q))); expect(n).not.toContain("0000 111"); expect(n).toContain("sehe ich mit deinem Profil nicht");
  });
  it("fünf Personen im Kombi, mit Ladung", () => {
    const L = bau("fz-f15", "Kombi 4 hat 4 Plätze für Mitfahrer."); expect(alles(L.leser(x("Passen 5 Personen in Kombi 4 #ladung #personen")))).toMatch(/^Ja, 5 .*Ladefläche/u); expect(alles(L.leser(x("Passen 7 Personen in Kombi 4 #personen")))).toMatch(/^Nein, für 7 Personen fehlen 2 Plätze/u);
  });
  it("Nachtschichten eines Projekts : ab heute, ein unbekanntes Projekt fragt nach", () => {
    const L = bau("plan-f9"), q = { projekteListe: { projekte: [{ id: "p1", titel: "Übung Eins", pnr: "P-1", zeitraum: { bis: "2027-01-31" } }] } };
    expect(alles(L.leser(x("Wie viele Nachtschichten hat Projekt Übung Eins noch #projektbis", { q })))).toMatch(/Keine Nachtschicht mehr im Plan.*31\.01\.2027/u); expect(alles(L.leser(x("Wie viele Nachtschichten hat Projekt Unbekannt noch #projektbis", { q })))).toContain("Welches Projekt meinst du?");
  });
  it("Abweichungen, die einen Namen nennen, nur dieses Jahr", () => {
    const L = bau("qm-f20"), welt = { abweichungen: [{ titel: "Weste vergessen", beschreibung: "Bruno Probst-Probe ohne Weste", erfasstAm: "2026-05-02", baustelle: "Testdorf BÜ" }, { titel: "Alt", beschreibung: "Bruno Probst-Probe", erfasstAm: "2025-05-02" }] };
    const r = alles(L.leser(x("Wie viele Abweichungen nennen Bruno Probst-Probe dieses Jahr #person", { f: { person: { name: "Bruno Probst-Probe" } }, welt }))); expect(r).toMatch(/^2026: (?:1|eine) Abweichung nennt/iu); expect(r).toContain("nicht zu einer Person");
    // A1 26.12 : in der App kommt keine Person mit (ohnePerson) ; der Name steht nur im Satz. Vorher zählte sie dann alle.
    const o = (n, z = "dieses Jahr") => alles(L.leser(x(`Wie viele Abweichungen nennen ${n} ${z} #person`, { welt }))); expect(o("Bruno Probst-Probe")).toMatch(/^2026: (?:1|eine) Abweichung nennt/iu); expect(o("Alba Testmann")).toContain("Keine Abweichung nennt Alba Testmann"); expect(o("Bruno Probst-Probe", "diesen Monat")).toContain("Diesen Monat: Keine Abweichung nennt");
  });
  it("wer zuletzt im Zimmer war, und nie geraten", () => {
    const L = bau("unt-f6"), u = (belegungen) => ({ q: { unterkunft: { liste: [{ id: "u1", name: "Pension Probe", belegungen }] } } }), q = "Wer hat zuletzt in Zimmer 4 gewohnt #zimmer 4";
    expect(alles(L.leser(x(q, u([{ name: "Alba Testmann", bett: "Bett 4", von: "2026-12-01", bis: "2026-12-10" }]))))).toMatch(/^Zuletzt war Alba Testmann dort, bis 10\.12\.2026/u); expect(alles(L.leser(x(q, u([{ name: "Alba Testmann", bett: "Bett 14", von: "2026-12-01", bis: "2026-12-10" }]))))).toContain("kann ich nicht sagen");
  });
  it("freie Betten mit dem Preis je Nacht", () => expect(alles(bau("unt-f2").leser(x("Betten frei heute #preis")))).toContain("Preis Pension Probe: 40 je Nacht"));
});
