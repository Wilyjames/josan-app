// ============================================================
//  PLANSPIEL · WIRTSCHAFT P1 (compte 4, 22.12.2026 ; AU-6.7, AU-8.0) — valeurs calculées À LA MAIN sur _wennEinsWelt.js, prix INVENTÉS.
//  Règle inventée : 0,30 €/km ; Carla SA-3 habite à 50 km, Dora SA-4 à 500 km (≥ 400 : une nuit). Nuit connue : 70 €.
//   Carla → Süd : 1 aller-retour = 100 km = 30 €. Dora → Süd : 1000 km = 300 €, + 1 nuit 70 € = 370 €. Les deux couvrent 8 Std.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { gesamtPruefen } from "../../../../../v2/szenario/gesamt.js";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import * as M from "../../../wennEinsModell1222.js";
import * as O from "../../../wennEinsOptionen1222.js";
import { WennEinsOptionen } from "../../../WennEinsOptionen1222.jsx";
import { weltStand, H, P, LESER } from "../../../__tests__/_wennEinsWelt.js";
import { bildProbe } from "../../../__tests__/_wirtschaftSzene1222.js";
import * as K from "../mehrkosten.js";
import * as Ansicht from "../Mehrkosten.jsx";
import * as Geld from "../geld.js";
import { leistungVon, budgetMit } from "../leistung.js";
import { preiseLesen } from "../preise.js";
import { standardSatz, fahrtMitStandard } from "../../../../../standardwerte/katalog.js";

const W = { ...Geld, ...Ansicht };
const flach = (s) => String(s).replace(/[\u00a0\u202f]/g, " ");
const REGELN = { fahrtRegel: "km_satz", kmSatzEuro: 0.3, kandidatAbKm: 400 };
const KM = { [P.SA3]: 50, p14: 500, [P.SA2]: 20 };
const preise = (o = {}) => ({ regeln: REGELN, km: (rid) => (KM[rid] ? { km: KM[rid], quelle: "gemessene Strecke" } : null), nacht: () => ({ betrag: 70, quelle: "zuletzt bezahlt" }), projekte: [], kataloge: {}, lvDaten: null, fehlt: [], ...o });
/** Dora libre ; Süd sans maison : personne n'est logé sur place. */
const welt = () => { const s = weltStand(); s.unterkuenfte = []; s.sd.mitarbeiter.push({ id: "p14", name: "Dora SA-4", kuerzel: "K-SA4", gesperrteFunktionen: ["100"] }); s.verf.p14 = { ...s.verf[P.SA3] }; s.qualis.push({ maId: "p14", name: "Prüfungsschein SAKRA", ablauf: "2027-06-30" }); return s; };
const person = (k) => M.ereignis("person", P[k]);
const spiel = async (E, stand = welt(), leser = LESER) => { const b = M.basisLesen(stand, { heute: H, profil: "chefin", leser }), r = M.durchspielen(b, E), x = await O.optionenRechnen(b, E, r, { rechnen: async (w) => gesamtPruefen(w) }); return { b, r, x, E }; };
const mit = (x, wer) => x.optionen.find((o) => o.wer === wer);

beforeEach(() => schalterLeserSetzen(() => ({ "plan.sperre_serveur": "ein" })));
afterEach(() => schalterLeserSetzen(null));

describe("① l'épreuve : mêmes heures, l'une avec trajet et logement", () => {
  it("30 € contre 370 €, chaque montant avec son calcul ; la moins chère est recommandée, quel que soit l'ordre", async () => {
    const { b, x } = await spiel([person("SA2")]), c = mit(x, "Carla SA-3"), d = mit(x, "Dora SA-4");
    expect(c.k.bestaetigen).toBe(480); expect(d.k.bestaetigen).toBe(480);
    const kc = K.optionKosten(b, c.r, preise()), kd = K.optionKosten(b, d.r, preise());
    expect([kc.summe, kd.summe]).toEqual([30, 370]);
    expect(kd.posten.map((p) => [p.art, p.betrag])).toEqual([["fahrt", 300], ["unterkunft", 70]]); expect(kd.posten[0].formel).toMatch(/^1 Hin- und Rückfahrt: /);
    for (const l of [x.optionen, [...x.optionen].reverse()]) { const w = W.bewerten(b, l, { preise: preise() }, {}); expect(w.optionen.filter((o) => o.empfohlen).map((o) => o.wer)).toEqual(["Carla SA-3"]); const i = w.optionen.findIndex((o) => o.empfohlen); expect(w.grund).toBe(`Bei gleichen Stunden ist ${"ABC"[i]} (Carla SA-3) empfohlen, weil dort die Mehrkosten am niedrigsten sind.`); }
  });
  it("les prix inversés inversent la recommandation : c'est bien le coût qui décide", async () => {
    const { b, x } = await spiel([person("SA2")]), p = preise({ km: (rid) => ({ km: rid === "p14" ? 10 : 90, quelle: "gemessene Strecke" }) });
    expect(W.bewerten(b, x.optionen, { preise: p }, {}).optionen.find((o) => o.empfohlen).wer).toBe("Dora SA-4");
  });
});

describe("② un tarif masqué : ni gratuit, ni le meilleur", () => {
  it("prix de la nuit inconnu → « ab 300 € », poste nommé, summe null ; et jamais recommandé même si le reste est moins cher", async () => {
    const { b, x } = await spiel([person("SA2")]), p = preise({ nacht: () => null, km: (rid) => ({ km: rid === "p14" ? 500 : 390, quelle: "x" }) });
    const k = K.optionKosten(b, mit(x, "Dora SA-4").r, p);
    expect(k).toMatchObject({ summe: null, vollstaendig: false, bekannt: 300, fehlt: ["Preis der Unterkunft (1 Nacht)"], eingaben: ["nacht"] });
    expect(flach(K.kostenWort(k).zahl)).toBe("ab 300,00 €"); expect(K.kostenWort(k).text).toBe("Mehrkosten unvollständig. Es fehlt: Preis der Unterkunft (1 Nacht)");
    const billig = preise({ nacht: () => null, regeln: { ...REGELN, kandidatAbKm: 5 }, km: (rid) => ({ km: rid === "p14" ? 5 : 4, quelle: "x" }) });
    const w = W.bewerten(b, x.optionen, { preise: billig }, {}); expect(w.optionen.find((o) => o.empfohlen).wer).toBe("Carla SA-3");
    // la somme connue de Dora est plus basse, mais un prix manque : elle ne passe pas devant
    const w2 = W.bewerten(b, x.optionen, { preise: preise({ nacht: () => null, regeln: { ...REGELN, kandidatAbKm: 400 }, km: (rid) => ({ km: rid === "p14" ? 400 : 399, quelle: "x" }) }) }, {});
    expect(w2.optionen.find((o) => o.empfohlen).wer).toBe("Carla SA-3"); expect(w2.grund).toContain("nicht verglichen: dort fehlt ein Betrag");
  });
  it("distance inconnue : trajet inconnu ET nuit peut-être nécessaire ; règle vide : son nom ; rien de connu = « unbekannt », jamais 0", async () => {
    const { b, x } = await spiel([person("SA2")]), r = mit(x, "Carla SA-3").r;
    const k = K.optionKosten(b, r, preise({ km: () => null })); expect(k.fehlt).toEqual(["Strecke", "Übernachtung nötig?"]); expect(K.kostenWort(k).zahl).toBe("unbekannt");
    expect(K.optionKosten(b, r, preise({ regeln: { ...REGELN, kmSatzEuro: null } })).fehlt).toEqual(["Kilometersatz"]); expect(K.optionKosten(b, r, preise({ regeln: null })).summe).toBe(null);
    const alle = W.bewerten(b, x.optionen, { preise: preise({ km: () => null }) }, {}); expect(alle.optionen.find((o) => o.empfohlen).id).toBe(x.optionen.find((o) => o.empfohlen).id); expect(alle.grund).toContain("nicht verglichen");
  });
  it("une hypothèse saisie complète la somme et se dit comme telle ; « 0 », « abc » et le vide ne sont pas des prix", async () => {
    const { b, x } = await spiel([person("SA2")]), r = mit(x, "Dora SA-4").r, p = preise({ nacht: () => null });
    const k = K.optionKosten(b, r, p, { nacht: "82,50" }); expect(k).toMatchObject({ summe: 382.5, annahme: true }); expect(K.optionKosten(b, r, p, { nacht: "82.5" }).summe).toBe(382.5);   /* P1 23.12 : « 82.5 » se lisait 825 */ expect(K.kostenWort(k).text).toContain("deiner Annahme");
    for (const v of ["0", "abc", "", "-5"]) expect(K.optionKosten(b, r, p, { nacht: v }).summe).toBe(null);
    expect(K.optionKosten(b, r, preise(), { nacht: "1", km: "1" }).summe).toBe(370);   // une hypothèse ne remplace jamais un prix connu
  });
  it("renfort extérieur : prix inconnu, nommé ; 8 Std. × 40 € supposés = 320 € ; jamais un trajet inventé pour lui", async () => {
    const { b, x } = await spiel([person("SI1")]), r = x.optionen.find((o) => o.id === "verstaerkung").r;
    const k = K.optionKosten(b, r, preise()); expect(k.posten.map((p) => p.art)).toEqual(["verstaerkung"]); expect(k.fehlt[0]).toContain("Preis der Verstärkung");
    expect(K.optionKosten(b, r, preise(), { verstaerkung: "40" }).summe).toBe(320);
  });
});

describe("③ logement : la maison du chantier", () => {
  it("Britta (logée à Süd) tombe malade, Carla la remplace : le lit manque → la nuit est comptée, une seule fois par nuit", async () => {
    const { b, x } = await spiel([person("SA2")], weltStand()), k = K.optionKosten(b, x.optionen[0].r, preise()), n = k.posten.filter((p) => p.art === "unterkunft");
    expect(n.length).toBeLessThanOrEqual(1); expect(new Set(k.posten.map((p) => p.id)).size).toBe(k.posten.length); expect(k.posten.some((p) => p.id.startsWith("bett") || p.id.startsWith("haus"))).toBe(true);
  });
  it("chaque personne d'un poste est quelqu'un que l'écran nomme comme Ersatz, ou quelqu'un du plan ; Britta échangée : le lit perdu est compté pour Carla seule", async () => {
    const s = weltStand(); s.sd.mitarbeiter.find((m) => m.id === P.SA2).gesperrteFunktionen = []; s.qualis.push({ maId: P.SA2, name: "Prüfungsschein SIPO", ablauf: "2027-06-30" });
    const { b, x } = await spiel([person("SI1")], s), t = x.optionen.find((o) => o.id === "tausch"), k = K.optionKosten(b, t.r, preise());
    expect(new Set(k.posten.filter((p) => p.art !== "frei").map((p) => p.was.replace(/^(Fahrt|Unterkunft) | → .*$/g, "")))).toEqual(new Set(["Britta SA-2", "Carla SA-3"]));
    expect(k.posten.filter((p) => p.art === "unterkunft" && p.betrag > 0).map((p) => p.was)).toEqual(["Unterkunft Carla SA-3 → Süd"]);
  });
  it("aucun changement → aucun poste, « keine » Mehrkosten", async () => {
    const { b, x } = await spiel([person("SI1")]), k = K.optionKosten(b, x.optionen.find((o) => o.id === "ersatz").r, preise());
    expect(k).toMatchObject({ posten: [], summe: 0, vollstaendig: true }); expect(K.kostenWort(k).zahl).toBe("keine");
  });
});

describe("④ la prestation : projet, position, volume, budget", () => {
  const projekt = { id: "pr1", titel: "Probeprojekt Süd", kunde: "Musterkunde", baustellen: ["Süd"], lose: [], funktionen: [] };
  it("sans projet, avec deux projets, projets non lus : dit, jamais un montant", async () => {
    const { b, x } = await spiel([person("SA2")]), r = x.optionen[0].r;
    expect(leistungVon(b, r, { projekte: null })[0].grund).toBe("Projekte: nicht gelesen"); expect(leistungVon(b, r, { projekte: [] })[0]).toMatchObject({ grund: "Kein Projekt mit dieser Baustelle", moeglich: null });
    expect(leistungVon(b, r, { projekte: [projekt, { ...projekt, id: "pr2" }] })[0].grund).toContain("mehreren Projekten");
    expect(leistungVon(b, r, { projekte: [projekt], kataloge: {} })[0]).toMatchObject({ projekt: "Probeprojekt Süd", moeglich: null, grund: "Preis je Stunde fehlt im Projekt" });
  });
  it("LV : position 01.01.0010, 100 h au contrat, 95 h abgerufen sans facture confirmée → 5 h vraiment libres : 8 h ne passent pas ; 8 × 52 € = 416 €", async () => {
    const lose = [{ id: "l1", projektNr: "P-1", titel: "Los 1", positionen: [{ nr: "01.01.0010", kurztext: "[h] Einsatz Sicherungsaufsicht", einheit: "h", preis: 52, mengeLV: 100, mengeNT: 0 }, { nr: "01.02.0010", kurztext: "[h] Einsatz Sicherungspersonal", einheit: "h", preis: 41, mengeLV: 200, mengeNT: 0 }], abrufe: [{ id: "a1", ln: "LN 1", rechnungNr: "R-1", mengen: { "01.01.0010": 95 } }], rechnungsSchluessel: [] }];
    const { b, x } = await spiel([person("SA2")]), L = leistungVon(b, x.optionen[0].r, { projekte: [{ ...projekt, nachtragModell: true, lose }], kataloge: {}, lvDaten: { reg: [], zuordnung: {}, nachtraege: [] } })[0], z = (c) => L.zeilen.find((y) => y.code === c);
    expect(z("150")).toMatchObject({ stunden: 8, preis: 52, betrag: 416, reicht: false, position: { nr: "01.01.0010", soll: 100, rest: 100, offen: 95 } }); expect(z("100")).toMatchObject({ betrag: 328, reicht: true, position: { rest: 200 } });
    expect(L).toMatchObject({ moeglich: 744, verloren: 0, grund: null });
  });
  it("budget : 1000 − 600 = 400 libres, 370 avec 30 € ; coûts incomplets → pas de reste avec ce choix", () => {
    expect(budgetMit({ budget: { soll: 1000, ist: 600 } }, 30)).toEqual({ soll: 1000, ist: 600, frei: 400, nachher: 370 }); expect(budgetMit({ budget: { soll: 1000, ist: 600 } }, null).nachher).toBe(null);
    expect(budgetMit({}, 3).stand).toBe("kein Budget eingetragen"); expect(budgetMit(null, 3).stand).toBe("Budget: nicht gelesen"); expect(budgetMit({ budget: { soll: 9, ist: null } }, 3).stand).toContain("nicht vollständig");
  });
});

describe("④b le budget vient de la vraie carte de projet (wirtschaftBild)", () => {
  it("geldLesen rend les cartes, trouvées par projektId ; la Wirtschaft tombée laisse les prix", async () => {
    const w = await W.geldLesen({ heute: "2026-12-22" }, { preise: async () => preise(), bild: async () => ({ bild: bildProbe() }) }), k = w.karten.find((c) => c.projektId === "p-nord");
    expect(k.budget.soll).toBe(90000); expect(budgetMit(k, 100)).toMatchObject({ soll: 90000, ist: 61250.4, frei: 28749.6, nachher: 28649.6 });
    expect(await W.geldLesen({}, { preise: async () => 1, bild: () => { throw new Error("x"); } })).toEqual({ preise: 1, karten: null });
  });
});

describe("⑤ les lectures", () => {
  const T = (o = {}, kaputt = []) => { const gelesen = []; return { gelesen, regeln: async () => ({ fahrtRegel: "", kandidatAbKm: 400 }), kv: async (k, leer) => { gelesen.push(k); if (kaputt.includes(k)) throw new Error("x"); return k in o ? o[k] : leer; } }; };
  it("prix du litre et consommation des réglages ; distance de la dernière Kraftstoffanfrage ; dernier prix payé par nuit", async () => {
    const t = T({ "app:stammdaten": { preis: 2, verbrauch: 10, mitarbeiter: [{ id: "p1", name: "Probe Eins" }] }, "state:unterkunft_entscheidungen": { entscheidungen: [] } }), p = await preiseLesen({ tueren: t });
    expect(p.regeln).toMatchObject({ preisEurL: 2, verbrauchL100: 10 }); expect(p.nacht("Süd")).toBe(null); expect(p.km("p1", "Süd")).toBe(null); expect(p.km("fremd", "Süd")).toBe(null);
    expect(t.gelesen.join(" ")).not.toMatch(/lohn|gehalt|payroll|paie/i);
  });
  it("une source tombée est nommée, son prix reste inconnu", async () => {
    const p = await preiseLesen({ tueren: T({}, ["state:unterkunft_entscheidungen", "app:stammdaten"]) });
    expect(p.fehlt).toEqual(["Stammdaten", "Entscheidungen zur Unterkunft"]); expect(p.nacht("Süd")).toBe(null);
  });
});

describe("⑥ l'écran", () => {
  const bild = ({ b, r, x, E }, geld) => flach(renderToStaticMarkup(createElement(WennEinsOptionen, { b, ereignisse: E, r, namen: new Map(E.map((e) => [e.id, "Probe"])), rechnen: null, schluessel: "s", start: x, geld, Zeile: () => null })));
  it("sans les prix (clé AUS ou sans droit) : l'écran d'hier, aucun mot de coût", async () => { const s = await spiel([person("SA2")]); expect(bild(s, null)).not.toMatch(/Mehrkosten|data-wk|€/); });
  it("avec : un coût par carte, le détail, la paie exclue dite, aucun <select>, aucun px sauf 1px, aucun id", async () => {
    const s = await spiel([person("SA2")]), h = bild(s, { M: W, q: { preise: preise({ nacht: () => null }), karten: null } });
    expect(h.match(/data-wk-kosten=/g)).toHaveLength(2); expect(h).toContain("30,00 €"); expect(h).toContain("ab 300,00 €"); expect(h).toContain(K.OHNE_ARBEIT);
    expect(h.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]*>/g, " ")).not.toMatch(/\bp\d\d\b|verstaerkung\||undefined|NaN/); expect(h).not.toContain("<select");
    const q = fs.readFileSync(path.resolve(__dirname, "../Mehrkosten.jsx"), "utf8"); expect((q.match(/(\d*\.?\d+)px/g) || []).filter((y) => y !== "1px")).toEqual([]);
  });
  it("rien n'écrit : aucun sSet, aucune sauvegarde dans le dossier", () => { for (const f of ["mehrkosten.js", "leistung.js", "preise.js", "geld.js", "Mehrkosten.jsx"]) expect(fs.readFileSync(path.resolve(__dirname, "..", f), "utf8")).not.toMatch(/\bsSet|speichern\(|\.insert\(|\.upsert\(|fetch\(/); });
});

describe("⑨ C2-EINSTELLEN W8 : le Standardwert à la place du vide (P.standard ; clé éteinte : absent, ② reste vrai)", () => {
  it("nuit sans prix : 35 €, total complet, source dite, champ encore offert ; l'hypothèse saisie passe devant", async () => {
    const { b, x } = await spiel([person("SA2")]), p = preise({ nacht: () => null, standard: standardSatz() }), r = mit(x, "Dora SA-4").r;
    const k = K.optionKosten(b, r, p); expect(k).toMatchObject({ summe: 335, vollstaendig: true, standard: true, eingaben: ["nacht"] });
    expect(k.posten.find((q) => q.art === "unterkunft").quelle).toMatch(/^Standardwert, /); expect(K.kostenWort(k).text).toBe("Mehrkosten, mit Standardwerten geschätzt");
    expect(K.optionKosten(b, r, p, { nacht: "50" }).summe).toBe(350);
    expect(K.optionKosten(b, r, preise({ standard: standardSatz() }))).toEqual(K.optionKosten(b, r, preise()));
  });
  it("règle de trajet vide : 0,30 € par kilomètre, et le poste le dit", async () => {
    const { b, x } = await spiel([person("SA2")]), S = standardSatz(), p = preise({ standard: S, regeln: fahrtMitStandard({ kandidatAbKm: 400 }, S) });
    const k = K.optionKosten(b, mit(x, "Carla SA-3").r, p); expect(k.summe).toBe(30); expect(k.posten[0]).toMatchObject({ standard: true, quelle: expect.stringMatching(/^gemessene Strecke · Standardwert, /) });
  });
});
