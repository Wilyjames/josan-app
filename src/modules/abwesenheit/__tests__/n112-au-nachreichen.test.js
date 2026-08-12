// ============================================================
//  12.08 · DÉFAUT n°112 — « DIE AU KANNST DU AUCH SPÄTER NACHREICHEN. »
//
//  S-018. L'app dit cette phrase au Mitarbeiter, mot pour mot, au moment où
//  il déclare sa maladie. Elle est juste : on ne bloque pas un malade pour un
//  papier. Mesuré ensuite, sur un Krank genehmigt le 03.08 sans AU, sept
//  jours plus tard :
//
//      notifications          223 → 223      (aucune)
//      écran Abwesenheiten    ne l'affichait même plus — filtré sur « nur
//                             aktuelle & kommende », le dossier sortait de la
//                             vue AVEC son justificatif jamais fourni
//
//  Et l'argent était parti : en Vollzeit le Krank est payé dès l'approbation
//  (n°64), AU ou pas. **On promettait un rattrapage que personne
//  n'organisait, et on payait sans pièce.** Famille du n°102.
// ============================================================
import { describe, it, expect } from "vitest";
import { krankOhneAU, AU_MAHN_STUFEN, AU_ESKALATION_EMPFAENGER } from "../logic.js";

const HEUTE = new Date("2026-08-12T12:00:00");
const k = (o = {}) => ({ id: "a1", typ: "krank", status: "genehmigt", name: "FINALTEST-MA-03",
  von: "2026-08-03", bis: "2026-08-05", fileId: null, ...o });

describe("n°112 · la promesse « tu la donneras plus tard » engage quelqu'un", () => {
  it("① le cas mesuré : le dossier existe, avec son ancienneté", () => {
    const [f] = krankOhneAU([k()], HEUTE);
    expect(f.name).toBe("FINALTEST-MA-03");
    expect(f.tage, "du 03.08 au 12.08").toBe(9);
  });

  it("② un Krank AVEC AU ne figure pas — on ne harcèle pas qui a fourni", () => {
    expect(krankOhneAU([k({ fileId: "f1" })], HEUTE)).toEqual([]);
  });

  it("③ un Krank pas encore accordé n'est pas en retard", () => {
    expect(krankOhneAU([k({ status: "eingereicht" })], HEUTE)).toEqual([]);
  });

  it("④ un Urlaub n'a rien à voir ici", () => {
    expect(krankOhneAU([k({ typ: "urlaub" })], HEUTE)).toEqual([]);
  });

  it("⑤ les étages : 3 · 7 · 14, et le ton monte", () => {
    expect(AU_MAHN_STUFEN.map((s) => s.tage)).toEqual([3, 7, 14]);
    expect(AU_MAHN_STUFEN.map((s) => s.prioritaet)).toEqual(["normal", "wichtig", "kritisch"]);
  });

  it("⑥ l'étage ATTEINT, pas tous les étages franchis", () => {
    // Sinon le Mitarbeiter reçoit trois messages le quatorzième jour.
    const stufe = (von) => (krankOhneAU([k({ von })], HEUTE)[0].stufe || {}).tage ?? null;
    expect(stufe("2026-08-11"), "1 jour — trop tôt").toBeNull();
    expect(stufe("2026-08-09")).toBe(3);
    expect(stufe("2026-08-05")).toBe(7);
    expect(stufe("2026-07-29")).toBe(14);
  });

  it("⑦ trop tôt pour rappeler ≠ absent de la liste", () => {
    // La Verwaltung doit VOIR ce qui est en attente avant que ça devienne un
    // retard — c'est la moitié du défaut : le dossier était invisible.
    const [f] = krankOhneAU([k({ von: "2026-08-11", bis: "2026-08-11" })], HEUTE);
    expect(f, "il est là").toBeTruthy();
    expect(f.stufe, "mais on ne le relance pas encore").toBeNull();
  });

  it("⑧ le passé ne disparaît pas — c'est là que le trou vivait", () => {
    const [f] = krankOhneAU([k({ von: "2026-07-01", bis: "2026-07-03" })], HEUTE);
    expect(f.tage).toBe(42);
    expect(f.stufe.tage).toBe(14);
  });

  it("⑨ le plus ancien d'abord — on réclame dans l'ordre du retard", () => {
    const l = krankOhneAU([
      k({ id: "recent", von: "2026-08-10" }),
      k({ id: "vieux", von: "2026-07-01" }),
    ], HEUTE);
    expect(l.map((x) => x.id)).toEqual(["vieux", "recent"]);
  });

  it("⑩ l'escalade vise ceux qui peuvent agir — et la liste est relisable", () => {
    expect(AU_ESKALATION_EMPFAENGER).toEqual(["verwaltung", "lohn"]);
  });
});
