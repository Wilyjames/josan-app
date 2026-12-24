// V2 · §4.2 (clé concept:v2_parcours_1222) — les parcours prolongés, joués par leurs vrais écrans. Noms fictifs, aucun montant.
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { PARCOURS_SCHALTER, parcoursAn } from "../../../../lib/parcours1222.js";
import { emptyBlock, weekEinsaetze } from "../../../../lib/woche.js";
import { DUP_MODUS, tagDuplizieren } from "../../../../lib/tagDuplizieren.js";
import PlanUnterkunftHinweis from "../../../einsatzsteuerung/components/PlanUnterkunftHinweis.jsx";
import { PLAN_UNTERKUNFT_SCHALTER } from "../../../einsatzsteuerung/planUnterkunft1214.js";
import { unterkunftStand } from "../../../einsatzsteuerung/unterkunftStand1222.js";
import { UNTERKUNFT_QK } from "../../../unterkunft/repository.js";
import { REGELN_STANDARD } from "../../../unterkunft/logic.js";
import WirkungAuswahl from "../../../zwillingRegler/vorSpeichern/WirkungAuswahl.jsx";
import { auswahlWirkung, frischDann, wocheMitAuswahl, AUSWAHL_VERALTET } from "../../../zwillingRegler/vorSpeichern/wirkungAuswahl1222.js";
import ZeitbefundZumLn, { Innen as ZbInnen } from "../../../ln/components/ZeitbefundZumLn.jsx";
import { zeitbefundFaelle, fallStand } from "../../../ln/zeitbefundZumLn1222.js";
import { ZEITBEFUND_LN_SCHALTER } from "../../../ln/zeitbefundLnRegel1214.js";
import GliedHerkunft from "../../../zwillingRegler/leitstand/GliedHerkunft.jsx";
import { spurMit, herkunftZiel } from "../../../zwillingRegler/leitstand/herkunft1222.js";
import { LeitstandAnsicht } from "../../../zwillingRegler/leitstand/Leitstand.jsx";

const AN = (mehr = {}) => _readFromFuerBank({ [PARCOURS_SCHALTER]: "an", ...mehr });
const AUS = (mehr = {}) => _readFromFuerBank({ ...mehr });
afterEach(() => _readFromFuerBank({}));
const R = (el) => renderToStaticMarkup(el);

describe("la clé", () => {
  it("seul « an » allume", () => {
    for (const v of [undefined, "aus", "AN", true]) { _readFromFuerBank(v === undefined ? {} : { [PARCOURS_SCHALTER]: v }); expect(parcoursAn()).toBe(false); }
    AN(); expect(parcoursAn()).toBe(true);
  });
});

describe("[T09] Plan senden : lits prouvés, nuits manquantes, « bereit » seulement si tout est prouvé", () => {
  const leer = { kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" };
  const block = (titel, personen, tage) => ({ addr: "", titles: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? titel : "")), days: Array(7).fill({ ...leer, uhrzeit: "07:00-15:00" }),
    pers: personen.map((n) => ({ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { funktion: "100 SI", gemeldet: n } : { funktion: "", gemeldet: "" })) })), mat: [] });
  const WOCHE = { tag: "26.10-01.11.26", monday: new Date(2026, 9, 26).toISOString(), blocks: [block("Hbf Muster", ["Anna", "Bilal"], [0, 1, 2]), block("Gleis Muster", ["Dora"], [3])] };
  const MA = [{ id: "m1", name: "Anna", start: "Fernstr. 2, 10115 Berlin" }, { id: "m2", name: "Bilal", start: "Fernstr. 3, 10115 Berlin" }, { id: "m4", name: "Dora", start: "Ringweg 9, 67346 Speyer" }];
  const ADR = { "Hbf Muster": "Bahnhofplatz 1, 67346 Speyer", "Gleis Muster": "Nordweg 3, 67346 Speyer" };
  const bel = (maId, name, bis, bett) => ({ maId, name, von: "2026-10-25", bis, bett });
  const haus = (belegungen, plaetze = 2) => [{ id: "u1", name: "Haus Muster", adresse: "Rheinstr. 5, 67346 Speyer", baustelle: "Hbf Muster", plaetze, belegungen }];
  const stand = (uk) => unterkunftStand({ week: WOCHE, unterkuenfte: uk, mitarbeiter: MA, baustellenAdr: ADR });
  it("une nuit par personne et par jour ; proche = pas de besoin", () => {
    const s = stand(haus([bel("m1", "Anna", "2026-10-31", "B1"), bel("m2", "Bilal", "2026-10-27", "B2")]));
    expect(s.naechte).toEqual({ noetig: 6, bewiesen: 5, pruefen: 0, fehlt: 1 });
    expect(s.personen).toEqual([{ name: "Bilal", baustelle: "Hbf Muster", fehlt: ["2026-10-28"], pruefen: [], gruende: [] }]);
    expect(s.bereit).toBe(false);
  });
  it("tout prouvé → bereit ; le même lit ou une maison trop pleine → à vérifier, jamais prêt", () => {
    expect(stand(haus([bel("m1", "Anna", "2026-10-31", "B1"), bel("m2", "Bilal", "2026-10-31", "B2")])).bereit).toBe(true);
    for (const uk of [haus([bel("m1", "Anna", "2026-10-31", "B1"), bel("m2", "Bilal", "2026-10-31", "b1 ")]), haus([bel("m1", "Anna", "2026-10-31", ""), bel("m2", "Bilal", "2026-10-31", "")], 1)]) {
      const s = stand(uk);
      expect(s.naechte).toMatchObject({ bewiesen: 0, pruefen: 6 }); expect(s.bereit).toBe(false);
    }
  });
  it("adresse inconnue : à vérifier, pas « prêt » ; personne n'a besoin d'un lit : ni prêt ni alerte", () => {
    const s = unterkunftStand({ week: WOCHE, unterkuenfte: [], mitarbeiter: [], baustellenAdr: {} });
    expect(s.naechte.bewiesen).toBe(0); expect(s.naechte.pruefen).toBe(7); expect(s.bereit).toBe(false);
    const nah = unterkunftStand({ week: { ...WOCHE, blocks: [WOCHE.blocks[1]] }, unterkuenfte: [], mitarbeiter: MA, baustellenAdr: ADR });
    expect(nah).toMatchObject({ naechte: { noetig: 0 }, bereit: false });
  });
  const puce = (uk) => { const qc = new QueryClient(); if (uk) qc.setQueryData(UNTERKUNFT_QK, uk); qc.setQueryData(["unterkunft", "regeln"], REGELN_STANDARD);
    return R(h(QueryClientProvider, { client: qc }, h(PlanUnterkunftHinweis, { data: { stammdaten: { mitarbeiter: MA, baustellenAdr: ADR } }, week: WOCHE }))); };
  const UK = haus([bel("m1", "Anna", "2026-10-31", "B1")]);
  it("l'écran : AN les nuits et les dates TT.MM.JJJJ ; pas lu → rien d'inventé ; AUS la puce d'hier", () => {
    AN({ [PLAN_UNTERKUNFT_SCHALTER]: "an" });
    expect(puce(UK)).toMatch(/Unterkunft nicht bereit · Bett belegt: 3 \/ 6 Nächte · fehlt: 3/);
    expect(puce(UK)).toContain("Bilal · Hbf Muster · ohne Bett: 26.10.2026, 27.10.2026, 28.10.2026");
    expect(puce(UK)).toContain("Senden ist trotzdem möglich.");
    expect(puce(null)).toBe("");
    AUS({ [PLAN_UNTERKUNFT_SCHALTER]: "an" });
    expect(puce(UK)).toMatch(/^<span class="plan-uk-hinweis"[\s\S]*⚠ 1 Person weit weg ohne Unterkunft/);
  });
});

const zeile = () => ({ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function planWoche() {
  const b = emptyBlock(); b.titles[0] = "Musterbau"; Object.assign(b.days[0], { uhrzeit: "07:00-15:00", kunde: "Kunde Muster" });
  b.soll = [{ funktion: "SI", anzahl: 1 }]; b.pers = [zeile()]; b.pers[0].perDay[0] = { funktion: "SI", gemeldet: "Anna Test", abgerechnet: "", auto: "" };
  return { tag: "05.10-11.10.26", monday: new Date(2026, 9, 5).toISOString(), blocks: [b] };
}
const bogen = (ziele, extra = {}) => ({ bi: 0, von: 0, ziele, teile: { infos: true, team: true, material: true }, modi: Object.fromEntries(ziele.map((d) => [d, DUP_MODUS.UEBERSCHREIBEN])), ...extra });

describe("[T14] l'effet de toute la sélection avant d'écrire", () => {
  it("la semaine « comme si » = la semaine que le geste écrit ; l'original n'est pas touché", () => {
    const w = planWoche(), vor = JSON.stringify(w);
    let b = w.blocks[0]; for (const d of [1, 2, 3]) b = tagDuplizieren(b, 0, d, { modus: DUP_MODUS.UEBERSCHREIBEN }).block;
    expect(wocheMitAuswahl(w, bogen([1, 2, 3]), "dup").blocks[0]).toEqual(b);
    expect(JSON.stringify(w)).toBe(vor);
  });
  it("les heures de tous les jours choisis s'additionnent ; un jour sauté ou clos ne compte pas ; le lundi suivant est dit non calculé", () => {
    const w = planWoche(), ein = auswahlWirkung(w, bogen([1]), "dup"), drei = auswahlWirkung(w, bogen([1, 2, 3]), "dup");
    expect(ein.minuten).toBeGreaterThan(0); expect(drei.minuten).toBe(3 * ein.minuten); expect(drei.personen).toBe(1);
    expect(auswahlWirkung(w, bogen([1, 2], { modi: { 1: DUP_MODUS.UEBERSCHREIBEN, 2: "ueberspringen" } }), "dup").minuten).toBe(ein.minuten);
    expect(auswahlWirkung(w, bogen([1, 2]), "dup", (d) => d === 2).minuten).toBe(ein.minuten);
    expect(auswahlWirkung(w, bogen([7]), "dup")).toMatchObject({ tage: [], naechsteWoche: true, minuten: 0 });
    expect(auswahlWirkung(w, bogen([]), "dup")).toBe(null);
  });
  it("« Änderungen übertragen » : la même mesure sur la sélection", () => {
    const w = planWoche(); for (const d of [1, 2]) w.blocks[0] = tagDuplizieren(w.blocks[0], 0, d).block;
    w.blocks[0].days[0].uhrzeit = "07:00-17:00";
    const e = auswahlWirkung(w, { bi: 0, von: 0, ziele: [1, 2], posten: ["info:uhrzeit"], modus: "ueberschreiben" }, "ueb");
    expect(e.minuten).toBeGreaterThan(0); expect(e.tage).toEqual([1, 2]);
  });
  it("relire à l'application : semaine changée → rien n'est écrit et c'est dit ; AUS → le geste tout de suite", async () => {
    const geste = vi.fn(() => "fait"), melden = vi.fn();
    AN();
    await frischDann({}, geste, melden, { lesen: async () => false });
    expect(geste).not.toHaveBeenCalled(); expect(melden).toHaveBeenCalledWith(AUSWAHL_VERALTET);
    await Promise.all([frischDann({}, geste, melden, { lesen: async () => true }), frischDann({}, geste, melden, { lesen: async () => true })]);
    expect(geste, "deux taps, une écriture").toHaveBeenCalledTimes(1);
    AUS(); const lesen = vi.fn(); geste.mockClear();
    frischDann({}, geste, melden, { lesen }); expect(geste).toHaveBeenCalledTimes(1); expect(lesen).not.toHaveBeenCalled();
  });
  it("l'écran : AN le volet ; AUS rien ; les deux feuilles de l'app passent par la relecture", () => {
    const el = h(WirkungAuswahl, { week: planWoche(), bogen: bogen([1, 2, 7]), art: "dup" });
    AUS(); expect(R(el)).toBe("");
    AN(); expect(R(el)).toMatch(/Vor dem Speichern · 2 Tage[\s\S]*Stunden: \+15 Std\. · 1 Person[\s\S]*Montag der nächsten Woche: nicht gerechnet/);
    const app = readFileSync("src/legacy/App.jsx", "utf8");
    for (const f of ["uebAusfuehren(bg)", "dupAusfuehren(bg)"]) expect(app.split(f).length, f).toBe(2);
    expect(app).toContain("frischDann(week,()=>uebAusfuehren(bg)"); expect(app).toContain("frischDann(week,()=>dupAusfuehren(bg)");
  });
});

describe("[T10] du LN au Zeitbefund, et retour", () => {
  const w = planWoche(), e = weekEinsaetze(w)[0], heute = "2026-10-15";
  const ist = (st) => ({ [e.id]: { von: "07:00", bis: "16:00", st } });
  const p = (mehr = {}) => ({ weeks: [w], ist: ist("offen"), lnState: {}, wi: 3, setWi: vi.fn(), setSeg: vi.fn(), zumLn: vi.fn(), heute, ...mehr });
  it("le cas nomme la semaine et la Schicht du LN ; freigegeben → frei ; pas lu ≠ frei", () => {
    const f = zeitbefundFaelle({ weeks: [w], ist: ist("offen"), ln: {}, heute });
    expect(f).toEqual([{ id: `zb-ln:${w.tag}|Musterbau`, baustelle: "Musterbau", montag: "2026-10-05", weekTag: w.tag, wi: 0, lnKey: `${w.tag}|0|0`, n: 1 }]);
    const stand = (i) => fallStand(f[0], zeitbefundFaelle({ weeks: [w], ist: i, ln: {}, heute }));
    expect([stand(ist("offen")), stand(ist("ok")), stand(null), stand(undefined)]).toEqual(["offen", "frei", "nicht_gelesen", "nicht_gelesen"]);
  });
  const knopf = (el, geste) => { let k = null; const lauf = (x) => { if (!x || typeof x !== "object") return; if (Array.isArray(x)) return x.forEach(lauf); if (x.props) { if (x.props["data-geste"] === geste) k = x; lauf(x.props.children); } }; lauf(el); return k; };
  it("aller : la semaine et le volet Präsenz s'ouvrent ; retour : la pièce exacte", async () => {
    const React = await import("react"); let baum = null;
    const Probe = (q) => { baum = ZbInnen(q); return baum; };
    const q = p(); R(React.createElement(Probe, q));
    knopf(baum, "zeitbefund-oeffnen").props.onClick();
    expect(q.setWi).toHaveBeenCalledWith(0); expect(q.setSeg).toHaveBeenCalledWith("praesenz");
    const fall = zeitbefundFaelle({ weeks: [w], ist: ist("offen"), ln: {}, heute })[0];
    const z = p({ ist: ist("ok"), fallStart: fall, wi: 0 }); const html = R(React.createElement(Probe, z));
    expect(html).toContain('data-stand="frei"'); expect(html).toContain("Musterbau · Woche ab 05.10.2026");
    knopf(baum, "zum-ln").props.onClick();
    expect(z.zumLn).toHaveBeenCalledWith(`${w.tag}|0|0`);
    expect(R(React.createElement(Probe, p({ fallStart: fall })))).toContain('data-stand="offen"');
  });
  it("AUS, ou sans la règle Zeitbefund : rien ; lecture refusée : « nicht gelesen »", () => {
    AUS({ [ZEITBEFUND_LN_SCHALTER]: "an" }); expect(R(h(ZeitbefundZumLn, p()))).toBe("");
    AN(); expect(R(h(ZeitbefundZumLn, p()))).toBe("");
    AN({ [ZEITBEFUND_LN_SCHALTER]: "an" }); expect(R(h(ZeitbefundZumLn, p()))).toContain("Vor dem Versand freigeben: 1");
    expect(R(h(ZeitbefundZumLn, p({ ist: null })))).toContain("Zeitbefund nicht gelesen");
  });
});

describe("[T11] l'origine du diagnostic au Leitstand", () => {
  it("refermer garde le maillon et sa période ; en ouvrir un autre ramène au précédent", () => {
    let s = spurMit([], null, "woche"); expect(herkunftZiel(s, null)).toBe(null);
    s = spurMit(s, 4, "vorwoche"); expect(herkunftZiel(s, 4)).toBe(null); expect(herkunftZiel(s, null)).toEqual({ nr: 4, zeitraum: "vorwoche" });
    expect(spurMit(s, 4, "vorwoche")).toBe(s);
    s = spurMit(s, 5, "woche"); expect(herkunftZiel(s, 5)).toEqual({ nr: 4, zeitraum: "vorwoche" });
  });
  it("le bouton rouvre le maillon dans SA période", async () => {
    const React = await import("react"); const halt = vi.fn(); const setOffen = vi.fn(), setZeitraum = vi.fn();
    const glieder = [{ nr: 4, key: "durch", label: "Durchgeführt", gemessen: true, verlust: 12 }, { nr: 5, key: "nach", label: "Nachgewiesen", gemessen: true, verlust: 0 }];
    let auf = { offen: 4, zeitraum: "vorwoche" };
    const Probe = () => { const [o, setO] = React.useState(auf); const el = GliedHerkunft({ ...o, setOffen, setZeitraum, glieder, zeitraumName: (k) => k }); if (o === auf && o.offen) setO({ offen: null, zeitraum: "woche" }); halt(el); return el; };
    expect(R(React.createElement(Probe))).toContain("Diagnose von: 4. Durchgeführt · vorwoche");
    [].concat(halt.mock.lastCall[0].props.children).find((x) => x && x.type === "button").props.onClick();
    expect(setZeitraum).toHaveBeenCalledWith("vorwoche"); expect(setOffen).toHaveBeenCalledWith(4);
  });
  it("monté dans les deux vues premium, derrière la clé ; le Leitstand se rend avec et sans", () => {
    for (const f of ["premium", "leitstandPremium"]) expect(readFileSync(`src/modules/zwillingRegler/${f}/LeitstandPremium.jsx`, "utf8")).toContain("parcoursAn() ? <GliedHerkunft");
    const el = h(LeitstandAnsicht, { daten: { weeks: [planWoche()], lnState: null, istState: null, projekte: [], soll: null, historie: null, stand: null }, heute: "2026-10-06", offenStart: 2, porten: {} });
    for (const k of [{}, { "zwilling:premium_ueberall_1213": "an" }]) { AUS(k); const vor = R(el); AN(k); expect(R(el)).toBe(vor); }
  });
});
