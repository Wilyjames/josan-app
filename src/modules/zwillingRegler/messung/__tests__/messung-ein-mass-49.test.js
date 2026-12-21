// ============================================================
//  MESURE · ligne 49 (clé zwilling:messung_alles_1213), posée sur la base de HF1 (e1feb20f74) — « trois actions du jour
//  triées par heures débloquées pour toute la chaîne » : deux mesures d'heures pour le même fait (leitstand/ziele.js
//  #stundenVoll / conceptReste/effekt.js#stundenFuerFakt). Sous la clé : UN lecteur, `faktTrifft` de la chaîne (HF1) —
//  le Leitstand (objectifs, « Jetzt zuerst », Ausnahmen) et le Kompass / Radar / bande disent les mêmes heures.
//  + les points de la ligne 44 qui manquaient chez HF1 (sous fix:stundenkette_wahrheit_1213) : le héros premium ne dit plus
//  « Die Kette hält … 100 % » tant que des heures sont offen ; le Regelkreis (etape4) n'a plus le forfait de 8 h.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import * as W from "../../__tests__/hotfix-kette-1213.welt.js";

vi.setConfig({ testTimeout: 120000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const BASIS = { "zwilling:stundenkette_1213": "an" };
const MESS = { ...BASIS, "zwilling:messung_alles_1213": "an" };
const WAHR = { ...BASIS, "fix:stundenkette_wahrheit_1213": "an" };

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const woche = await import("../../../../lib/woche.js");
  woche.setBestaetigungsTor(W.bestaetigungsTor());
  woche.setDurchfuehrung({});
  return { ...(await import("../../leitstand/kette.js")), ...(await import("../../leitstand/ziele.js")), ...(await import("../../leitstand/ausnahmen.js")),
    ...(await import("../../conceptReste/effekt.js")), ...(await import("../../conceptReste/plan.js")), ...(await import("../../leitstand/laden.js")),
    ...(await import("../../leitstandPremium/modell.js")), stundenVon: (await import("../../etape4/profilRegelkreis.js")).stundenVon };
}
const person = (b, i) => `Mitarbeiter ${b}${String(i + 1).padStart(2, "0")} (erfunden)`;
const FAKTEN = [
  { id: "a", regel: "einweisung_fehlt", text: "Einweisung fehlt", stunden: 12, aktion: { view: "qm" } },                                // heures portées
  { id: "b", regel: "schicht_problem", text: "Schicht mit Problem", sid: `${W.W50}-A-1`, aktion: { view: "plan" } },                   // une Schicht
  { id: "c", regel: "pflicht_vor_einsatz", text: "Pflicht", sid: `${W.W50}-B-2`, person: person("B", 0), aktion: { view: "ma" } },    // une Schicht, une personne
  { id: "d", regel: "material_nicht_bereit", text: "Material", baustelle: W.BAUSTELLEN.C, tag: "2026-12-09", aktion: { view: "mat" } }, // chantier + jour
  { id: "e", regel: "unterkunft_fehlt", text: "Unterkunft", betroffen: [{ person: person("D", 1), tag: "2026-12-10" }], aktion: { view: "uk" } },   // objets touchés
  { id: "f", regel: "ln_fehlt", text: "LN fehlt", aktion: { view: "ln" } },                                                               // rien
];
const plan = (M) => M.planSchichten(W.wochen());
const einsaetze = (M) => M.ketteVoll(W.wochen(), { lnState: W.lnState(), projekte: [], bis: "2026-12-31" }).einsaetze;

describe("① AUS : les deux mesures d'hier (elles divergent)", () => {
  it("forfait 8 h au Leitstand ; objets touchés : effekt les compte, le Leitstand non", async () => {
    const M = await lade(BASIS);
    expect(M.stundenVoll(FAKTEN[5], einsaetze(M))).toEqual({ h: 8, art: "geschaetzt" });
    expect(M.stundenVoll(FAKTEN[4], einsaetze(M))).toEqual({ h: 8, art: "geschaetzt" });
    expect(M.stundenFuerFakt(FAKTEN[4], plan(M), { heute: W.HEUTE }).h).toBe(8);
  });
});

describe("② AN (messung) : une seule mesure — Leitstand = Kompass / Radar / bande", () => {
  it("pour chaque sorte de fait, les mêmes heures ; sans Schicht nommée : inconnues (null), jamais un forfait", async () => {
    const M = await lade(MESS);
    const E = einsaetze(M), P = plan(M);
    for (const f of FAKTEN) {
      const a = M.stundenVoll(f, E), b = M.stundenFuerFakt(f, P, { heute: W.HEUTE });
      expect(a ? a.h : null, f.id).toBe(b ? b.h : null);
    }
    expect(M.stundenVoll(FAKTEN[0], E).h).toBe(12);
    expect(M.stundenVoll(FAKTEN[1], E).h).toBe(4 * 8);
    expect(M.stundenVoll(FAKTEN[2], E).h).toBe(8);         // la Schicht porte tout le trupp : le fait nominatif, sa personne seule
    expect(M.stundenVoll(FAKTEN[5], E)).toBe(null);
  });
  it("Ausnahmen rangées par ces heures ; sans heures : après, jamais 0", async () => {
    const M = await lade(MESS);
    const aus = M.ausnahmen(FAKTEN, { einsaetze: einsaetze(M), max: 10 });
    const h = aus.map((x) => x.stunden);
    const mit = h.filter((x) => x != null);
    expect(mit).toEqual([...mit].sort((x, y) => y - x));
    expect(h.indexOf(null)).toBeGreaterThanOrEqual(mit.length);
    expect(h).not.toContain(0);
  });
});

describe("③ les points de la ligne 44 qui manquaient (fix:stundenkette_wahrheit_1213)", () => {
  const leitstand = (M) => { const e = W.erfasst();
    return M.ketteVoll(W.wochen(), { lnState: W.lnState(), istState: M.nurFreigabeStatus(e.ist), bis: W.HEUTE, stand: W.JETZT,
      wahr: { durch: e.durch, ist: M.nurIstErfasst(e.ist), anwesen: e.anwesen } }); };
  it("le héros premium : offen au dernier maillon mesuré → « offen », part prouvée seulement ; AUS : la phrase d'hier", async () => {
    const M = await lade(WAHR);
    const v = leitstand(M);
    const h = M.heldSatz(v);
    const letzte = v.kette.glieder.filter((g) => g.gemessen).pop();
    expect(letzte.offen).toBeGreaterThan(0);
    expect(h.offen).toBe(letzte.offen);
    expect(["offen", "engpass"]).toContain(h.art);
    expect(h.anteil).toBeCloseTo(letzte.ist / v.kette.glieder[0].wirksam, 5);
    const A = await lade(BASIS);
    expect(A.heldSatz(A.ketteVoll(W.wochen(), { lnState: W.lnState(), bis: W.HEUTE }))).not.toHaveProperty("offen");
  });
  it("le Regelkreis (etape4) : plus de forfait de 8 h sous la clé ; AUS : le forfait d'hier", async () => {
    const f = { id: "x", regel: "einweisung_fehlt", anzahl: 2 };
    expect((await lade(BASIS)).stundenVon(f)).toEqual({ h: 16, geschaetzt: true });
    expect((await lade(WAHR)).stundenVon(f)).toBe(null);
    expect((await lade(WAHR)).stundenVon({ ...f, stunden: 5 })).toEqual({ h: 5, geschaetzt: false });
  });
});
