import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  05.09.2026 · DÉCISION 30 — LE NUMÉRO DE LOHNART NE SE DISPUTE QU'ENTRE
//  RÈGLES EN VIGUEUR LE MÊME JOUR.
//
//  LA DÉCISION, mot pour mot (ENTSCHEIDUNGEN-26-2026-09-05.md, décision 30,
//  suite de la phase 2) : « Ne comparer que les règles qui se chevauchent dans
//  le temps : deux versions datées ne sont pas un doublon ; le jeton ambre ne
//  paraît que si deux règles actives le même jour portent le même numéro. »
//
//  CE QUI ÉTAIT MESURÉ. La décision 3 a donné à chaque règle son « gültig ab »
//  et le geste qu'elle demande est d'AJOUTER une version : le Nachtzuschlag
//  25 % reste, une seconde règle du MÊME nom porte 30 % à partir du 01.10
//  (banc de la décision 3, cas ② et ③ — septembre garde ses 35,00 €, octobre
//  reçoit 42,00 €). Le Steuerberater veut alors le MÊME numéro de Lohnart sur
//  les deux : c'est un seul Zuschlag, une seule colonne de son fichier —
//  changer de numéro au 1er octobre serait le n°292 rejoué à la main.
//  `lohnartKollisionen` comparait pourtant TOUS les numéros à la fois, sans
//  regarder une seule date : l'écran des Konditionen plantait son jeton ambre
//  sur les deux versions, et le seul geste qui le faisait taire était de leur
//  donner deux numéros différents — c'est-à-dire de casser le fichier.
//
//  CE QUE CE BANC GARDE :
//   ① deux versions datées d'une même règle partagent leur numéro sans un mot ;
//   ② deux règles en vigueur LE MÊME JOUR se le disputent toujours ;
//   ③ deux règles DATÉES de noms différents finissent par se croiser — le
//     jeton reparaît, parce que rien ne relaie l'une par l'autre ;
//   ④ le jeton se pose sur les RÈGLES en litige, pas sur tout porteur du
//     numéro : une version relayée n'est la rivale de personne ;
//   ⑤ le repli par nom rend la version EN VIGUEUR à la date demandée ;
//   ⑥ KETTE — un mois relu d'avant le n°292 (l'euro sans son numéro) sort en
//     DATEV sous le numéro de SA version, pas sous celui de la première écrite ;
//   ⑦ les DEUX écrans lisent les index en litige, aucun ne compare le numéro ;
//   ⑧ le jour de jugement d'un mois est son 1er, en heure LOCALE ;
//   ⑨ la clause de non-régression : la maison sans aucune date ne dit rien.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  lohnartKollisionen, lohnartFuerZuschlagName, lohnartFuerRegel, regelStichtag,
  zuschlagRegelnAm, mitFestenLohnarten, normSd, statusWirkung, ZUSCHLAG_DEF,
} from "../../../lib/lohn.js";
import { isoDay } from "../../../lib/dates.js";
import { berechneLohnMonat, datevZeilen } from "../logic.js";

const SEPTEMBER = new Date(2026, 8, 15); // mardi 15.09.2026
const OKTOBER = new Date(2026, 9, 15);   // jeudi 15.10.2026

// Le terrain de S13, repris tel quel : une seule règle de nuit, deux versions.
const nacht = (extra) => ({ id: "z-nacht", name: "Nachtzuschlag", proz: 25, typ: "nacht",
  von: "20:00", bis: "06:00", tage: [], aktiv: true, lohnart: 8100, ...extra });
const sonntag = (extra) => ({ id: "z-so", name: "Sonntagszuschlag", proz: 50, typ: "tag",
  von: "", bis: "", tage: [6], aktiv: true, lohnart: 8101, ...extra });
const winter = (extra) => ({ id: "z-winter", name: "Wintererschwernis", proz: 10, typ: "immer",
  von: "", bis: "", tage: [], aktiv: true, lohnart: 8110, ...extra });

const MA = { id: "d30-ma", name: "T-D30", personalnr: "d30" };
const SD = (regeln) => normSd({
  mitarbeiter: [MA],
  loehne: { "d30-ma": { std: 14 } },
  zuschlaege: { regeln, feiertage: [] },
});
// 10 h de nuit à 14,00 €/h — les chiffres du cahier S13 (35,00 € à 25 %).
const einsatz = (iso) => ({
  id: `e-${iso}`, name: "T-D30", date: new Date(`${iso}T00:00:00`),
  funktion: "100 SI", von: "20:00", bis: "06:00", net: 600,
  uhrzeit: "20:00-06:00", baustelle: "P-D30", wirk: statusWirkung(""),
});

describe("Décision 30 · le numéro de Lohnart ne se dispute qu'entre règles du même jour", () => {
  it("① DEUX VERSIONS DATÉES d'une même règle ne se disputent pas leur numéro", () => {
    const regeln = [nacht({ proz: 25 }), nacht({ id: "z-nacht-30", proz: 30, gueltigAb: "2026-10-01" })];
    // Elles portent VOLONTAIREMENT le même numéro : un Zuschlag, une colonne
    // chez le Steuerberater, deux versions dans le temps.
    expect(regeln.map((r, i) => lohnartFuerRegel(r, i))).toEqual([8100, 8100]);
    // Et elles ne sont jamais en vigueur le même jour (décision 3).
    expect(zuschlagRegelnAm(SD(regeln), SEPTEMBER).map((r) => r.proz)).toEqual([25]);
    expect(zuschlagRegelnAm(SD(regeln), OKTOBER).map((r) => r.proz)).toEqual([30]);
    // Donc rien à nommer : le jeton ambre ne paraît pas.
    expect(lohnartKollisionen(regeln), "deux versions datées ne sont pas un doublon").toEqual([]);
  });

  it("② DEUX RÈGLES EN VIGUEUR LE MÊME JOUR se disputent le numéro — le jeton reste", () => {
    const regeln = [nacht({ proz: 25 }), sonntag({ lohnart: 8100 })];
    const k = lohnartKollisionen(regeln);
    expect(k).toHaveLength(1);
    expect(k[0].lohnart).toBe(8100);
    expect(k[0].namen).toEqual(["Nachtzuschlag", "Sonntagszuschlag"]);
    expect(k[0].indizes).toEqual([0, 1]);
  });

  it("③ deux règles DATÉES de NOMS DIFFÉRENTS finissent par se croiser — et là, le jeton", () => {
    // Un « gültig ab » ouvre une validité, il ne la ferme pas : à partir du
    // 01.10 les deux valent le même jour. Rien ne relaie l'une par l'autre —
    // ce ne sont pas deux versions d'un même Zuschlag, mais deux Zuschläge.
    const regeln = [nacht({ proz: 25 }), winter({ lohnart: 8100, gueltigAb: "2026-10-01" })];
    expect(zuschlagRegelnAm(SD(regeln), OKTOBER).map((r) => r.name))
      .toEqual(["Nachtzuschlag", "Wintererschwernis"]);
    const k = lohnartKollisionen(regeln);
    expect(k).toHaveLength(1);
    expect(k[0].lohnart).toBe(8100);
    expect(k[0].indizes).toEqual([0, 1]);
  });

  it("④ le jeton se pose sur les RÈGLES en litige, pas sur tout porteur du numéro", () => {
    const regeln = [
      nacht({ proz: 25 }),                                              // 0 · jusqu'au 30.09
      nacht({ id: "z-nacht-30", proz: 30, gueltigAb: "2026-10-01" }),   // 1 · à partir du 01.10
      winter({ lohnart: 8100, gueltigAb: "2026-10-01" }),               // 2 · le rival, en octobre
    ];
    const k = lohnartKollisionen(regeln);
    expect(k).toHaveLength(1);
    expect(k[0].indizes, "la version de septembre n'est la rivale de personne").toEqual([1, 2]);
    expect(k[0].namen).toEqual(["Nachtzuschlag", "Wintererschwernis"]);
    // La règle 0 porte pourtant bien le numéro disputé — c'est exactement ce
    // que l'écran ne doit plus lui reprocher.
    expect(lohnartFuerRegel(regeln[0], 0)).toBe(8100);
  });

  it("⑤ LE REPLI PAR NOM rend la version EN VIGUEUR à la date demandée", () => {
    const sd = SD([nacht({ proz: 25 }),
      nacht({ id: "z-nacht-30", proz: 30, gueltigAb: "2026-10-01", lohnart: 8107 })]);
    expect(lohnartFuerZuschlagName(sd, "Nachtzuschlag", "2026-09")).toBe(8100);
    expect(lohnartFuerZuschlagName(sd, "Nachtzuschlag", "2026-10")).toBe(8107);
    expect(lohnartFuerZuschlagName(sd, "Nachtzuschlag", OKTOBER)).toBe(8107);
    expect(lohnartFuerZuschlagName(sd, "Nachtzuschlag", "2026-09-30")).toBe(8100);
    expect(lohnartFuerZuschlagName(sd, "Nachtzuschlag", "2026-10-01")).toBe(8107);
    // Sans date, le comportement d'avant, mot pour mot : la première du nom.
    expect(lohnartFuerZuschlagName(sd, "Nachtzuschlag")).toBe(8100);
    // Un nom inconnu n'invente aucun numéro, avec ou sans date.
    expect(lohnartFuerZuschlagName(sd, "Mondzuschlag", "2026-10")).toBe(null);
    expect(lohnartFuerZuschlagName(sd, "Mondzuschlag")).toBe(null);
  });

  it("⑥ KETTE — un mois relu d'AVANT le n°292 sort sous le numéro de SA version", () => {
    const sd = SD([nacht({ proz: 25 }),
      nacht({ id: "z-nacht-30", proz: 30, gueltigAb: "2026-10-01", lohnart: 8107 })]);
    const datev = (iso, monat) => {
      const res = berechneLohnMonat({ sd, einsaetze: [einsatz(iso)], monat });
      // Le mois vient d'un enregistrement d'avant le n°292 : l'euro est là, le
      // numéro n'y était pas encore — c'est le SEUL cas où le repli répond.
      for (const A of res.rows) for (const z of Object.values(A.zuschlaege)) delete z.lohnart;
      return datevZeilen(res, sd).filter((z) => z.bezeichnung === "Nachtzuschlag");
    };
    // Amont : les euros de la décision 3, au centime.
    const sep = datev("2026-09-15", "2026-09");
    expect(sep.map((z) => z.betrag)).toEqual([35]);
    expect(sep.map((z) => z.lohnart), "septembre a été payé par la version à 25 %").toEqual([8100]);
    const okt = datev("2026-10-15", "2026-10");
    expect(okt.map((z) => z.betrag)).toEqual([42]);
    expect(okt.map((z) => z.lohnart), "octobre est payé par la version à 30 %").toEqual([8107]);
  });

  it("⑦ LES DEUX ÉCRANS marquent les règles en litige, jamais le numéro seul", () => {
    const ecrans = {
      "legacy/App.jsx": readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8"),
      "lohn/components/LohnBereich.jsx": readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8"),
    };
    for (const [nom, src] of Object.entries(ecrans)) {
      expect(src, `${nom} ne lit pas les index en litige`).toContain("k.indizes.includes(i)");
      expect(/k\.lohnart\s*===\s*lohnartFuerRegel/.test(src),
        `${nom} marque encore tout porteur du numéro`).toBe(false);
    }
  });

  it("⑧ le jour de jugement d'un mois est son 1er, en heure LOCALE", () => {
    // Une lecture ISO nue poserait minuit UTC — la VEILLE à l'ouest de
    // Greenwich (n°252). Une frontière d'argent ne se franchit pas par fuseau.
    expect(isoDay(regelStichtag("2026-10"))).toBe("2026-10-01");
    expect(isoDay(regelStichtag("2026-10-15"))).toBe("2026-10-15");
    expect(isoDay(regelStichtag(OKTOBER))).toBe("2026-10-15");
    expect(regelStichtag(null)).toBe(null);
    expect(regelStichtag("pas-une-date")).toBe(null);
  });

  it("⑨ la maison SANS aucune date ne dit rien — et un vrai doublon se dit encore", () => {
    const rs = mitFestenLohnarten(ZUSCHLAG_DEF.regeln);
    expect(lohnartKollisionen(rs)).toEqual([]);
    rs[1] = { ...rs[1], lohnart: 8100 };
    expect(lohnartKollisionen(rs).map((k) => k.lohnart)).toEqual([8100]);
  });
});
