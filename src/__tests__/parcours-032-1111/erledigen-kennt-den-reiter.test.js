// ============================================================
//  PARCOURS 032 · P032-3 (11.11.2026) — part LIB (src/lib/entscheidungen.js).
//  Constat à l'écran (sonde schirm-032.rouge.mjs ②, a/parcours-032-1111) :
//  écran LN › bande « Josan denkt mit » › « Erledigen » sur « Rücklauf liegt
//  vor — Prüfung durch den Manager steht aus » et « LN abgelehnt — Eskalation » :
//  rien ne bouge. `ln_ruecklauf_zu_pruefen` n'a pas d'ancre ; celle de
//  `ln_abgelehnt` n'est rendue par aucun élément.
//  Ce banc tient la table qui manquait : règle → onglet de l'écran LN.
//  La part ÉCRAN (App.jsx onGehZu, LnManagementView lnZiel) n'est pas ici :
//  elle est routée à ses propriétaires (RAPPORT-a-fix-lib-3-1111.md).
// ============================================================
import { describe, it, expect } from "vitest";
import { ENTSCHEIDUNG_REITER, reiterFuer, ENTSCHEIDUNG_REGELN, ENTSCHEIDUNG_ANKER } from "../../lib/entscheidungen.js";
import { LN_BEREICHE } from "../../modules/ln/lnBereiche.js";

const SEGS = new Set(LN_BEREICHE.flatMap((b) => b.segs));
const regel = (k) => ENTSCHEIDUNG_REGELN.find((r) => r.regel === k);

describe("P032-3 · « Erledigen » sait quel onglet de l'écran LN porte la tâche", () => {
  it("les deux tâches du constat ont leur onglet", () => {
    expect(reiterFuer("ln_ruecklauf_zu_pruefen")).toBe("postfach");
    expect(reiterFuer("ln_abgelehnt")).toBe("offen");
  });
  it("chaque entrée est une règle de la file qui vise l'écran `ln`", () => {
    for (const k of Object.keys(ENTSCHEIDUNG_REITER)) {
      expect(regel(k), k).toBeTruthy();
      expect(regel(k).ziel, k).toBe("ln");
    }
  });
  it("chaque onglet nommé existe à l'écran LN (LN_BEREICHE)", () => {
    for (const [k, seg] of Object.entries(ENTSCHEIDUNG_REITER)) expect(SEGS.has(seg), `${k} → ${seg}`).toBe(true);
  });
  it("une règle `ln` sans ancre rendue ne reste pas sans onglet", () => {
    // les règles `ln` SANS ancre du tout : « Erledigen » n'avait rien pour les situer
    const ohneAnker = ENTSCHEIDUNG_REGELN.filter((r) => r.ziel === "ln" && !ENTSCHEIDUNG_ANKER[r.regel]).map((r) => r.regel);
    const ohneReiter = ohneAnker.filter((k) => !reiterFuer(k));
    // `ln_korrektur_angefordert` n'est pas dans le constat P032-3 et la revue ne lui a pas nommé d'onglet : laissée telle quelle, et épinglée ici pour qu'une règle `ln` nouvelle ne passe pas sans onglet
    expect(ohneReiter).toEqual(["ln_korrektur_angefordert"]);
  });
  it("hors table : null, jamais un onglet inventé", () => {
    expect(reiterFuer("kraftstoff_offen")).toBe(null);
    expect(reiterFuer("toString")).toBe(null);
    expect(reiterFuer(null)).toBe(null);
    expect(Object.isFrozen(ENTSCHEIDUNG_REITER)).toBe(true);
  });
});
