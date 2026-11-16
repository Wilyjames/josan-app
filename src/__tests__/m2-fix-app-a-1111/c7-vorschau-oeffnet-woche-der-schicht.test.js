// C7 / P076-F3 (part coque) — Dokumente › Vorschau › « Betroffene Einsätze öffnen » ouvrait la semaine
// COURANTE : l'hôte ne lisait que la vue de l'action. Attendu : la semaine de la vacation (kontext.weekTag).
import { describe, it, expect } from "vitest";
import { zeile, klammerAb, jsxAusfuehren } from "./_app.js";

const z = zeile("onVorschauAktion={");
const fn = (namen) => jsxAusfuehren(klammerAb(z, z.indexOf("onVorschauAktion={") + "onVorschauAktion=".length).slice(1, -1), namen);

describe("LOT C · C7 / P076-F3 — l'action d'aperçu porte sa semaine", () => {
  it("« Betroffene Einsätze öffnen » → l'écran ET la semaine de la vacation", async () => {
    const rufe = [];
    (await fn({ oeffneZiel: (zz) => rufe.push(zz), go: (v) => rufe.push({ nurGo: v }) }))({ ziel: "plan", kontext: { maId: "m1", weekTag: "KW49-26" } });
    expect(rufe).toEqual([{ view: "plan", weekTag: "KW49-26" }]);
  });
  it("une action sans semaine ouvre son écran comme avant", async () => {
    const rufe = [];
    (await fn({ oeffneZiel: (zz) => rufe.push(zz), go: (v) => rufe.push({ nurGo: v }) }))({ ziel: "dokumente" });
    expect(rufe).toEqual([{ view: "dokumente", weekTag: undefined }]);
  });
});
