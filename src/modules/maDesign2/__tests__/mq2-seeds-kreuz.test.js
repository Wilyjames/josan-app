// ============================================================
//  08.11 · MA-DESIGN-2b (A, inventaire MA M26) — BANC CROISÉ DES SEEDS MA : tous les fragments `seedPalette.*.js`
//  présents (Heute/coque 1b, Plan/Stunden/Tank/Chat 2b, Profil c1, Team b1/b2, b3…) chargés ENSEMBLE, par le même
//  glob et le même assembleur que l'app (paletteWelt) — sur la branche du train, ils y sont tous.
//   ① aucun fragment ne contredit un autre : l'assembleur écrase en silence (demoStates[k] = v) et garde la 1re
//     personne d'un id. On rejoue l'assemblage fragment par fragment, dans SON ordre : tout ce qu'un fragment a posé
//     (feuille d'objet, élément de liste par id) doit survivre aux suivants ; un même id de personne, un même nom ;
//   ② la Verfügbarkeit de ma-13 vue identique par Heute et par le Profil : la même clé `verf` (VOM_LADER → état React,
//     lue par les deux) ; Heute (verfuegbarkeitOffen, la prod) montre « Verfügbarkeit pflegen » ⇔ le Profil n'a aucun
//     jour posé dans ses 3 semaines ; et dk-heute.png montre « Verfügbarkeit pflegen » (rangée SPÄTER) → aucun jour ;
//   ③ le Plan s'ouvre sur la semaine du jour (règle de L1442, déjà bancée en M1 : mq2-woche-urlaub ①) — ici jugée sur
//     le monde assemblé de TOUS les fragments : au 09.11 → la semaine du lundi 09.11.
//  Mutants (un par point) : un fragment qui remplace `msgs` ; un autre nom pour ma-13 ; un jour posé le 12.11 ;
//  l'ancienne ligne L1442.
// ============================================================
import { describe, it, expect } from "vitest";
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
  return { heutePflegen: verfuegbarkeitOffen(verf, ICH, JETZT), profilTage };
};

/** ③ la règle de L1442 telle qu'écrite dans App.jsx, appliquée au monde assemblé. */
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8").split("\n");
const regel = (zeile, d) => {
  let wi = null; new Function("d", "setWi", "weekIndexForDate", "today0", zeile.replace(/\/\/.*$/, "").trim())(d, (v) => { wi = v; }, weekIndexForDate, () => JETZT);
  return wi;
};
const montag = (w) => { const m = new Date(w.monday); return `${m.getFullYear()}-${m.getMonth() + 1}-${m.getDate()}`; };

describe("MA-DESIGN-2b · banc croisé des seeds MA (M26)", () => {
  const welt = paletteWelt(BASIS, FRAGMENTE);
  it("① tous les fragments chargés ensemble ne se contredisent pas", () => {
    expect(ordnung(FRAGMENTE).length).toBeGreaterThanOrEqual(5);           // 1b (Heute, Tabbar) + 2b (Plan, Stunden, Tank, Chat) au moins
    expect(widersprueche(FRAGMENTE)).toEqual([]);
  });
  it("② Verfügbarkeit de ma-13 : une seule source, Heute et Profil d'accord, et comme dk-heute.png", () => {
    expect(VOM_LADER).toContain("verf");                                      // l'état React que Heute et le Profil lisent
    const s = verfSicht(welt);
    expect(s.heutePflegen).toBe(s.profilTage.length === 0);
    expect(s, "dk-heute.png : « Verfügbarkeit pflegen » (SPÄTER) — aucun jour posé dans les 3 semaines du Profil").toEqual({ heutePflegen: true, profilTage: [] });
  });
  it("③ le Plan s'ouvre sur la semaine du jour, sur le monde de tous les fragments", () => {
    const z = APP[1441];
    const wi = regel(z, welt);
    expect(montag(welt.weeks[wi])).toBe("2026-11-9");
    expect(montag(welt.weeks[regel("    setWi(d.weeks.length>1?1:0);", welt)])).not.toBe("2026-11-9");   // mutant : l'ancienne ligne
  });
  it("mutants : `msgs` remplacé, un autre nom pour ma-13, un jour posé le 12.11 → rouge", () => {
    const fremd = (palette) => ({ ...FRAGMENTE, "../zzz/seedPalette.mutant.js": { mutantPalette: palette } });
    expect(widersprueche(fremd(() => ({ msgs: [] }))).some((x) => /efface\/change msgs/.test(x))).toBe(true);
    expect(widersprueche(fremd(() => ({ mitarbeiter: [{ id: ICH, name: "MA-99" }] }))).some((x) => /ma-13 s'appelle « MA-99 »/.test(x))).toBe(true);
    const w2 = paletteWelt(BASIS, fremd(() => ({ verf: { [ICH]: { "2026-11-12": "nein" } } })));
    expect(verfSicht(w2)).toEqual({ heutePflegen: false, profilTage: ["2026-11-12"] });
  });
});
