// ============================================================
//  L-REFUS-8 · 3 — G23 reste (docs/AUDIT-1111/unterkunft-projekte.md:130).
//  Au boot, seule la fenêtre −240 j / +420 j se charge (ladeplan.js:29,
//  `wochenFenster`) ; le reste arrive par vagues (`inBloecken`, rangées par
//  `ordneNachIndex`). Pendant ce temps, l'Ist d'un projet ancien est trop
//  petit, et rien ne le disait.
//   G1  après la fenêtre : « Plan wird noch geladen » est SU, pour la période
//       d'un projet commencé il y a un an ;
//   G2  un projet récent (dans la fenêtre) n'est pas concerné ;
//   G3  les vagues rangées par ordneNachIndex retirent les semaines ; à la
//       fin, plus rien ne charge ;
//   G4  l'écran est prévenu des changements ; une semaine illisible reste
//       « pas là » ;
//   G5  le texte existe et dit que la somme peut être trop petite.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import * as L from "../../lib/ladeplan.js";

const HEUTE = new Date("2026-11-12T12:00:00");
// Un an de lundis : 03.11.2025 … 09.11.2026
function index() {
  const out = []; const p = (n) => String(n).padStart(2, "0");
  for (let t = new Date("2025-11-03T12:00:00"); t <= HEUTE; t = new Date(t.getTime() + 7 * 86400000)) {
    const so = new Date(t.getTime() + 6 * 86400000);
    out.push(`${p(t.getDate())}.${p(t.getMonth() + 1)}-${p(so.getDate())}.${p(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`);
  }
  return out;
}
beforeEach(() => { if (L._planLadestandLeeren) L._planLadestandLeeren(); });

describe("G1 · pendant le chargement, c'est su", () => {
  it("la fenêtre laisse des semaines pour plus tard : planLaedtNoch(projet d'il y a un an) = vrai", () => {
    const f = L.wochenFenster(index(), HEUTE);
    expect(f.spaeter.length).toBeGreaterThan(0);
    expect(L.planLadestand().laedt).toBe(true);
    expect(L.planLaedtNoch("2025-11-03", "2026-11-12")).toBe(true);
  });
});

describe("G2 · un projet récent n'est pas concerné", () => {
  it("projet depuis le 01.06.2026 : rien ne manque", () => {
    L.wochenFenster(index(), HEUTE);
    expect(L.planLaedtNoch("2026-06-01", "2026-11-12")).toBe(false);
  });
});

describe("G3 · les vagues retirent ce qu'elles rangent", () => {
  it("après toutes les vagues, plus rien ne charge", () => {
    const idx = index();
    const f = L.wochenFenster(idx, HEUTE);
    let weeks = f.sofort.map((tag) => ({ tag }));
    for (const welle of L.inBloecken(f.spaeter, 20)) {
      weeks = L.ordneNachIndex(idx, [...weeks, ...welle.map((tag) => ({ tag }))]);
    }
    expect(weeks.length).toBe(idx.length);
    expect(L.planLadestand()).toEqual({ laedt: false, offen: [] });
    expect(L.planLaedtNoch("2025-11-03", "2026-11-12")).toBe(false);
  });
});

describe("G4 · l'écran est prévenu ; l'illisible reste manquant", () => {
  it("abonnement, et une semaine jamais rangée reste « pas là »", () => {
    const idx = index();
    const vu = [];
    const ab = L.aufPlanLadestand((s) => vu.push(s.laedt));
    const f = L.wochenFenster(idx, HEUTE);
    const [erste, ...rest] = f.spaeter;
    L.ordneNachIndex(idx, [...f.sofort, ...rest].map((tag) => ({ tag })));
    ab();
    expect(vu[0]).toBe(true);
    expect(L.planLadestand().offen).toEqual([erste]);
    expect(L.planLaedtNoch(null, null)).toBe(true);
  });
});

describe("G5 · le mot", () => {
  it("PLAN_LAEDT_TEXT", () => {
    expect(L.PLAN_LAEDT_TEXT).toMatch(/Plan wird noch geladen/);
    expect(L.PLAN_LAEDT_TEXT).toMatch(/zu klein/);
  });
});
