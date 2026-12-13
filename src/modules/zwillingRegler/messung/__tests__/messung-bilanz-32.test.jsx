// ============================================================
//  MESURE · ligne 32 (clé zwilling:messung_alles_1213) — « Kette der Stunde » : le maillon 7 « Bilanz » mesuré depuis
//  les Abrufe du LV (heures seulement, quantités seules), au lieu de « nicht gemessen · ohne Quelle ».
//   ① AUS : la mesure est celle d'hier, à l'objet près (projets fournis ou non).
//   ② AN : maillon 7 gemessen, Quelle nommée ; heures appelées bornées par les heures nachgewiesen ; le reste « offen » ;
//      aucune perte inventée : la Lücke est inchangée ; les pertes se télescopent toujours.
//   ③ sans projet à positions en heures, ou sans LN lus : maillon 7 reste « nicht gemessen ».
//   ④ aucun montant : les prix des positions ne sortent jamais.
//   ⑤ la lecture : AUS → aucun champ `projekte` ; AN → state:projekte lu, lecture tombée → pas de champ.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import * as W from "../../__tests__/hotfix-kette-1213.welt.js";

vi.setConfig({ testTimeout: 120000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const WAHR = { "zwilling:stundenkette_1213": "an", "fix:stundenkette_wahrheit_1213": "an" };
const MESS = { ...WAHR, "zwilling:messung_alles_1213": "an" };

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const woche = await import("../../../../lib/woche.js");
  woche.setBestaetigungsTor(W.bestaetigungsTor());
  woche.setDurchfuehrung({});
  return { ...(await import("../../components/StundenKette.jsx")), ...(await import("../../kettePremium/wahrheit.js")) };
}
const pos = (preis) => [{ nr: "1", einheit: "h", preis }, { nr: "2", einheit: "m", preis: 99 }];
/** A : 100 h appelées (moins que nachgewiesen) ; B : 5000 h appelées (bornées par nachgewiesen) ; C : positions sans heures. */
const projekte = () => [
  { id: "p1", titel: "Projekt Nord", baustellen: [W.BAUSTELLEN.A], lose: [{ positionen: pos(4711.5), abrufe: [{ datum: "2026-12-03", mengen: { "1": 60, "2": 999 } }, { datum: "2026-12-09", mengen: { "1": 40 } }, { datum: "2026-11-20", mengen: { "1": 777 } }] }] },
  { id: "p2", titel: "Projekt Süd", baustellen: [W.BAUSTELLEN.B], lose: [{ positionen: pos(1234.25), abrufe: [{ datum: "2026-12-04", mengen: { "1": 5000 } }] }] },
  { id: "p3", titel: "Projekt Brücke", baustellen: [W.BAUSTELLEN.C], lose: [{ positionen: [{ nr: "1", einheit: "m", preis: 3 }], abrufe: [{ datum: "2026-12-04", mengen: { "1": 50 } }] }] },
];
const daten = (extra = {}) => ({ weeks: W.wochen(), lnState: W.lnState(), soll: null, stand: W.JETZT, ...W.erfasst(), zukunft: W.zukunft(), ...extra });
const g = (k, nr) => k.kette.glieder.find((x) => x.nr === nr);

describe("① AUS : la mesure d'hier", () => {
  it("projets fournis ou non : objet identique, maillon 7 « ohne_quelle »", async () => {
    const M = await lade(WAHR);
    const a = M.ketteBerechnen(daten(), W.faelle(), W.HEUTE);
    const b = M.ketteBerechnen(daten({ projekte: projekte() }), W.faelle(), W.HEUTE);
    expect(b).toEqual(a);
    expect(g(a, 7).status).toBe("ohne_quelle");
  });
});

describe("② AN : maillon 7 mesuré depuis les Abrufe", () => {
  it("gemessen, Quelle nommée, borné par nachgewiesen, reste offen, Lücke inchangée", async () => {
    const M = await lade(MESS);
    const ohne = M.ketteBerechnen(daten(), W.faelle(), W.HEUTE);
    const mit = M.ketteBerechnen(daten({ projekte: projekte() }), W.faelle(), W.HEUTE);
    expect(g(ohne, 7).status).toBe("ohne_quelle");
    const g7 = g(mit, 7), g5 = g(mit, 5);
    expect(g7.status).toBe("gemessen");
    expect(g7.quelle).toBe("LV-Tracker (Abrufe der LN, nur Mengen)");
    expect(g7.verlust).toBe(0);
    // A : 100 h appelées dans la période (l'Abruf du 20.11 est hors période) ; B : borné par ses heures nachgewiesen
    const t = Object.fromEntries(g7.teile.map((x) => [x.projekt, x]));
    const t5 = Object.fromEntries(g5.teile.map((x) => [x.projekt, x]));
    expect(t[W.BAUSTELLEN.A].ja).toBe(100);
    expect(t[W.BAUSTELLEN.B].ja).toBe(t5[W.BAUSTELLEN.B].ja);
    expect(t[W.BAUSTELLEN.C] ? t[W.BAUSTELLEN.C].ja : 0).toBe(0);
    expect(g7.stunden).toBeLessThanOrEqual(g5.stunden);
    expect(Math.round((g7.stunden + g7.offen) * 10)).toBe(Math.round((g5.stunden + g5.offen) * 10));
    expect(mit.kette.luecke).toBe(ohne.kette.luecke);
    expect(mit.kette.glieder.reduce((s, x) => s + x.verlust, 0)).toBeCloseTo(mit.kette.luecke, 5);
    expect(mit.kette.letzte).toBe(7);
    expect(g(mit, 6)).toEqual(g(ohne, 6));   // le maillon 6 garde sa propre mesure (HF1, ligne 31) : la ligne 32 n'y touche pas
  });
  it("l'écran dit la source et ne montre aucun montant", async () => {
    const M = await lade(MESS);
    const html = r(h(M.StundenKetteAnsicht, { daten: daten({ projekte: projekte() }), faelle: W.faelle(), heute: W.HEUTE, jetzt: new Date(W.JETZT), darf: true }));
    const txt = html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");
    expect(txt).not.toMatch(/€|4711|4\.711|1234|1\.234/);
    const b = r(h(M.StundenKetteAnsicht, { daten: daten(), faelle: W.faelle(), heute: W.HEUTE, jetzt: new Date(W.JETZT), darf: true }));
    expect(html).not.toBe(b);
  });
});

describe("③ rien à juger : « nicht gemessen »", () => {
  it("aucun projet à positions en heures", async () => {
    const M = await lade(MESS);
    const k = M.ketteBerechnen(daten({ projekte: [projekte()[2]] }), W.faelle(), W.HEUTE);
    expect(g(k, 7).status).toBe("ohne_quelle");
  });
  it("LN pas lus : rien n'est nachgewiesen, le maillon 7 ne se juge pas", async () => {
    const M = await lade(MESS);
    const k = M.ketteBerechnen(daten({ projekte: projekte(), lnState: null }), W.faelle(), W.HEUTE);
    expect(g(k, 7).status).not.toBe("gemessen");
  });
  it("aucun Abruf dans la période : « noch nicht erfasst », jamais une perte", async () => {
    const M = await lade(MESS);
    const p = projekte().slice(0, 1).map((x) => ({ ...x, lose: [{ ...x.lose[0], abrufe: [{ datum: "2026-11-20", mengen: { "1": 777 } }] }] }));
    const k = M.ketteBerechnen(daten({ projekte: p }), W.faelle(), W.HEUTE);
    expect(g(k, 7).status).toBe("nicht_erfasst");
    expect(g(k, 7).verlust).toBe(0);
  });
});

describe("⑤ la lecture", () => {
  const stand = (werte) => async (k) => (k in werte ? (werte[k] === "fall" ? { gefallen: true } : { wert: werte[k] }) : { wert: null });
  it("les projets sont lus par le chargeur commun (HF1, ligne 26) — la ligne 32 n'ajoute aucune lecture ; tombée : null", async () => {
    await lade(WAHR);
    let L = await import("../../stundenKetteLaden.js");
    const aus = await L.wahrLesen("2026-12-07", W.HEUTE, { stand: stand({ "state:projekte": projekte() }) });
    await lade(MESS);
    L = await import("../../stundenKetteLaden.js");
    const an = await L.wahrLesen("2026-12-07", W.HEUTE, { stand: stand({ "state:projekte": projekte() }), rpc: async () => ({ data: null, error: { code: "42501" } }) });
    expect(an.projekte).toEqual(aus.projekte);
    expect(an.projekte.length).toBe(3);
    const fall = await L.wahrLesen("2026-12-07", W.HEUTE, { stand: stand({ "state:projekte": "fall" }), rpc: async () => ({ data: null, error: { code: "42501" } }) });
    expect(fall.projekte).toBe(null);
  });
});

describe("⑥ le Leitstand (base HF1, magasins lus) : la même règle au maillon 7", () => {
  it("clé messung : aucun Abruf manquant n'est une perte ; Ist = heures appelées bornées ; le reste offen ; HF1 seul : la règle d'hier", async () => {
    const { nurFreigabeStatus, nurIstErfasst } = await import("../../leitstand/laden.js");
    const leit = async (karte) => {
      const M = { ...(await lade(karte)), ...(await import("../../leitstand/kette.js")) };
      const e = W.erfasst();
      return M.ketteVoll(W.wochen(), { lnState: W.lnState(), istState: nurFreigabeStatus(e.ist), projekte: projekte(), bis: W.HEUTE, stand: W.JETZT,
        wahr: { durch: e.durch, ist: nurIstErfasst(e.ist), anwesen: e.anwesen } }).kette;
    };
    const hf1 = await leit(WAHR);
    const mit = await leit(MESS);
    const g7 = mit.glieder[6];
    expect(g7.gemessen).toBe(true);
    expect(g7.verlust).toBe(0);
    expect(g7.offen).toBeGreaterThan(0);
    expect(mit.luecke).toBeLessThanOrEqual(hf1.luecke);
    expect(mit.glieder.slice(0, 6).map((g) => g.verlust)).toEqual(hf1.glieder.slice(0, 6).map((g) => g.verlust));
  });
});
