// ============================================================
//  05.09.2026 · DÉCISION 3 (les 26 du matin) — UNE RÈGLE DE ZUSCHLAG PORTE SA
//  DATE D'EFFET, ET UN MOIS CLOS GARDE SES VALEURS.
//
//  LA DÉCISION, mot pour mot (ENTSCHEIDUNGEN-26-2026-09-05.md, A/3, sur S13) :
//  « Champ « gültig ab » par règle — chantier ; un mois clos garde ses
//  valeurs. (reco) ».
//
//  CE QUI ÉTAIT MESURÉ (2026-09-05/13.fix.json, `offen` ②) : « la règle de
//  Zuschlag n'a AUCUNE date de validité. src/lib/lohn.js#zuschlaegeFuer
//  applique sd.zuschlaege.regeln telles qu'elles sont AUJOURD'HUI à n'importe
//  quelle date passée […] Passer le Nachtzuschlag de 25 % à 30 % le 05.10 « à
//  partir du 01.10 » recalcule donc AUSSI septembre, y compris un mois CLOS :
//  state:lohnabschluss est un verrou d'écriture, pas un gel de valeurs. »
//  Chiffres du terrain S13 : « 10 heures de nuit à 14,00 EUR/h font 35,00 EUR
//  à 25 % et 42,00 EUR à 30 % — +7,00 EUR sur un mois DÉJÀ payé et déjà
//  exporté en DATEV, par homme et par mois rétrospectif. »
//
//  CE BANC REJOUE CES CHIFFRES-LÀ. La fenêtre de nuit de la maison est
//  22:00–06:00, soit 8 h : pour obtenir les 10 h du cahier, la règle du banc
//  ouvre sa fenêtre à 20:00 — c'est un réglage, pas une entorse (« Nacht =
//  Zeitfenster, Beginn/Ende frei », l'écran le dit).
//
//  CE QU'IL GARDE :
//   ① la mesure d'avant, celle qui a fait la décision — sans date, la règle
//     d'aujourd'hui repeint septembre : 42,00 € là où 35,00 € ont été payés ;
//   ② avec la date, septembre garde ses 35,00 € au centime ;
//   ③ octobre reçoit 42,00 € — et NON 55 % : deux versions d'un même nom ne
//     s'additionnent pas, seule la plus récente en vigueur compte ;
//   ④ une règle DATÉE dont la Schicht ne sait pas dire son jour ne majore
//     rien : on ne devine pas de quel côté d'une frontière d'argent on tombe ;
//   ⑤ une configuration SANS aucune date ne bouge pas d'un centime — c'est la
//     clause qui protège les 66 Mitarbeiter réels le jour du déploiement ;
//   ⑥ la colonne d'un Zuschlag pas encore en vigueur ne s'ouvre pas ;
//   ⑦ le champ existe dans les DEUX éditeurs — une date posée d'un côté et
//     invisible de l'autre se modifierait sans qu'on la voie.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zuschlaegeFuer, gueltigAbVon, regelGiltAm, zuschlagRegelnAm,
  ZUSCHLAG_DEF } from "../../../lib/lohn.js";
import { zuschlagNamen } from "../logic.js";

const SEPTEMBER = new Date(2026, 8, 15); // mardi 15.09.2026
const OKTOBER = new Date(2026, 9, 15);   // jeudi 15.10.2026
const SCHICHT = { von: "20:00", bis: "06:00", net: 600 }; // 10 h, sans pause
const SATZ = 14;

const nacht = (extra) => ({ id: "z-nacht", name: "Nachtzuschlag", proz: 25, typ: "nacht",
  von: "20:00", bis: "06:00", tage: [], aktiv: true, lohnart: 8100, ...extra });
const sd = (regeln) => ({ zuschlaege: { regeln, feiertage: [] } });
const summe = (SD, date) => Math.round(zuschlaegeFuer(SD, SCHICHT, date, SATZ).sum * 100) / 100;

describe("Décision 3 · la règle de Zuschlag est jugée à la date de la Schicht", () => {
  it("① LA MESURE D'AVANT — sans date, la règle d'aujourd'hui repeint septembre", () => {
    // Le geste de la chefin tel qu'il était possible avant la décision : elle
    // écrase 25 par 30, et septembre — payé, exporté, clos — vaut 42,00 €.
    expect(summe(sd([nacht({ proz: 25 })]), SEPTEMBER)).toBe(35);
    expect(summe(sd([nacht({ proz: 30 })]), SEPTEMBER),
      "c'est le défaut : +7,00 € rétrospectifs par homme et par mois").toBe(42);
  });

  it("② AVEC LA DATE — septembre garde ses 35,00 €, au centime", () => {
    const SD = sd([nacht({ proz: 25 }), nacht({ id: "z-nacht-30", proz: 30, gueltigAb: "2026-10-01" })]);
    expect(summe(SD, SEPTEMBER), "un mois clos doit garder ses valeurs").toBe(35);
  });

  it("③ OCTOBRE reçoit 42,00 € — deux versions d'un même nom ne s'additionnent pas", () => {
    const SD = sd([nacht({ proz: 25 }), nacht({ id: "z-nacht-30", proz: 30, gueltigAb: "2026-10-01" })]);
    expect(summe(SD, OKTOBER), "25 % + 30 % = 55 % ferait 77,00 € : deux majorations pour un Zuschlag").toBe(42);
    const list = zuschlaegeFuer(SD, SCHICHT, OKTOBER, SATZ).list;
    expect(list, "une seule ligne d'argent pour un seul Zuschlag").toHaveLength(1);
    expect(list[0].proz).toBe(30);
    expect(list[0].lohnart, "la ligne garde le numéro de sa règle (n°292)").toBe(8100);
  });

  it("④ une règle DATÉE + un jour illisible = aucun euro deviné", () => {
    const SD = sd([nacht({ proz: 30, gueltigAb: "2026-10-01" })]);
    expect(summe(SD, null)).toBe(0);
    expect(summe(SD, "pas-une-date")).toBe(0);
    // …et la règle SANS date garde le comportement d'avant, mot pour mot.
    expect(summe(sd([nacht({ proz: 25 })]), null)).toBe(35);
  });

  it("⑤ une configuration SANS aucune date ne bouge pas d'un centime", () => {
    // La maison au matin du déploiement : les quatre règles standard, aucune
    // datée. Le jour de la Schicht ne doit rien retirer.
    const SD = { zuschlaege: JSON.parse(JSON.stringify(ZUSCHLAG_DEF)) };
    const nuit = { von: "22:00", bis: "06:00", net: 480 };
    const a = zuschlaegeFuer(SD, nuit, SEPTEMBER, SATZ);
    const b = zuschlaegeFuer(SD, nuit, OKTOBER, SATZ);
    expect(Math.round(a.sum * 100)).toBe(Math.round(b.sum * 100));
    expect(a.sum, "8 h × 14,00 € × 25 %").toBe(28);
    expect(zuschlagRegelnAm(SD, SEPTEMBER).map((r) => r.id),
      "aucune règle standard ne doit sortir de vigueur").toEqual(["z-nacht", "z-so", "z-fei"]);
  });

  it("⑥ un Zuschlag pas encore en vigueur n'ouvre pas de colonne vide en septembre", () => {
    const SD = sd([nacht({ proz: 25 }),
      { id: "z-winter", name: "Wintererschwernis", proz: 10, typ: "immer",
        von: "", bis: "", tage: [], aktiv: true, lohnart: 8110, gueltigAb: "2026-10-01" }]);
    expect(zuschlagNamen(SD, "2026-09")).toEqual(["Nachtzuschlag"]);
    expect(zuschlagNamen(SD, "2026-10")).toEqual(["Nachtzuschlag", "Wintererschwernis"]);
    // Sans mois demandé, la liste reste celle d'avant — aucun appelant ne change.
    expect(zuschlagNamen(SD)).toEqual(["Nachtzuschlag", "Wintererschwernis"]);
  });

  it("la lecture du champ — vide, illisible ou mois seul valent « depuis toujours »", () => {
    expect(gueltigAbVon({ gueltigAb: "2026-10-01" })).toBe("2026-10-01");
    for (const x of ["", "  ", "2026-10", "01.10.2026", null, undefined])
      expect(gueltigAbVon({ gueltigAb: x }), `« ${x} » a été pris pour une date`).toBe("");
    expect(regelGiltAm({ gueltigAb: "" }, null), "sans date : toujours").toBe(true);
    expect(regelGiltAm({ gueltigAb: "2026-10-01" }, new Date(2026, 9, 1)), "le jour même compte").toBe(true);
    expect(regelGiltAm({ gueltigAb: "2026-10-01" }, new Date(2026, 8, 30))).toBe(false);
  });

  it("⑦ LES DEUX ÉCRANS portent le champ — une date invisible d'un côté se modifie sans qu'on la voie", () => {
    const ecrans = {
      "legacy/App.jsx": readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8"),
      "lohn/components/LohnBereich.jsx": readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8"),
    };
    for (const [nom, src] of Object.entries(ecrans)) {
      expect(src, `${nom} n'écrit pas le champ gueltigAb`).toContain("gueltigAb");
      expect(src, `${nom} n'affiche pas la valeur lue par la paie`).toContain("gueltigAbVon(r)");
      expect(src, `${nom} ne dit pas qu'une règle n'est pas encore en vigueur`).toContain("noch nicht in Kraft");
    }
  });
});
