//  S038-1 (MEDIUM) — « jetzt » n'acceptait qu'une Date, et le jour etait celui
//  de l'APPAREIL.
//
//  Deux defauts d'un seul tenant dans `relativesDatum` :
//    ① seul un `instanceof Date` etait retenu pour `jetzt`. Les appelants
//       passent `welt.jetzt`, qui est d'ordinaire une CHAINE ISO : elle etait
//       jetee, et l'horloge de l'appareil decidait. Un telephone mal regle
//       repondait sur un autre jour que la maison.
//    ② le jour etait calcule avec les accesseurs LOCAUX. Le conteneur, le
//       portable d'un Mitarbeiter en deplacement, un navigateur a Sydney : le
//       meme instant donnait trois « aujourd'hui ». La maison decide en
//       Europe/Berlin, et le code le NOMME maintenant.
import { describe, it, expect } from "vitest";
import { relativesDatum } from "../../../lib/assistent/lesehilfe.js";

describe("S038-1 — l'instant de l'hote est lu, et le jour est celui de Berlin", () => {
  it("une chaine ISO est acceptee comme instant", () => {
    expect(relativesDatum("heute", "2026-05-10T12:00:00+02:00")).toBe("2026-05-10");
    expect(relativesDatum("morgen", "2026-05-10T12:00:00+02:00")).toBe("2026-05-11");
  });

  it("une Date est toujours acceptee", () => {
    expect(relativesDatum("heute", new Date("2026-05-10T12:00:00+02:00"))).toBe("2026-05-10");
  });

  it("00:30 a Berlin est deja le jour suivant, meme si UTC est encore la veille", () => {
    //  2026-05-11T00:30+02:00 vaut 2026-05-10T22:30Z. Les accesseurs locaux
    //  d'une machine en UTC rendaient le 10 ; a Berlin on est le 11.
    expect(relativesDatum("heute", "2026-05-10T22:30:00Z")).toBe("2026-05-11");
    expect(relativesDatum("morgen", "2026-05-10T22:30:00Z")).toBe("2026-05-12");
  });

  it("23:30 a Berlin est encore le jour courant, meme si UTC est deja demain", () => {
    //  2026-05-10T23:30+02:00 vaut 2026-05-10T21:30Z : rien ne bascule ici.
    //  Le cas inverse en hiver : 2026-01-10T23:30+01:00 = 22:30Z.
    expect(relativesDatum("heute", "2026-01-10T22:30:00Z")).toBe("2026-01-10");
  });

  it("un instant illisible ne fait pas une date fausse : l'horloge reprend la main", () => {
    expect(relativesDatum("heute", "pas une date")).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(relativesDatum("heute", null)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("sans mot de jour, rien n'est rendu", () => {
    expect(relativesDatum("wer arbeitet in Kandel", "2026-05-10T12:00:00+02:00")).toBe(null);
  });
});
