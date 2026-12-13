// ============================================================
//  MESURE · ligne 44 (clé zwilling:messung_alles_1213) — « l'écart remonte dans une seule unité » : le Leitstand
//  (ketteVoll) et la Kette der Stunde (ketteWahrRechnen) avaient deux Lücken pour la même période (le Leitstand comptait
//  « noch nicht erfasst » comme une perte). Sous la clé, avec les magasins du constat (`wahr`), les deux disent la même
//  Lücke et la même perte à chaque maillon de 2 à 5 ; l'offen est dit à part ; l'Ist reste les heures « ja ».
//   ① AUS / sans `wahr` : ketteVoll d'hier, à l'objet près.
//   ② AN + wahr : même Lücke, mêmes pertes, même Engpass, sur les mondes de HF1 (prod, erfasst, rien lu).
//   ③ les pertes affichées se télescopent exactement sur la Lücke ; aucun maillon 6/7 ne perd une heure.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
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
  return { ...(await import("../../leitstand/kette.js")), ...(await import("../../kettePremium/wahrheit.js")) };
}
const WELTEN = {
  prod: { durch: {}, ist: {}, anwesen: {}, ln: W.lnState() },
  erfasst: { ...W.erfasst(), ln: W.lnState() },
  ohneLn: { ...W.erfasst(), ln: null },
  nichtsGelesen: { durch: null, ist: null, anwesen: null, ln: null },
};
const wahrDaten = (m) => ({ weeks: W.wochen(), lnState: m.ln, durch: m.durch, ist: m.ist, anwesen: m.anwesen, stand: W.JETZT, zukunft: W.zukunft() });

describe("① sans wahr : ketteVoll d'hier", () => {
  it("clé AN sans magasins, ou clé AUS avec : objet identique à hier", async () => {
    const A = await lade(WAHR);
    const hier = A.ketteVoll(W.wochen(), { lnState: W.lnState(), projekte: [], bis: W.HEUTE, stand: W.JETZT });
    const ausMit = A.ketteVoll(W.wochen(), { lnState: W.lnState(), projekte: [], bis: W.HEUTE, stand: W.JETZT });
    const M = await lade(MESS);
    const anOhne = M.ketteVoll(W.wochen(), { lnState: W.lnState(), projekte: [], bis: W.HEUTE, stand: W.JETZT });
    expect(anOhne).toEqual(hier);
    expect(ausMit).toEqual(hier);
    expect(JSON.stringify(hier)).not.toMatch(/"offen"|verlustRoh|huelle/);
  });
});

describe("② une seule unité : Leitstand = Kette der Stunde", () => {
  for (const [name, m] of Object.entries(WELTEN)) {
    it(`monde ${name} : même Lücke, mêmes pertes 2–5, même Engpass`, async () => {
      const M = await lade(MESS);
      const wahr = M.ketteBerechnen(wahrDaten(m), W.faelle(), W.HEUTE).kette;
      const leit = M.ketteVoll(W.wochen(), { lnState: m.ln, projekte: [], bis: W.HEUTE, stand: W.JETZT, wahr: m }).kette;
      expect(leit.luecke).toBe(wahr.luecke);
      for (const nr of [2, 3, 4, 5]) {
        const a = leit.glieder[nr - 1], b = wahr.glieder[nr - 1];
        expect(a.verlust, `maillon ${nr}`).toBe(b.verlust);
        expect(a.gemessen, `maillon ${nr}`).toBe(b.gemessen);
        if (b.gemessen) { expect(a.wirksam, `maillon ${nr}`).toBe(b.wirksam); expect(a.offen, `maillon ${nr}`).toBe(b.offen); }
      }
      expect(leit.engpass).toBe(wahr.engpass);
      expect(leit.glieder[0].stunden).toBe(wahr.glieder[0].stunden);
      // ③
      expect(Math.round(leit.glieder.reduce((s, g) => s + g.verlust, 0) * 10)).toBe(Math.round((leit.luecke || 0) * 10));
      expect(leit.glieder[5].verlust).toBe(0);
      expect(leit.glieder[6].verlust).toBe(0);
      if (leit.luecke != null) expect(leit.luecke).toBeLessThanOrEqual(leit.glieder[0].stunden);
    });
  }
  it("le monde de la capture : la Lücke du Leitstand n'est plus plus grande que celle de la Kette der Stunde", async () => {
    const A = await lade(MESS);
    const alt = A.ketteVoll(W.wochen(), { lnState: W.lnState(), projekte: [], bis: W.HEUTE, stand: W.JETZT }).kette;
    const neu = A.ketteVoll(W.wochen(), { lnState: W.lnState(), projekte: [], bis: W.HEUTE, stand: W.JETZT, wahr: WELTEN.erfasst }).kette;
    const wahr = A.ketteBerechnen(wahrDaten(WELTEN.erfasst), W.faelle(), W.HEUTE).kette;
    expect(alt.luecke).toBeGreaterThan(wahr.luecke);   // le défaut constaté par Q1 (#44)
    expect(neu.luecke).toBe(wahr.luecke);
  });
});

describe("④ plus de forfait de 8 h", () => {
  const fall = { id: "f1", regel: "einweisung_fehlt", anzahl: 2 };
  it("AUS : le forfait d'hier (16 h geschätzt) ; AN : heures inconnues (null), jamais inventées ; une Schicht du plan reste mesurée", async () => {
    await lade(WAHR);
    let Z = await import("../../leitstand/ziele.js");
    let E = await import("../../etape4/profilRegelkreis.js");
    expect(Z.stundenVoll(fall, [])).toEqual({ h: 16, art: "geschaetzt" });
    expect(E.stundenVon(fall)).toEqual({ h: 16, geschaetzt: true });
    await lade(MESS);
    Z = await import("../../leitstand/ziele.js");
    E = await import("../../etape4/profilRegelkreis.js");
    expect(Z.stundenVoll(fall, [])).toBe(null);
    expect(E.stundenVon(fall)).toBe(null);
    expect(Z.stundenVoll({ ...fall, stunden: 6 }, [])).toEqual({ h: 6, art: "gemessen" });
    expect(E.stundenVon({ ...fall, stunden: 6 })).toEqual({ h: 6, geschaetzt: false });
    const x = { sid: "s1", iso: "2026-12-14", baustelle: "B", stunden: 8.5, geplant: true, e: { name: "N" } };
    expect(Z.stundenVoll({ ...fall, sid: "s1" }, [x])).toEqual({ h: 8.5, art: "plan" });
  });
});

describe("⑤ le héros premium ne dit jamais « angekommen » pour de l'offen", () => {
  it("offen au dernier maillon mesuré : art « offen », part confirmée seulement ; sans offen : la phrase d'hier", async () => {
    const M = await lade(MESS);
    const { heldSatz } = await import("../../leitstandPremium/modell.js");
    const neu = M.ketteVoll(W.wochen(), { lnState: W.lnState(), projekte: [], bis: W.HEUTE, stand: W.JETZT, wahr: WELTEN.erfasst });
    const h = heldSatz(neu);
    expect(h.art === "offen" || h.art === "engpass").toBe(true);
    expect(h.offen).toBeGreaterThan(0);
    const letzte = neu.kette.glieder.filter((g) => g.gemessen).pop();
    expect(h.anteil).toBeCloseTo(letzte.wirksam / neu.kette.glieder[0].wirksam, 5);
    const alt = M.ketteVoll(W.wochen(), { lnState: W.lnState(), projekte: [], bis: W.HEUTE, stand: W.JETZT });
    expect(heldSatz(alt)).not.toHaveProperty("offen");
  });
});

describe("⑥ « Beauftragt » = les heures planifiées (plan des Einsätze), pour tous les chantiers", () => {
  const PROJ = [{ id: "p-a", titel: "Projekt A (erfunden)", baustellen: [W.BAUSTELLEN.A], nachtragModell: true, zeitraum: { von: "2026-11-30", bis: "2027-01-29" },
    lose: [{ id: "l1", positionen: [{ nr: "01.01.0010", einheit: "h", kurztext: "[h] Sicherungsaufsicht", mengeLV: 3000 }], abrufe: [] }] }];
  it("AUS : l'enveloppe du contrat pour le projet ; AN (avec ou sans magasins, semaine passée ou à venir) : le plan, l'enveloppe à côté", async () => {
    const A = await lade(WAHR);
    const plan = A.ketteVoll(W.wochen(), { lnState: W.lnState(), projekte: [], bis: W.HEUTE }).kette.glieder[0].stunden;
    const ausH = A.ketteVoll(W.wochen(), { lnState: W.lnState(), projekte: PROJ, bis: W.HEUTE }).kette.glieder[0].stunden;
    expect(ausH).not.toBe(plan);   // hier : l'enveloppe remplaçait le plan pour le projet
    const M = await lade(MESS);
    for (const opt of [{}, { wahr: WELTEN.erfasst }]) {
      const v = M.ketteVoll(W.wochen(), { lnState: W.lnState(), projekte: PROJ, bis: W.HEUTE, ...opt });
      expect(v.kette.glieder[0].stunden).toBe(plan);
    }
    const vor = M.ketteVoll([W.wochen()[1]], { projekte: PROJ, vorschau: true });
    const vorPlan = M.ketteVoll([W.wochen()[1]], { projekte: [], vorschau: true });
    expect(vor.kette.glieder[0].stunden).toBe(vorPlan.kette.glieder[0].stunden);
    const mitHuelle = M.wochenMessenVoll(W.wochen(), { lnState: W.lnState(), projekte: PROJ, bis: W.HEUTE });
    expect(Object.values(mitHuelle.jeProjekt).some((m) => m.glieder[1] && m.glieder[1].huelle && m.glieder[1].huelle.stunden > 0)).toBe(true);
  });
});
