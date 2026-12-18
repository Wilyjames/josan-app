// concept 8.2 · C2-ABWAEGUNG-RANG (I19, 19.12.2026) — ERREUR AUDIT-08 « abwaegung ↔ rang » : un seul ordre pour la pesée
// (abwaegen) et le rang affiché (Choix, InverseEcht), clé concept:v2_abwaegung_rang_1219.
// ① clé AUS = sortie identique à l'octet (moteur, modèles d'écran, rendu) ; ② clé AN = même ordre partout sur 240 mondes
// tirés au hasard (graine fixe), contre un oracle écrit à part et contre `rang` quand « widersteht » ne départage pas ;
// ③ l'exemple du concept (ch. 09, Übungswelt 8.2). Mondes ENTIÈREMENT FICTIFS (codes A, C, D, R-x, S-x, V-x). UTC ET Berlin.
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schichtSegment } from "../../kern/index.js";
import { zielSuche, rang } from "../varianten.js";
import { abwaegen } from "../abwaegung.js";
import { abwaegenRang, abwaegenMitSchalter, rangReihenfolge, rang82, vergleichsForm, SCHLUESSEL } from "../abwaegungRang.js";
import { zustand09, mandat09 } from "./_kapitel09.js";
import { welt4Wochen } from "./_welt4wochen.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_ABWAEGUNG_RANG, v2AbwaegungRangAn } from "../../ansicht/rang/schalter.js";
import { abwaegungTafel, abwaegungsWelt } from "../../ansicht/choix/choixWelt.js";
import { Abwaegung } from "../../ansicht/choix/Choix.jsx";
import { zielEcht } from "../../ansicht/inverse/reelWelt.js";

afterEach(() => schalterLeserSetzen(null));
const karte = (k) => schalterLeserSetzen(() => k);

// ---------------------------------------------------------------- mondes tirés au hasard (graine fixe)
function zufall(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; }; }
const SEG = schichtSegment("2026-12-14", "22:00", "06:00");
const eng = (id, fest) => ({ engagementId: id, baustelle: id, segment: SEG, fest, teilbar: false,
  posten: [{ funktion: "R", anzahl: 1, pflicht: true }, { funktion: "SI", anzahl: 1, pflicht: true }], fahrzeuge: 1 });

function welt(seed) {
  const rnd = zufall(seed);
  const pick = (l) => l[Math.floor(rnd() * l.length)];
  const neue = rnd() < 0.5 ? ["C"] : ["C", "D"];
  const alle = ["A", ...neue];
  const teil = () => { const z = alle.filter(() => rnd() < 0.55); return z.length ? z : [pick(alle)]; };
  const kosten = () => { const x = rnd(); return x < 0.45 ? {} : x < 0.65 ? { kosten: {} } : { kosten: { betrag: 50 + 50 * Math.floor(rnd() * 8), quelle: "Testdaten" } }; };
  const ressourcen = [];
  const nP = 3 + Math.floor(rnd() * 4);
  for (let i = 0; i < nP; i++) for (const f of ["R", "SI"]) {
    const k = kosten();
    ressourcen.push({ typ: "person", id: `${f}-${i}`, verfuegbar: [SEG], eigenschaften: { funktionen: [f], zulaessig: teil(),
      hebel: k.kosten ? "verstaerkung" : "intern", bestaetigt: rnd() < 0.7, ...k } });
  }
  const nV = 2 + Math.floor(rnd() * 3);
  for (let i = 0; i < nV; i++) {
    const k = kosten();
    ressourcen.push({ typ: "fahrzeug", id: `V-${i}`, verfuegbar: [SEG], eigenschaften: { zulaessig: teil(), plaetze: 2,
      hebel: k.kosten ? "miete" : "intern", bestaetigt: rnd() < 0.7, ...k } });
  }
  const robustheit = rnd() < 0.8 ? [{ id: "weg", art: "ressource_weg", ids: [pick(ressourcen).id] }] : [];
  return { mandat: { id: `zufall-${seed}`, ziel: { neue }, geschuetzt: ["A"], hebel: ["intern", "verstaerkung", "miete"], robustheit },
    zustand: { engagements: alle.map((id) => eng(id, id === "A")), ressourcen, bestehend: [], quellen: { plan: "gelesen", fuhrpark: "gelesen" } } };
}

// oracle indépendant : la clé de tri lexicographique de l'ordre 8.2 complet, écrite sans le code du module
function oracle(ergebnis, vorrang) {
  const g = ergebnis.mandat.geschuetzt;
  const schluessel = (v) => {
    const k = v.kosten || {};
    const res = [-(v.widersteht || []).length, -(v.reserve || []).length];
    const kos = [k.bekannt || 0, k.vollstaendig ? 0 : 1, (k.fehlt || []).length];
    return [v.zustand !== "nicht_moeglich" || v.abgedeckt.length ? 0 : 1, g.every((x) => v.abgedeckt.includes(x)) ? 0 : 1, -v.volumen.minuten,
      ...(vorrang === "kosten" ? [...kos, ...res] : [...res, ...kos]), (v.aenderungen || 0) + (v.abhaengigkeiten || []).length,
      v.zuteilungen.map((z) => `${z.engagementId}:${z.rolle}:${z.ressourceId}`).sort().join(";")];
  };
  const cmp = (a, b) => { const x = schluessel(a), y = schluessel(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1; return 0; };
  return ergebnis.varianten.map((v, i) => ({ v, i })).sort((p, q) => cmp(p.v, q.v) || p.i - q.i).map((p) => p.v.key);
}
// la forme de `rang` (varianten.js) reconstruite depuis la variante
const alsBw = (v, g) => ({ geschuetztOk: g.every((x) => v.abgedeckt.includes(x)), minuten: v.volumen.minuten, reserve: v.reserve, kosten: v.kosten,
  aenderungen: v.aenderungen, abh: v.abhaengigkeiten, voll: v.zuteilungen.map((z) => `${z.engagementId}:${z.rolle}:${z.ressourceId}`).sort().join(";"), key: v.key });

const N = 240;
const WELTEN = Array.from({ length: N }, (_, i) => { const w = welt(1219 + i); return { w, e: zielSuche(w.mandat, w.zustand, { analyse: false }) }; });
const keys = (a) => a.reihenfolge.map((x) => x.key);

describe("concept 8.2 · ① clé AUS = sortie identique à l'octet", () => {
  it("la clé : nom, lecture sûre (absente, ≠ « an », carte illisible → AUS)", () => {
    expect(V2_ABWAEGUNG_RANG).toBe("concept:v2_abwaegung_rang_1219");
    expect(SCHLUESSEL).toBe(V2_ABWAEGUNG_RANG);
    karte({}); expect(v2AbwaegungRangAn()).toBe(false);
    karte({ [V2_ABWAEGUNG_RANG]: "aus" }); expect(v2AbwaegungRangAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("illisible"); }); expect(v2AbwaegungRangAn()).toBe(false);
    karte({ [V2_ABWAEGUNG_RANG]: "an" }); expect(v2AbwaegungRangAn()).toBe(true);
  });
  it(`moteur : abwaegenMitSchalter(…, AUS) = abwaegen, octet pour octet, sur ${N} mondes et les deux choix`, () => {
    for (const { e } of WELTEN) for (const vorrang of ["reserve", "kosten"]) {
      expect(JSON.stringify(abwaegenMitSchalter(e, { vorrang }, false))).toBe(JSON.stringify(abwaegen(e, { vorrang })));
      expect(JSON.stringify(abwaegenMitSchalter(e, { vorrang }))).toBe(JSON.stringify(abwaegen(e, { vorrang })));
    }
  });
  it("modèles d'écran : abwaegungTafel et zielEcht sans la clé = mêmes octets", () => {
    for (const vorrang of ["reserve", "kosten"]) expect(JSON.stringify(abwaegungTafel({ vorrang, rang: false }))).toBe(JSON.stringify(abwaegungTafel({ vorrang })));
    const w = welt4Wochen({ wochen: 1 });
    const stand = { weeks: w.wochen, sd: w.stammdaten, verf: null };
    const ohne = zielEcht(stand, { heute: w.von, rolle: "chefin" });
    expect(JSON.stringify(zielEcht(stand, { heute: w.von, rolle: "chefin", rang: false }))).toBe(JSON.stringify(ohne));
    expect(ohne.varianten.every((v) => !("platz" in v))).toBe(true);
  });
  it("rendu Choix/Abwägung : clé absente = clé « aus » (mêmes octets), sans la clé aucun ordre nouveau", () => {
    karte({}); const ohne = r(h(Abwaegung));
    karte({ [V2_ABWAEGUNG_RANG]: "aus" }); expect(r(h(Abwaegung))).toBe(ohne);
    expect(ohne).toContain(`${abwaegungTafel().zeilen[0].platz}. ${abwaegungTafel().zeilen[0].titel}`);
  });
  it("`rang`, `zielSuche` et `abwaegen` ne sont pas modifiés (ajout seulement)", () => {
    const e = zielSuche(mandat09(), zustand09());
    expect(keys(abwaegen(e))).toEqual(["robust", "sparsam", "referenz"]);           // banc abwaegung-1219, inchangé
    expect(keys(abwaegen(e, { vorrang: "kosten" }))).toEqual(["sparsam", "robust", "referenz"]);
    expect(e.varianten.map((v) => v.key)).toEqual(["referenz", "sparsam", "robust"]);
  });
});

describe(`concept 8.2 · ② clé AN = même ordre partout (${N} mondes tirés au hasard)`, () => {
  it("les mondes sont variés : sparsam et robust présents, coûts connus, partiels et absents, « widersteht » qui départage", () => {
    const mitRobust = WELTEN.filter(({ e }) => e.robust).length;
    const mitSparsam = WELTEN.filter(({ e }) => e.sparsam).length;
    const partiell = WELTEN.filter(({ e }) => e.varianten.some((v) => !v.kosten.vollstaendig)).length;
    const widerstehtTeilt = WELTEN.filter(({ e }) => new Set(e.varianten.map((v) => v.widersteht.length)).size > 1).length;
    expect(mitSparsam).toBeGreaterThan(N / 3);
    expect(mitRobust).toBeGreaterThan(10);
    expect(partiell).toBeGreaterThan(10);
    expect(widerstehtTeilt).toBeGreaterThan(10);
  });
  it("pesée (abwaegenRang) = rang affiché (rangReihenfolge) = oracle, pour les deux choix du décideur", () => {
    for (const { e } of WELTEN) for (const vorrang of ["reserve", "kosten"]) {
      const o = oracle(e, vorrang);
      expect(keys(abwaegenRang(e, { vorrang }))).toEqual(o);
      expect(rangReihenfolge(e, { vorrang }).map((v) => v.key)).toEqual(o);
      expect(keys(abwaegenMitSchalter(e, { vorrang }, true))).toEqual(o);
    }
  });
  it("quand « widersteht » ne départage pas : l'ordre est EXACTEMENT celui de `rang` (varianten.js)", () => {
    let geprueft = 0;
    for (const { e } of WELTEN) {
      if (new Set(e.varianten.map((v) => v.widersteht.length)).size > 1) continue;
      if (e.varianten.some((v) => v.zustand === "nicht_moeglich" && !v.abgedeckt.length)) continue;
      geprueft += 1;
      const g = e.mandat.geschuetzt;
      expect(keys(abwaegenRang(e))).toEqual(e.varianten.map((v) => alsBw(v, g)).sort(rang).map((x) => x.key));
    }
    expect(geprueft).toBeGreaterThan(N / 2);
  });
  it("l'écart corrigé existait : avant, la pesée et `rang` divergeaient (égalité départagée par l'ordre de la liste)", () => {
    // AUS (abwaegen) ≠ rang sur au moins un monde où « widersteht » est égal : c'est l'ERREUR AUDIT-08 restante
    const ecarts = WELTEN.filter(({ e }) => new Set(e.varianten.map((v) => v.widersteht.length)).size === 1
      && JSON.stringify(keys(abwaegen(e))) !== JSON.stringify(e.varianten.map((v) => alsBw(v, e.mandat.geschuetzt)).sort(rang).map((x) => x.key)));
    const nachher = ecarts.filter(({ e }) => JSON.stringify(keys(abwaegenRang(e))) !== JSON.stringify(e.varianten.map((v) => alsBw(v, e.mandat.geschuetzt)).sort(rang).map((x) => x.key)));
    expect(nachher).toEqual([]);
  });
  it("rang82 est un ordre total cohérent (antisymétrique) ; les obligations et le volume restent devant quel que soit le choix", () => {
    for (const { e } of WELTEN.slice(0, 60)) {
      const f = e.varianten.map((v) => vergleichsForm(v, e.mandat.geschuetzt));
      for (const a of f) for (const b of f) for (const vorrang of ["reserve", "kosten"]) expect(Math.sign(rang82(a, b, { vorrang }))).toBe(-Math.sign(rang82(b, a, { vorrang })) || 0);
      for (const vorrang of ["reserve", "kosten"]) {
        const o = rangReihenfolge(e, { vorrang });
        for (let i = 0; i + 1 < o.length; i++) expect(o[i].volumen.minuten).toBeGreaterThanOrEqual(o[i + 1].volumen.minuten);
      }
    }
  });
  it("chaque comparaison garde sa règle, en allemand", () => {
    for (const { e } of WELTEN) {
      const a = abwaegenRang(e);
      expect(a.vergleiche).toHaveLength(Math.max(0, e.varianten.length - 1));
      for (const v of a.vergleiche) expect(v.text).toMatch(/^„.+“ (vor|und) „.+“/);
    }
  });
  it("InverseEcht (plan réel) : clé AN → variantes dans l'ordre de la pesée, place affichée", () => {
    for (const seed of [7, 11]) {
      const w = welt4Wochen({ wochen: 1, seed });
      const stand = { weeks: w.wochen, sd: w.stammdaten, verf: null };
      for (const rolle of ["chefin", "disposition"]) {
        const z = zielEcht(stand, { heute: w.von, rolle, rang: true });
        const mit = zielEcht(stand, { heute: w.von, rolle: "chefin" });
        expect(z.varianten.map((v) => v.platz)).toEqual(z.varianten.map((_, i) => i + 1));
        expect(new Set(z.varianten.map((v) => v.key))).toEqual(new Set(mit.varianten.map((v) => v.key)));
        // même ordre pour tous les profils (les montants masqués ne changent pas l'ordre)
        expect(z.varianten.map((v) => v.key)).toEqual(zielEcht(stand, { heute: w.von, rolle: "chefin", rang: true }).varianten.map((v) => v.key));
      }
    }
  });
});

describe("concept 8.2 · ③ l'exemple du concept (ch. 09 et Übungswelt 8.2)", () => {
  it("ch. 09 : Reserve vor Kosten → Robust (übersteht « E-A sagt ab »), Sparsam, Referenz ; Kosten vor Reserve → Sparsam 465 €, Robust 545 €, Referenz", () => {
    const e = zielSuche(mandat09(), zustand09());
    expect(keys(abwaegenRang(e))).toEqual(["robust", "sparsam", "referenz"]);
    expect(keys(abwaegenRang(e, { vorrang: "kosten" }))).toEqual(["sparsam", "robust", "referenz"]);
    expect(rangReihenfolge(e).map((v) => v.key)).toEqual(keys(abwaegenRang(e)));
    expect(abwaegenRang(e).vergleiche.map((x) => x.kriterium)).toEqual(["Reserve erhalten", "Möglichst viel neuer Dienst, der wirklich trägt"]);
    expect(e.sparsam.kosten.summe).toBe(465);
    expect(e.robust.kosten.summe).toBe(545);
  });
  it("Übungswelt 8.2 (écran Choix) : clé AN, même ordre dans la pesée et dans les lignes affichées", () => {
    const { mandat, zustand } = abwaegungsWelt();
    const e = zielSuche(mandat, zustand);
    for (const vorrang of ["reserve", "kosten"]) {
      const t = abwaegungTafel({ vorrang, rang: true });
      expect(t.zeilen.map((z) => z.key)).toEqual(keys(abwaegenRang(e, { vorrang })));
      expect(t.zeilen.map((z) => z.key)).toEqual(oracle(e, vorrang));
      expect(t.zeilen.map((z) => z.platz)).toEqual(t.zeilen.map((_, i) => i + 1));
    }
    expect(abwaegungTafel({ vorrang: "reserve", rang: true }).zeilen[0].key).toBe("robust");
    expect(abwaegungTafel({ vorrang: "kosten", rang: true }).zeilen[0].key).toBe("sparsam");
  });
  it("rendu Choix avec la clé AN : la première ligne affichée est la première de la pesée", () => {
    karte({ [V2_ABWAEGUNG_RANG]: "an" });
    const html = r(h(Abwaegung));
    const t = abwaegungTafel({ vorrang: "reserve", rang: true });
    expect(html).toContain(`1. ${t.zeilen[0].titel}`);
    expect(html).not.toMatch(/<select/);
    expect(html).not.toMatch(/\d(?<!\b1)px/);
  });
});
