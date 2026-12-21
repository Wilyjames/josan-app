// B3 (17.11.2026) · un férié dans un congé est un FÉRIÉ payé, pas un jour d'Urlaub : la paie compte autant de jours
// d'Urlaub que le compte en débite. Clé lohn:feiertag_im_urlaub_1117 — AUS = la liste d'avant. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { kategorienAusDaten } from "../../modules/lohn/nachweis.js";
import { kategorienLohn, normSd } from "../../lib/lohn.js";
import { urlaubstageListe } from "../../modules/verwaltung/logic.js";
import { feiertageZeitraum } from "../../modules/abwesenheit/wirkung.js";
import { FEIERTAG_IM_URLAUB_SCHALTER, feiertagImUrlaub } from "../../modules/lohn/feiertagImUrlaub.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const TEIL = { id: "ma-b3", name: "Bank Teilmann", vertrag: "teilzeit" }, VOLL = { id: "ma-b3v", name: "Bank Vollmann", vertrag: "vollzeit" };
const sd = normSd({ mitarbeiter: [TEIL, VOLL], loehne: { [TEIL.id]: { std: 20 }, [VOLL.id]: { std: 20 } } });
const fei = sd.zuschlaege.feiertage;   // porte le 25.12.2026 (vendredi)
const urlaub = (ma, von = "2026-12-21", bis = "2026-12-31") => ({ id: "a-" + ma.id, typ: "urlaub", status: "genehmigt", name: ma.name, maId: ma.id, von, bis });
const kats = (ma, antraege = [urlaub(ma)], monat = "2026-12") => kategorienAusDaten({ monat, ma, antraege, feiertage: fei, einsaetze: [], sd, heute: "2026-12-31" });
const bild = (ma, k = kats(ma)) => ({ urlaub: k.filter((x) => x.kuerzel === "Urlaub").length, am2512: k.filter((x) => x.datum === "2026-12-25").map((x) => x.kuerzel), stunden: kategorienLohn(sd, ma, k).stunden, betrag: kategorienLohn(sd, ma, k).betrag });
const konto = urlaubstageListe("2026-12-21", "2026-12-31").filter((t) => !feiertageZeitraum(sd, "2026-12-21", "2026-12-31").includes(t)).length;

afterEach(() => lohnEntscheidSetzen(FEIERTAG_IM_URLAUB_SCHALTER, null));

describe("B3 · Teilzeit de chantier : Urlaub 21.–31.12.2026 par-dessus le 25.12", () => {
  it("témoin : le compte débite 8 jours", () => { expect(konto).toBe(8); });
  it("AN : 8 jours d'Urlaub (= le compte), le 25.12 est un Feiertag payé, l'argent ne bouge pas", () => {
    const aus = bild(TEIL);
    lohnEntscheidSetzen(FEIERTAG_IM_URLAUB_SCHALTER, true);
    const an = bild(TEIL);
    expect(an).toMatchObject({ urlaub: konto, am2512: ["Feiertag"] });
    expect({ stunden: an.stunden, betrag: an.betrag }).toEqual({ stunden: aus.stunden, betrag: aus.betrag });
  });
  it("AN : Lohnausfallprinzip — le Feiertag est payé les heures de SON jour d'absence (ici 6 h), à son taux", () => {
    lohnEntscheidSetzen(FEIERTAG_IM_URLAUB_SCHALTER, true);
    const k = kategorienAusDaten({ monat: "2026-12", ma: TEIL, antraege: [urlaub(TEIL)], feiertage: fei, einsaetze: [], sd, heute: "2026-12-31", stundenProTag: 6 });
    const fz = k.find((x) => x.datum === "2026-12-25"), u = k.find((x) => x.datum === "2026-12-24");
    expect([fz.kuerzel, fz.stunden, fz.imUrlaub]).toEqual(["Feiertag", 6, true]);
    expect(fz.stunden).toBe(u.stunden);
    expect(kategorienLohn(sd, TEIL, k).betrag).toBe(9 * 6 * 20);
  });
  it("AN : sans congé, ce Teilzeit n'a toujours rien le 25.12", () => {
    lohnEntscheidSetzen(FEIERTAG_IM_URLAUB_SCHALTER, true);
    expect(kats(TEIL, [])).toEqual([]);
  });
  it("AN : un Vollzeit ne bouge pas (son férié était déjà un Feiertag)", () => {
    const aus = kats(VOLL);
    lohnEntscheidSetzen(FEIERTAG_IM_URLAUB_SCHALTER, true);
    expect(kats(VOLL).map((k) => [k.datum, k.kuerzel, k.stunden])).toEqual(aus.map((k) => [k.datum, k.kuerzel, k.stunden]));
  });
  it("AN : un congé sans férié ne bouge pas ; un férié de week-end non plus", () => {
    const u = [urlaub(TEIL, "2026-11-09", "2026-11-13")];
    const aus = kats(TEIL, u, "2026-11");
    lohnEntscheidSetzen(FEIERTAG_IM_URLAUB_SCHALTER, true);
    expect(kats(TEIL, u, "2026-11")).toEqual(aus);
    const liste = [{ datum: "2026-12-26", kuerzel: "Urlaub", stunden: 8 }];
    expect(feiertagImUrlaub(liste, fei, "2026-12", sd)).toEqual(liste);
  });
  it("AUS (défaut) : comme avant — 9 jours d'Urlaub payés pour 8 débités", () => {
    expect(bild(TEIL)).toMatchObject({ urlaub: 9, am2512: ["Urlaub"] });
    const liste = [{ datum: "2026-12-25", kuerzel: "Urlaub", stunden: 8 }];
    expect(feiertagImUrlaub(liste, fei, "2026-12", sd)).toBe(liste);
  });
});
