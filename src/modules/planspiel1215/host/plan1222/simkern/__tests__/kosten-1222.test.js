// SIMKERN 1222 — les cinq cas d'argent de la recette du concept (R07, R12, R13, R19, R60), aux chiffres du chapitre 9. Prix tapés, inventés.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { _readFromFuerBank } from "../../../../../../data/backendFlag.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";
import { rechnen, optionKosten, naechteKosten, kostenVon, mehrkosten, neuEntscheiden, centAus, euro } from "../index.js";
import { voll, HAEUSER, KARTE, DI, MI } from "./_woche.js";
beforeAll(() => _readFromFuerBank(KARTE)); afterAll(() => _readFromFuerBank({}));
const S = (...l) => kostenVon(l.map(([text, preis]) => ({ text, preis })));
const P0 = S(["Renfort", 320]), P1 = S(["Renfort", 320], ["Fahrzeug", 90], ["Bett", 55]), P2 = S(["Renfort", 400], ["Fahrzeug", 90], ["Bett", 55]);

describe("recette", () => {
  it("R07 : 90 nuits à 50 € = 4 500 € ; sans prix, aucun total", () => {
    const k = naechteKosten({ von: "2026-11-27", bis: "2027-02-25", bettJeNacht: 50 });
    expect([k.posten[0].menge, k.summeCt, k.vollstaendig, k.satz]).toEqual([90, 450000, true, "4.500 €."]);
    const ohne = naechteKosten({ von: "2026-11-27", bis: "2027-02-25" });
    expect([ohne.vollstaendig, ohne.satz]).toEqual([false, "Kein Preis angegeben. Noch offen: Preis für „Betten“ fehlt."]);
    expect(naechteKosten({ von: "2026-03-28", bis: "2026-03-30", personen: 2, bettJeNacht: "50,50" }).summeCt).toBe(20200);   // passage à l'heure d'été : toujours 2 nuits
    expect(naechteKosten({ von: "x", bis: "y", bettJeNacht: 50 }).vollstaendig).toBe(false);
  });
  it("R12 : 320, 465, 545 € ; les 145 € de plus sont dits à part du total", () => {
    expect([P0, P1, P2].map((k) => k.summeCt)).toEqual([32000, 46500, 54500]);
    expect([mehrkosten(P0, P1).ct, mehrkosten(P2, P1).satz]).toEqual([14500, "80 € weniger."]);
  });
  it("R13 : les deux renforts 720 €, avec C 865 €", () => {
    const ab = S(["Renfort A", 320], ["Renfort B", 400]), abc = S(["Renfort A", 320], ["Renfort B", 400], ["Fahrzeug", 90], ["Bett", 55]);
    expect([ab.summeCt, abc.summeCt, mehrkosten(ab, abc).ct]).toEqual([72000, 86500, 14500]);
  });
  const neu = S(["Renfort", 320], ["Fahrzeug", 90], ["Bett", 70]);
  it("R19 : le lit passe de 55 à 70 € : 480 €, 15 € de plus ; un nouveau oui seulement hors de la limite", () => {
    const f = (grenze) => { const n = neuEntscheiden({ geplant: P1, jetzt: neu, grenze }); return [neu.summeCt, n.hoeherCt, n.ueberGrenzeCt, n.neuesJa]; };
    expect([f(500), f(470), f(null)]).toEqual([[48000, 1500, 0, false], [48000, 1500, 1000, true], [48000, 1500, null, true]]);
  });
  it("R60 : 10 € au-dessus ; repli 320 ou 410 €, continuer 160 ou 70 € de plus ; sortie inconnue : dite", () => {
    const f = (ausstieg) => neuEntscheiden({ geplant: P1, jetzt: neu, rueckfall: P0, ausstieg, grenze: "470" });
    expect([f(0), f(90)].map((n) => [n.ueberGrenzeCt, n.hoeherCt, n.rueckfallCt, n.weiterMehrCt, n.neuesJa])).toEqual([[1000, 1500, 32000, 16000, true], [1000, 1500, 41000, 7000, true]]);
    const n = f(null); expect([n.rueckfallCt, n.weiterMehrCt]).toEqual([null, null]); expect(n.saetze.join(" ")).toMatch(/Ausstieg kostet, ist nicht bekannt/);
  });
});
describe("jamais un faux prix", () => {
  it("un prix manquant : « mindestens », pas comparable, jamais dans la limite par défaut", () => {
    const k = kostenVon([{ text: "Fahrzeug", preis: 90 }, { text: "Bett", preis: "" }], { grenze: 50 });
    expect([k.summeCt, k.vollstaendig, k.ueberGrenzeCt, k.satz]).toEqual([9000, false, 4000, "Mindestens 90 €. 40 € über deiner Grenze. Noch offen: Preis für „Bett“ fehlt."]);
    expect([mehrkosten(P0, k).ct, neuEntscheiden({ geplant: P0, jetzt: k, grenze: 500 }).neuesJa]).toEqual([null, true]);
  });
  it("les montants comme on les tape", () => {
    expect(["55", "55,5", "1.234,50", "1.234", "12.5", "0", 0.1 + 0.2, " 90 € "].map(centAus)).toEqual([5500, 5550, 123450, 123400, 1250, 0, 30, 9000]);
    expect(["", null, "-5", "abc", "1,234", -1, NaN, "1.23.4"].map(centAus)).toEqual(Array(8).fill(null));
    expect([euro(123450), euro(4500)]).toEqual(["1.234,50 €", "45 €"]);
  });
});
it("les nuits viennent du moteur : une option qui cherche un lit coûte ses nuits ; au-delà de la semaine calculée, pas complet", () => {
  const e = { stand: voll(), heute: DI, jetzt: berlinMinuten(DI, "08:00") }, o = rechnen(e, [{ art: "krank", personId: "p3", von: MI, bis: MI }]).optionen[0];
  const suchen = o ? o.schritte.filter((x) => /Bett suchen/.test(x.text)).length : 0;
  expect([o.mengen, suchen, optionKosten(o, { bettJeNacht: 55 }).satz]).toEqual([{ bettNaechte: 1, bis: "2026-12-27" }, 1, "55 €."]);   // la maison de Süd est pleine : une personne, une nuit
  const frei = rechnen({ ...e, stand: voll({ unterkuenfte: [{ ...HAEUSER[0], plaetze: 3 }] }) }, [{ art: "krank", personId: "p3", von: MI, bis: MI }]).optionen[0];
  expect([frei.aktionen.some((a) => a.art === "unterkunft.belegen"), frei.mengen.bettNaechte]).toEqual([true, 0]);   // un lit libre est pris, pas cherché
  const kuenstlich = { mengen: { bettNaechte: 3, bis: "2026-12-27" } };
  expect(optionKosten(kuenstlich, { bettJeNacht: 60, weitere: [{ text: "Miete", betrag: 20 }] }).summeCt).toBe(20000);
  expect(optionKosten(kuenstlich, { bettJeNacht: 60 }, { bis: "2027-01-10" }).satz).toBe("Mindestens 180 €. Noch offen: gerechnet nur bis 27.12.2026.");
  expect(optionKosten({ mengen: { bettNaechte: 0, bis: "2026-12-27" } }).satz).toMatch(/keine Mehrkosten/);
});
