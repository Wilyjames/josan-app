// PLANSPIEL 1222 · ville-chiffres lots 2 et 3 (V2 6.4, 6.6, 5.2, 5.3) — données INVENTÉES, aucune base, aucun réseau.
import { describe, it, expect } from "vitest";
import { probeStand } from "../../stunde/_probe.js";
import { graphBauen } from "../../dinge/graph.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";
import { indikatoren, vergleichen, messbarkeit, tafel, fensterTage } from "../vergleich.js";
import { warumSchicht, warumDing, weiter, dingVon } from "../warum.js";
import { modellBauen } from "../modell.js";
import { vergleichInnen, tafelInnen, warumSchichtInnen, warumDingInnen } from "../ansicht2.js";

const T = (iso, u) => berlinMinuten(iso, u), JETZT = T("2026-12-22", "11:00");
const frei = Object.fromEntries(["person_regel", "einweisung", "fahrzeug", "fahrt", "unterkunft", "material", "kraftstoff", "system"].map((k) => [k, "frei"]));
const s = (id, datum, x = {}) => ({ id, datum, baustelle: "Musterbaustelle 1", projekt: "p1", stunden: 10, gezaehlt: false, faellig: false, besetzt: true, funktion: "Sipo", zeit: { von: "06:00", bis: "16:30" },
  stufen: { 1: "ja", 2: "ja", 3: "ja", 4: null, 5: null, 6: null, 7: null }, ...x, bedingungen: { ...frei, ...(x.bedingungen || {}) } });
const gez = (id, datum, stufen, x = {}) => s(id, datum, { gezaehlt: true, faellig: true, ...x, stufen: { 1: "ja", 2: "ja", 3: "ja", 4: "offen", 5: "offen", 6: null, 7: null, ...stufen } });
const stand = (schichten) => { const st = probeStand(); return { ...st, gelesenAm: "2026-12-22T10:00:00.000Z", fenster: { montag: "2026-12-21", bis: "2026-12-21", vorschau: false, text: "bis gestern" }, schichten }; };
/** L'exemple du concept : 100 h de plan, 80 h mesurables, 72 h attestées (ici par blocs de 8 h et 4 h). */
const CENT = () => [...Array.from({ length: 9 }, (_, i) => gez(`j${i}`, "2026-12-21", { 4: "ja", 5: "ja" }, { stunden: 8 })), gez("m", "2026-12-21", { 4: "ja" }, { stunden: 8 }), gez("o1", "2026-12-21", {}, { stunden: 10 }), gez("o2", "2026-12-21", {}, { stunden: 10 })];

describe("« Gleicher Umfang » (6.6)", () => {
  it("l'exemple du concept : 72 sur 80 mesurables = 90 %, 80 % du plan mesuré, 20 h sans mesure, 8 h encore ouvertes (pas une perte)", () => {
    const m = messbarkeit(stand(CENT()));
    expect(m).toMatchObject({ belegtVonMessbar: "90 %", messbarAmPlan: "80 %", belegtAmPlan: "72 %", ohneMessung: 20, abgleichOffen: 8 });
    expect(m.text).toContain("noch kein Verlust");
  });
  it("deux fenêtres différentes : la base est dite, le recalcul prend les Schichten communes, le reste porte son motif", () => {
    const st = stand([gez("a", "2026-12-21", { 3: "nein" }), gez("b", "2026-12-21", {}), s("c", "2026-12-23", { bedingungen: { unterkunft: "blockiert" } })]);
    const V = vergleichen(st, "g3", "bed.unterkunft");
    expect(fensterTage(V.a.fenster)).toEqual({ von: "2026-12-21", bis: "2026-12-21" }); expect(fensterTage(V.b.fenster)).toEqual({ von: "2026-12-21", bis: "2026-12-23" });
    expect(V.gleicheBasis).toBe(false); expect(V.gleich).toMatchObject({ anzahl: 2, minuten: 1200, a: 600, b: 1200, titel: "Beides auf denselben 2 Schichten" });
    expect(V.rest).toMatchObject({ nurA: 0, nurB: 600 }); expect(V.rest.gruende.map((x) => [x.key, x.minuten, x.schichten.map((y) => y.id)])).toEqual([["ANDERES_FENSTER", 600, ["c"]]]);
    expect(V.anders.map((x) => x.s.id)).toEqual(["a"]);
    // rien n'est ajusté : commun + reste = la base de chacun
    expect(V.gleich.minuten + V.rest.nurA).toBe(V.a.summe); expect(V.gleich.minuten + V.rest.nurB).toBe(V.b.summe);
  });
  it("source absente : nommée, aucun chiffre ; aucune Schicht commune : dit ; jamais le même indicateur deux fois", () => {
    const st = stand([gez("a", "2026-12-21", {}), s("c", "2026-12-23")]); st.glieder = st.glieder.map((g) => (g.nr === 5 ? { ...g, messung: { ...g.messung, ist: null, nichtGelesen: "Leistungsnachweise" } } : g));
    const V = vergleichen(st, "g3", "g5"); expect(V.gleich).toBeNull(); expect(V.fehlt).toEqual(["Nachgewiesen (Leistungsnachweise)"]);
    const leer = vergleichen(st, "g3", "vor"); expect(leer.gleich.anzahl).toBe(0); expect(vergleichInnen(leer, indikatoren(st), messbarkeit(st), new Set())).toContain("keine einzige Schicht gemeinsam");
    const gleich = vergleichen(st, "g3", "g3"); expect(gleich.b.key).not.toBe("g3");
  });
});

describe("le tableau aux dénominateurs (6.4)", () => {
  it("chaque ligne a son numérateur et son dénominateur ; pas lu n'est jamais 0 ; une pièce pas encore due ne compte pas", () => {
    const st = stand(CENT()), Z = tafel(st, T("2026-12-22", "11:00"), { lnVon: () => null }), z = (k) => Z.find((x) => x.key === k);
    expect(Z.map((x) => x.key)).toEqual(["bedarf", "bestaetigung", "bereitschaft", "nachweis", "verlust", "reserve", "dokumente", "kosten"]);
    expect(z("bestaetigung")).toMatchObject({ zaehler: "100 Std.", nenner: "100 Std.", quote: "100 %" });
    expect(z("dokumente")).toMatchObject({ zaehler: "10 Einheiten", nenner: "12 Einheiten" });
    expect(z("reserve").warum).toBeTruthy(); expect(z("kosten").warum).toBeTruthy(); expect(z("verlust").zaehler).toBe("0 Std.");
    const spaet = tafel(st, T("2026-12-26", "11:00"), { lnVon: (x) => (x.id === "j0" ? { st: "akzeptiert", am: T("2026-12-22", "09:00") } : x.id === "j1" ? { st: "akzeptiert", am: T("2026-12-25", "09:00") } : null) }).find((x) => x.key === "nachweis");
    expect(spaet).toMatchObject({ zaehler: "8 Std.", nenner: "24 Std.", ohneDatum: 7 * 480 });   // j0 à temps, j1 trop tard, m absent ; sept sans date : à part
    const h = tafelInnen(Z); expect(h).toContain("nicht gelesen"); expect(h).not.toMatch(/undefined|NaN|null/);
  });
});

const welt = () => { const bed = Object.fromEntries(Object.keys(frei).map((k) => [k, { zustand: "ok", text: "gut" }]));
  const sch = (id, datum, u0, u1, e, x = {}) => ({ id, baustelle: "Musterbaustelle 1", projekt: "p1", datum, von: T(datum, u0), bis: T(datum, u1), zeit: `${u0}–${u1}`, einsaetze: e.map((i) => ({ id: i, funktion: "Sipo", stunden: 10, stufen: { 2: "ja", 3: "ja" } })), posten: [{ funktion: "Sipo", person: "x1", kandidaten: null }], bedingungen: bed, fahrzeuge: ["f1"], unterkuenfte: [], material: [], ln: null, ...x });
  return { heute: "2026-12-22", gelesen: {}, projekte: [{ id: "p1", name: "Musterprojekt" }], personen: [{ id: "x1", name: "Geheim Person" }], fahrzeuge: [{ id: "f1", name: "M-UE 100", zustand: "ok" }], unterkuenfte: [], material: [], nachweise: [], vorgaenge: null,
    schichten: [sch("k0", "2026-12-21", "06:00", "16:30", ["a"]), sch("k1", "2026-12-23", "06:00", "16:30", ["c", "c2"]), sch("k2", "2026-12-24", "06:00", "16:30", ["d"], { posten: [{ funktion: "Sipo", person: null, kandidaten: [{ person: "x2", art: "sofort", gruende: [] }, { person: "x3", art: "klaeren", gruende: [] }] }] })] }; };

describe("« Warum? » (5.2, 5.3)", () => {
  const G = graphBauen(welt()), st = stand([gez("a", "2026-12-21", { 4: "ja" }), s("c", "2026-12-23"), s("c2", "2026-12-23"), s("d", "2026-12-24", { besetzt: false })]), M = modellBauen({ stand: st, jetzt: JETZT });
  it("du contrat au bilan ; chaque lien a début, fin, source, lecture, vérification, visibilité ; à venir n'est pas « nicht gelesen »", () => {
    const W = warumSchicht(M, G, "c");
    expect(W.stamm.map((x) => x.key)).toEqual(["vertrag", "bedarf", "zusage"]); expect(W.braucht).toHaveLength(10); expect(W.danach.map((x) => x.zustand)).toEqual(["offen", "offen", "offen", "offen"]);
    for (const x of [...W.stamm, ...W.braucht, ...W.danach]) { expect(x.bz).toMatchObject({ bindung: "pflicht" }); expect(Number.isInteger(x.bz.segment.von)).toBe(true); expect(x.bz.quelle).toBeTruthy(); }
    expect(W.braucht.find((x) => x.key === "unterkunft").bz.segment.bis).toBeNull(); expect(W.danach.find((x) => x.key === "g6").bz.sichtbarkeit).toBe("lohn");
    expect(W.braucht.find((x) => x.key === "fahrzeug").dinge).toEqual([{ id: "fahrzeug:f1", name: "M-UE 100", zustand: "ok" }]); expect(W.naechste.map((x) => [x.ding.id, x.wege])).toEqual([["schicht:k2", ["M-UE 100"]]]);
    const h = warumSchichtInnen(W, M, new Set()); expect(h).toContain("Gilt ab"); expect(h).not.toMatch(/Geheim|undefined|NaN/);
  });
  it("poste vide : les remplaçants sont une alternative (un suffit), comptés sans nom ; sans graphe : « nicht gelesen », le chemin reste", () => {
    const W = warumSchicht(M, G, "d"); expect(W.ersatz.text).toBe("1 Person sofort möglich, eine davon genügt"); expect(W.ersatz.bz).toMatchObject({ bindung: "alternativ", gruppe: "ersatz-d" });
    const o = warumSchicht(M, null, "c"); expect(o.ungelesenGraph).toBe(true); expect(o.braucht).toHaveLength(10); expect(warumSchicht(M, G, "weg")).toBeNull();
  });
  it("le véhicule touché : tous ses trajets, ce qui est devant nous une seule fois ; on revient sans boucle", () => {
    const W = warumDing(M, G, "fahrzeug:f1"); expect(W.fahrten.map((x) => [x.ding.id, x.einsatz, x.vorbei])).toEqual([["schicht:k0", "a", true], ["schicht:k1", "c", false], ["schicht:k2", "d", false]]);
    expect(W.vor).toMatchObject({ anzahl: 2, minuten: 1800 }); expect(warumDingInnen(W)).toContain('data-vc-schicht="d"'); expect(dingVon(G, "c2").id).toBe("schicht:k1");
    const p = weiter(weiter(weiter([], { art: "schicht", id: "c" }), { art: "ding", id: "fahrzeug:f1" }), { art: "schicht", id: "c" }); expect(p).toEqual([{ art: "schicht", id: "c" }]);
  });
});
