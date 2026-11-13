// ============================================================
//  09.11 · MA-DESIGN-2c — Proprietaire en prod (via A 08.11 23:53Z) : la semaine SANS Einsatz montrait une carte seule puis
//  un grand vide (« c'est trop moche »). Elle reste une SEMAINE :
//   ① source : résumé court (Leer, en forme compacte quand LeerKw donne la KW) (« KW n · keine Einsätze », « Meine Verfügbarkeit » vers le Profil), les 7 jours au
//      dessin des jours libres du Plan (mx-pd free), aujourd'hui marqué (td), l'absence, la Verfügbarkeit du Profil
//      (k.verf, « plus » / « nein ») ; au bureau le résumé tient la colonne de droite ; App.jsx passe verf (22520 lignes) ;
//   ② sonde ma-plan-leerwoche (MA-2 : fiche sans Einsatz ; 360/390 clair et sombre, 1285) : 7 jours « frei », 1 aujourd'hui,
//      titre, bouton ≥ 44, pas de grand vide (≤ 25 % de l'écran), rien de rogné : 0 ;
//   ③ mutants : retour à la carte seule (source et relevé) → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { quelle, appAllein } from "../../../__tests__/_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const PLAN = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");
const APP = quelle();
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const ALT = '<div className="mx-page">{kopf}<Leer onProfil={k.nurLesen ? null : k.onProfil || null} /></div>';
const WOCHE = '<div className="mx-pl-days" data-anker="ma-plan-leerwoche">';
const TAG = '<div key={d} className="mx-pd free">';
const VERF = 'const VERF_TAG = { plus: ["✚", "b", "möchte gern arbeiten"], nein: ["✕", "r", "nicht verfügbar"] };';
const leerZweig = (src) => { const a = src.indexOf("if (!eins.length && ![0, 1, 2, 3, 4, 5, 6].some("); return a < 0 ? "" : src.slice(a, src.indexOf("\n  }\n", a)); };
const ok = (src) => { const z = leerZweig(src); return z.includes(WOCHE) && z.includes(TAG) && z.includes('(iso === heuteIso ? " td" : "")') && z.includes("<LeerKw.Provider value={kwNr}><Leer onProfil={k.nurLesen ? null : k.onProfil || null} /></LeerKw.Provider>")
  && z.includes("{!breit && kurz}") && z.includes('{breit && <div className="mx-col">{kurz}</div>}') && !z.includes(ALT) && src.includes(VERF); };

describe("MA-DESIGN-2c · la semaine vide reste une semaine", () => {
  it("① source : résumé + 7 jours + Verfügbarkeit ; App passe verf", () => {
    expect(ok(PLAN)).toBe(true);
    expect(APP).toContain('onBeleg={()=>{setTab("tank");}}/>} verf={verf} onProfil=');   // après lnZeile : r3637 ② lit « <MaPlan lnZeile= »
    expect(APP).toContain("function MaPlan({verf=null,onProfil=null,");
    expect(APP).toContain("MQ2.plan?<Plan k={{onChat,onProfil,data,name,me,verf,");
    expect(appAllein().split("\n").length - (appAllein().endsWith("\n") ? 1 : 0)).toBe(22520);   // T36 MaPlan : le compte de lignes lit App.jsx SEUL
  });
  it("② sonde : 7 jours, aujourd'hui, pas de grand vide — 360/390 clair et sombre, bureau", () => {
    const j = json("ma-plan-leerwoche.json");
    expect(j.mutant).toBe(false); expect(j.rot).toBe(0);
    expect(Object.keys(j.faelle)).toEqual(["360-hell", "360-dunkel", "390-hell", "390-dunkel", "1285-hell"]);
    for (const f of Object.values(j.faelle)) { expect([f.tage, f.frei, f.heute]).toEqual([7, 7, 1]); expect(f.titel).toBe("KW 46 · keine Einsätze"); }
  });
  it("③ mutants → rouge", () => {
    const z = leerZweig(PLAN);
    expect(ok(PLAN.replace(z, z.replace(WOCHE, "<div>")))).toBe(false);
    expect(ok(PLAN.replace(VERF, ""))).toBe(false);
    const mu = json("ma-plan-leerwoche-mutant.json");
    expect(mu.mutant).toBe(true); expect(mu.rot).toBeGreaterThan(0);
    expect(mu.faelle["390-hell"].fehler.some((f) => /grand vide/.test(f))).toBe(true);
  });
});
