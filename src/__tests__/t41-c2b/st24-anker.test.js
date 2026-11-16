// ============================================================
//  ST-24 (train 41, C2b Statistik) — les ancres de banc du couloir Statistik.
//   · chefin-rentab-defizit PAR LIGNE (ANC1 m-4) : déjà posée par D11 (17bd42136e), sur les cellules Erlös / Kosten / Gewinn ;
//     ce banc la tient (trois cellules, chacune avec data-id du chantier et data-wert).
//   · data-id des Befunde (Wirtschaft.jsx) : chaque <li> « wirtschaft.befund » porte l'id du Befund.
//   · statistiker-mitteilungen : l'écran Mitteilungen d'un profil SANS sujet (ROLE_TOPICS.statistiker = []) porte l'ancre.
//  Attributs seuls : aucun comportement ne change (aucun interrupteur). Le DOM complet de MsgsView reste jugé par t36/e2-msgs.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { ROLE_TOPICS } from "../../lib/roles.js";

const lies = (p) => readFileSync(new URL("../../" + p, import.meta.url), "utf8");
const STAT = lies("modules/statistik/components/StatistikBereich.jsx");
const WIRT = lies("modules/statistik/components/Wirtschaft.jsx");
const MSGS = lies("modules/mitteilungen/MsgsView.jsx");

describe("ST-24 · ancres de banc", () => {
  it("chefin-rentab-defizit : une ancre par cellule Erlös / Kosten / Gewinn de la ligne de chantier", () => {
    const zellen = [...STAT.matchAll(/data-anker="chefin-rentab-defizit" data-id=\{r\.baustelle\} data-wert="(\w+)"/g)].map((m) => m[1]);
    expect(zellen.sort()).toEqual(["erloes", "gewinn", "kosten"]);
  });

  it("Befunde : chaque ligne de la liste porte data-id={b.id}, à côté de son ancre", () => {
    expect(WIRT).toContain('data-anker="wirtschaft.befund" data-id={b.id} data-befund-status={b.status}>');
    expect(WIRT.match(/data-anker="wirtschaft\.befund" /g)).toHaveLength(1);
  });

  it("statistiker-mitteilungen : posée sur la branche « aucun sujet », et le Statistiker y tombe", () => {
    expect(ROLE_TOPICS.statistiker).toEqual([]);
    const i = MSGS.indexOf("{ohneThemen");
    expect(i).toBeGreaterThan(0);
    const zweig = MSGS.slice(i, MSGS.indexOf(": <>", i));
    expect(zweig).toContain('data-anker="statistiker-mitteilungen" data-wert={drole}');
    expect(MSGS.match(/statistiker-mitteilungen/g)).toHaveLength(1);
  });
});
