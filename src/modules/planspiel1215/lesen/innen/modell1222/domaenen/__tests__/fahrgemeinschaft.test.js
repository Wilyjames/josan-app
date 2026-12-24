// C2-PS-INNEN-W2 · 22.12.2026 — banc du modèle « Fahrgemeinschaft » (données inventées).
import { describe, it, expect } from "vitest";
import { modell } from "../fahrgemeinschaft.js";
import { fgDurchfuehrungFehler, ueberbelegt } from "../../../../../../fahrgemeinschaft/logic.js";
import { haeltVertrag, reineQuelle, finde, gesten } from "./_vertragW2.js";

const HEUTE = "2026-12-22";
const O = { heute: HEUTE, rechte: ["fahrgemeinschaft"], profil: "fahrgemeinschaft" };
const p = (maId, name) => ({ maId, name });
const [A, B, C, D] = [p("m1", "Anna Muster"), p("m2", "Bert Beispiel"), p("m3", "Cora Probe"), p("m4", "Dirk Test")];
const fg = (id, x = {}) => ({ id, datum: "2026-12-23", baustelle: "BS Nord", fahrer: A, mitfahrer: [B], plaetze: 4, fahrzeugId: "f1", status: "Bestätigt", abfahrtZeit: "05:00", treffpunkt: "Geheimstraße 1", empfangen: { m2: "2026-12-21T10:00:00Z" }, ...x });
const sch = (ma, datum, baustelle = "bs1", bis = "15:00") => ({ ma, datum, baustelle, baustelleName: baustelle === "bs1" ? "BS Nord" : "BS Süd", von: "07:00", bis, abwesend: null });
const Q = (x = {}) => ({
  fahrgemeinschaften: [fg("a")], vorschlaege: [], probleme: [], fahrten: [], autos: [], fzZuordnungen: [], scheine: ["m1", "m2", "m3", "m4"].map((maId) => ({ maId, eingetragen: true, gueltigBis: "2030-01-01" })),
  fahrzeuge: [{ id: "f1", kennzeichen: "KS-XX 1", tuevBis: "2027-05-01", status: "verfuegbar" }, { id: "f2", kennzeichen: "KS-XX 2", tuevBis: "2026-12-22", status: "verfuegbar" }, { id: "f3", kennzeichen: "KS-XX 3", status: "werkstatt" }],
  schichten: [sch("m1", "2026-12-23"), sch("m2", "2026-12-23")], baustellen: [{ id: "bs1", name: "BS Nord" }, { id: "bs2", name: "BS Süd" }], mitarbeiter: [A, B, C, D].map((m) => ({ id: m.maId, name: m.name })), ...x,
});
const eine = (x, q = {}) => finde(modell({ gelesen: Q({ fahrgemeinschaften: [fg("a", x)], ...q }), ...O }), "fahrgemeinschaft:a");

describe("Fahrgemeinschaft — les trajets et les places", () => {
  it("confirmée et complète : ok, une case par siège, les heures des Schichten", () => {
    const m = modell({ gelesen: Q(), ...O }); haeltVertrag(m); reineQuelle("fahrgemeinschaft.js");
    const o = finde(m, "fahrgemeinschaft:a");
    expect(o).toMatchObject({ zustand: "ok", stufe: "abfahrt", tag: "2026-12-23", stunden: 16, frist: null });
    expect(o.plaetze.map((x) => x.zustand)).toEqual(["fahrer", "zugesagt", "frei", "frei", "frei"]);
    expect(m.nichtGelesen).toEqual([]);
    expect(JSON.stringify(m)).not.toMatch(/Geheim/);
  });
  it("à venir : pas « durchgeführt » ; le jour même : oui — la règle de l'app", () => {
    expect(gesten(eine())).toEqual(["fahrgemeinschaft.fahrgemeinschaften.aendern", "fahrgemeinschaft.fahrerWechseln", "fahrgemeinschaft.melden", "fahrgemeinschaft.bestaetigungAufheben"]);
    for (const d of ["2026-12-21", "2026-12-22", "2026-12-23"]) expect(eine({ datum: d }, { schichten: [] }).gesten.some((x) => x.name === "Als durchgeführt markieren")).toBe(!fgDurchfuehrungFehler({ datum: d }, HEUTE));
    const g = eine({ datum: "2026-12-21", durchgefuehrt: true });
    expect(g.gesten.map((x) => x.name)).toEqual(["Durchführung zurücknehmen", "Bestätigung zurücknehmen"]);
    expect(g.zustand).toBe("ok");
  });
  it("chaque statut a ses portes, jamais celles d'un autre", () => {
    const n = (s) => eine({ status: s }).gesten.map((x) => x.name);
    expect(n("Abgelehnt")).toEqual(["Ablehnung aufheben"]);
    expect(n("Beendet")).toEqual(["Wieder aktivieren"]);
    expect(n("Problem")).toEqual(["Fahrer wechseln", "Wieder aktivieren", "Treffpunkt und Abfahrt ändern"]);
    expect(eine({ status: "Problem" }).zustand).toBe("blockiert");
  });
  it("un Vorschlag se confirme ; avec des Schichten non confirmées, non", () => {
    const m = (x) => finde(modell({ gelesen: Q({ fahrgemeinschaften: [], vorschlaege: [fg("v", { status: undefined, ...x })] }), ...O }), "vorschlag:v");
    expect(gesten(m({}))).toEqual(["fahrgemeinschaft.bestaetigen", "fahrgemeinschaft.ablehnen"]);
    expect(gesten(m({ simulation: true }))).toEqual(["fahrgemeinschaft.ablehnen"]);
    expect(m({ simulation: true }).verantwortlich).toBe("Einsatzleitung");
  });
  it("un absent n'est plus « Fahrer » ni « zugesagt » : la fahrt le dit ; absence non lue ou présent : rien ne change", () => {
    const weg = (ma) => ({ ...sch(ma, "2026-12-23"), abwesend: true }), hier = (ma) => ({ ...sch(ma, "2026-12-23"), abwesend: false });
    const f = eine({}, { schichten: [weg("m1"), hier("m2")] });
    expect(f).toMatchObject({ zustand: "blockiert", grund: "Anna Muster ist an diesem Tag abwesend, die Fahrt braucht einen anderen Fahrer." });
    expect(f.plaetze.map((x) => x.zustand)).toEqual(["abwesend", "zugesagt", "frei", "frei", "frei"]);
    expect(f.bedingungen.find((b) => /^Fahrer/.test(b.name))).toMatchObject({ name: "Fahrer: Anna Muster, abwesend", zustand: "blockiert" });
    expect(JSON.stringify(f)).not.toMatch(/nicht auf BS Nord eingeplant|Nicht eingeplant/);
    const m = eine({}, { schichten: [hier("m1"), weg("m2")] });
    expect(m).toMatchObject({ zustand: "offen", grund: "Bert Beispiel ist an diesem Tag abwesend und fährt nicht mit." });
    expect(m.plaetze.map((x) => x.zustand)).toEqual(["fahrer", "abwesend", "frei", "frei", "frei"]);
    expect(eine({}, { schichten: [hier("m1"), hier("m2")] })).toEqual(eine());
    haeltVertrag(modell({ gelesen: Q({ schichten: [weg("m1"), weg("m2")] }), ...O }));
  });
  it("causes de blocage : véhicule, TÜV au jour du trajet, places, fahrer, deux trajets", () => {
    expect(eine({ fahrzeugId: "f3" })).toMatchObject({ zustand: "blockiert", verantwortlich: "Fuhrpark", grund: "Fahrzeug ist in der Werkstatt." });
    expect(eine({ fahrzeugId: "f2" }).grund).toMatch(/TÜV endet am 22\.12\.2026/);
    expect(eine({ fahrzeugId: "weg" }).zustand).toBe("blockiert");
    const voll = fg("a", { plaetze: 1, mitfahrer: [B, C] });
    expect(ueberbelegt(voll)).toBe(true);
    expect(eine(voll, { schichten: [sch("m1", "2026-12-23"), sch("m2", "2026-12-23"), sch("m3", "2026-12-23")] })).toMatchObject({ zustand: "blockiert", grund: "2 Mitfahrer auf 1 Platz." });
    expect(eine({ fahrer: null }).grund).toBe("Es ist kein Fahrer eingetragen.");
    const zwei = modell({ gelesen: Q({ fahrten: [{ id: "h", datum: "2026-12-23", baustelle: "BS Süd", fahrerId: "m2", fahrerName: "Bert Beispiel", plaetze: 4, mitfahrer: [] }] }), ...O });
    haeltVertrag(zwei);
    expect(finde(zwei, "fahrgemeinschaft:a").grund).toMatch(/^Bert Beispiel fährt am selben Tag/);
  });
  it("Zusage : la personne attendue est nommée ; après le jour, la question devient « a-t-elle eu lieu »", () => {
    expect(eine({ empfangen: {} })).toMatchObject({ zustand: "offen", verantwortlich: "Bert Beispiel", frist: "23.12.2026" });
    expect(eine({ empfangen: {}, datum: "2026-12-21" }, { schichten: [sch("m1", "2026-12-21"), sch("m2", "2026-12-21")] }).grund).toMatch(/vorbei/);
  });
  it("plus dans le plan ce jour-là", () => {
    expect(eine({}, { schichten: [sch("m1", "2026-12-23")] })).toMatchObject({ zustand: "offen", verantwortlich: "Einsatzleitung" });
  });
  it("Fahrt de la main : on n'y monte que s'il reste une place", () => {
    const h = (mit) => finde(modell({ gelesen: Q({ fahrten: [{ id: "h", datum: "2026-12-24", baustelle: "BS Nord", fahrerId: "m3", plaetze: 1, mitfahrer: mit }] }), ...O }), "fahrt:h");
    expect(gesten(h([]))).toContain("fahrgemeinschaft.einsteigen");
    expect(gesten(h([D]))).not.toContain("fahrgemeinschaft.einsteigen");
  });
  it("prévu sans trajet : dit sans accuser ; jamais pour un jour passé ; jamais si une source manque", () => {
    const q = { schichten: [sch("m1", "2026-12-23"), sch("m2", "2026-12-23"), sch("m3", "2026-12-23"), sch("m4", "2026-12-21")] };
    const m = modell({ gelesen: Q(q), ...O }); haeltVertrag(m);
    expect(finde(m, "ohnefahrt:2026-12-23:bs1")).toMatchObject({ art: "schicht", zustand: "ohne", stunden: 8 });
    expect(m.objekte.filter((o) => o.id.startsWith("ohnefahrt")).length).toBe(1);
    const ohne = modell({ gelesen: Q({ ...q, fahrten: undefined }), ...O });
    expect(ohne.objekte.some((o) => o.id.startsWith("ohnefahrt"))).toBe(false);
    expect(ohne.nichtGelesen).toEqual(["Von Hand eingetragene Fahrten"]);
  });
  it("« Auto » du Wochenplan : cette personne conduit elle-même, elle n'attend aucune Fahrt ; les autres voient la voiture de leur Schicht", () => {
    const q = { fahrgemeinschaften: [], schichten: [sch("m1", "2026-12-23"), sch("m2", "2026-12-23")], autos: [{ datum: "2026-12-23", baustelle: "bs1", ma: "m1" }] };
    const m = modell({ gelesen: Q(q), ...O }); haeltVertrag(m);
    const s = finde(m, "selbstfahrt:2026-12-23:bs1"), o = finde(m, "ohnefahrt:2026-12-23:bs1");
    expect(s).toMatchObject({ stufe: "abfahrt", zustand: "ok", stunden: 8 }); expect(o).toMatchObject({ stufe: "bedarf", zustand: "offen", stunden: 8 }); expect(o.bedingungen).toHaveLength(1); expect(o.grund).toMatch(/fährt mit Auto zur selben Schicht/);
    const allein = modell({ gelesen: Q({ ...q, schichten: [sch("m1", "2026-12-23")] }), ...O }); expect(allein.objekte.some((x) => x.id.startsWith("ohnefahrt"))).toBe(false);
    expect(finde(modell({ gelesen: Q({ ...q, scheine: [] }), ...O }), "selbstfahrt:2026-12-23:bs1")).toMatchObject({ zustand: "offen", verantwortlich: "Fuhrpark" });
    expect(finde(modell({ gelesen: Q({ ...q, scheine: [{ maId: "m1", eingetragen: true, gueltigBis: "2026-12-22" }] }), ...O }), "selbstfahrt:2026-12-23:bs1").zustand).toBe("blockiert");
    const ng = modell({ gelesen: Q({ ...q, autos: undefined }), ...O }); expect(ng.nichtGelesen).toEqual(["Auto im Wochenplan"]); expect(finde(ng, "ohnefahrt:2026-12-23:bs1").grund).toBe("Ob sie selbst anreisen, wurde nicht gelesen.");
  });
  it("problèmes : ouvert se clarifie, clarifié se rouvre", () => {
    const m = modell({ gelesen: Q({ probleme: [{ id: "p1", fgId: "a", typ: "fahrer_ausgefallen", text: "geheim", status: "offen", ts: "2026-12-21T08:00:00Z" }, { id: "p2", fgId: "a", typ: "sonstiges", status: "geklaert" }, { id: "p3", fgId: "alt", status: "geklaert" }] }), ...O });
    haeltVertrag(m);
    expect(gesten(finde(m, "problem:p1"))).toEqual(["fahrgemeinschaft.geklaert"]);
    expect(gesten(finde(m, "problem:p2"))).toEqual(["fahrgemeinschaft.wiederOeffnen"]);
    expect(finde(m, "problem:p3")).toBeUndefined();
    expect(JSON.stringify(m)).not.toMatch(/geheim/);
  });
  it("rien lu, sans droit, sans profil, un Mitarbeiter", () => {
    const leer = modell({ ...O }); haeltVertrag(leer);
    expect(leer.objekte).toEqual([]); expect(leer.nichtGelesen).toHaveLength(10);
    expect(modell({ gelesen: Q(), ...O, rechte: [] }).verweigert).toBe(true);
    expect(JSON.stringify(modell({ gelesen: Q(), ...O, profil: null }))).not.toMatch(/Anna M|Bert B/);
    const ich = modell({ gelesen: Q({ fahrgemeinschaften: [fg("a"), fg("b", { fahrer: C, mitfahrer: [D] })] }), ...O, profil: "mitarbeiter", selbst: "m2" });
    haeltVertrag(ich);
    expect(ich.objekte.map((o) => o.id)).toEqual(["fahrgemeinschaft:a"]);
    expect(JSON.stringify(ich)).not.toMatch(/Anna|Cora|Dirk/);
  });
  it("sans Fahrt : la distance de chaque personne, avec son origine, ou ce qui manque (C2-ANSCHLUSS-MITTEL)", () => {
    const zeilen = (q) => finde(modell({ gelesen: Q({ fahrgemeinschaften: [], ...q }), ...O }), "ohnefahrt:2026-12-23:bs1").bedingungen.map((x) => x.name), wege = [{ ma: "m1", wege: [{ ort: "bs nord", km: 40.27, art: "karte" }] }, { ma: "m2", wege: [{ ort: "BS Nord", km: null, art: null, fehlt: "start" }] }];
    expect(zeilen({ wege }).join(" | ")).toMatch(/Anna Muster: keine Fahrt eingetragen, 40,3 km einfach, auf der Karte gemessen/); expect(zeilen({ wege }).join(" | ")).toMatch(/Adresse der Person nicht eingetragen/);
    expect(zeilen({ quellenAm: {} })).toContain("Entfernung zur Baustelle nicht gelesen"); expect(zeilen({}).join()).not.toMatch(/Entfernung/);
  });
  it("aucune Fahrt dans l'app : une carte dit quoi faire et ce que cela change", () => {
    const leer = modell({ gelesen: Q({ fahrgemeinschaften: [] }), ...O }); haeltVertrag(leer); const o = finde(leer, "erfassen:fahrten");
    expect(o.gesten.map((x) => x.name)).toEqual(["Vorschläge neu berechnen", "Fahrt anlegen"]); expect(finde(modell({ gelesen: Q(), ...O }), "erfassen:fahrten")).toBeUndefined(); expect(finde(modell({ gelesen: Q({ fahrgemeinschaften: [], vorschlaege: null }), ...O }), "erfassen:fahrten")).toBeUndefined();
  });
});
