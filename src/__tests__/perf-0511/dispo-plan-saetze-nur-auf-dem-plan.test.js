// ============================================================
//  PERF 05.11.2026 · DISPO — les phrases du Beifahrer du plan ne se calculent
//  plus sur les écrans qui ne les lisent pas.
//
//  Mesuré (profil CPU de scripts/r355/boot-zeit.mjs, einsatzleiter, 390 px,
//  CPU ×4, build non minifié, après 6b9aabaa4) : dans Dispo (220 ms
//  inclusif), le plus gros poste est le `useMemo` de `planSaetze` —
//  `beifahrerPlanQuelle(...)` ≈ 26 ms —, alors que l'einsatzleiter s'ouvre
//  sur le cockpit et que les DEUX seuls lecteurs de `planSaetze` passent
//  `view==="plan"?planSaetze:undefined` (beifahrerJetzt et la porte du
//  tiroir Josan). Le mémo rend désormais `undefined` hors du plan et prend
//  `view==="plan"` dans ses dépendances : en entrant sur le plan, les
//  phrases se calculent (avec l'heure de ce moment-là).
//
//  Ce banc tient :
//   ① la source : le mémo est gardé par `view!=="plan"` et dépend de
//     `view==="plan"` ; tout lecteur de `planSaetze` dans App.jsx est gardé
//     par `view==="plan"` — un lecteur non gardé casserait l'équivalence ;
//   ② l'équivalence : ce que les lecteurs reçoivent est identique, sur le
//     plan comme ailleurs (règle d'avant copiée mot pour mot) ;
//   ③ le gain : une série de rendus hors plan ne coûte plus rien, contre
//     `beifahrerPlanQuelle` à chaque changement de dépendance avant.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { beifahrerPlanQuelle } from "../../lib/smart/beifahrerPlan.js";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const JETZT = "2026-10-12T06:00:00";

// ---- une semaine chargée : 8 Kästen × 7 jours × 4 personnes ----
const tagVoll = (i) => ({ uhrzeit: i % 3 ? "07:00-15:00" : "14:00-22:00", kunde: "InfraGO", anr: "A-" + i, ap: "Herr Brandt", tp: "Bf " + i });
const leerTag = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const NAMEN = Array.from({ length: 60 }, (_, i) => "MA " + i);
function woche(nr) {
  const blocks = Array.from({ length: 8 }, (_, b) => ({
    titles: Array(7).fill("Baustelle " + b),
    days: Array.from({ length: 7 }, (_, d) => tagVoll(b + d)),
    pers: Array.from({ length: 4 }, (_, p) => ({ perDay: Array.from({ length: 7 }, (_, d) => ({ ...leerTag(),
      funktion: "SiPo", gemeldet: NAMEN[(b * 4 + p + d + nr) % NAMEN.length], auto: p % 2 ? "X" : "" })) })),
    mat: [{ tag: 0, name: "Sperrbake", menge: 1 }],
  }));
  return { tag: "KW 42", monday: "2026-10-12", blocks };
}
const quellen = (nr) => ({
  week: woche(nr), jetzt: JETZT,
  maDokumente: NAMEN.map((n, i) => ({ id: "d" + i, typId: "t1", maName: n, ablaufAm: i % 7 ? "2027-01-01" : "2026-10-14", pruefung: { status: "geprueft" } })),
  dokumentTypen: [{ id: "t1", name: "Bahnarzt-Untersuchung", pflicht: true }],
  unterkunftFehlt: [], einstellungen: null,
  stammdaten: { mitarbeiter: NAMEN.map((n, i) => ({ id: "m" + i, name: n })) },
  fzZuordnungen: [{ id: "z1", mitarbeiterId: "m1", fahrzeugId: "f1", von: "2026-10-01" }],
  fzProtokolle: [{ fahrzeugId: "f1", art: "uebernahme", maName: "MA 1", km: 100 }],
  fahrzeuge: [{ id: "f1", kennzeichen: "GER-JS 42" }],
});

// ---- le mémo, modèle à dépendances (comme useMemo) ----
const memo = () => { let deps = null, wert; return (f, d) => {
  if (!deps || d.length !== deps.length || d.some((x, i) => !Object.is(x, deps[i]))) { deps = d; wert = f(); } return wert; }; };
// avant (6b9aabaa4) : toujours calculé
const vorher = (m, view, q) => m(() => beifahrerPlanQuelle(q), [q.week, q.maDokumente, q.stammdaten]);
// après : rien hors du plan
const nachher = (m, view, q) => m(() => (view !== "plan" ? undefined : beifahrerPlanQuelle(q)), [view === "plan", q.week, q.maDokumente, q.stammdaten]);
// ce que lisent beifahrerJetzt et la porte du tiroir
const gelesen = (view, planSaetze) => (view === "plan" ? planSaetze : undefined);

describe("PERF 05.11 · Dispo : planSaetze seulement sur le plan", () => {
  it("① la source : mémo gardé, dépendance posée, chaque lecteur gardé", () => {
    const zeile = APP.split("\n").find((l) => l.includes("const planSaetze=useMemo("));
    expect(zeile).toContain('useMemo(()=>view!=="plan"?undefined:beifahrerPlanQuelle(');
    const a = APP.indexOf("const planSaetze=useMemo(");
    const deps = APP.slice(a, APP.indexOf("]);", a) + 3);
    expect(deps).toMatch(/\[view==="plan",week,vwSchale\.maDokumente,/);
    // Les quatre lecteurs connus, gardés ; une fois ôtés (avec la définition et les commentaires),
    // plus AUCUNE mention de `planSaetze` ne doit rester : un lecteur neuf non gardé ferait rouge.
    expect([...APP.matchAll(/planSaetze:view==="plan"\?planSaetze:undefined/g)].length).toBe(4);   // S5-LAGE (23.12) : bandNeu ; A1 (24.12) : « Im Plan aufgefallen » (wochenHinweiseMelden), gardés comme les deux autres
    const rest = APP.replace(/\/\*[\s\S]*?\*\//g, "").replace(/planSaetze:view==="plan"\?planSaetze:undefined/g, "").replace("const planSaetze=", "");
    expect(rest.match(/\bplanSaetze\b/g)).toBeNull();
  });

  it("② les lecteurs reçoivent la même chose, sur le plan comme ailleurs", () => {
    const mV = memo(), mN = memo();
    const q1 = quellen(1), q2 = quellen(2);
    for (const [view, q] of [["cockpit", q1], ["plan", q1], ["plan", q2], ["unbest", q2], ["plan", q2], ["plan", q1], ["cockpit", q1]]) {
      const v = gelesen(view, vorher(mV, view, q)), n = gelesen(view, nachher(mN, view, q));
      expect(n).toEqual(v);
      if (view === "plan") expect(Array.isArray(n) && n.length > 0).toBe(true);   // la semaine parle : témoin positif
      else expect(n).toBeUndefined();
    }
  });

  it("③ le gain : 10 rendus hors plan, dépendances changeantes", () => {
    const qs = Array.from({ length: 10 }, (_, i) => quellen(i));
    for (const q of qs.slice(0, 3)) beifahrerPlanQuelle(q);   // chauffe
    const mV = memo(), mN = memo();
    const t0 = performance.now(); for (const q of qs) gelesen("cockpit", vorher(mV, "cockpit", q)); const tVorher = performance.now() - t0;
    const t1 = performance.now(); for (const q of qs) gelesen("cockpit", nachher(mN, "cockpit", q)); const tNachher = performance.now() - t1;
    console.log(`planSaetze hors plan, 10 rendus : avant ${tVorher.toFixed(1)} ms, après ${tNachher.toFixed(2)} ms`);
    expect(tNachher * 10).toBeLessThan(tVorher);
  });
});
