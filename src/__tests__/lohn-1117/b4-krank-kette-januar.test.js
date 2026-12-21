// B4, réserve M5 (17.11.2026) · « la chaîne décembre → janvier, vue en JANVIER ». Le mois regardé est de l'année
// SUIVANTE : le férié qui tient la chaîne (25.12.2026) est de l'année d'avant, et celui du Nouvel An (01.01.2027)
// est de l'année d'après quand on regarde décembre. krankKetteFrei lit donc l'année d'avant, l'année et l'année
// d'après — ce banc le tient des deux côtés du Nouvel An. Clé lohn:krank_kette_feiertag_1117. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { krankKetten, krankAbSiebterWoche, krankKetteFrei, KRANK_KETTE_FEIERTAG_SCHALTER } from "../../modules/lohn/abwesenheitHinweise.js";
import { normSd } from "../../lib/lohn.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const NAME = "Bank Januar";
const sd = normSd({ mitarbeiter: [{ id: "m1", name: NAME, vertrag: "vollzeit" }], loehne: { m1: { std: 20 } } });
const K = (id, von, bis) => ({ id, typ: "krank", status: "genehmigt", name: NAME, von, bis, fileId: "au-" + id });
const WEIHNACHT = [K("k1", "2026-11-16", "2026-12-24"), K("k2", "2026-12-28", "2027-01-15")];   // tenue par le ven. 25.12.2026
const NEUJAHR = [K("n1", "2026-11-23", "2026-12-31"), K("n2", "2027-01-04", "2027-01-22")];     // tenue par le ven. 01.01.2027
const alarm = (antraege, monat, heute) => krankAbSiebterWoche({ antraege, monat, heute, sd });

afterEach(() => lohnEntscheidSetzen(KRANK_KETTE_FEIERTAG_SCHALTER, null));

describe("B4 · la chaîne par-dessus le Nouvel An, vue de chaque côté", () => {
  it("AN, vue en JANVIER 2027 : la chaîne tenue par le 25.12.2026 est UNE, depuis le 16.11, 7e semaine dès le 28.12", () => {
    lohnEntscheidSetzen(KRANK_KETTE_FEIERTAG_SCHALTER, true);
    expect(alarm(WEIHNACHT, "2027-01", "2027-01-31")).toEqual([{ name: NAME, seit: "2026-11-16", bis: "2027-01-15", siebteWocheAb: "2026-12-28", tage: 61 }]);
    expect(krankKetten(WEIHNACHT, NAME, krankKetteFrei(sd, 2027))).toEqual([{ von: "2026-11-16", bis: "2027-01-15", tage: 61 }]);
  });
  it("AN, vue en JANVIER 2027 un jour donné : l'alerte est là dès le 1er du mois (la 7e semaine a commencé en décembre)", () => {
    lohnEntscheidSetzen(KRANK_KETTE_FEIERTAG_SCHALTER, true);
    expect(alarm(WEIHNACHT, "2027-01", "2027-01-01")).toHaveLength(1);
  });
  it("AN : la chaîne tenue par le 01.01.2027 (jeu. 31.12 → lun. 04.01) est UNE, vue en décembre 2026 comme en janvier 2027", () => {
    lohnEntscheidSetzen(KRANK_KETTE_FEIERTAG_SCHALTER, true);
    const eine = [{ von: "2026-11-23", bis: "2027-01-22", tage: 61 }];
    expect(krankKetten(NEUJAHR, NAME, krankKetteFrei(sd, 2026))).toEqual(eine);
    expect(krankKetten(NEUJAHR, NAME, krankKetteFrei(sd, 2027))).toEqual(eine);
    expect(alarm(NEUJAHR, "2026-12", "2026-12-31")).toEqual([]);                    // 7e semaine le 04.01 : pas encore en décembre
    expect(alarm(NEUJAHR, "2027-01", "2027-01-31").map((x) => [x.seit, x.siebteWocheAb])).toEqual([["2026-11-23", "2027-01-04"]]);
  });
  it("AN : la liste des fériés de la maison porte ses dates de toutes les années — la chaîne reste UNE, d'où qu'on la regarde", () => {
    lohnEntscheidSetzen(KRANK_KETTE_FEIERTAG_SCHALTER, true);
    for (const jahr of [2026, 2027, 2028]) expect(krankKetten(WEIHNACHT, NAME, krankKetteFrei(sd, jahr)), String(jahr)).toHaveLength(1);
  });
  it("AN, vue en JANVIER 2028 : une chaîne tenue par Pâques 2027 (jeu. 25.03 → mar. 30.03 : Karfreitag, week-end, Ostermontag) — les fériés de l'année d'AVANT sont lus, alors que la liste de la maison ne porte que 2026", () => {
    // demande M5 (18.11.2026, à tenir avant le 01.12.2027) : la mutation « sans l'année d'avant » doit rougir ici
    expect(((sd.zuschlaege || {}).feiertage || []).some((d) => String(d).startsWith("2027-"))).toBe(false);
    const OSTERN = [K("o1", "2027-03-01", "2027-03-25"), K("o2", "2027-03-30", "2028-01-14")];
    lohnEntscheidSetzen(KRANK_KETTE_FEIERTAG_SCHALTER, true);
    expect(krankKetten(OSTERN, NAME, krankKetteFrei(sd, 2028))).toEqual([{ von: "2027-03-01", bis: "2028-01-14", tage: 320 }]);
    expect(alarm(OSTERN, "2028-01", "2028-01-31").map((x) => [x.seit, x.siebteWocheAb])).toEqual([["2027-03-01", "2027-04-12"]]);
    lohnEntscheidSetzen(KRANK_KETTE_FEIERTAG_SCHALTER, false);
    expect(krankKetten(OSTERN, NAME)).toHaveLength(2);
  });
  it("AUS (défaut) : en janvier comme en décembre, deux chaînes et aucune alerte", () => {
    expect(alarm(WEIHNACHT, "2027-01", "2027-01-31")).toEqual([]);
    expect(alarm(NEUJAHR, "2027-01", "2027-01-31")).toEqual([]);
    expect(krankKetten(NEUJAHR, NAME)).toHaveLength(2);
  });
});
