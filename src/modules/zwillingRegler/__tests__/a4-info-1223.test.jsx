// A4 · 23.12.2026 — ressourcen:info_1223 : une cause = une ligne, sept réponses, un nombre = sa liste. AUS : rien ne change.
// Chef, 23.12, 23:05 : la carte d'aujourd'hui reste telle quelle ; la version riche (`unten`) est tout en bas de la page, fermée.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
const AN = vi.hoisted(() => new Set());
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => AN.has(k) }));
const { fuhrparkBefund: fuhrparkBefund0 } = await import("../verhalten/fuhrparkZwilling.js");
const { fahrgemeinschaftBefund: fahrgemeinschaftBefund0 } = await import("../verhalten/fahrgemeinschaftZwilling.js");
const { materialBefund: materialBefund0 } = await import("../verhalten/materialZwilling.js");
const { unterkunftBefund: unterkunftBefund0 } = await import("../verhalten/unterkunftZwilling.js");
const { kraftstoffBefund: kraftstoffBefund0 } = await import("../verhalten/kraftstoffZwilling.js");
/** ce que la carte du bas montre ; sans la clé, le Befund d'aujourd'hui */
const tief = (f) => (d) => { const b = f(d); return (b && b.unten) || b; };
const fuhrparkBefund = tief(fuhrparkBefund0), fahrgemeinschaftBefund = tief(fahrgemeinschaftBefund0), materialBefund = tief(materialBefund0), unterkunftBefund = tief(unterkunftBefund0), kraftstoffBefund = tief(kraftstoffBefund0);
const { default: ZwillingBefund } = await import("../verhalten/ZwillingBefund.jsx");
const { default: KraftstoffMaEingang } = await import("../../kraftstoff/components/KraftstoffMaEingang.jsx");
const { wann } = await import("../verhalten/ressourcenInfo1223.js");
const HEUTE = "2026-12-23", FRAGEN = ["Was", "Wen", "Seit wann, bis wann", "Warum", "Wenn nichts geschieht", "Was tun", "Woher"];
const VERBOTEN = /^(Problem|Hinweis|prüfen|offen|blockiert|Details|Sonstiges)$/;
const an = () => AN.add("ressourcen:info_1223");
const reich = (r) => { for (const z of r.zeilen) { expect(z.antworten.map((a) => a.f)).toEqual(FRAGEN); for (const a of z.antworten) expect(a.t).not.toMatch(/undefined|null|NaN|Invalid/); expect(z.klein).not.toMatch(VERBOTEN); expect(`${z.was} ${z.grund}`).not.toMatch(/undefined|null|NaN/); } };
beforeEach(() => AN.clear());

const t = (...d) => d.map((datum) => ({ datum, baustelle: "Übungsbau" }));
const need = (o) => { const tage = o.tage || t("2026-12-24", "2026-12-25"); return { schluessel: `${o.von}${o.maId}`, maId: "m1", name: "Test Eins", fahrzeugId: "f1", kennzeichen: "XX 1", von: tage[0].datum, bis: tage.at(-1).datum, tage, betroffen: tage, motive: ["tuev"], tuevBis: "2026-12-17", vorschlaege: [], baustellen: ["Übungsbau"], ...o }; };

describe("Fuhrpark", () => {
  const lage = [need({ tage: t("2026-12-28", "2026-12-29") }), need({}), need({ maId: "m2", name: "Test Zwei", fahrzeugId: "f1" }), need({ maId: "m3", name: "Test Drei", fahrzeugId: null, kennzeichen: "", motive: ["kein_fahrzeug"], tuevBis: "", vorschlaege: [{ fahrzeugId: "f9", kennzeichen: "XX 9", gruende: ["frei im Zeitraum"] }] })];
  it("AUS: vier Zeilen wie bisher", () => { const r = fuhrparkBefund({ lage, heute: HEUTE }); expect(r.zeilen).toHaveLength(4); expect(r.zeilen[0].antworten).toBeUndefined(); });
  it("AN: ein Auto ohne TÜV ist eine Zeile mit allen Fahrtagen und Fahrern", () => {
    an(); const los = vi.fn(), l = [...lage]; Object.defineProperty(l, "fahrtage", { value: 20 });
    const r = fuhrparkBefund({ lage: l, heute: HEUTE, uebernehmen: los });
    expect(r.zeilen).toHaveLength(2); reich(r);
    expect(r.zeilen[0]).toMatchObject({ wer: "XX 1", was: "TÜV abgelaufen · seit 17.12.", klein: "morgen", grund: "Test Eins, Test Zwei: 6 Fahrtage vom 24.12. bis 29.12. ohne zulässiges Fahrzeug" });
    expect(r.titel).toBe("8 von 20 Fahrtagen der nächsten 8 Wochen sind nicht gesichert, der erste morgen");
    for (const k of r.zahlen) expect(k.liste).toHaveLength(k.n);
    r.zeilen[1].knoepfe.liste[0].los(); expect(los).toHaveBeenCalledWith(expect.objectContaining({ maId: "m3", von: "2026-12-24", bis: "2026-12-25" }), lage[3].vorschlaege[0]);
  });
  it("dieselbe Zahl mit Grund auf Fahrzeugliste, TÜV & Wartung und Führerschein; ein Tag mit zwei Gründen zählt einmal", () => {
    an(); const l = [need({}), need({ maId: "m4", name: "Test Vier", fahrzeugId: "f4", kennzeichen: "XX 4", tuevBis: "", motive: ["fuehrerschein"], tage: t("2026-12-26") })]; Object.defineProperty(l, "fahrtage", { value: 20 });
    const [a, w, f] = ["fzliste", "fzwartung", "fzfuehrerschein"].map((view) => fuhrparkBefund({ lage: l, view, heute: HEUTE }));
    for (const r of [a, w, f]) { expect(r.titel).toBe("3 von 20 Fahrtagen der nächsten 8 Wochen sind nicht gesichert, der erste morgen"); expect(r.sub).toMatch(/^Davon 2 wegen des Fahrzeugs, 1 wegen des Fahrers\. /); }
    expect(w.sub).toMatch(/Auf dieser Seite: 1 Ursache/); expect(f.zeilen).toHaveLength(1);
    const beide = fuhrparkBefund({ lage: [need({ motive: ["tuev", "fuehrerschein"] })], view: "fzfuehrerschein", heute: HEUTE });
    expect(beide.titel).toMatch(/^2 Fahrtage der/); expect(beide.sub).toMatch(/^Alle wegen beidem\./);
  });
  it("nur die Tage, an denen etwas fehlt, gehen in die Zuordnung", () => {
    an(); const los = vi.fn(), tage = t("2026-12-28", "2026-12-29", "2026-12-31"), x = need({ tage, betroffen: tage.slice(2), tageJe: { tuev: tage.slice(2) }, tuevBis: "2026-12-30", vorschlaege: [{ fahrzeugId: "f9", kennzeichen: "XX 9" }] });
    const zl = fuhrparkBefund({ lage: [x], heute: HEUTE, uebernehmen: los }).zeilen[0]; expect(zl.was).toBe("TÜV endet am 30.12.");
    zl.knoepfe.liste[0].los(); expect(los.mock.calls[0][0]).toMatchObject({ von: "2026-12-31", bis: "2026-12-31" });
  });
  it("Nur lesen: der Knopf ist grau und sagt warum", () => { an(); const k = fuhrparkBefund({ lage, heute: HEUTE, uebernehmen: () => {}, darf: false }).zeilen[1].knoepfe.liste[0]; expect(k.los).toBeUndefined(); expect(k.title).toMatch(/Nur-Lese/); });
});

describe("Fahrgemeinschaft", () => {
  const fg = (id, datum) => ({ id, datum, baustelle: "Übungsbau", status: "Problem", fahrzeugId: "f1", fahrer: { maId: "a", name: "Anna Übung" }, mitfahrer: [{ maId: "b", name: "Bert Übung" }] });
  const fgs = [fg("1", "2026-12-24"), fg("2", "2026-12-25")], cas = (fgId) => ({ fgId, typ: "fahrzeug_problem", text: "TÜV abgelaufen", status: "offen", ts: "2026-12-22T23:30:00Z" });
  const b = (o) => fahrgemeinschaftBefund({ weeks: null, fahrgemeinschaften: fgs, heute: HEUTE, ...o });
  it("AN: der Grund steht in der Zeile, dasselbe Auto ist eine Zeile", () => {
    an(); const zu = vi.fn(), r = b({ probleme: [cas("1"), cas("2")], zuSeg: zu });
    expect(r.zeilen).toHaveLength(1); reich(r);
    expect(r.zeilen[0]).toMatchObject({ was: "TÜV abgelaufen", klein: "morgen", grund: "2 Personen haben an 2 Tagen keine sichere Fahrt" });
    expect(r.zeilen[0].antworten[2].t).toMatch(/gemeldet am 23\.12\./);   // Berliner Tag
    expect(r.titel).toBe("2 Fahrgemeinschaften können so nicht fahren, die nächste morgen");
    expect(r.zahlen[0]).toMatchObject({ n: 2, liste: [{ text: "Übungsbau", klein: "24.12. · Fahrer Anna Übung" }, {}] });
    r.zeilen[0].knoepfe.liste[0].los(); expect(zu).toHaveBeenCalledWith("probleme");
  });
  it("AN: ein Vorschlag sagt Personen, km und Frist; die Zahl öffnet ihn", () => {
    an(); const v = { datum: "2026-12-28", baustelle: "Süd", fahrer: { name: "Cleo Übung" }, mitfahrer: [{ name: "Dana Übung" }], kmErsparnis: 40, kmReferenz: 90, kmFahrgemeinschaft: 50 };
    const r = b({ fahrgemeinschaften: [], vorschlaege: [v, { ...v, datum: "2027-02-01" }], zuVorschlaegen: () => {} }); reich(r);
    expect(r.zeilen[0]).toMatchObject({ klein: "in 5 Tagen", grund: "2 Personen in einem Auto statt einzeln: 40 km weniger" }); expect(r.zahlen[0].liste).toHaveLength(r.zahlen[0].n); expect(r.aktion).toBeTruthy();
  });
  it("kein Grund und Grund nicht gelesen sind zwei Dinge", () => { an(); expect(b({ probleme: [] }).zeilen[0].was).toBe("Grund nicht eingetragen"); expect(b({ probleme: null }).zeilen[0].was).toBe("Grund noch nicht gelesen"); });
  it("AUS: wie bisher", () => { const r = b({ probleme: [cas("1")] }); expect(r.zeilen).toHaveLength(2); expect(r.zeilen[0].grund).toBe("Problem gemeldet, noch nicht geklärt"); });
});

describe("Material", () => {
  const inventar = [{ id: "x", name: "Leuchte", mindest: 6, verfuegbar: 1 }, { id: "y", name: "Bake", mindest: 8, verfuegbar: 0 }];
  it("AN: Baustelle und Tag, das zuerst gebrauchte oben", () => {
    an(); const r = materialBefund({ inventar, heute: HEUTE, engpass: [{ artikelId: "y", baustelle: "Nord", fehlt: 4, imBestand: true, dateIso: "2026-07-16", abTag: "2026-12-28" }], zuSeg: () => {},
      rueckgaben: [{ artikelId: "x", name: "Leuchte", menge: 2, baustelle: "Süd", ueberfaellig: true, seit: "2026-12-11T10:00:00Z", grund: "alter" }] });
    reich(r); expect(r.zeilen.map((x) => x.wer)).toEqual(["Bake", "Leuchte", "Leuchte"]);
    expect(r.zeilen[0]).toMatchObject({ tag: "28.12.", klein: "in 5 Tagen", grund: "Für Nord fehlen 4 Stück ab 28.12." });
    for (const k of r.zahlen) expect(k.liste).toHaveLength(k.n);
  });
});

describe("Unterkunft", () => {
  const haus = { id: "u", name: "Haus", plaetze: 2, kostenMonat: 1200, belegungen: [{ id: "b", maId: "m1", name: "Test Eins", von: HEUTE, bis: "2026-12-25" }, { id: "c", maId: "m2", name: "Test Zwei", von: HEUTE, bis: "2026-12-23" }] };
  const b = (o) => unterkunftBefund({ unterkuenfte: [haus], schichten: [{ maId: "m1", datum: "2026-12-25" }], heute: HEUTE, ...o });
  it("AN: Preis geschätzt, das teuerste zuerst", () => {
    an(); const r = b({ kosten: () => 1200 }); reich(r);
    expect(r.titel).toMatch(/^2 bezahlte Nächte .*, rund 40\s€ \(geschätzt\)$/); expect(r.zeilen).toHaveLength(1); expect(r.zeilen[0].grund).toMatch(/^rund 40\s€/); expect(r.zeilen[0].was).toBe("2 Nächte gebucht ohne Schicht · Test Eins, Test Zwei"); expect(r.zahlen[0].liste.map((x) => x.klein)).toEqual(["1 Nacht", "1 Nacht"]);
    expect(b({ kosten: () => 1 }).zeilen[0].grund).toMatch(/^unter 1\s€/);
  });
  it("Verträge nicht gelesen: kein Betrag und nicht « Miete fehlt »", () => { an(); const r = b({}); expect(JSON.stringify(r)).not.toMatch(/€|Miete oder/); expect(JSON.stringify(b({ kosten: () => 0 }))).toMatch(/Miete oder Plätze fehlen/); });
});

describe("Kraftstoff", () => {
  const a = { id: "k", name: "Test Eins", status: "eingereicht", betrag: 9, createdAt: "2026-12-22T10:00:00Z" };
  it("AN: Anfragen ohne berechneten Weg sind eine Zeile mit Grund; AUS: keine", () => {
    expect(kraftstoffBefund({ anfragen: [a] }).zeilen).toHaveLength(0);
    an(); const r = kraftstoffBefund({ anfragen: [a, { ...a, id: "l", name: "Test Zwei" }] }); reich(r); expect(r.ruhig).toBe(false);
    expect(r.zeilen).toHaveLength(1); expect(r.zeilen[0]).toMatchObject({ tag: "22.12.", wer: "Test Eins, Test Zwei", was: "2 Anfragen ohne Vergleich mit dem Plan" });
    const s = kraftstoffBefund({ anfragen: [{ ...a, schichtId: "s" }], wochen: [{ zeilen: [{ fahrten: [{ schichtId: "s", eur: 5, km: 40, datumIso: HEUTE }] }] }] }); reich(s); expect(s.zeilen[0].antworten[0].t).toBe("Anfrage weicht +80 % vom geplanten Weg ab");
  });
  it("Tankbelege: Summe, der älteste, Namen, ohne Betrag gezählt", () => {
    const o = { heute: HEUTE, belegeFehlen: [{ name: "A", seit: "2026-12-20", eur: 1.1 }, { name: "B", seit: "2026-12-17", eur: 2.2 }, { name: "A", seit: "", eur: null }] };
    expect(kraftstoffBefund(o).zeilen).toHaveLength(0);
    an(); const r = kraftstoffBefund(o); reich(r);
    expect(r.zeilen[0]).toMatchObject({ tag: "17.12.", klein: "seit 6 Tagen", wer: "B, A (2)", was: "3 Tankbelege fehlen" }); expect(r.zeilen[0].grund).toMatch(/^3,30\s€ Tankgeld ohne Nachweis für die Buchhaltung, dazu 1 ohne Betrag$/);
  });
  it("Neu von Mitarbeitern: offen wie immer, mit und ohne die Klappe", () => {
    const html = (ids) => renderToStaticMarkup(<KraftstoffMaEingang titel="Neu" eintraege={ids.map((id) => ({ id, titel: "A · B", datum: HEUTE }))} />);
    const aus = html(["ma:1"]); expect(aus).toMatch(/aria-expanded="true"/); an(); expect(html(["ma:1"])).toBe(aus);
  });
});

it("wann: Tage in Worten", () => { expect(["2026-12-23", "2026-12-24", "2026-12-30", "2026-12-22", "2026-12-17", ""].map((d) => wann(d, HEUTE))).toEqual(["heute", "morgen", "in 7 Tagen", "seit gestern", "seit 6 Tagen", ""]); });
it("Schirm: die Karte von heute bleibt gleich, die reiche liegt darunter, zu, mit sieben Antworten", () => {
  const schirm = () => renderToStaticMarkup(<ZwillingBefund an rechne={fuhrparkBefund0} daten={{ lage: [need({})], heute: HEUTE }} anker="zwilling.fuhrpark" ueber="Zwilling · Fuhrpark" />);
  const aus = schirm(); an(); const html = schirm(); expect(html.startsWith(aus)).toBe(true); const unten = html.slice(aus.length);
  expect(unten).toMatch(/^<details class="gu" data-anker="zwilling\.fuhrpark\.info"><summary/); expect((unten.match(/<dt/g) || []).length).toBe(7); expect(unten).toMatch(/Alles dazu/); expect(unten).not.toMatch(/Warum\?/);
});
