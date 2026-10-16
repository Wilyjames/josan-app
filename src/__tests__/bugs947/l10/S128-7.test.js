// ============================================================
//  BUGS-947 / L10 · S128-7 et S128-8 — LE MOTIF DE REFUS NOMMAIT LE MAUVAIS
//  JOUR (une seule ligne, une seule cause : les deux defauts se ferment
//  ensemble).
//
//  `sperrText` montre la periode d'un conge, d'une formation, la date de
//  peremption d'un document — en passant `new Date(von)` au formateur de
//  l'appelant. « 2026-08-20 » vaut minuit UTC : sur un appareil a l'ouest de
//  Greenwich, le formateur rend le 19. L'Einsatzleitung lisait donc « Urlaub
//  genehmigt · 19.08 » pour un conge du 20 : une date fausse dans le seul
//  texte qui doit la faire aller verifier ailleurs.
//
//  Le fuseau se change ICI : la correction doit tenir SANS Berlin autour.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
// La maison importe `process` explicitement quand un banc pilote le fuseau
// (meme forme que le banc material « die sieben Tage von Berlin »).
import process from "node:process";
import { sperrText, SPERRE } from "../../../modules/einsatzsteuerung/logic.js";

const TZ = process.env.TZ;
afterEach(() => { process.env.TZ = TZ; });

// Le formateur de l'appelant : celui de l'ecran, en jour civil local.
const datumLabel = (d) => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;

const GRUENDE = [{ code: SPERRE.ABWESEND, text: "Urlaub genehmigt", von: "2026-08-20", bis: "2026-08-24" }];

describe("S128-7/S128-8 · la date d'un refus ne glisse pas avec le fuseau", () => {
  it("nomme le 20.08 a Los Angeles comme a Berlin", () => {
    for (const z of ["America/Los_Angeles", "Europe/Berlin", "Pacific/Auckland", "America/Sao_Paulo"]) {
      process.env.TZ = z;
      const t = sperrText(GRUENDE, (x) => x, datumLabel);
      expect(t).toBe("Urlaub genehmigt · 20.08.2026 – 24.08.2026");
    }
  });

  it("nomme le bon jour de peremption d'un document", () => {
    process.env.TZ = "America/Los_Angeles";
    const t = sperrText([{ code: SPERRE.DOKUMENT, text: "Prüfungsschein", ablaufAm: "2026-08-20" }],
      (x) => x, datumLabel);
    expect(t).toContain("20.08.2026");
    expect(t).not.toContain("19.08.2026");
  });

  it("une vraie horodate garde son instant", () => {
    process.env.TZ = "Europe/Berlin";
    const t = sperrText([{ code: SPERRE.ABWESEND, text: "Urlaub genehmigt",
      von: "2026-08-20T23:30:00.000Z" }], (x) => x, datumLabel);
    // 23h30 UTC le 20 = 01h30 le 21 a Berlin : l'instant n'est pas un jour
    // civil, et on ne le repeint pas en jour civil.
    expect(t).toBe("Urlaub genehmigt · 21.08.2026");
  });

  it("sans formateur, le texte est exactement celui d'avant", () => {
    expect(sperrText(GRUENDE, (x) => x)).toBe("Urlaub genehmigt");
  });
});
