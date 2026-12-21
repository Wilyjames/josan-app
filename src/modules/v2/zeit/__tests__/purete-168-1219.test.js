// Compte 2 · C2-168-PURETE (lot I55) · banc « même sortie » : neuBewertung168 rendu PUR (n'importe plus que ./vertraege.js ;
// clé et moteur anschluss posés par l'appelant, modèle lib/akteurKarte.js). L'ancienne fonction (9b3f90e410, copiée à
// l'octet dans _neuBewertung168Alt.js, seuls les chemins relatifs changent) et la nouvelle donnent un résultat IDENTIQUE
// À L'OCTET (JSON.stringify, ou le même message d'erreur) : tous les cas du banc neuberechnen-1219, clé absente, « aus »,
// « ja », « AN », true, « an », et clé passée en paramètre (o.an true / false). TZ=UTC et Europe/Berlin.
import { describe, it, expect, afterEach } from "vitest";
import { resolve, relative } from "node:path";
import { schalterLeserSetzen, schalterAn } from "../../../../lib/schalterKarte.js";
import * as NEUBERECHNEN from "../../anschluss/neuberechnen.js";
import { anschlussLesen, ausgangAus } from "../../anschluss/index.js";
import { dossierOeffnen } from "../../dossier/entscheidung.js";
import { berlinMinuten } from "../../kern/index.js";
import { app, woche, OPT } from "../../anschluss/__tests__/_welt.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { AENDERUNGEN } from "../vertraege.js";
import * as ALT from "./_neuBewertung168Alt.js";
import * as NEU from "../neuBewertung168.js";

NEU.neuberechnenEinrichten({ an: () => schalterAn(NEU.V2_NEUBERECHNEN), motor: NEUBERECHNEN });   // ce que fait echt.js (n° 19)
afterEach(() => { schalterLeserSetzen(null); ALT._neuBewertungLeeren(); NEU._neuBewertungLeeren(); });
const karte = (wert) => schalterLeserSetzen(() => (wert === undefined ? {} : { [NEU.V2_NEUBERECHNEN]: wert }));
const oktett = (f) => { try { return JSON.stringify(f()); } catch (e) { return `THROW ${e && e.constructor && e.constructor.name}: ${e && e.message}`; } };
const gleich = (fa, fn, was) => expect(oktett(fn), was).toBe(oktett(fa));

// les cas du banc neuberechnen-1219 (réels de zeit.test.js:248-256 + 600 tirés, même graine)
const DOSSIER = { abhaengig: { s1: ["v2", "v1"], bett1: ["v3"] }, operationenOffen: ["op2", "op1"] };
const REEL = [
  [{ art: "zeit_oder_quali", objektId: "s1" }, DOSSIER], [{ art: "zeit_oder_quali", objektId: "s1" }, { ...DOSSIER, folgenGeaendert: true }],
  [{ art: "bett_oder_bestand", objektId: "bett1" }, DOSSIER], [{ art: "nachweis_korrigiert", objektId: "x" }, DOSSIER],
  [{ art: "recht_oder_mandat", objektId: "x" }, DOSSIER], [{ art: "nur_bezeichnung", objektId: "s1" }, DOSSIER],
  [{ art: "zeit_oder_quali", objektId: "s1" }, undefined], [{ art: "recht_oder_mandat", objektId: "s1" }, {}],
  [{ art: "quatsch", objektId: "s1" }, {}],   // l'erreur aussi : même message
];
function zufall(seed) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32); }
function zufallsFaelle(n, seed = 1219) {
  const r = zufall(seed), pick = (l) => l[Math.floor(r() * l.length)];
  const ids = ["s1", "s2", "bett1", "fz1", "a1", "x"];
  return Array.from({ length: n }, () => {
    const abhaengig = {};
    for (const id of ids) if (r() < 0.6) abhaengig[id] = Array.from({ length: Math.floor(r() * 4) }, () => `v${Math.floor(r() * 9)}`);
    const dossier = { abhaengig, ...(r() < 0.5 ? { folgenGeaendert: r() < 0.5 } : {}), ...(r() < 0.7 ? { operationenOffen: Array.from({ length: Math.floor(r() * 3) }, () => `op${Math.floor(r() * 5)}`) } : {}) };
    return [{ art: pick(AENDERUNGEN), objektId: pick(ids) }, r() < 0.1 ? undefined : dossier];
  });
}
const FAELLE = [...REEL, ...zufallsFaelle(600)];
const KLEE = [["absente", undefined], ["aus", "aus"], ["ja", "ja"], ["AN", "AN"], ["true", true], ["an", "an"]];
const PARAM = [["sans o", undefined], ["o.an=true", { an: true }], ["o.an=false", { an: false }], ["o.an non booléen", { an: "an" }]];

// la lecture réelle (forme de `lauf(...).a`)
const mitUhr = (uhr) => { const w = woche(); w.blocks[0].days[0] = { uhrzeit: uhr }; return w; };
const lesen = (w = woche()) => anschlussLesen(app({ weeks: [w] }), OPT);
const A = lesen(), B = lesen(mitUhr("21:00-05:00")), C = lesen(mitUhr("20:00-04:00"));
const DOS = (() => { try { return dossierOeffnen({ mandat: { objekt: "engagement:x", verantwortlich: "Disposition", ziel: "x", kostenGrenze: null }, ausgang: ausgangAus(A, berlinMinuten("2026-12-14", "16:00")) }); } catch { return { ausgang: { versionen: {} } }; } })();
const PAARE = [[null, A], [A, A], [A, B], [B, A], [{ a: A }, { a: B }], [{ a: B }, { a: C }], [A, null], [null, null], [A, { a: null }]];
const LAUF_O = [undefined, { an: true }, { an: false }, { zusaetzlich: [] }, { dossier: DOS }, { dossier: DOS, belegt: {}, neuerBetrag: 12 }];

describe("C2-168-PURETE · même sortie à l'octet, ancienne et nouvelle neuBewertung168", () => {
  it("mêmes exports (noms) — plus `neuberechnenEinrichten`, la pose du lecteur", () => {
    expect(Object.keys(NEU).filter((k) => k !== "neuberechnenEinrichten").sort()).toEqual(Object.keys(ALT).sort());
    expect(NEU.V2_NEUBERECHNEN).toBe(ALT.V2_NEUBERECHNEN);
    expect(NEU.ZEILE_VON_ALT).toEqual(ALT.ZEILE_VON_ALT);
    expect(NEU.AENDERUNGEN).toBe(ALT.AENDERUNGEN);
  });
  for (const [kn, kw] of KLEE) {
    it(`clé ${kn} · neuberechnenAn + neuBewerten168 : ${FAELLE.length} cas × ${PARAM.length} façons de passer la clé`, () => {
      karte(kw);
      expect(NEU.neuberechnenAn()).toBe(ALT.neuberechnenAn());
      for (const [pn, o] of PARAM) for (const [ae, d] of FAELLE) gleich(() => ALT.neuBewerten168(ae, d, o), () => NEU.neuBewerten168(ae, d, o), `${kn} ${pn} ${ae.art}`);
    });
    it(`clé ${kn} · neuBewertungLauf : ${PAARE.length} paires de lectures × ${LAUF_O.length} options`, () => {
      karte(kw);
      PAARE.forEach(([x, y], i) => LAUF_O.forEach((o, j) => gleich(() => ALT.neuBewertungLauf(x, y, o), () => NEU.neuBewertungLauf(x, y, o), `${kn} paire ${i} o ${j}`)));
    });
  }
  it("neuBewertungMerken / letzteNeuBewertung : une suite de lectures où la clé change en route, pas à pas identique", () => {
    const schritte = [["aus", A], ["an", A], ["an", B], ["an", B], ["AN", C], ["an", C], [undefined, A], ["an", { a: A }], ["an", { a: B }], ["ja", B], ["an", null], ["an", C]];
    for (const [i, [k, w]] of schritte.entries()) {
      karte(k);
      gleich(() => ALT.neuBewertungMerken(w), () => NEU.neuBewertungMerken(w), `Merken ${i}`);
      gleich(() => ALT.letzteNeuBewertung(), () => NEU.letzteNeuBewertung(), `letzte ${i}`);
      for (const k2 of ["aus", "an"]) { karte(k2); gleich(() => ALT.letzteNeuBewertung(), () => NEU.letzteNeuBewertung(), `letzte ${i} puis ${k2}`); }
      karte(k);
      gleich(() => ALT.letzteNeuBewertung({ an: true }), () => NEU.letzteNeuBewertung({ an: true }), `letzte o.an ${i}`);
    }
    karte("an");
    gleich(() => ALT.neuBewertungMerken(A, { an: false }), () => NEU.neuBewertungMerken(A, { an: false }), "Merken o.an=false");
    gleich(() => ALT.letzteNeuBewertung(), () => NEU.letzteNeuBewertung(), "après o.an=false");
  });
});

describe("C2-168-PURETE · pur : zeit reste dans v2", () => {
  const V2 = resolve(__dirname, "../..");
  it("neuBewertung168.js n'atteint que zeit/ et kern/ (ni lib/schalterKarte, ni anschluss, ni autopilotRessourcen)", () => {
    const r = reinheit(resolve(__dirname, "../neuBewertung168.js"), { erlaubtUnter: V2 });
    expect(r.verboten).toEqual([]);
    expect(r.dateien.map((f) => relative(resolve(__dirname, ".."), f)).filter((f) => f.startsWith("..") && !f.startsWith("../kern/"))).toEqual([]);
  });
  it("contre-épreuve : l'ancienne version sortait de v2 (lib/schalterKarte, autopilotRessourcen/planer)", () => {
    const r = reinheit(resolve(__dirname, "_neuBewertung168Alt.js"), { erlaubtUnter: V2 });
    expect(r.verboten.some((v) => /lib\/schalterKarte\.js$/.test(v))).toBe(true);
    expect(r.verboten.some((v) => /autopilotRessourcen\/planer\.js$/.test(v))).toBe(true);
  });
  it("rien de posé : clé AUS partout (défaut de la carte), même clé « an » sur la carte", () => {
    NEU.neuberechnenEinrichten(null);
    try {
      karte("an");
      expect(NEU.neuberechnenAn()).toBe(false);
      expect(NEU.neuBewertungLauf(null, A)).toBeNull();
      expect(NEU.neuBewertungMerken(A)).toBeNull();
      const [ae, d] = REEL[0];
      expect(NEU.neuBewerten168(ae, d, { an: true })).toEqual(ALT.neuBewerten168(ae, d, { an: false }));
    } finally { NEU.neuberechnenEinrichten({ an: () => schalterAn(NEU.V2_NEUBERECHNEN), motor: NEUBERECHNEN }); }
  });
});
