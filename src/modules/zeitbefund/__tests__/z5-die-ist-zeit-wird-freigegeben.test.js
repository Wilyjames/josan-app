// ============================================================
//  Z5 · 02.10.2026 — LA IST-ZEIT SE LIBÈRE, ET « GEPLANT » TOMBE ENFIN.
//
//  LE FAIT, signalé par le propriétaire sur capture : « Quelque soit ce que je change
//  il y a toujours la phrase … Zeiten mit der Marke „geplant" stammen aus dem
//  Plan … Ein so markierter Entwurf geht nicht an den Auftraggeber. »
//
//  LA CAUSE, mesurée dans la source. `lnw.js` ne lève « geplant » que si
//  `istEinsatz` rend `ist: true`, et celui-ci exige la marque « ok » sur la
//  Ist-Zeit. La porte `istSetzen` l'acceptait, mais son SEUL appelant lui
//  passait `abgleich: z.ist ? z.ist.abgleich : null` : nul à la première
//  saisie, puis la recopie d'une valeur que personne n'avait jamais posée.
//  Aucun écrivain n'écrivait « ok ». Aucun Leistungsnachweis ne pouvait
//  partir au donneur d'ordre.
//
//  CE BANC TIENT :
//   ① sans marque, la Ist-Zeit est saisie mais ne vaut pas : `ist: false` ;
//   ② avec « ok », elle vaut : `ist: true`, et ce sont SES bornes qui portent ;
//   ③ TÉMOIN POSITIF : la marque est la SEULE différence entre les deux ;
//   ④ les rôles que le propriétaire a nommés libèrent, les autres sont refusés avec
//     un motif, jamais en silence ;
//   ⑤ la liste DÉRIVE de celle du décompte : un nom retapé à la main ici
//     s'écarterait le jour où l'autre liste bouge ;
//   ⑥ l'écran passe bien la marque « ok » à la porte, et non plus `null`.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { istEinsatz } from "../../../lib/lohn.js";
import {
  IST_MARKE_OK, IST_FREIGABE_ROLLEN, IST_FREIGABE_FALSCHE_ROLLE,
  ABRECHNUNG_ROLLEN, istFreigabeRolleFehler,
} from "../abrechnung.js";

const EINSATZ = { id: "e1", name: "Fabian Nack", datum: "2026-10-01", von: "07:00", bis: "19:00" };

describe("Z5 · la Ist-Zeit se libère, et « geplant » tombe", () => {
  it("① sans marque, la Ist-Zeit saisie ne vaut pas encore", () => {
    const r = istEinsatz(EINSATZ, { von: "07:30", bis: "18:00" });
    expect(r.ist, "saisie mais non libérée : le Nachweis garde la Planzeit").toBe(false);
    expect(r.e.von, "ce sont les bornes du PLAN qui portent").toBe("07:00");
  });

  it("② avec la marque « ok », elle vaut, et ce sont SES bornes qui portent", () => {
    const r = istEinsatz(EINSATZ, { von: "07:30", bis: "18:00", st: IST_MARKE_OK });
    expect(r.ist, "libérée : « geplant » tombe sur le Leistungsnachweis").toBe(true);
    expect(r.e.von).toBe("07:30");
    expect(r.e.bis).toBe("18:00");
  });

  it("③ TÉMOIN POSITIF — la marque est la seule différence entre ① et ②", () => {
    const sans = istEinsatz(EINSATZ, { von: "07:30", bis: "18:00" });
    const avec = istEinsatz(EINSATZ, { von: "07:30", bis: "18:00", st: IST_MARKE_OK });
    expect(sans.ist).not.toBe(avec.ist);
    expect(IST_MARKE_OK, "la valeur que `istEinsatz` relit").toBe("ok");
  });

  it("④ les quatre rôles nommés par le propriétaire libèrent, les autres sont refusés avec un motif", () => {
    for (const r of ["lnb", "lohn", "chefin", "master"]) {
      expect(istFreigabeRolleFehler(r), r + " libère").toBe("");
    }
    for (const r of ["einsatzleiter", "teamleiter", "mitarbeiter", "verwaltung", ""]) {
      expect(istFreigabeRolleFehler(r), r + " ne libère pas").toBe(IST_FREIGABE_FALSCHE_ROLLE);
    }
    expect(IST_FREIGABE_FALSCHE_ROLLE, "le refus nomme qui peut").toMatch(/LN-Management/);
  });

  it("⑤ la liste dérive de celle du décompte, plus le LN-Management", () => {
    for (const r of ABRECHNUNG_ROLLEN) expect(IST_FREIGABE_ROLLEN).toContain(r);
    expect(IST_FREIGABE_ROLLEN).toContain("lnb");
    expect(ABRECHNUNG_ROLLEN, "le décompte, lui, reste à la paie").not.toContain("lnb");
  });

  it("⑥ l'écran passe la marque « ok » à la porte, et plus `null`", () => {
    const src = readFileSync(new URL("../components/Zeiterfassung.jsx", import.meta.url), "utf8");
    const geste = src.slice(src.indexOf("const istFreigeben"), src.indexOf("const durchfuehrungSetzen"));
    expect(geste, "le geste existe").toMatch(/zeitbefundRepository\.istSetzen\(/);
    expect(geste, "et il pose la marque").toMatch(/abgleich:\s*IST_MARKE_OK/);
    expect(src, "le bouton est posé, avec son ancre").toMatch(/data-anker="ze-ist-freigeben"/);
  });
});
