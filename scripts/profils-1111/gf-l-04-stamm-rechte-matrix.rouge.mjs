// ROUGE VOULU : PR-gf-l-04 — Stammdaten monte les trois matrices de droits (≈ 6 500 nœuds, 1 500 cases) à CHAQUE ouverture de l'Admin.
// ============================================================
//  PROFILS-1111 · M2.p-gf-l · PR-gf-l-04 (lenteur, écran Rechte dans Stammdaten).
//  Mesuré (gf-l-sonde.mjs, candidate du train 30, 5 Mitarbeiter) : Verwaltung & System › Stammdaten ouvert par
//  l'Admin = ≈ 8 500 nœuds sous <main>, dont « Alle Rechte » ≈ 3 000, « Schreibrechte » ≈ 3 000, « Module je
//  Profil » ≈ 580 ; 2 lectures rechte_katalog (≈ 108 ko) ; tâches longues ≈ 850 ms au bureau SANS ralenti.
//  Sans ces trois sections l'écran pèse ≈ 1 900 nœuds. Au banc la Geschäftsführung les a aussi : seed.sql:161
//  lui donne rechte.write (faute DÉJÀ connue P019-F7, chez A.q-seed) ; son chiffre est donné pour mémoire.
//  Cause : src/legacy/App.jsx:19257-19279 — les trois <Sec> (stammdaten.schreibrechte, stammdaten.alle_rechte
//  → <RechteMatrix>, stammdaten.module_je_profil → <ModuleJeProfil>) sont rendus d'office, en entier, que
//  l'Admin vienne pour les droits ou pour une adresse de Baustelle.
//  Banc sans borne de temps : on COMPTE les nœuds sous ces trois ancres à l'arrivée sur l'écran (aucun saut
//  vers « Rechte » demandé) et les lectures de rechte_katalog.
//    TZ=UTC node scripts/profils-1111/gf-l-04-stamm-rechte-matrix.rouge.mjs --dist <dir>
//  Code 1 = ROUGE (> 1 000 nœuds de matrices montés d'office) ; 0 = vert ; 2 = banc cassé.
// ============================================================
import { banc } from "./gf-l-lib.mjs";

// 12.11.2026 · M2.chef-profils-2 — réécriture DÉCLARÉE (règle A …dvpj : un navigateur de banc ne part QUE de vitest).
// Le corps de la sonde est inchangé ; process.exit(c) devient `return { code: c }`. Lancée par
// src/__tests__/profils-1111/<profil>-sondes.rouge.test.js. Code : 0 vert ; 1/3/4/5 rouge ; 2 banc cassé.
export async function lauf() {
  const __fin = (code) => ({ code: code ?? 0 });
  try {
const ANCRES = ["stammdaten.schreibrechte", "stammdaten.alle_rechte", "stammdaten.module_je_profil"];
let b;
try {
  b = await banc();
  const zaehlen = async (rolle) => {
    const s = await b.sitzung(rolle);
    const r0 = s.reqs.length;
    if (!(await s.oeffnen("stamm"))) throw new Error("pas d'entrée de menu Stammdaten pour " + rolle);
    await s.ruhe(20000);
    const c = await s.page.evaluate((ancres) => { const main = document.querySelector("main.main");
      const je = Object.fromEntries(ancres.map((a) => { const el = main.querySelector(`[data-anker="${a}"]`); return [a, el ? el.querySelectorAll("*").length : null]; }));
      return { total: main.querySelectorAll("*").length, cases: main.querySelectorAll("input,select,textarea,button").length, je }; }, ANCRES);
    c.rechte_katalog = s.reqs.slice(r0).filter((x) => x.pfad === "rechte_katalog").length;
    c.matrices = Object.values(c.je).reduce((a, n) => a + (n || 0), 0);
    await s.ctx.close();
    return c;
  };
  const admin = await zaehlen("master");
  const gf = await zaehlen("chefin");
  await b.zu();
  console.log(JSON.stringify({ admin, geschaeftsfuehrung: gf }));
  if (Object.values(admin.je).every((n) => n == null)) { console.error("BANC CASSÉ : aucune des trois sections de droits pour l'Admin"); return __fin(2); }
  if (admin.matrices > 1000) { console.error(`ROUGE PR-gf-l-04 : ${admin.matrices} nœuds de matrices de droits montés d'office sur ${admin.total} (sans elles : ≈ ${admin.total - admin.matrices} nœuds), ${admin.rechte_katalog} lecture(s) de rechte_katalog à l'arrivée.`); return __fin(1); }
  console.error("vert : les matrices de droits ne sont plus montées d'office.");
  return __fin(0);
} catch (e) { console.error("BANC CASSÉ : " + (e && e.message)); try { await b.zu(); } catch { /* */ } return __fin(2); }
  } catch (e) { if (e && e.__sortie != null) return { code: e.__sortie }; throw e; }
  return { code: 0 };
}
