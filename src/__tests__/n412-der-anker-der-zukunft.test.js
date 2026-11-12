// ------------------------------------------------------------
//  DÉFAUT n°412 (K-0263, 29.08 ; Q31) — L'ANCRE DU FUTUR DÉRAPAIT JUSQU'EN 2078.
//
//  MESURÉ EN PRODUCTION (r08-test22-mois-a-cheval-probe.mjs) : sans aucun
//  clic sur « weitere Wochen », les 12 premières semaines futures proposées
//  par la Wochen-Übersicht portaient l'année 2078 (aujourd'hui : 29.08.2026).
//  plan:index relevé : … 08.03-14.03.27, 14.08-20.08.28, 11.08-17.08.36,
//  10.08-16.08.76, 26.07-01.08.77, … 02.01-08.01.78 — une progression qui
//  s'emballe, pas des créations normales. Cause au code : la proposition
//  s'ancrait sur la DERNIÈRE semaine existante, quelle qu'elle soit.
//
//  Ce banc fixe l'ancre ; le nettoyage des tags égarés est une décision de
//  le propriétaire (données de production), posée à part.
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zukunftAnker } from "../lib/dates.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const MO = (iso) => new Date(iso + "T00:00:00");   // un lundi, en local

describe("n°412 — l'ancre des semaines proposées suit le présent", () => {
  it("① sans semaine existante : le lundi de la semaine courante", () => {
    expect(zukunftAnker(null, new Date("2026-08-29T10:00:00"))).toEqual(MO("2026-08-24"));
    expect(zukunftAnker(undefined, new Date("2026-08-31T23:59:00"))).toEqual(MO("2026-08-31"));
  });

  it("② une dernière semaine PROCHE et à venir reste l'ancre (continuité)", () => {
    expect(zukunftAnker(MO("2026-10-05"), new Date("2026-08-29T10:00:00"))).toEqual(MO("2026-10-05"));
    expect(zukunftAnker(MO("2027-08-23"), new Date("2026-08-29T10:00:00")), "52 semaines, encore proche").toEqual(MO("2027-08-23"));
  });

  it("③ K-0263 : une dernière semaine en 2078 n'ancre plus rien — retour au lundi courant", () => {
    expect(zukunftAnker(MO("2078-02-27"), new Date("2026-08-29T10:00:00"))).toEqual(MO("2026-08-24"));
    expect(zukunftAnker(MO("2028-08-14"), new Date("2026-08-29T10:00:00")), "deux ans : trop loin").toEqual(MO("2026-08-24"));
  });

  it("④ une dernière semaine PASSÉE n'ancre pas non plus : on ne propose pas le passé", () => {
    expect(zukunftAnker(MO("2026-03-02"), new Date("2026-08-29T10:00:00"))).toEqual(MO("2026-08-24"));
    expect(zukunftAnker("pas une date", new Date("2026-08-29T10:00:00"))).toEqual(MO("2026-08-24"));
  });

  it("⑤ KETTE — la Wochen-Übersicht lit cette ancre", () => {
    expect(APP).toContain("const basis=zukunftAnker(letzter,today0());");
    expect(APP).not.toContain("const basis=letzter||(()=>{const t=today0();");
  });
});
