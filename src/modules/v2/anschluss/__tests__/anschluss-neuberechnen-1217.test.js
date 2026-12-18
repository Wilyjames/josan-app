// V2-RACCORD · LOT 2 · concept 16.8 (et 16.4) : quand recalculer, invalidation minimale, nouvel accord (T-A vorAnwendung).
import { describe, it, expect } from "vitest";
import { anschlussLesen, neuRechnenNoetig, rechnungsId, ergebnisGilt, aenderungenErkennen, invalidierung, freigabePruefen, ausgangAus, ZEILEN_168 } from "../index.js";
import { dossierOeffnen, varianteHinzufuegen, waehlen, uebergang, operationPlanen } from "../../dossier/entscheidung.js";
import { berlinMinuten } from "../../kern/index.js";
import { app, OPT, richter, werkzeuge } from "./_welt.js";

// La semaine : A (lun. nuit, m1), B (lun. nuit, m2), C (mar. 14–22, m1 : à 8 Std. de A → voisin), D (jeu. 8–16, m3 : indépendant).
function semaine({ uhrA = "22:00-06:00", titelA = "A", leuteB = [["P2", "100 SI", "m2"]] } = {}) {
  const kasten = (tag, uhr, titel, leute) => {
    const days = Array.from({ length: 7 }, () => ({})); days[tag] = { uhrzeit: uhr };
    const titles = Array(7).fill(""); titles[tag] = titel;
    return { titles, days, soll: [{ funktion: "100 SI", anzahl: 1 }], pers: leute.map(([g, f, m]) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === tag ? { gemeldet: g, funktion: f, maId: m } : {})) })) };
  };
  return { tag: "KW51-2026", monday: "2026-12-14T11:00:00.000Z", blocks: [
    kasten(0, uhrA, titelA, [["P1", "100 SI", "m1"]]), kasten(0, "22:00-06:00", "B", leuteB),
    kasten(1, "14:00-22:00", "C", [["P1", "100 SI", "m1"]]), kasten(3, "08:00-16:00", "D", [["P3", "100 SI", "m3"]]),
  ] };
}
const A = "KW51-2026|0|0", B = "KW51-2026|1|0", C = "KW51-2026|2|1", D = "KW51-2026|3|3";
const O = { ...OPT, bis: "2026-12-20" };
const SD = { mitarbeiter: [{ id: "m1", name: "P1", kuerzel: "P1" }, { id: "m2", name: "P2", kuerzel: "P2" }, { id: "m3", name: "P3", kuerzel: "P3" }] };
const lesen = (extra = {}, opt = {}) => anschlussLesen(app({ weeks: [semaine(extra.woche)], sd: SD, ...extra.app }), { ...O, ...opt });

describe("16.4 · recalculer seulement si la base change", () => {
  it("même lecture : rien à recalculer, même identifiant de calcul", () => {
    const a = lesen(), b = lesen();
    expect(neuRechnenNoetig(a.basis, b.basis)).toEqual({ noetig: false, geaendert: [], grund: null });
    expect(rechnungsId(a.basis)).toBe(rechnungsId(b.basis));
    expect(aenderungenErkennen(a, b)).toEqual([]);
  });
  it("source changée ou horizon changé : à recalculer ; un résultat tardif de l'ancienne base est ignoré", () => {
    const a = lesen(), b = lesen({ woche: { uhrA: "21:00-05:00" } });
    const n = neuRechnenNoetig(a.basis, b.basis);
    expect(n.noetig).toBe(true);
    expect(n.geaendert).toEqual(["Wochenplan"]);
    expect(n.grund).toBe("Neue Version: Wochenplan");
    expect(neuRechnenNoetig(a.basis, lesen({}, { bis: "2026-12-27" }).basis).grund).toBe("Zeitraum geändert");
    expect(ergebnisGilt({ rechnungsId: rechnungsId(a.basis) }, b.basis)).toBe(false);
    expect(ergebnisGilt({ rechnungsId: rechnungsId(b.basis) }, b.basis)).toBe(true);
    expect(neuRechnenNoetig(null, b.basis).noetig).toBe(true);
  });
});

describe("16.8 · invalidation minimale, ligne par ligne", () => {
  it("horaire changé (A) : A, son voisin C (même personne < 11 Std.), le concurrent B ; D reste stable", () => {
    const a = lesen(), b = lesen({ woche: { uhrA: "21:00-05:00" } });
    const ae = aenderungenErkennen(a, b);
    expect(ae).toEqual([{ objekt: `engagement:${A}`, art: "datum", quelle: "Wochenplan", was: "Uhrzeit", zeile: "zeit_quali" }]);
    const inv = invalidierung(a, b, ae);
    expect(inv.neuRechnen).toEqual([A, B, C].sort());
    expect(inv.stabil).toEqual([D]);
    expect(inv.zeilen.map((z) => z.zeile)).toEqual(["zeit_quali"]);
    expect(inv.zeilen[0].entscheidung).toBe(ZEILEN_168.zeit_quali.entscheidung);
  });
  it("qualification changée (m3 abgelaufen) : la personne et ses postes", () => {
    const a = lesen();
    const b = lesen({}, { richter: { ...richter, qualifikationFuer: (q, n, c, d, maId) => (maId === "m3" ? "abgelaufen" : "ja") } });
    const ae = aenderungenErkennen(a, b);
    expect(ae.map((x) => [x.objekt, x.art, x.zeile])).toEqual([["person:m3", "person", "zeit_quali"]]);
    expect(invalidierung(a, b, ae).neuRechnen).toEqual([D]);
  });
  it("équipe changée (B tenu par m3 au lieu de m2) : Besetzung + personnes", () => {
    const a = lesen(), b = lesen({ woche: { leuteB: [["P3", "100 SI", "m3"]] } });
    const ae = aenderungenErkennen(a, b);
    expect(ae).toContainEqual({ objekt: `engagement:${B}`, art: "person", quelle: "Wochenplan", was: "Besetzung", zeile: "zeit_quali" });
    const inv = invalidierung(a, b, ae);
    expect(inv.neuRechnen).toEqual([A, B].sort());   // B et son concurrent A ; D (m3, jeudi) est à plus de 11 Std. : stable
    expect(inv.stabil).toEqual([C, D].sort());
  });
  it("lit annulé : seulement ce qui consomme le logement ces nuits-là ; les réservations indépendantes restent", () => {
    const haus = (bel) => [{ id: "H1", name: "Haus 1", baustelle: "A", plaetze: 2, status: "Aktiv", belegungen: bel }];
    const a = lesen({ app: { unterkuenfte: haus([{ id: "b1", maId: "m1", von: "2026-12-14", bis: "2026-12-14", bett: "1" }, { id: "b2", maId: "m9", von: "2026-12-17", bis: "2026-12-17", bett: "2" }]) } });
    const b = lesen({ app: { unterkuenfte: haus([{ id: "b2", maId: "m9", von: "2026-12-17", bis: "2026-12-17", bett: "2" }]) } });
    const ae = aenderungenErkennen(a, b);
    expect(ae.map((x) => [x.objekt, x.zeile])).toEqual([["haus:H1", "bestand"]]);
    const inv = invalidierung(a, b, ae);
    expect(inv.neuRechnen).toEqual([A]);              // pas de voisin ni de concurrent : le lit ne concerne que A
    expect(inv.stabil).toEqual([B, C, D].sort());
  });
  it("stock réduit : les engagements qui réservent l'article aux mêmes dates", () => {
    const w = { ...werkzeuge, materialVerlauf: () => [{ dateIso: "2026-12-17", artikelId: "a1", menge: 3, baustelle: "D", wi: 0, bi: 3, mi: 0 }] };
    const a = lesen({}, { werkzeuge: w });
    const b = lesen({ app: { material: { inventar: [{ id: "a1", name: "Kegel", bestand: 2 }], bewegungen: [] } } }, { werkzeuge: w });
    const ae = aenderungenErkennen(a, b);
    expect(ae.map((x) => [x.objekt, x.art, x.zeile])).toEqual([["artikel:a1", "verfuegbarkeit", "bestand"]]);
    expect(invalidierung(a, b, ae).neuRechnen).toEqual([D]);
  });
  it("véhicule retiré : bestand", () => {
    const a = lesen(), b = lesen({ app: { fuhrpark: { fahrzeuge: [], zuordnungen: [] } } });
    expect(aenderungenErkennen(a, b).map((x) => [x.objekt, x.was, x.zeile])).toEqual([["fahrzeug:V1", "entfallen", "bestand"]]);
  });
  it("droit ou catalogue changé : aucun recalcul, les gestes sont suspendus", () => {
    const a = lesen(), b = lesen({ app: { katalog: { zeilen: [{ id: "k1", stufe: 3 }] } } });
    const ae = aenderungenErkennen(a, b);
    expect(ae.map((x) => [x.objekt, x.zeile])).toEqual([["katalog:k1", "recht"]]);
    const inv = invalidierung(a, b, ae);
    expect(inv.neuRechnen).toEqual([]);
    expect(inv.gesten).toBe("aussetzen");
    const c = lesen({ app: { vertretungsplan: { von: "2026-12-14", bis: "2026-12-20", funktionen: ["x"], tage: [] } } });
    expect(aenderungenErkennen(a, c).map((x) => x.zeile)).toEqual(["recht"]);
  });
  it("simple libellé : affichage seulement, rien à recalculer", () => {
    const a = lesen(), b = lesen({ woche: { titelA: "A Nord" }, app: { katalog: { zeilen: [{ id: "k1", stufe: 2, titel: "neu" }] } } });
    const ae = aenderungenErkennen(a, b);
    expect(ae.map((x) => [x.objekt, x.art])).toEqual([[`engagement:${A}`, "bezeichnung"], ["katalog:k1", "bezeichnung"]]);
    const inv = invalidierung(a, b, ae);
    expect(inv.nurAnzeige).toBe(true);
    expect(inv.neuRechnen).toEqual([]);
  });
  it("une source qui n'est plus lue n'est pas comparée (on ne déduit rien d'une absence)", () => {
    const a = lesen(), b = lesen({ app: { unterkuenfte: null } });
    expect(aenderungenErkennen(a, b)).toEqual([]);
  });
});

describe("16.8 · l'accord (T-A vorAnwendung)", () => {
  const T = berlinMinuten("2026-12-14", "16:00");
  function dossier(alt, extra = []) {
    let d = dossierOeffnen({ mandat: { objekt: `engagement:${A}`, verantwortlich: "Disposition", ziel: "A halten", kostenGrenze: null }, ausgang: ausgangAus(alt, T) });
    d = varianteHinzufuegen(d, { name: "P0" });
    d = waehlen(d, { varianteId: d.varianten[0].id, autor: "Geschäftsführung" }).dossier;
    for (const ph of ["autorisiert", "revalidierung", "in_ausfuehrung"]) d = uebergang(d, ph, { zeit: T + 1 }).dossier;
    d = operationPlanen(d, { schritt: "team-a", modul: "planung", geste: "aufgabe", art: "umkehrbar", ziel: `engagement:${A}` }).dossier;
    d = operationPlanen(d, { schritt: "bett-a", modul: "unterkunft", geste: "aufgabe", art: "umkehrbar", ziel: "haus:H1" }).dossier;
    const ta = d.operationen.find((o) => o.schritt === "team-a");
    d = operationPlanen(d, { schritt: "info-a", modul: "planung", geste: "aufgabe", art: "vorbereitend", ziel: "info", abhaengig: [ta.id] }).dossier;
    for (const s of extra) d = operationPlanen(d, s).dossier;
    return d;
  }
  const op = (d, s) => d.operationen.find((o) => o.schritt === s).id;
  it("rien n'a changé : tout reste valable", () => {
    const a = lesen(), d = dossier(a);
    const p = freigabePruefen(d, a, lesen());
    expect(p.neueFreigabe).toBe(false);
    expect(p.sperre).toBe(null);
    expect(p.gueltig.length).toBe(3);
  });
  it("horaire changé : l'opération sur A et celle qui en dépend tombent ; le lit reste ; la version change", () => {
    const a = lesen(), d = dossier(a);
    const p = freigabePruefen(d, a, lesen({ woche: { uhrA: "21:00-05:00" } }));
    expect(p.neueFreigabe).toBe(true);
    expect(p.ungueltig.map((u) => u.op).sort()).toEqual([op(d, "team-a"), op(d, "info-a")].sort());
    expect(p.gueltig).toEqual([op(d, "bett-a")]);
    expect(p.versionWechsel.map((v) => v.quelle)).toEqual(["Wochenplan"]);
    expect(p.invalidierung.neuRechnen).toEqual([A, B, C].sort());
  });
  it("simple libellé : l'accord tient (preuves et accords maintenus)", () => {
    const a = lesen(), d = dossier(a);
    const p = freigabePruefen(d, a, lesen({ woche: { titelA: "A Nord" } }));
    expect(p.neueFreigabe).toBe(false);
    expect(p.hinweise[0]).toMatch(/Nur die Bezeichnung/);
    expect(p.gueltig.length).toBe(3);
  });
  it("source non relue : rien ne part (« Erst neu lesen »)", () => {
    const a = lesen(), d = dossier(a);
    const p = freigabePruefen(d, a, lesen({ app: { unterkuenfte: null } }));
    expect(p.gueltig).toEqual([]);
    expect(p.sperre).toMatch(/^Quelle nicht gelesen: .*Unterkünfte.*Erst neu lesen\.$/);
  });
  it("correction d'un LN : révision datée, l'accord n'est pas retiré", () => {
    const a = lesen(), d = dossier(a);
    const p = freigabePruefen(d, a, lesen(), { zusaetzlich: [{ objekt: `engagement:${A}`, art: "befund", engagements: [A] }] });
    expect(p.neueFreigabe).toBe(false);
    expect(p.revisionen).toEqual([{ objekt: `engagement:${A}`, text: ZEILEN_168.befund.entscheidung }]);
    expect(p.invalidierung.neuRechnen).toEqual([A]);
  });
  it("concurrence : deux copies de même version ; après la première réservation, la seconde voit le conflit à la source", () => {
    const a = lesen();
    const d1 = dossier(a), d2 = dossierOeffnen({ mandat: { objekt: `engagement:${B}`, verantwortlich: "Disposition" }, ausgang: ausgangAus(a, T + 5) });
    expect(d1.ausgang.versionen).toEqual(d2.ausgang.versionen);
    const p = freigabePruefen(d1, a, lesen(), { belegt: { "haus:H1": "anderes-dossier" } });
    expect(p.konflikt.map((k) => k.objekt)).toEqual(["haus:H1"]);
    expect(p.ungueltig.map((u) => u.op)).toContain(op(d1, "bett-a"));
    expect(p.neueFreigabe).toBe(true);
  });
  it("droit changé : les gestes sont suspendus", () => {
    const a = lesen(), d = dossier(a, [{ schritt: "netz-k1", modul: "netz", geste: "aufgabe", art: "umkehrbar", ziel: "katalog:k1" }]);
    const p = freigabePruefen(d, a, lesen({ app: { katalog: { zeilen: [{ id: "k1", stufe: 4 }] } } }));
    expect(p.ungueltig.map((u) => u.op)).toEqual([op(d, "netz-k1")]);
    expect(p.invalidierung.gesten).toBe("aussetzen");
  });
});
