// ============================================================
//  07.11.2026 · RÉSERVE DE C.aud-kosten sur unterkunft-f2-t24r (db3da5497).
//
//  « Le mutant qui retire la ligne verlauf/aktionen.js:936
//  (zahlungsplan_abgeglichen) n'est pas tué. » Mesuré : il L'EST, par
//  verlauf/__tests__/k1676-aktionen-sprechen-sechs-sprachen ② (code 1,
//  « sans libellé : zahlungsplan_abgeglichen »). Mais ce banc vit dans
//  `verlauf`, loin du module qui émet : un passage de mutation borné au
//  domaine Unterkunft ne le joue pas, et ne voit donc rien.
//
//  Ce banc-ci tient la même règle À CÔTÉ DE L'ÉMETTEUR : chaque code d'action
//  que le module Unterkunft écrit au journal (logEreignis, spure, journal…)
//  a son libellé dans AKTION_LABEL, donc un nom lisible et traduisible à
//  l'écran Verlauf. Même balayage que K-1676 (un seul outil, pas deux
//  vérités), restreint aux fichiers de src/modules/unterkunft/.
// ============================================================
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { AKTION_LABEL, aktionLabel } from "../../verlauf/aktionen.js";
import { aktionenBalayen } from "../../verlauf/__tests__/aktionen-balayage.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(HIER, "../../..");
const BALAYAGE = aktionenBalayen(SRC);
const VON_UNTERKUNFT = BALAYAGE.codes.filter((c) =>
  (BALAYAGE.quelle.get(c) || []).some((f) => f.startsWith("modules/unterkunft/") && !f.includes("/__tests__/")));

describe("Unterkunft · chaque action écrite au journal a son libellé", () => {
  it("① le balayage voit bien les émissions du module (garde-fou de l'outil)", () => {
    expect(VON_UNTERKUNFT.length, "codes émis par src/modules/unterkunft").toBeGreaterThan(10);
    expect(VON_UNTERKUNFT).toContain("vertrag_storniert");
  });

  it("② aucun code du module n'est sans libellé", () => {
    const ohne = VON_UNTERKUNFT.filter((c) => !AKTION_LABEL[c]);
    expect(ohne, `sans libellé : ${ohne.join(", ")}`).toEqual([]);
  });

  it("③ et chacun sort par tt(), pas en code brut", () => {
    const ttFalsch = (s) => (s ? `[xx]${s}` : s);
    const roh = VON_UNTERKUNFT.filter((c) => !aktionLabel(c, ttFalsch).startsWith("[xx]") || aktionLabel(c, (s) => s).includes("_"));
    expect(roh, `hors tt() ou brut : ${roh.join(", ")}`).toEqual([]);
  });
});
