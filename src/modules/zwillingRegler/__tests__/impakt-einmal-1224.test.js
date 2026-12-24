// 24.12.2026 (C4) — L'APERÇU CALCULE LA FILE UNE FOIS PAR MONDE, ET REND LA MÊME CHOSE QU'AVANT, À L'OCTET.
//  Mesure : la page Anträge se figeait une minute avec 64 échanges ouverts (36 files entières par demande). Données INVENTÉES.
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import * as F from "../../../data/backendFlag.js";
const Z = { n: 0 }, GRUND = { "entscheidungen:tausch_offen": "an" };
// ce qu'un aperçu coûte se compte aux lectures de `tauschOffen` : la file entière la lit, la distribution non
import { entscheidungen, entscheidungenFuerOhneVeroeffentlichung as fuer } from "../../../lib/entscheidungen.js";
import { impaktDiff, tauschImpakt, PROFILE } from "../etape5/impakt.js";
import { stundenImSpiel, nachEffekt } from "../etape5/gesten.js";
import { DROLE_LABEL } from "../../../lib/roles.js";

/** La fonction d'hier (ae178fef865), mot pour mot. */
const kurz = (e, profile) => ({ id: e.id, regel: e.regel, text: e.text, schwere: e.schwere, stunden: stundenImSpiel(e), ziel: e.ziel, profile });
function gestern({ vorher, nachher, profile = PROFILE }) {
  const leer = { oeffnet: [], schliesst: [], rot: 0, profile: [] };
  const ids = (w) => { try { return new Set(entscheidungen(w).filter((e) => !e.nichtGemessen).map((e) => e.id)); } catch { return new Set(); } };
  const a = ids(vorher), b = ids(nachher);
  const neu = new Set([...b].filter((x) => !a.has(x))), weg = new Set([...a].filter((x) => !b.has(x)));
  if (!neu.size && !weg.size) return leer;
  const auf = new Map(), zu = new Map(), jeProfil = [];
  for (const p of profile) {
    let fv = [], fn = [];
    try { fv = fuer(p, vorher); fn = fuer(p, nachher); } catch { continue; }
    const o = fn.filter((e) => neu.has(e.id)), s = fv.filter((e) => weg.has(e.id));
    for (const e of o) (auf.get(e.id) || auf.set(e.id, { e, p: [] }).get(e.id)).p.push(p);
    for (const e of s) (zu.get(e.id) || zu.set(e.id, { e, p: [] }).get(e.id)).p.push(p);
    if (o.length || s.length) jeProfil.push({ profil: p, label: DROLE_LABEL[p] || p, oeffnet: o.length, schliesst: s.length });
  }
  const liste = (m) => nachEffekt([...m.values()].map((x) => ({ ...x.e, _p: x.p }))).map((e) => kurz(e, e._p));
  const oeffnet = liste(auf);
  return { oeffnet, schliesst: liste(zu), rot: oeffnet.filter((e) => e.schwere === "rot").length, profile: jeProfil };
}

const TAUSCH = Array.from({ length: 12 }, (_, i) => ({ id: `t${i}`, typ: "tausch", status: "beantragt", ts: "2026-12-20T08:00:00Z", name: `Person ${i} (erfunden)`, tag: `2026-12-${20 + (i % 3)}`,
  schichtRef: { weekTag: "2026-12-21", block: 0, tag: i % 5, baustelle: `Baustelle ${i % 3}` } }));
const welt = (x = {}) => ({ jetzt: "2026-12-24T06:00:00.000Z", tauschOffen: TAUSCH, bestaetigungOffen: 9, vorschussOffen: 3, ...x });
const zaehlend = (w) => { const { tauschOffen, ...rest } = w; return Object.defineProperty(rest, "tauschOffen", { enumerable: true, configurable: true, get() { Z.n += 1; return tauschOffen; } }); };
beforeEach(() => { Z.n = 0; F._readFromFuerBank(GRUND); }); afterAll(() => F._readFromFuerBank({}));

describe("même résultat qu'hier", () => {
  for (const an of [[], ["zwilling:katalog_verteilung_1213", "zwilling:alt_rueckbau_1213", "zwilling:ein_zustand_1213"]]) it(`clés : ${an.length ? "AN" : "AUS"}`, () => {
    F._readFromFuerBank({ ...GRUND, ...Object.fromEntries(an.map((k) => [k, "an"])) });
    const alt = welt(), paare = [
      ...TAUSCH.map((t) => welt({ tauschOffen: TAUSCH.filter((x) => x !== t) })),
      welt({ tauschOffen: [] }), welt({ bestaetigungOffen: 0 }), welt({ bestaetigungOffen: 40, tauschOffen: [] }), welt({ akten: [{ id: "x", grund: "y" }] }), {},
    ];
    let bewegt = 0;
    for (const neu of paare) for (const [vorher, nachher] of [[alt, neu], [neu, alt]]) {
      const g = gestern({ vorher, nachher });
      expect(JSON.stringify(impaktDiff({ vorher, nachher }))).toBe(JSON.stringify(g));
      bewegt += g.oeffnet.length + g.schliesst.length;
    }
    expect(bewegt).toBeGreaterThan(10);   // sinon le banc ne prouve rien
  });
});

describe("une fois par monde", () => {
  it("douze demandes d'un même calcul lisent le monde d'avant une seule fois ; le calcul suivant le relit", async () => {
    entscheidungen(zaehlend(welt())); const eine = Z.n; expect(eine).toBeGreaterThan(0);
    const w = zaehlend(welt()); Z.n = 0;
    for (const t of TAUSCH) impaktDiff({ vorher: w, nachher: welt({ tauschOffen: TAUSCH.filter((x) => x !== t) }) });
    expect(Z.n).toBe(eine);
    await Promise.resolve();
    impaktDiff({ vorher: w, nachher: welt({ tauschOffen: [] }) });
    expect(Z.n).toBe(2 * eine);
  });
  it("le monde d'après n'est lu qu'une fois, pas une fois par profil", () => {
    entscheidungen(zaehlend(welt())); const eine = Z.n; Z.n = 0;
    impaktDiff({ vorher: welt({ tauschOffen: [] }), nachher: zaehlend(welt()) });
    expect(Z.n).toBe(eine);
  });
  it("tauschImpakt ferme toujours la bonne demande", () => {
    expect(tauschImpakt({ antrag: TAUSCH[3], welt: welt() }).schliesst.length).toBeGreaterThan(0);
  });
});
