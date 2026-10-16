// BUGS-947 / L03 — S073-5 et S073-7 : LE RAPPORT NE DEPASSE JAMAIS UN.
//
// `istEinsatz` pose `net = abrechnung.minuten` (le decompte du Lohn-Manager,
// qui porte des MINUTES et pas une plage) et GARDE les anciens von/bis. Dans
// `zuschlaegeFuer`, `ratio = net / brut` passait alors au-dessus de 1, et
// chaque minute de la fenetre de majoration se multipliait d autant.
//
// LE COMPTE A LA MAIN, sur une Schicht 22:00-02:00 (plage brute 240 min) :
//   · la fenetre de nuit 22:00-06:00 couvre les 240 minutes ;
//   · decompte du Lohn-Manager : 600 minutes (10 h) ;
//   · AVANT : ratio = 600/240 = 2,5 → h = 240 × 2,5 / 60 = 10 h de nuit,
//     soit a 14,00 EUR et 25 % : 10 × 14,00 × 0,25 = 35,00 EUR ;
//   · APRES : ratio = min(1 ; 2,5) = 1 → h = 240/60 = 4 h de nuit,
//     soit 4 × 14,00 × 0,25 = 14,00 EUR.
// Quatre heures est le MAXIMUM physique : la plage ne dure pas plus.
import { describe, it, expect } from "vitest";
import { zuschlaegeFuer, istEinsatz } from "../../../lib/lohn.js";

const SD = {
  zuschlaege: {
    regeln: [{ id: "z-nacht", name: "Nachtzuschlag", proz: 25, typ: "nacht", von: "22:00", bis: "06:00", tage: [], aktiv: true, lohnart: 8100 }],
    feiertage: [],
  },
};
const RATE = 14;
const TAG = "2026-10-07";   // un mercredi, ni dimanche ni ferie

describe("S073-5 / S073-7 — un decompte plus long que la plage n etire pas la nuit", () => {
  it("la plage nue rend quatre heures de nuit", () => {
    const z = zuschlaegeFuer(SD, { von: "22:00", bis: "02:00", net: 240 }, TAG, RATE);
    expect(z.list).toHaveLength(1);
    expect(z.list[0].h).toBeCloseTo(4, 10);
    expect(z.list[0].eur).toBeCloseTo(4 * RATE * 0.25, 10);   // 14,00 EUR
  });

  it("un decompte de 600 minutes ne fabrique pas dix heures de nuit", () => {
    const e = { von: "22:00", bis: "02:00", net: 240 };
    const { e: eff } = istEinsatz(e, { abrechnung: { minuten: 600 } });
    // Le decompte a bien remplace les minutes, et la plage est intacte :
    // c est exactement la situation que le rapport decrit.
    expect(eff.net).toBe(600);
    expect(eff.von).toBe("22:00");
    expect(eff.bis).toBe("02:00");

    const z = zuschlaegeFuer(SD, eff, TAG, RATE);
    expect(z.list).toHaveLength(1);
    expect(z.list[0].h).toBeCloseTo(4, 10);                   // et non 10
    expect(z.list[0].eur).toBeCloseTo(14, 10);                // et non 35,00
  });

  it("un decompte PLUS COURT reduit toujours la fenetre, comme avant", () => {
    // 120 minutes decomptees sur une plage de 240 : ratio 0,5, donc 2 h.
    const z = zuschlaegeFuer(SD, { von: "22:00", bis: "02:00", net: 120 }, TAG, RATE);
    expect(z.list[0].h).toBeCloseTo(2, 10);
    expect(z.list[0].eur).toBeCloseTo(2 * RATE * 0.25, 10);   // 7,00 EUR
  });

  it("une plage a cheval sur la nuit garde sa part exacte", () => {
    // 20:00-02:00 : plage 360 min, dont 22:00-02:00 = 240 min de nuit.
    const z = zuschlaegeFuer(SD, { von: "20:00", bis: "02:00", net: 360 }, TAG, RATE);
    expect(z.list[0].h).toBeCloseTo(4, 10);
    // Avec un decompte de 600 min, la part de nuit reste 240/60 = 4 h.
    const z2 = zuschlaegeFuer(SD, { von: "20:00", bis: "02:00", net: 600 }, TAG, RATE);
    expect(z2.list[0].h).toBeCloseTo(4, 10);
  });
});
