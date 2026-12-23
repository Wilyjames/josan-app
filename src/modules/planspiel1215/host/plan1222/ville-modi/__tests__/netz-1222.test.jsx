// AU-3.9 (Was hängt woran?), 10.7 (échec partiel), 10.1 (Wochenplan → ville → Wochenplan). Données inventées.
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schichtZu, netzBild, teilEntscheidungen, teilDossiers } from "../netz.js";
import { Teilweise } from "../Modi.jsx";
import { graphBauen, anleuchten } from "../../dinge/graph.js";
import { lichtInDerStadt } from "../../dinge/stadtModell.js";
import { ZUSTAND } from "../../dinge/_form.js";
import { STAND, ART } from "../../hand/_vertrag.js";
import { HANDGRIFFE } from "../../hand/katalog.js";
import { TAGEBUCH_AKTIONEN } from "../../hand/tagebuch.js";
import { planZielDa, planZielNehmen } from "../../profile/planZiel.js";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { planFallDa, inDieStadt, stadtFallDa, stadtFallVergessen, herkunft, zurueckZumPlan } from "../fallZiel.js";

const d = { id: "x", baustelle: "Probeheim", iso: "2026-12-24", plage: "07:00–15:00", beginn: 100 };
const bed = (z) => ({ zustand: z, text: "" });
const graph = graphBauen({ projekte: [{ id: "p1", name: "Projekt Probe", lv: [{ nr: "01", text: "Sicherung", codes: ["100"] }] }], personen: [{ id: "m1", name: "Person A" }], nachweise: [{ id: "n1", person: "m1", name: "Schein", zustand: "ok" }], vorgaenge: null,
  schichten: [{ id: "s1", baustelle: "Probeheim", projekt: "p1", datum: "2026-12-24", von: 100, zeit: "07:00–15:00", posten: [{ funktion: "100 SI", person: "m1" }], einsaetze: [], bedingungen: { material: bed("offen"), unterkunft: bed("ohne") } }, { id: "s2", baustelle: "Probeheim", projekt: "p1", datum: "2026-12-24", von: 900, zeit: "22:00–06:00", posten: [], einsaetze: [], bedingungen: {} }] });

describe("Was hängt woran?", () => {
  it("le bon service, et tout ce qui tient à lui : Baustelle, contrat, personne, preuve, conditions, profils", () => {
    expect(schichtZu(graph, d)).toBe("schicht:s1"); expect(schichtZu(graph, { ...d, beginn: null, plage: "22:00–06:00" })).toBe("schicht:s2"); expect(schichtZu(graph, { ...d, iso: "2026-12-25" })).toBe(null);
    const n = netzBild(graph, d, { D: { anleuchten, lichtInDerStadt, ZUSTAND }, namen: { material: "Materialwirtschaft" }, tafel: { id: () => "bau.1" } }), g = Object.fromEntries(n.gruppen.map((x) => [x.wort, x]));
    expect(g["Position im Vertrag"].zeilen[0].text).toBe("01 Sicherung"); expect(g.Personen.zeilen[0].text).toBe("Person A"); expect(g["Nachweise der Personen"].zeilen[0].text).toBe("Schein");
    expect(g.Bedingungen.zeilen.find((x) => x.ort === "bed.material").wort).toBe("offen"); expect(g.Bedingungen.zeilen.some((x) => x.ort === "bed.unterkunft")).toBe(false);
    expect(g["Abläufe"].satz).toMatch(/nicht gelesen/); expect(n.orte).toContain("bs.B"); expect(n.linien.length).toBeGreaterThan(0); expect(JSON.stringify(n)).not.toMatch(/prof\.lohn|"g6"/); expect(n.linien.every((x) => !/^bau\./.test(x.von + x.nach))).toBe(true);
  });
});
describe("nur zum Teil erledigt", () => {
  const e = (id, o = {}) => ({ id, ts: "2026-12-22T09:00:00Z", aktion: "szenario_uebernommen", nachher: "teilweise", ref: `r${id}`, details: { titel: "Ersatz stellen", schritte: [{ art: ART.besetzen, stand: STAND.erledigt }, { art: ART.besetzen, stand: STAND.fehler }, { art: ART.besetzen, stand: STAND.wartet }] }, ...o });
  const lesen = (l) => teilEntscheidungen(l, { STAND, HANDGRIFFE, AKTIONEN: TAGEBUCH_AKTIONEN });
  it("décisions : fait, pas réussi avec sa raison, en attente ; entières ou reprises : absentes ; pas lu : null", () => {
    const l = lesen([e(1), e(2, { nachher: "ganz" }), e(3), e(4, { aktion: "szenario_zurueckgenommen", nachher: "zurueck", ref: "r3" })]); expect(l).toHaveLength(1);
    expect([l[0].fertig.length, l[0].haengt.length, l[0].offen.length]).toEqual([1, 1, 1]); expect(l[0].haengt[0].grund).toBe("hat nicht geklappt"); expect(l[0].offen[0].grund).toBe("wartet auf Antwort"); expect(lesen(null)).toBe(null);
  });
  it("dossiers : seulement ceux où une part est faite et une autre arrêtée ; la reprise mène au bâtiment du responsable", () => {
    const D = { a: { id: "a", name: "Ablauf A", fertig: 1, raeume: [{ titel: "eins", stand: "erledigt", profil: "material" }, { titel: "zwei", stand: "hakt", profil: "fuhrpark", grund: "kein Wagen" }, { titel: "drei", stand: "wartet" }] }, b: { id: "b", name: "B", fertig: 1, raeume: [{ stand: "erledigt" }, { stand: "offen" }] } };
    const l = teilDossiers(["a", "b"], { dossierBauen: (k) => D[k], namen: { fuhrpark: "Fuhrpark" } }); expect(l).toHaveLength(1); expect(l[0].ort).toBe("prof.fuhrpark"); expect(l[0].haengt[0]).toEqual({ text: "zwei · Fuhrpark", grund: "kein Wagen" }); expect(teilDossiers(null, {})).toBe(null);
  });
  it("à l'écran : non lu est dit, jamais un zéro", () => {
    expect(renderToStaticMarkup(<Teilweise r={{ entscheidungen: null, dossiers: null }} z={{}} t={{}} />)).toMatch(/Entscheidungen und Abläufe: nicht gelesen/); expect(renderToStaticMarkup(<Teilweise r={{ entscheidungen: null, dossiers: null }} z={{}} t={{}} />)).not.toMatch(/· 0/);
    const h = renderToStaticMarkup(<Teilweise r={{ entscheidungen: lesen([e(1)]), dossiers: [] }} z={{ teil: "e:1" }} t={{}} />); expect(h).toMatch(/1 erledigt · 1 nicht gelungen · 1 offen/); expect(h).toMatch(/Nicht gelungen · 1/);
  });
});
describe("Wochenplan → Stadt → Wochenplan", () => {
  const fenster = (start) => { const f = { location: new URL(`https://x${start}`), PopStateEvent: class {}, dispatchEvent: vi.fn() }; const setzen = (_s, _t, a) => { f.location = new URL(a, f.location); }; f.history = { state: null, pushState: setzen, replaceState: setzen }; return f; };
  const karte = (o) => schalterLeserSetzen(() => o);
  afterEach(() => schalterLeserSetzen(null));
  it("l'adresse porte le cas ; le retour rend la même semaine et le même cas ; clé AUS : rien, même avec les modes allumés", () => {
    karte({ "planspiel:ville_modi_1222": "an", "planspiel:ville_modi_netz_1223": "an" }); const f = fenster("/plan/kw52-2026"); expect(inDieStadt("L|1", f)).toBe(true);
    expect(f.location.pathname).toBe("/mein_zwilling"); expect(stadtFallDa(f)).toBe(true); expect(planZielDa()).toBe(false); vi.stubGlobal("window", f); expect(planZielDa()).toBe(true); expect(planZielNehmen()).toBe(null); vi.unstubAllGlobals(); expect(herkunft().link).toBe("L|1"); stadtFallVergessen(f); expect(f.location.search).toBe("");
    expect(zurueckZumPlan(f)).toBe(true); expect(f.location.pathname + f.location.search).toBe("/plan/kw52-2026?v2fall=L%7C1"); expect(planFallDa(f)).toBe(true); expect(herkunft()).toBe(null); expect(f.dispatchEvent).toHaveBeenCalledTimes(2); expect(zurueckZumPlan(f)).toBe(false);
    karte({ "planspiel:ville_modi_1222": "an" }); expect(planFallDa(f)).toBe(false); expect(stadtFallDa(fenster("/mein_zwilling?v2fall=x&stadt=1"))).toBe(false); karte({}); expect(stadtFallDa(fenster("/mein_zwilling?v2fall=x&stadt=1"))).toBe(false);
  });
});
