// 11.11.2026 · repris de m2/p-verw-l-1111 @368f449d64 (M2.p-verw-l, PR-verw-l-05), chemin d'import adapté ; borne inchangée (12 lectures par mouvement).
// ROUGE VOULU : PR-verw-l-05 — l'écran Material (vue par chantier) reparcourt TOUS les mouvements pour CHAQUE position ouverte : traegerAnteile(bewegungen, …) est appelé dans la boucle de baustellenGruppen. À verdir dans src/modules/material/baustellenSicht.js:69-72 (et src/modules/material/logic.js:2416-2422) en préparant une fois les mouvements par article ; propriétaire : M1.c-material.
// ============================================================
//  PROFILS-1111 · verw-l (M2.p-verw-l, 11.11.2026) — LENTEUR, CALCUL AU RENDU.
//
//  LE CODE :
//    baustellenSicht.js:69  for (const o of offeneRueckgaben(inventar, bewegungen, weeks, now, rueckgaben)) {
//    baustellenSicht.js:72    const { anteile } = traegerAnteile(bewegungen, { artikelId: o.artikelId, baustelle: o.baustelle, menge: o.menge });
//    logic.js:2418-2421     const aufBs = [...(bewegungen || [])].filter((x) => x && x.artikelId === artikelId && normName(x.baustelle) === normName(baustelle)) … ;
//                           const jeId = new Map((bewegungen || []).map((b) => [b && b.id, b]));
//  Chaque position ouverte copie, filtre et indexe la liste ENTIÈRE : P positions × N mouvements.
//  `offeneRueckgaben` a déjà reçu l'index par article (bewegungenJeArtikel, r3638 TEMPO-MAT) ; pas celle-ci.
//
//  MESURE (profil CPU, build non minifié, 400 articles / 1 200 mouvements, CPU ×1) : traegerAnteile
//  = 743 ms de temps propre à la première ouverture de l'écran Material, 568 ms à chaque réouverture ;
//  au téléphone (CPU ×4) l'écran rouvre en 5,1 s avec une tâche longue de 4,7 s.
//
//  CE BANC COMPTE DES LECTURES, PAS DU TEMPS : chaque mouvement compte les lectures de son champ
//  `artikelId`. Avec P positions ouvertes et N mouvements, un passage préparé lit chaque mouvement
//  un petit nombre de fois (≤ 12) ; aujourd'hui il le lit ≈ P fois.
// ============================================================
import { describe, it, expect } from "vitest";
import { baustellenGruppen } from "../baustellenSicht.js";

const P = 120;           // articles, chacun sorti sur un chantier et pas rendu → P positions ouvertes
const lectures = { n: 0 };
const mouvement = (i) => {
  const b = { id: `bank-mat-${i}`, typ: "ausgabe", menge: 2, baustelle: `Bank Baustelle ${i % 6}`, wer: "Bank Lager", empfaenger: `Bank Person ${String(i % 40).padStart(3, "0")}`, ts: new Date(Date.UTC(2026, 10, 1, 6, 0, i)).toISOString() };
  Object.defineProperty(b, "artikelId", { enumerable: true, get() { lectures.n++; return `bank-inv-${i % P}`; } });
  return b;
};
const inventar = Array.from({ length: P }, (_, i) => ({ id: `bank-inv-${i}`, name: `Bank Artikel ${i}`, kategorie: "werkzeug", einheit: "Stück", bestand: 50, mindest: 1 }));
const bewegungen = Array.from({ length: 3 * P }, (_, i) => mouvement(i));
const N = bewegungen.length;

describe("PR-verw-l-05 · Material par chantier : les mouvements ne sont pas reparcourus pour chaque position", () => {
  it("témoin : la vue rend bien les positions ouvertes de chaque chantier", () => {
    const g = baustellenGruppen({ inventar, bewegungen, rueckgaben: [], weeks: [], now: new Date(Date.UTC(2026, 10, 11)) });
    expect(g.length).toBe(6);
    expect(g.reduce((a, x) => a + x.positionen.length, 0)).toBeGreaterThanOrEqual(P);
  });
  it("ROUGE : le nombre de lectures par mouvement ne grandit pas avec le nombre de positions", () => {
    lectures.n = 0;
    baustellenGruppen({ inventar, bewegungen, rueckgaben: [], weeks: [], now: new Date(Date.UTC(2026, 10, 11)) });
    const jeBewegung = lectures.n / N;
    expect(jeBewegung, `${lectures.n} lectures de artikelId pour ${N} mouvements et ${P} articles = ${jeBewegung.toFixed(1)} par mouvement`).toBeLessThanOrEqual(12);
  });
});
