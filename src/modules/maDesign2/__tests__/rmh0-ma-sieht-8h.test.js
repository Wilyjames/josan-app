// rmh0 (Proprietaire, 09.11.2026) — « le MA voit 8 h ». Décision nommée : l'écran
// Stunden pose la MÊME question que la paie (lohn/logic.js#mindestJeTag via
// zeitbefund/maTagesBoden.js) ; la majoration d'un jour est portée une fois,
// par la dernière ligne du jour ; le compteur du mois l'inclut et la nomme ;
// l'Arbeitszeitkonto ne la compte pas (modèle « argent 1006 »).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zeile } from "../stunden/Stunden.jsx";
import { maTagesBoden } from "../../zeitbefund/maTagesBoden.js";

const QUELLE = readFileSync(new URL("../stunden/Stunden.jsx", import.meta.url), "utf8");
const e = (id, tag, echt, extra = {}) => ({ id, date: new Date(2026, 10, tag), baustelle: "BS-M8", funktion: "100", von: "08:00", bis: "10:00",
  net: echt, wi: 0, block: 0, tag: 0, status: "Erfolgreich", sp: { echt, istZeit: true }, ...extra });
const z = (x) => zeile(x, "2026-11-20");

describe("rmh0 · maTagesBoden", () => {
  it("2 h le 10.11 → +6:00 sur la ligne ; deux lignes le même jour → une seule fois, sur la dernière", () => {
    expect([...maTagesBoden([z(e("a", 10, 120))])]).toEqual([["a", 360]]);
    expect([...maTagesBoden([z(e("b1", 11, 120)), z(e("b2", 11, 180))])]).toEqual([["b2", 180]]);
  });
  it("avant le 09.11, Ausfall seul, 8 h pleines : rien", () => {
    expect(maTagesBoden([z(e("c", 5, 120))]).size).toBe(0);
    expect(maTagesBoden([z(e("d", 12, 240, { status: "Ausfallschicht bezahlt" }))]).size).toBe(0);
    expect(maTagesBoden([z(e("f", 13, 480))]).size).toBe(0);
  });
});

describe("rmh0 · l'écran Stunden", () => {
  it("la ligne montre 8:00 et nomme le minimum ; le compteur du mois l'inclut et le dit", () => {
    expect(QUELLE).toContain("{fmtH(r.net + (r.boden || 0))}");
    expect(QUELLE).toContain('{r.boden ? ` · ${tt(maWort("8-h-Minimum", "auf 8 Std. aufgefüllt"))} +${fmtH(r.boden)}` : ""}');   // 25.12 : das klare Wort (ma:klare_worte_1225), AUS bleibt « 8-h-Minimum »
    // 12.11 · M1.ba-01 : le compteur du mois passe par stundenSumme (l'attente de constat D2 à part) — le minimum y reste compté
    expect(QUELLE).toContain("const { net: mNet, wartet: mWartet } = stundenSumme(done)");
    expect(QUELLE).toContain("else net += (r.net || 0) + (r.boden || 0);");
    expect(QUELLE).toContain('data-testid="ma-stunden-boden"');
  });
  it("le MÊME juge que la paie, et pas dans l'Arbeitszeitkonto", () => {
    // 12.11 · M1.ba-01 : la Schicht retenue par la paie (D2, « konstat ») ne reçoit pas de minimum et ne compte pas au Konto ; le minimum, lui, n'y entre toujours pas
    expect(QUELLE).toContain('const boden = maTagesBoden(rows.filter((r) => !r.geplant && r.src !== "konstat"), { name, sd, offeneTage: rows.filter((r) => r.geplant).map((r) => r.e.date) });');
    expect(QUELLE).toContain("const kontoNet = teil.konto.reduce((s, e) => s + (e.sp.konstat ? 0 : e.sp.echt), 0);");
    expect(QUELLE).not.toMatch(/const kontoNet = [^\n]*boden/);
    expect(readFileSync(new URL("../../zeitbefund/maTagesBoden.js", import.meta.url), "utf8")).toContain('import { mindestJeTag } from "../lohn/logic.js";');
  });
});

describe("rmh0 L2 · le MA voit la valeur du Lohn-Manager", () => {
  it("un jour décompté (sp.abrechnung) : pas de +8-h-Minimum", () => {
    expect(maTagesBoden([z(e("g", 10, 360, { sp: { echt: 360, istZeit: true, abrechnung: { label: "LN", minuten: 360 } } }))]).size).toBe(0);
    expect(maTagesBoden([z(e("h", 10, 360))]).get("h")).toBe(120);
  });
});

describe("rmh0 · un jour pas encore clos n'annonce rien", () => {
  it("une Schicht encore planifiée le même jour : pas de +8-h-Minimum ; le lendemain clos : oui", () => {
    expect(maTagesBoden([z(e("i", 10, 450))], { offeneTage: [new Date(2026, 10, 10, 19)] }).size).toBe(0);
    expect(maTagesBoden([z(e("j", 10, 450))], { offeneTage: [new Date(2026, 10, 11)] }).get("j")).toBe(30);
  });
});
