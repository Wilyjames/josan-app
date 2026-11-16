// ============================================================
//  08.11 · MA-DESIGN-2b (A, inventaire MA M26) — BANC CROISÉ DES SEEDS MA : tous les fragments `seedPalette.*.js`
//  présents (Heute/coque 1b, Plan/Stunden/Tank/Chat 2b, Profil c1, Team b1/b2, b3…) chargés ENSEMBLE, par le même
//  glob et le même assembleur que l'app (paletteWelt) — sur la branche du train, ils y sont tous.
//   ① aucun fragment ne contredit un autre : l'assembleur écrase en silence (demoStates[k] = v) et garde la 1re
//     personne d'un id. On rejoue l'assemblage fragment par fragment, dans SON ordre : tout ce qu'un fragment a posé
//     (feuille d'objet, élément de liste par id) doit survivre aux suivants ; un même id de personne, un même nom ;
//   ② la Verfügbarkeit de ma-13 vue identique par Heute et par le Profil : la même clé `verf` (VOM_LADER → état React,
//     lue par les deux) ; RÈGLE TRANCHÉE (A, M2 option c ; 1b 8f4f3740cb) : Heute (verfuegbarkeitOffen, la prod) montre
//     « Verfügbarkeit pflegen » tant qu'UNE des 3 semaines calendaires à venir (lun.–dim., la semaine en cours à partir
//     d'aujourd'hui) n'a aucun jour posé dans le Profil ; elle part quand les 3 semaines en ont chacune au moins un.
//     Cas : c1 (18/21/22.11, tous en KW 47) → reste ; 3 semaines tenues → part ; et dk-heute.png la montre ;
//   ③ le Plan s'ouvre sur la semaine du jour (règle de L1442, déjà bancée en M1 : mq2-woche-urlaub ①) — ici jugée sur
//     le monde assemblé de TOUS les fragments : au 09.11 → la semaine du lundi 09.11.
//  Mutants (un par point) : un fragment qui remplace `msgs` ; un autre nom pour ma-13 ; un jour posé le 12.11 ;
//  l'ancienne ligne L1442.
// ============================================================
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { paletteWelt } from "../../ma-design/seedPalette.js";
import { VOM_LADER } from "../paletteVersen.js";
import { verfuegbarkeitOffen } from "../../maHeute/logic.js";
import { weekIndexForDate } from "../../../lib/woche.js";

// Le glob de l'assembleur (`../**/seedPalette.*.js` depuis ma-design/), clés ramenées aux siennes : même ordre.
const ROH = import.meta.glob("../../**/seedPalette.*.js", { eager: true });
const FRAGMENTE = Object.fromEntries(Object.entries(ROH).map(([p, m]) => ["../" + p.slice("../../".length), m]));
const BASIS = { stammdaten: {} };
const JETZT = new Date(2026, 10, 9, 10, 0);
const ICH = "ma-13";
const ordnung = (fr) => Object.keys(fr).filter((p) => fr[p]).sort((a, b) => (fr[a].reihenfolge || 50) - (fr[b].reihenfolge || 50) || a.localeCompare(b));

/** Ce que `alt` a posé et que `neu` n'a plus (feuilles d'objets ; listes : élément par id, sinon par valeur). */
const verloren = (alt, neu, pfad = "") => {
  if (alt === neu) return [];
  if (Array.isArray(alt)) {
    if (!Array.isArray(neu)) return [pfad];
    const sch = (x) => (x && typeof x === "object" && "id" in x ? "id:" + x.id : JSON.stringify(x));
    const n = new Map(neu.map((x) => [sch(x), x]));
    return alt.flatMap((x) => (n.has(sch(x)) ? verloren(x, n.get(sch(x)), `${pfad}[${sch(x)}]`) : [`${pfad}[${sch(x)}]`]));
  }
  if (alt && typeof alt === "object") {
    if (!neu || typeof neu !== "object") return [pfad];
    return Object.keys(alt).flatMap((k) => (k in neu ? verloren(alt[k], neu[k], `${pfad}.${k}`) : [`${pfad}.${k}`]));
  }
  return JSON.stringify(alt) === JSON.stringify(neu) ? [] : [pfad];
};

/** ① rejoue l'assemblage, fragment par fragment, et rend les contradictions. */
const widersprueche = (fr) => {
  const R = []; const reihe = ordnung(fr); let vorher = paletteWelt(BASIS, {});
  const namen = new Map();
  for (let i = 0; i < reihe.length; i++) {
    const p = reihe[i]; const m = fr[p];
    // les personnes que CE fragment pose, seul (objet `mitarbeiter` comme h.person des fragments par défaut)
    let allein; try { allein = paletteWelt(BASIS, { [p]: m }).stammdaten.mitarbeiter; } catch { allein = []; }
    for (const ma of allein) {
      if (namen.has(ma.id) && namen.get(ma.id).name !== ma.name) R.push(`${p} : ${ma.id} s'appelle « ${ma.name} », ${namen.get(ma.id).p} l'appelle « ${namen.get(ma.id).name} »`);
      else if (!namen.has(ma.id)) namen.set(ma.id, { name: ma.name, p });
    }
    const nachher = paletteWelt(BASIS, Object.fromEntries(reihe.slice(0, i + 1).map((q) => [q, fr[q]])));
    for (const k of Object.keys(vorher.demoStates)) if (k !== "wa")
      for (const v of verloren(vorher.demoStates[k], nachher.demoStates[k], k)) R.push(`${p} efface/change ${v}`);
    vorher = nachher;
  }
  return R;
};

/** ② ce que montrent Heute et le Profil de la Verfügbarkeit de ma-13. */
const verfSicht = (welt) => {
  const verf = welt.demoStates.verf; const mine = (verf && verf[ICH]) || {};
  const t0 = new Date(JETZT.getFullYear(), JETZT.getMonth(), JETZT.getDate());
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const profilTage = Array.from({ length: 21 }, (_, i) => iso(new Date(t0.getFullYear(), t0.getMonth(), t0.getDate() + i))).filter((d) => mine[d]);
  // jours posés par semaine calendaire (lundi 09.11, 16.11, 23.11), à partir d'aujourd'hui — la règle, écrite à part
  const mo = new Date(t0); mo.setDate(t0.getDate() - ((t0.getDay() + 6) % 7));
  const wochen = [0, 1, 2].map((w) => Array.from({ length: 7 }, (_, i) => new Date(mo.getFullYear(), mo.getMonth(), mo.getDate() + w * 7 + i))
    .filter((d) => d >= t0 && mine[iso(d)]).length);
  return { heutePflegen: verfuegbarkeitOffen(verf, ICH, JETZT), profilTage, wochen };
};
/** La règle tranchée : « pflegen » tant qu'une des 3 semaines n'a aucun jour. */
const regelPflegen = (s) => s.wochen.some((n) => n === 0);
/** L'ancienne règle (avant 8f4f3740cb) : « pflegen » ⇔ aucun jour dans les 21 jours — le mutant. */
const alteRegel = (s) => s.profilTage.length === 0;
const mitVerf = (tage) => paletteWelt(BASIS, { ...FRAGMENTE, "../zzz/seedPalette.verf.js": { verfPalette: () => ({ verf: { [ICH]: tage } }) } });
const C1 = { "2026-11-18": "plus", "2026-11-21": "nein", "2026-11-22": "nein" };   // PROFIL_VERF de c1
const DREI = { "2026-11-10": "plus", "2026-11-17": "nein", "2026-11-24": "plus" };  // une par semaine

/** ③ la règle de L1442 telle qu'écrite dans App.jsx, appliquée au monde assemblé. */
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8").split("\n");
const regel = (zeile, d) => {
  let wi = null; new Function("d", "setWi", "weekIndexForDate", "today0", zeile.replace(/\/\/.*$/, "").trim())(d, (v) => { wi = v; }, weekIndexForDate, () => JETZT);
  return wi;
};
const montag = (w) => { const m = new Date(w.monday); return `${m.getFullYear()}-${m.getMonth() + 1}-${m.getDate()}`; };

describe("MA-DESIGN-2b · banc croisé des seeds MA (M26)", () => {
  // une seule horloge pour tout le banc : les seeds datés relativement (chat) donnent les mêmes valeurs à chaque assemblage
  beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); });
  afterAll(() => { vi.useRealTimers(); });
  let welt; beforeAll(() => { welt = paletteWelt(BASIS, FRAGMENTE); });
  it("① tous les fragments chargés ensemble ne se contredisent pas", () => {
    expect(ordnung(FRAGMENTE).length).toBeGreaterThanOrEqual(5);           // 1b (Heute, Tabbar) + 2b (Plan, Stunden, Tank, Chat) au moins
    expect(widersprueche(FRAGMENTE)).toEqual([]);
  });
  it("② Verfügbarkeit de ma-13 : une seule source, Heute et Profil d'accord, et comme dk-heute.png", () => {
    expect(VOM_LADER).toContain("verf");                                      // l'état React que Heute et le Profil lisent
    const s = verfSicht(welt);
    expect(s.heutePflegen).toBe(regelPflegen(s));
    expect(s.heutePflegen, "dk-heute.png : « Verfügbarkeit pflegen » (SPÄTER)").toBe(true);
    // c1 : 18/21/22.11, tous en KW 47 → la ligne reste ; le Profil montre bien ses 3 jours
    const c1 = verfSicht(mitVerf(C1));
    expect(c1).toEqual({ heutePflegen: true, profilTage: ["2026-11-18", "2026-11-21", "2026-11-22"], wochen: [0, 3, 0] });
    expect(c1.heutePflegen).toBe(regelPflegen(c1));
    // 3 semaines tenues (au moins un jour chacune) → la ligne part
    const drei = verfSicht(mitVerf(DREI));
    expect(drei).toEqual({ heutePflegen: false, profilTage: ["2026-11-10", "2026-11-17", "2026-11-24"], wochen: [1, 1, 1] });
    expect(drei.heutePflegen).toBe(regelPflegen(drei));
  });
  it("③ le Plan s'ouvre sur la semaine du jour, sur le monde de tous les fragments", () => {
    const z = APP[1441];
    const wi = regel(z, welt);
    expect(montag(welt.weeks[wi])).toBe("2026-11-9");
    expect(montag(welt.weeks[regel("    setWi(d.weeks.length>1?1:0);", welt)])).not.toBe("2026-11-9");   // mutant : l'ancienne ligne
  });
  it("mutants : `msgs` remplacé, un autre nom pour ma-13, l'ancienne règle « aucun jour » → rouge", () => {
    const fremd = (palette) => ({ ...FRAGMENTE, "../zzz/seedPalette.mutant.js": { mutantPalette: palette } });
    expect(widersprueche(fremd(() => ({ msgs: [] }))).some((x) => /efface\/change msgs/.test(x))).toBe(true);
    expect(widersprueche(fremd(() => ({ mitarbeiter: [{ id: ICH, name: "MA-99" }] }))).some((x) => /ma-13 s'appelle « MA-99 »/.test(x))).toBe(true);
    // l'ancienne règle aurait retiré la ligne pour c1 : elle contredit la règle tranchée (et dk-heute.png)
    const c1 = verfSicht(mitVerf(C1));
    expect(alteRegel(c1)).toBe(false);
    expect(alteRegel(c1)).not.toBe(regelPflegen(c1));
    expect(alteRegel(c1)).not.toBe(c1.heutePflegen);
  });
});
