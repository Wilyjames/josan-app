// ============================================================
//  I.15c (C2-PS-KONZEPT-ENTSCHEIDUNG-2, 22.12.2026) — le contrat dans la ville : la fiche Projekt et le classement de « Wenn? ».
//   ① le poids d'un contrat, à la main ; rien de lu ou rien de saisi → le contrat ne classe rien (le résultat d'avant, à l'identique) ;
//   ② « Wenn? » : à heures égales l'échange protège le contrat le plus engagé ; jamais contre les heures ;
//   ③ SIM-KERN : la même entrée arrive au moteur commun ;
//   ④ la fiche : clé AUS → rien ; qui règle, qui lit ; « nicht gelesen » n'est jamais « nicht hinterlegt » ;
//   ⑤ la main : droit, clé, état déjà posé, retour à l'état d'avant. MONDE INVENTÉ.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { gesamtPruefen } from "../../modules/v2/szenario/gesamt.js";
import { gewichtVon, vertragLeser, schadenVon, schadenText, vertragLesen, vertragWort } from "../../modules/planspiel1215/host/vertragsRang1222.js";
import * as M from "../../modules/planspiel1215/host/wennEinsModell1222.js";
import * as O from "../../modules/planspiel1215/host/wennEinsOptionen1222.js";
import { WennEinsOptionen } from "../../modules/planspiel1215/host/WennEinsOptionen1222.jsx";
import { weltStand, H, P, LESER } from "../../modules/planspiel1215/host/__tests__/_wennEinsWelt.js";
import { rechnen as kernRechnen, EREIGNIS } from "../../modules/planspiel1215/host/plan1222/simkern/index.js";
import { eingangAusApp } from "../../modules/planspiel1215/host/plan1222/simkern/eingang.js";
import { VertragImProjekt, VertragTeil, LoseTeil, vertragTeilAn, zeileFuer } from "../../modules/planspiel1215/host/plan1222/dinge/VertragTeil.jsx";
import { handPlan, handAusfuehren, handZurueck } from "../../modules/planspiel1215/host/plan1222/hand/index.js";
import { falscheWelt } from "../../modules/planspiel1215/host/plan1222/hand/__tests__/_falsch.js";

const K = "planspiel:konzept_auftrag_daten_1222";
beforeEach(() => schalterLeserSetzen(() => ({ "plan.sperre_serveur": "ein" })));   // chacun ne tient que sa fonction, comme au banc de « Wenn? »
afterEach(() => schalterLeserSetzen(null));
const zeile = (id, ort, art, prio) => ({ projekt_kv_id: id, pnr: "", los_nrn: [], anrs: [], baustellen: [ort], auftragsart: art, vertragsprioritaet: prio });

describe("① le poids", () => {
  it("l'Art d'abord, puis la priorité ; « nicht hinterlegt » pèse comme une commande sans priorité", () => {
    const g = (a, p) => gewichtVon(zeile("x", "x", a, p)).gewicht;
    expect([g("hypothese", 1), g("angefragt", null), g("angefragt", 2), g("rahmen", null), g(null, null), g("fest", 5), g("fest", 1)]).toEqual([99, 100, 198, 200, 200, 295, 299]);
    expect(gewichtVon({ auftragsart: "x", vertragsprioritaet: 0 })).toEqual({ art: null, prioritaet: null, gewicht: 200 }); expect(vertragWort(gewichtVon(null))).toBe("nicht hinterlegt");
  });
  it("non lu, ou aucune valeur saisie → aucun classement ; deux projets possibles → le plus engagé", () => {
    expect(vertragLeser(null)).toBe(null); expect(vertragLeser({ gelesen: false, zeilen: [zeile("a", "Ost", "fest", 1)] })).toBe(null); expect(vertragLeser({ gelesen: true, zeilen: [zeile("a", "Ost", null, null)], weeks: [] })).toBe(null);
    const l = vertragLeser({ gelesen: true, zeilen: [zeile("a", "Ost", "hypothese", null), zeile("b", "ost", "fest", 2)], weeks: [] });
    expect(l("KW51-2026|2|1", "Ost")).toEqual({ art: "fest", prioritaet: 2, gewicht: 298 }); expect(l("KW51-2026|0|1", "Nord").gewicht).toBe(200);
    const s = schadenVon([{ id: "a", wo: "Nord", minuten: 60 }, { id: "b", wo: "Ost", minuten: 480 }, { id: "c", wo: "Ost", minuten: 0 }], l);
    expect(s.wert).toBe(480 * 298 + 60 * 200); expect(schadenText(s)).toBe("8 Std. feste Bestellung, Priorität 2 · 1 Std. nicht hinterlegt");
  });
  it("la lecture : clé AUS → null, rien demandé ; refus et panne → gelesen: false", async () => {
    let n = 0; const lesen = async () => { n += 1; return { gelesen: true, zeilen: [] }; };
    expect(await vertragLesen([], { an: () => false, lesen })).toBe(null); expect(n).toBe(0);
    expect((await vertragLesen([], { an: () => true, lesen })).gelesen).toBe(true); expect((await vertragLesen([], { an: () => true, lesen: async () => { throw new Error("x"); } })).gelesen).toBe(false);
  });
});

/** Une 4e SI, seule sur « Hafen » (1 poste, la même nuit que « Ost ») : prendre l'une ou l'autre coûte 8 Std. */
function gleichSchwer() {
  const s = weltStand(), ost = s.week.blocks[2], neu = structuredClone(ost);
  neu.titles = neu.titles.map((t) => (t ? "Hafen" : "")); neu.pers[0].perDay[1] = { gemeldet: "SI4", maId: "p04", funktion: "SIPO" }; s.week.blocks.push(neu);
  s.sd.mitarbeiter.push({ id: "p04", name: "Emil SI-4", kuerzel: "K-SI4", gesperrteFunktionen: ["150"] }); s.verf.p04 = { ...s.verf[P.SI3] }; s.qualis.push({ maId: "p04", name: "Prüfungsschein SIPO", ablauf: "2027-06-30" });
  return s;
}
const spiel = async (zeilen) => {
  const stand = gleichSchwer(), b = M.basisLesen(stand, { heute: H, profil: "chefin", leser: LESER }), E = [M.ereignis("person", P.SI3)], x0 = M.durchspielen(b, E);
  const x = await O.optionenRechnen(b, E, x0, { rechnen: async (w) => gesamtPruefen(w), vertrag: zeilen && { gelesen: true, zeilen, weeks: stand.weeks } });
  return { b, E, x0, x, je: Object.fromEntries(x.optionen.map((o) => [o.id, o])), empf: (x.optionen.find((o) => o.empfohlen) || {}).id };
};

describe("② « Wenn? » : Detlef (Ost) fällt aus, Emil (Hafen) könnte wechseln : 8 Std. contre 8 Std.", () => {
  it("sans contrat : aucun échange (il ne gagne rien), le classement d'avant", async () => {
    const a = await spiel(null); expect(a.je.tausch).toBeUndefined(); expect(a.x.vertrag).toBe(null); expect(a.je.ersatz.k.verlust).toBe(480);
    const leer = await spiel([zeile("a", "Ost", null, null)]); expect(leer.x.vertrag).toBe("leer"); expect(leer.x.optionen.map((o) => [o.id, o.empfohlen])).toEqual(a.x.optionen.map((o) => [o.id, o.empfohlen]));
  });
  it("Ost Priorität 1, Hafen Priorität 3 : l'échange apparaît et il est recommandé ; ce qui reste ungedeckt est nommé", async () => {
    const { x, je, empf } = await spiel([zeile("a", "Ost", "fest", 1), zeile("b", "Hafen", "fest", 3)]);
    expect(x.vertrag).toBe("gelesen"); expect(empf).toBe("tausch"); expect(je.tausch.k.verlust).toBe(je.ersatz.k.verlust);
    expect(schadenText(je.ersatz.vertrag)).toBe("8 Std. feste Bestellung, Priorität 1"); expect(schadenText(je.tausch.vertrag)).toBe("8 Std. feste Bestellung, Priorität 3");
  });
  it("l'inverse, ou Ost seulement Hypothese : le plan reste", async () => {
    for (const z of [[zeile("a", "Ost", "fest", 3), zeile("b", "Hafen", "fest", 1)], [zeile("a", "Ost", "hypothese", 1)]]) { const { je, empf } = await spiel(z); expect(je.tausch).toBeUndefined(); expect(empf).toBe("ersatz"); }
  });
  it("jamais contre les heures : un échange qui perd plus d'heures n'est pas proposé, même pour la priorité 1", async () => {
    const { x } = await spiel([zeile("a", "Ost", "fest", 1), zeile("b", "Hafen", "fest", 1), zeile("c", "Nord", "hypothese", null)]);
    const min = Math.min(...x.optionen.map((o) => o.k.verlust)); expect(x.optionen.find((o) => o.empfohlen).k.verlust).toBe(min);
  });
  it("l'écran : la carte dit ce qui reste ungedeckt, la règle dit pourquoi ; non lu → il le dit ; sans la clé, pas un mot de plus", async () => {
    const zeigen = (y) => r(h(WennEinsOptionen, { b: y.b, ereignisse: y.E, r: y.x0, namen: new Map(y.E.map((e) => [e.id, M.ereignisText(y.b, e)])), rechnen: async (w) => gesamtPruefen(w), Zeile: () => null, start: y.x }));
    const y = await spiel([zeile("a", "Ost", "fest", 1), zeile("b", "Hafen", "fest", 3)]), an = zeigen(y);
    expect(an).toContain("Ungedeckt: 8 Std. feste Bestellung, Priorität 1"); expect(an).toContain("schützt der Zwilling den wichtigeren Vertrag"); expect(an).not.toMatch(/null|undefined/);
    const aus = zeigen(await spiel(null)); expect(aus).not.toMatch(/Vertrag|data-wo-vertrag/);
    expect(zeigen({ ...y, x: { ...y.x, vertrag: "nicht_gelesen" } })).toContain("Vertragspriorität: nicht gelesen"); expect(zeigen({ ...y, x: { ...y.x, vertrag: "leer" } })).toContain("bei keinem Projekt hinterlegt");
  });
});

describe("③ SIM-KERN", () => {
  it("Detlef et Emil malades, une seule remplaçante libre : elle va d'abord au contrat le plus engagé, dans les deux sens", () => {
    const stand = gleichSchwer(); stand.sd.mitarbeiter.push({ id: "p05", name: "Fritzi SI-5", kuerzel: "K-SI5", gesperrteFunktionen: ["150"] }); stand.verf.p05 = { ...stand.verf[P.SI3] }; stand.qualis.push({ maId: "p05", name: "Prüfungsschein SIPO", ablauf: "2027-06-30" });
    const E = [{ id: "e1", art: EREIGNIS.krank, personId: P.SI3, von: "2026-12-15", bis: "2026-12-15" }, { id: "e2", art: EREIGNIS.krank, personId: "p04", von: "2026-12-15", bis: "2026-12-15" }], jetzt = Date.parse("2026-12-15T06:00:00Z");
    const wo = (zeilen) => { const x = kernRechnen(eingangAusApp({ stand, jetzt, vertrag: zeilen && { gelesen: true, zeilen, weeks: stand.weeks } }), E); expect(x.gelesen, x.grund).toBe(true); expect(x.optionen[0].minutenGerettet).toBe(480); return x.optionen[0].woche.filter((s) => ["Ost", "Hafen"].includes(s.baustelle) && s.minutenOffen === 0).map((s) => s.baustelle); };
    expect(wo([zeile("a", "Ost", "fest", 1), zeile("b", "Hafen", "fest", 3)])).toEqual(["Ost"]); expect(wo([zeile("a", "Ost", "fest", 3), zeile("b", "Hafen", "fest", 1)])).toEqual(["Hafen"]); expect(wo(null)).toHaveLength(1);
  });
  it("l'entrée porte le contrat ; absent → null", () => { const v = { gelesen: true, zeilen: [], weeks: [] }; expect(eingangAusApp({ stand: null, jetzt: 0, vertrag: v }).vertrag).toBe(v); expect(eingangAusApp({ stand: null, jetzt: 0 }).vertrag).toBe(null); });
});

describe("④ la fiche Projekt", () => {
  const projekt = { id: "p1" };
  it("clé AUS → rien ; AN : le contrat pour tous, les Lose pour la Geschäftsführung seulement ; sans projet, il le dit", () => {
    for (const o of [{}, { [K]: "aus" }, { [K]: "AN" }]) { schalterLeserSetzen(() => o); expect(vertragTeilAn()).toBe(false); expect(r(h(VertragImProjekt, { projekt, profil: "chefin" }))).toBe(""); }
    schalterLeserSetzen(() => ({ [K]: "an" }));
    expect(r(h(VertragImProjekt, { projekt, profil: "chefin" }))).toMatch(/Vertrag.*Stand der Lose/); expect(r(h(VertragImProjekt, { projekt, profil: "teamleiter" }))).not.toContain("Lose");
    expect(r(h(VertragImProjekt, { projekt: { id: "baustelle:x", ohneProjekt: true }, profil: "teamleiter" }))).toContain("ohne Projekt kein Vertrag");
  });
  it("un profil sans les projets : la Baustelle mène au projet, seulement s'il n'y en a qu'un", () => {
    const l = [zeile("a", "Ost", "fest", 1), zeile("b", "Hafen", null, null), zeile("c", "Hafen", null, null)];
    expect(zeileFuer(l, "a").projekt_kv_id).toBe("a"); expect(zeileFuer(l, "baustelle:Ost").projekt_kv_id).toBe("a"); for (const x of ["baustelle:Hafen", "baustelle:Nord", "x"]) expect(zeileFuer(l, x)).toBe(null); expect(zeileFuer(null, "a")).toBe(null);
  });
  it("avant la lecture : « wird gelesen », jamais « nicht hinterlegt »", () => { for (const t of [r(h(VertragTeil, { projektId: "p1", profil: "chefin", lesen: async () => null })), r(h(LoseTeil, { lesen: async () => null }))]) { expect(t).toContain("wird gelesen"); expect(t).not.toContain("nicht hinterlegt"); } });
});

describe("⑤ la main", () => {
  const A = (feld, wert) => [{ art: "projekt.auftrag", werte: { projektId: "p1", feld, wert } }], L = (stand) => [{ art: "los.stand", werte: { los: "L1", stand } }];
  it("Priorität 2 → 1 puis retour ; l'Art n'est pas touchée ; vider est un geste permis", async () => {
    const w = falscheWelt({ vertrag: { art: "fest", prioritaet: 2 } }), p = await handPlan(A("prioritaet", "1"), { porten: w.p }); expect(p.schritte[0].satz).toContain("prioritaet 2 → prioritaet 1");
    const e = await handAusfuehren(p, { ja: true, porten: w.p }); expect(e.stand).toBe("ganz"); expect(w.welt.vertrag).toEqual({ art: "fest", prioritaet: 1 });
    await handZurueck(e, { porten: w.p }); expect(w.welt.vertrag).toEqual({ art: "fest", prioritaet: 2 });
    await handAusfuehren(await handPlan(A("art", ""), { porten: w.p }), { ja: true, porten: w.p }); expect(w.welt.vertrag).toEqual({ art: null, prioritaet: 2 });
  });
  it("clé AUS, sans droit, déjà posé, projet inconnu : rien ne part", async () => {
    const stand = async (mehr, a) => { const w = falscheWelt(mehr), p = await handPlan(a, { porten: w.p }); await handAusfuehren(p, { ja: true, porten: w.p }); expect(w.namen()).toEqual([]); return p.schritte[0].stand; };
    expect(await stand({ vertragAn: false }, A("art", "fest"))).toBe("gesperrt"); expect(await stand({ drole: "teamleiter" }, A("art", "fest"))).toBe("ohne_recht"); expect(await stand({ vertrag: { art: "fest", prioritaet: null } }, A("art", "fest"))).toBe("gesperrt");
    expect(await stand({}, [{ art: "projekt.auftrag", werte: { projektId: "weg", feld: "art", wert: "fest" } }])).toBe("gesperrt"); expect(await stand({ drole: "teamleiter" }, L("offen"))).toBe("ohne_recht"); expect(await stand({ vertragAn: false }, L("offen"))).toBe("gesperrt");
  });
  it("Stand d'un Los : le Nachweis reste, et le retour rend l'un et l'autre", async () => {
    const alt = { stand: "in_arbeit", nachweis: "Prüfliste 3" }, w = falscheWelt({ lose: { L1: alt } }), e = await handAusfuehren(await handPlan(L("geliefert"), { porten: w.p }), { ja: true, porten: w.p });
    expect(w.welt.lose.L1).toEqual({ stand: "geliefert", nachweis: "Prüfliste 3" }); await handZurueck(e, { porten: w.p }); expect(w.welt.lose.L1).toEqual(alt);
    const x = await handAusfuehren(await handPlan(L(""), { porten: w.p }), { ja: true, porten: w.p }); expect(w.welt.lose).toEqual({}); await handZurueck(x, { porten: w.p }); expect(w.welt.lose.L1).toEqual(alt);
  });
});
