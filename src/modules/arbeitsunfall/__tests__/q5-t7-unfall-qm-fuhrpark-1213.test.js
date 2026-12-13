// ============================================================
//  t7 · Q5 (13.12.2026) — tableau final ligne 347 (concept ch. 13, « Arbeitsunfall → … Fuhrpark, Verwaltung, EL, QM »).
//  Clé zwilling:q5_t7_1213 (AUS par défaut). Banc pur, sans réseau.
//   ① AUS (clé absente) : les deux cloches d'hier, à l'identique (Verwaltung, Einsatzleitung) ;
//   ② AN : + QM (« abweichungen ») et Fuhrpark (« fzereignis »), chaque cible ouvrable par son profil ;
//   ③ AN : ni nom ni rien de médical dans les deux cloches neuves ; ids distincts et stables (une cloche par profil).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

const KARTE = vi.hoisted(() => ({ an: false }));
vi.mock("../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => (k === "zwilling:q5_t7_1213" ? KARTE.an : false) }));

const { unfallGlocken, Q5_T7_SCHALTER } = await import("../logic.js");
const { zielErreichbar } = await import("../../notifications/logic.js");

const r = { id: "u-q5", ma_name: "Erfunden Person", baustelle: "BS Nord", unfall_am: "2026-12-12T06:40:00Z",
  hergang: "Sturz von Leiter", koerperteil: "Knie", arbeitsunfaehig: true, erste_hilfe: "Pflaster" };
const HIER = [
  { an: "dispo:verwaltung", typ: "arbeitsunfall", prioritaet: "wichtig", id: "arbeitsunfall:u-q5:verwaltung",
    titel: "Arbeitsunfall gemeldet", text: "Erfunden Person · BS Nord · 12.12.2026 07:40 — Eintrag im Verbandbuch", ziel: { view: "medizinisch" } },
  { an: "dispo:einsatzleiter", typ: "arbeitsunfall", prioritaet: "wichtig", id: "arbeitsunfall:u-q5:einsatzleiter",
    titel: "Arbeitsunfall gemeldet", text: "Erfunden Person · BS Nord · 12.12.2026 07:40 — bitte Einsatz prüfen", ziel: { view: "plan" } },
];
afterEach(() => { KARTE.an = false; });

describe("Q5 · ligne 347 — Arbeitsunfall : QM et Fuhrpark (zwilling:q5_t7_1213)", () => {
  it("① AUS : les deux cloches d'hier, à l'identique", () => {
    expect(Q5_T7_SCHALTER).toBe("zwilling:q5_t7_1213");
    expect(unfallGlocken(r)).toEqual(HIER);
    expect(unfallGlocken(r, { q5: false })).toEqual(HIER);
  });

  it("② AN : + QM et Fuhrpark, chaque cible ouvrable par son profil", () => {
    KARTE.an = true;
    const g = unfallGlocken(r);
    expect(g.slice(0, 2)).toEqual(HIER);
    expect(g.map((x) => [x.an, x.ziel.view])).toEqual([
      ["dispo:verwaltung", "medizinisch"], ["dispo:einsatzleiter", "plan"], ["dispo:qm", "abweichungen"], ["dispo:fuhrpark", "fzereignis"]]);
    for (const x of g) expect(zielErreichbar(x, { art: "dispo", drole: x.an.split(":")[1] }), `${x.an} → ${x.ziel.view}`).toBe(true);
    expect(unfallGlocken(r, { q5: true })).toEqual(g);
  });

  it("③ AN : ni nom ni rien de médical dans les cloches neuves ; ids distincts et stables", () => {
    KARTE.an = true;
    const neu = unfallGlocken(r).slice(2);
    for (const x of neu) {
      const alles = JSON.stringify(x);
      for (const verboten of ["Erfunden", "Person", "Leiter", "Knie", "Pflaster", "arbeitsunfähig", "true"]) expect(alles, verboten).not.toContain(verboten);
      expect(x.text).toContain("BS Nord");
      expect(x.text).toContain("12.12.2026 07:40");
    }
    expect(neu.map((x) => x.id)).toEqual(["arbeitsunfall:u-q5:qm", "arbeitsunfall:u-q5:fuhrpark"]);
    expect(new Set(unfallGlocken(r).map((x) => x.id)).size).toBe(4);
    expect(unfallGlocken({ id: "u-x" }).slice(2).map((x) => x.text)).toEqual([
      "Arbeitsunfall — Ursache und Maßnahme festhalten", "Arbeitsunfall — Fahrzeug beteiligt? Verbandbuch und BG-Anzeige prüfen"]);
    expect(unfallGlocken(null)).toEqual([]);
  });
});
