// PLAN 1222 · DINGE — dans la ville : quels lieux et quels traits s'allument, ce que les fiches reçoivent, ce que la ville garde.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { graphBauen } from "../graph.js";
import { probeWelt, grosseWelt } from "../_probe.js";
import { dingeMerken } from "../halten.js";
import { bauTafel, namenAmHaus, lichtInDerStadt, konflikteInDerStadt, dingeAmOrt } from "../stadtModell.js";
import { StadtWoche, StadtBaustelle, StadtOrt } from "../StadtAnsicht.jsx";
import { dingeInDieStadt } from "../stadt.jsx";
import { einWort, einWortFiche, zahlAmGlied, dingeAmOrt as amOrt } from "../stadtModell.js";
import { schichtZoom } from "../schicht.js";
import { handPosten, handObjekt, ersatzAktion } from "../handObjekt.js";
import { handFuer } from "../../hand/gesten.js";
import { pflichtVon } from "../../hand/_vertrag.js";

const STADT = { wochen: [{ mit: [1, 2, 3].map((n) => ({ id: `bau.${n}`, name: `Musterbaustelle ${n}` })), ohne: [{ id: "bau.4", name: "Musterbaustelle  4" }] }] };
const G = () => graphBauen(probeWelt()), T = bauTafel(STADT);

describe("quels lieux, quels traits", () => {
  it("un nom du plan retrouve sa maison ; un nom inconnu n'en invente pas ; sans nom : la maison « Ohne Baustellenname »", () => {
    expect([T.id("Musterbaustelle 1"), T.id("musterbaustelle 4"), T.id("Woanders"), T.id("—"), bauTafel(null).id("x")]).toEqual(["bau.1", "bau.4", null, "bau.ohne-name", null]);
    expect(namenAmHaus(G(), T, "bau.2")).toEqual(["Musterbaustelle 2"]);
  });
  it("une Schicht : sa maison, ses gares, ses conditions, ses profils ; la cause en rouge ; la dispute relie deux maisons", () => {
    const l = lichtInDerStadt(G(), "schicht:s2", T);
    expect(l.haeuser).toEqual(expect.arrayContaining(["bau.1", "bau.2"])); expect(l.orte).toEqual(expect.arrayContaining(["g2", "g3", "g4", "bed.fahrzeug", "prof.einsatzleiter"]));
    expect(l.linien).toContainEqual({ von: "bed.fahrzeug", nach: "bau.1", zustand: "rot", text: "doppelt verlangt" });
    expect(l.linien.find((x) => x.von.startsWith("bau.") && x.nach.startsWith("bau."))).toMatchObject({ zustand: "rot", text: "2 Dinge doppelt verlangt" });
    expect(l.linien.find((x) => x.von === "bed.system")).toMatchObject({ zustand: "unbekannt" });   // pas lu : gris, jamais vert
    expect(l.linien.at(-1).zustand).toBe("rot"); expect(JSON.stringify(l)).not.toMatch(/Person \d|prof\.lohn/);
  });
  it("une Baustelle et la question « Baustellen » : les disputes seulement, bornées ; 600 Schichten restent rapides", () => {
    expect(lichtInDerStadt(G(), "baustelle:Musterbaustelle 2", T).haeuser).toContain("bau.2"); expect(konflikteInDerStadt(G(), T).linien).toHaveLength(1);
    const g = graphBauen(grosseWelt(600)), t = bauTafel({ wochen: [{ mit: [...new Set(g.welt.schichten.map((s) => s.baustelle))].map((name, i) => ({ id: `bau.${i}`, name })) }] });
    const t0 = performance.now(), k = konflikteInDerStadt(g, t); lichtInDerStadt(g, g.welt.schichten[0].baustelle && `baustelle:${g.welt.schichten[0].baustelle}`, t);
    expect(k.linien.length).toBeLessThanOrEqual(12); expect(k.mehr).toBeGreaterThan(0); expect(performance.now() - t0).toBeLessThan(500);
  });
  it("à un lieu : les Schichten arrêtées là, la plus grave d'abord", () => {
    expect(dingeAmOrt(G(), "g3").map((x) => x.id)).toEqual(["schicht:s4"]); expect(dingeAmOrt(G(), "bed.material")[0]).toMatchObject({ id: "schicht:s3", zustand: "rot" });
    expect(dingeAmOrt(G(), "prof.lnb").every((x) => x.id.startsWith("schicht:"))).toBe(true); expect(dingeAmOrt(G(), "zw.tuerme")).toBe(null);
  });
});

describe("les panneaux", () => {
  const zeigen = (Vue, id, zustand = {}) => { const app = {}; dingeMerken(app, G()); return renderToStaticMarkup(<Vue id={id} stadt={{ app, profil: "chefin", zustand: { zoom: { stufe: "unternehmen", id: null }, wahl: null, sicht: "netz", ...zustand }, tafel: () => T, montag: () => null, stand: () => null, licht() {}, oeffnen() {}, woche() {} }} />).replace(/<[^>]+>/g, " ").replace(/\s+/g, " "); };
  it("la semaine, la Baustelle, la gare", () => {
    expect(zeigen(StadtWoche)).toContain("Die Dinge der Woche"); expect(zeigen(StadtWoche, null, { wahl: "schicht:s2" })).toContain("Auswahl aufheben"); expect(zeigen(StadtWoche, null, { sicht: "abhaengigkeiten" })).toContain("Doppelt verlangt");
    const b = zeigen(StadtBaustelle, "bau.2"); expect(b).toContain("2 Schichten mit 3 Einsätzen · 22,5 Std."); expect(b).toContain("Musterprojekt Süd"); expect(b).not.toContain("Musterbaustelle 1"); expect(zeigen(StadtBaustelle, "bau.99")).toContain("keine Schicht auf dieser Baustelle");
    expect(zeigen(StadtOrt, "g3")).toContain("1 Einsatz (7,5 Std.) offen"); expect(zeigen(StadtOrt, "g1")).toContain("hier wartet keine Schicht");
  });
});

describe("le branchement", () => {
  let F;
  beforeEach(() => {
    vi.stubGlobal("queueMicrotask", () => {});
    F = { PL_WURZEL: { querySelectorAll: () => [] }, PL: { karte: { waehlen: vi.fn(), fokus: vi.fn(), neuZeichnen: vi.fn(() => 7), bauNeu: vi.fn(), svg: () => null }, app: { blatt: (id) => (id === "leer" ? null : { name: id, inhalt: "<p>gestern</p>" }), frage: (f) => (f === "platz" ? null : ["T", "U", "<p>Liste</p>"]) } } };
  });
  afterEach(() => vi.unstubAllGlobals());
  it("la fiche et la question d'hier restent entières ; une place est ajoutée où elle a un sens", () => {
    expect(dingeInDieStadt({}, { fenster: F })).toBe(true); const A = F.PL.app;
    expect(A.blatt("bau.1", "was").inhalt).toMatch(/^<p>gestern<\/p><div class="pl-echt" data-p22-dinge="baustelle"/); expect(A.blatt("g3").inhalt).toContain('data-p22-dinge="ort"');
    for (const id of ["prof.lohn", "zw.tuerme", "bed.gleis"]) expect(A.blatt(id).inhalt).toBe("<p>gestern</p>");
    expect(A.blatt("bau.1", "passiert").inhalt).toBe("<p>gestern</p>"); expect(A.blatt("leer")).toBe(null);
    expect(A.frage("baustellen")[2]).toMatch(/data-p22-dinge="woche".*<p>Liste<\/p>$/); expect(A.frage("wenn")[2]).toBe("<p>Liste</p>"); expect(A.frage("platz")).toBe(null);
  });
  it("un mot par chose : la liste d'hier compte des personnes, elle dit « Einsätze » ; les balises et les nombres ne changent pas", () => {
    expect(einWort('<p title="3 Schichten">6 Baustellen mit Schichten · 58 Schichten · 435 Std. · 1 Schicht nicht bestätigt</p><b>11 Schichten</b><dt>Schichten (geplant)</dt>')).toBe('<p title="3 Schichten">6 Baustellen mit Schichten · 58 Einsätze · 435 Std. · 1 Einsatz nicht bestätigt</p><b>11 Einsätze</b><dt>Einsätze (geplant)</dt>');
    expect(einWort(null)).toBe(""); expect(einWortFiche({ id: "bau.1", name: "2 Schichten Halle", marke: ["offen", "5 Schichten nicht bestätigt"], keine: false })).toEqual({ id: "bau.1", name: "2 Schichten Halle", marke: ["offen", "5 Einsätze nicht bestätigt"], keine: false });
  });
  it("une lecture pendant qu'une fiche est ouverte ne la ferme plus : la fiche est relue au même onglet, la question quand la fiche se ferme", () => {
    const los = []; vi.stubGlobal("queueMicrotask", (f) => los.push(f)); const st = { frage: "baustellen", karte: "bau.1", zeile: null }, frage = vi.fn(), oeffne = vi.fn(); let reiter = "passiert", zu;
    F.PL_WURZEL.querySelector = () => ({ getAttribute: () => reiter }); F.PL.auf = (n, f) => { zu = f; }; F.PL_SEITE = { frage, oeffne, stand: () => st }; dingeInDieStadt({}, { fenster: F }); const P = F.PL_SEITE;
    P.frage("baustellen", true); expect(frage).not.toHaveBeenCalled(); expect(oeffne).toHaveBeenLastCalledWith("bau.1", "passiert");
    reiter = "stellen"; P.frage("baustellen", true); expect(oeffne).toHaveBeenCalledTimes(1);
    zu("bau.2", null); expect(los).toHaveLength(0); st.karte = null; zu(null, null); los.splice(0).forEach((f) => f()); expect(frage).toHaveBeenCalledTimes(1); expect(frage).toHaveBeenCalledWith("baustellen", true);
    zu(null, null); expect(los).toHaveLength(0); st.karte = "g3"; P.frage("wenn", true); P.frage("wenn"); expect(frage).toHaveBeenCalledTimes(3);
  });
  it("à la gare : les heures ARRÊTÉES, au même jour que la gare, puis la suite de la semaine ; jamais les heures entières de l'équipe", () => {
    const e = (id, stufen) => ({ id, person: id, funktion: "100 SI", stunden: 7.5, stufen }), s = (id, datum, einsaetze) => ({ id, baustelle: "Nord", projekt: null, datum, von: null, bis: null, zeit: "07:00–15:00", einsaetze, posten: [], bedingungen: {}, fahrzeuge: [], unterkuenfte: [], material: [], ln: null });
    const w = { von: "2026-12-21", bis: "2026-12-27", heute: "2026-12-22", istBis: "2026-12-21", istText: "bis gestern", gelesen: {}, projekte: [], schichten: [s("a", "2026-12-21", [e("m1", { 2: "ja", 3: "nein" }), e("m2", { 2: "ja", 3: "ja", 4: "ja", 5: "offen" })]), s("b", "2026-12-23", [e("m1", { 2: "ja", 3: "nein" }), e("m2", { 2: "ja", 3: "ja", 4: "offen" }), e("m3", { 2: "nein" })])] };
    const g = graphBauen(w); expect(zahlAmGlied(g, 3)).toMatchObject({ text: "bis gestern", gelesen: true, verloren: { n: 1, stunden: 7.5 }, offen: { n: 0, stunden: 0 }, danach: { n: 1, stunden: 7.5 } });
    expect(zahlAmGlied(g, 4).danach.n).toBe(0); expect(zahlAmGlied(g, 5).offen).toEqual({ n: 1, stunden: 7.5 }); expect(zahlAmGlied(g, 2).danach).toEqual({ n: 1, stunden: 7.5 });
    const u = JSON.parse(JSON.stringify(w)); u.schichten[0].einsaetze[1].stufen[5] = null; expect(zahlAmGlied(graphBauen(u), 5)).toMatchObject({ gelesen: false, offen: { n: 0 } });
    expect(amOrt(g, "g3").map((x) => x.stunden)).toEqual([7.5, 7.5]); delete w.istBis; expect(zahlAmGlied(graphBauen(w), 3)).toMatchObject({ text: null, verloren: { n: 2 }, danach: { n: 0 } });
  });
  it("relue, la ville n'est pas enveloppée deux fois ; pas encore démarrée : rien", () => {
    dingeInDieStadt({}, { fenster: F }); const b = F.PL.app.blatt; expect(dingeInDieStadt({ n: 2 }, { fenster: F })).toBe(true); expect(F.PL.app.blatt).toBe(b);
    expect(F.PL.karte.neuZeichnen()).toBe(7); expect(dingeInDieStadt({}, { fenster: {} })).toBe(false); expect(dingeInDieStadt({}, { fenster: null })).toBe(false);
  });
});

describe("la main (hand/)", () => {
  const welt = () => { const w = probeWelt(); w.schichten[1].einsaetze.forEach((e, i) => Object.assign(e, { person: ["m1", "m2"][i], zelle: { weekTag: "KW52-2026", block: 0, tag: 1, pi: i } })); return w; };
  it("un poste tenu : sa case exacte ; un remplaçant touché : l'action complète, que la main sait lire", () => {
    const g = graphBauen(welt()), e = schichtZoom(g, "schicht:s2").ersatz.find((x) => x.jetzt === "Person 1");
    expect(e.hand).toMatchObject({ typ: "schicht", weekTag: "KW52-2026", block: 0, tag: 1, pi: 0, person: "Person 1", status: "bestaetigt" });
    const a = ersatzAktion(e.hand, e.sofort[0]); expect(a).toMatchObject({ art: "plan.besetzen", werte: { statt: "Person 1", name: "Person 5", maId: "m5", pi: 0 } });
    expect(ersatzAktion({ ...e.hand, abwesend: true }, e.sofort[0])).toMatchObject({ art: "plan.ersatz", werte: { abwesender: "Person 1", ersatz: "Person 5", ersatzMaId: "m5" } });
    for (const f of pflichtVon(a.art)) expect(a.werte[f]).toBeDefined(); expect(handFuer(e.hand).map((x) => x.art)).toContain("plan.ersatz");
  });
  it("un poste vide dont on sait qui est encore inscrit : on remplace cette personne ; un poste vraiment vide : aucun geste", () => {
    const w = welt(); w.schichten[1].posten[0] = { ...w.schichten[1].posten[0], person: null, fehlt: "m1" };
    const g = graphBauen(w), e = schichtZoom(g, "schicht:s2").ersatz.find((x) => x.fehlt); expect(e).toMatchObject({ offen: true, fehlt: "Person 1", hand: { person: "Person 1", pi: 0 } });
    expect([...e.sofort, ...e.klaeren].map((x) => x.person)).not.toContain("m1"); expect(schichtZoom(g, "schicht:s4").ersatz.filter((x) => x.offen).every((x) => x.hand === null)).toBe(true);
  });
  it("jamais un geste deviné : sans case, sans nom lisible, sans vrai id, sans projet", () => {
    const g = graphBauen(probeWelt()); expect(handPosten(g, "schicht:s4", { person: null })).toBe(null); expect(handPosten(g, "schicht:s2", { person: "m1" })).toBe(null);
    const w = welt(); w.personen.forEach((p) => { p.name = null; }); expect(handPosten(graphBauen(w), "schicht:s2", { person: "m1" })).toBe(null); expect(handObjekt(graphBauen(w), "person:m1")).toBe(null);
    const o = probeWelt(); o.projekte[0].ohneProjekt = true; expect(handObjekt(graphBauen(o), "projekt:p1")).toBe(null); expect(ersatzAktion({ weekTag: "x" }, { person: "name:x", name: "x" })).toBe(null);
    for (const id of ["person:m1", "fahrzeug:f1", "unterkunft:u1", "material:a1", "projekt:p2"]) expect(handFuer(handObjekt(g, id)).length).toBeGreaterThan(0);
  });
});
