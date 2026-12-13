// N4 (13.12) · lignes du tableau final « en partie » sans propriétaire, attribuées par C :
//   134 Wochenprognose Kraftstoff dans le Vorausblick · 135 propositions Material classées par effet ·
//   203 logement / matériel du lieu dans le rang de la semaine · 208 « Warum? » vivant des Vorschläge Material.
// Chaque ligne sous sa clé (AUS par défaut : l'écran et le calcul d'hier).
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";

const PROG = { wert: { prognosen: null, laedt: true, fehler: false } };
vi.mock("../../modules/kraftstoff/hooks.js", async (orig) => ({ ...(await orig()), useWochenPrognosen: () => PROG.wert }));
const PLAN = { schichten: [], liste: new Map() };
vi.mock("../../modules/zwillingRegler/conceptReste/plan.js", async (orig) => ({ ...(await orig()), planSchichten: () => PLAN.schichten }));
vi.mock("../../modules/material/radarPlan.js", async (orig) => ({ ...(await orig()), planListeJeBaustelle: () => PLAN.liste }));

const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const KV = await import("../../modules/zwillingRegler/etape6/kraftstoffVorausblick.js");
const { default: VorausblickKraftstoff } = await import("../../modules/zwillingRegler/etape6/components/VorausblickKraftstoff.jsx");
const MW = await import("../../modules/material/vorschlagWarum.js");
const ME = await import("../../modules/material/vorschlagEffekt.js");
const KL = await import("../../modules/zwillingRegler/r36/klassement.js");

const karte = (...an) => _readFromFuerBank(Object.fromEntries(an.map((k) => [k, "an"])));
const woche = (montag, tag) => ({ tag, monday: montag });

describe("134 · Wochenprognose Kraftstoff im Vorausblick", () => {
  beforeEach(() => { karte(); PROG.wert = { prognosen: null, laedt: true, fehler: false }; });
  it("KW ISO et les semaines des 28 prochains jours (au plus 4, dans l'ordre)", () => {
    expect(KV.isoKw("2026-12-14")).toBe(51);
    expect(KV.isoKw("2027-01-04")).toBe(1);
    const w = [woche("2027-01-11", "w4"), woche("2026-12-07", "w0"), woche("2026-12-14", "w1"), woche("2026-12-21", "w2"), woche("2027-01-04", "w3"), woche("2027-02-01", "w9")];
    expect(KV.naechsteWochen(w, "2026-12-13").map((x) => x.tag)).toEqual(["w0", "w1", "w2", "w3"]);
    expect(KV.naechsteWochen(null, "2026-12-13")).toBe(null);
  });
  it("non calculé = nicht gemessen ; une Fahrt sans prix reste offen, la somme dit « mindestens »", () => {
    const w = [woche("2026-12-14", "a"), woche("2026-12-21", "b")];
    expect(KV.kraftstoffVorausblick(null, w).stand).toBe("nicht_gemessen");
    const r = KV.kraftstoffVorausblick({ a: { summe: { anzahl: 3, offen: 1, geschaetzt: 0, vollstaendig: false, eur: 42.5 } }, b: { summe: { anzahl: 0, offen: 0, vollstaendig: true, eur: 0 } } }, w);
    expect(r.wochen.map((x) => [x.kw, x.eur, x.fahrten, x.offen])).toEqual([[51, 42.5, 3, 1], [52, 0, 0, 0]]);
    expect(r.summe).toBe(42.5); expect(r.vollstaendig).toBe(false);
  });
  it("AUS : rien rendu ; AN : la part Kraftstoff, en chargement puis chiffrée", () => {
    const quellen = () => ({ weeks: [woche("2026-12-14", "a")], sd: { mitarbeiter: [], preis: "1,80" } });
    expect(renderToStaticMarkup(createElement(VorausblickKraftstoff, { quellen }))).toBe("");
    karte(KV.VB_KRAFTSTOFF_SCHALTER);
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-13T10:00:00Z"));
    try {
      expect(renderToStaticMarkup(createElement(VorausblickKraftstoff, { quellen }))).toContain("Wird berechnet");
      PROG.wert = { prognosen: { a: { summe: { anzahl: 2, offen: 0, geschaetzt: 1, vollstaendig: true, eur: 31.2 } } }, laedt: false, fehler: false };
      const h = renderToStaticMarkup(createElement(VorausblickKraftstoff, { quellen }));
      expect(h).toContain("Kraftstoff-Prognose"); expect(h).toContain("31,20 €"); expect(h).toContain("2 Fahrten");
      PROG.wert = { prognosen: null, laedt: false, fehler: true };
      expect(renderToStaticMarkup(createElement(VorausblickKraftstoff, { quellen }))).toContain("Nicht gemessen");
    } finally { vi.useRealTimers(); }
  });
  it("le Vorausblick monte la part (classique et premium)", () => {
    const s = readFileSync("src/modules/zwillingRegler/etape6/components/Vorausblick.jsx", "utf8");
    expect(s).toContain("<VorausblickKraftstoff quellen={quellen} />");
    expect(s).toContain("<VorausblickKraftstoff quellen={quellen} eigeneKarte />");
  });
});

describe("208 · Warum? vivant d'un Vorschlag Material", () => {
  const jetzt = new Date("2026-12-13T10:00:00Z");
  const bew = [
    { artikelId: "a1", typ: "ausgabe", baustelle: "Bahnhof Nord", menge: 4, empfaenger: "Team A", ts: "2026-12-01T07:00:00Z" },
    { artikelId: "a1", typ: "rueckgabe", baustelle: "Bahnhof Nord", menge: 1, ts: "2026-12-05T15:00:00Z" },
    { artikelId: "a1", typ: "ausgabe", baustelle: "Anderswo", menge: 9, ts: "2026-11-20T07:00:00Z" },
  ];
  it("constat, mouvements datés de CE chantier (récent → ancien), premier événement marqué", () => {
    const v = { typ: "rueckgabe_faellig", titel: "Kabel von „Bahnhof Nord“ zurückholen", artikelId: "a1", baustelle: "Bahnhof Nord",
      detail: "3 noch draußen — Einsatz laut Plan beendet.", fakten: [["Draußen seit", "2026-12-01"]] };
    const k = MW.materialWarum(v, { bewegungen: bew, jetzt });
    expect(k[0]).toMatchObject({ art: "fakt" });
    const dat = k.filter((x) => x.zeit);
    expect(dat.map((x) => x.text)).toEqual(["Zurückgegeben", "Ausgegeben"]);
    expect(dat[1].erstes).toBe(true);
    expect(k.some((x) => x.text.includes("Anderswo"))).toBe(false);
    expect(k.some((x) => x.art === "detail"), "le motif est déjà sur la carte : pas répété").toBe(false);
  });
  it("rien de daté : on le dit, rien n'est inventé", () => {
    const k = MW.materialWarum({ typ: "nachbestellen", titel: "Nachbestellen", artikelId: "zz" }, { bewegungen: bew, jetzt });
    expect(k[k.length - 1].art).toBe("unbekannt");
  });
  it("l'écran : sous la clé seulement", () => {
    const s = readFileSync("src/modules/material/components/MaterialVorschlaege.jsx", "utf8");
    expect(s).toContain("{materialWarumAn() && <WarumKette v={v} bewegungen={mat.bewegungen} />}");
  });
});

describe("135 · propositions Material classées par effet", () => {
  beforeEach(() => {
    karte();
    PLAN.schichten = [
      { geplant: true, iso: "2026-12-14", baustelle: "Nord", stunden: 8 }, { geplant: true, iso: "2026-12-15", baustelle: "Nord", stunden: 8 },
      { geplant: true, iso: "2026-12-16", baustelle: "Süd", stunden: 6 }, { geplant: true, iso: "2027-02-01", baustelle: "Süd", stunden: 99 },
      { geplant: false, iso: "2026-12-14", baustelle: "Süd", stunden: 50 }];
    PLAN.liste = new Map([["süd", [{ artikelId: "x9" }]]]);
  });
  const liste = [
    { key: "1", typ: "nachbestellen", artikelId: "x9" },
    { key: "2", typ: "rueckgabe_faellig", artikelId: "a", baustelle: "Leer" },
    { key: "3", typ: "ausgeben_geplant", artikelId: "b", baustelle: "Nord" }];
  it("plus d'heures en jeu d'abord (14 jours, Schichten planifiées) ; nachbestellen suit le plan de l'article", () => {
    const r = ME.materialVorschlaegeNachWirkung(liste, { weeks: [], heute: "2026-12-13" });
    expect(r.map((v) => v.key)).toEqual(["3", "1", "2"]);
    expect(r[0].wirkung).toMatchObject({ schichten: 2, stunden: 16, ab: "2026-12-14" });
    expect(ME.wirkungText(r[0].wirkung)).toBe("Betrifft 2 Schichten · 16 Std. · ab 14.12.");
    expect(ME.wirkungText(r[2].wirkung)).toBe("Keine geplante Schicht in den nächsten 14 Tagen");
  });
  it("plan non lu : aucune heure inventée, l'ordre du radar", () => {
    const r = ME.materialVorschlaegeNachWirkung(liste, { weeks: null, heute: "2026-12-13" });
    expect(r.map((v) => v.key)).toEqual(["1", "2", "3"]); expect(r.every((v) => v.wirkung === null)).toBe(true);
  });
  it("AUS : la liste du radar telle quelle (sans `wirkung`) ; AN : triée", () => {
    expect(ME.mitWirkung(liste, { weeks: [], heute: "2026-12-13" })).toBe(liste);
    karte(ME.MATERIAL_KLASSEMENT_SCHALTER);
    expect(ME.mitWirkung(liste, { weeks: [], heute: "2026-12-13" })[0].key).toBe("3");
  });
});

describe("203 · logement et matériel du lieu dans le rang de la semaine", () => {
  const zeilen = [
    { d: 0, datum: "2026-12-14", baustelle: "Nord", vorschlag: "Person A", adresse: "" },
    { d: 0, datum: "2026-12-14", baustelle: "Süd", vorschlag: "Person B", adresse: "" }];
  const welt = { materialNichtBereit: [{ baustelle: "Nord" }], unterkunftFehlt: [], fahrtNachPlanaenderung: [], lvAlarm: [] };
  it("AUS : le lieu ne change pas le rang (hier)", () => {
    karte();
    const r = KL.vorschlaegeNachWirkung(zeilen, { welt });
    expect(r.map((x) => x.zeile.baustelle)).toEqual(["Nord", "Süd"]);
  });
  it("AN : la ligne dont le lieu a le matériel pas prêt passe après, et la raison le dit", () => {
    karte(KL.ORT_IM_RANG_SCHALTER);
    const r = KL.vorschlaegeNachWirkung(zeilen, { welt });
    expect(r.map((x) => x.zeile.baustelle)).toEqual(["Süd", "Nord"]);
    expect(r[1].grund).toContain("Weiter hinten wegen des Orts: Material am Ort nicht bereit");
    expect(r[1].grund).not.toContain("Ort gilt für alle gleich");
  });
  it("AN : logement manquant au lieu pèse aussi ; un candidat d'UNE Schicht garde son rang (un seul lieu)", () => {
    karte(KL.ORT_IM_RANG_SCHALTER);
    const w2 = { ...welt, materialNichtBereit: [], unterkunftFehlt: [{ baustelle: "Nord" }] };
    expect(KL.vorschlaegeNachWirkung(zeilen, { welt: w2 }).map((x) => x.zeile.baustelle)).toEqual(["Süd", "Nord"]);
    const einzeln = KL.wirkungsRangliste(["Person A", "Person B"], { welt, baustelle: "Nord" });
    expect(einzeln.map((x) => x.name)).toEqual(["Person A", "Person B"]);
  });
});

describe("189 · le matériel, objet du journal (part matériel)", async () => {
  const { objektFuerFakt } = await import("../../modules/zwillingRegler/conceptReste/objekte.js");
  const { materialKonstate } = await import("../../modules/zwillingZustand/assistenten.js");
  const { MATERIAL_OBJEKT_SCHALTER } = await import("../../modules/zwillingZustand/materialObjekt.js");
  const e = { regel: "bestand_niedrig", objekte: ["Signalkabel 50 m"], baustelle: "" };
  const radar = [{ id: "a1", name: "Signalkabel", mindest: 10, verfuegbar: 4 }];
  it("AUS : ni la règle ni le radar ne nomment d'objet (hier)", () => {
    karte();
    expect(objektFuerFakt(e).objekt_art).toBe(null);
    expect(materialKonstate(radar, "2026-12-13")[0].objekt_art).toBe(null);
  });
  it("AN : « material » avec une référence hachée, jamais le nom", () => {
    karte(MATERIAL_OBJEKT_SCHALTER);
    const o = objektFuerFakt(e);
    expect(o.objekt_art).toBe("material"); expect(o.objekt_ref).toMatch(/^[0-9a-f]{8,}$/); expect(o.objekt_ref).not.toContain("Signal");
    const k = materialKonstate(radar, "2026-12-13")[0];
    expect(k.objekt_art).toBe("material"); expect(k.objekt_ref).not.toContain("a1");
  });
});
