import "../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  SIM5 · BLANC-O2-X18-ZUSCHLAG-01 — LES MAJORATIONS D'UNE NUIT DE
//  CHANGEMENT D'HEURE SE COMPTENT EN MINUTES VÉCUES.
//
//  DÉCISION DE PROPRIETAIRE, 21.10.2026 à 22 h 20 (« decide tt selon tn
//  vorschlag », CONSIGNES-SIM5.md § 0 bis) : la boucle du Wortlaut 455 se
//  réécrit pour que les majorations de la nuit du changement d'heure se
//  comptent EXACTES — **et l'attribution du JOUR ne change pas**.
//
//  CE QUE LE GESTE A AVAIT LAISSÉ OUVERT. La DURÉE est juste depuis le
//  geste A : `netMinutes` rend 495 min nettes pour la vacation 22:00-06:00
//  du 24 au 25.10.2026 (9 h de présence réelle). Mais `zuschlaegeFuer`
//  posait encore ses majorations sur des créneaux d'HORLOGE : `brut = b0-a`
//  vaut 480, et `ratio = min(1, net/brut)` PLAFONNE à 1. Les 495 minutes
//  payées ne rentraient pas dans une fenêtre de 480, et il manquait un quart
//  d'heure de majoration de nuit, pour cette seule nuit.
//
//  POURQUOI ON NE PEUT PAS SIMPLEMENT AGRANDIR LA FENÊTRE. Les 540 minutes
//  réellement écoulées ne se projettent pas sur les créneaux d'horloge
//  22:00→07:00 par une somme : l'heure vécue DEUX FOIS cette nuit-là est
//  02:00-03:00. Il faut parcourir les minutes écoulées et lire chacune À SON
//  INSTANT — l'heure doublée compte deux fois sa minute de nuit, l'heure
//  sautée de mars ne compte rien.
//
//  LES DEUX SENS, ET ILS NE COÛTENT PAS LA MÊME CHOSE :
//    · octobre, nuit de 25 h — la maison paie MOINS que ce qui a été
//      travaillé (8,000 h de nuit au lieu de 8,250 ; 6,000 h de dimanche au
//      lieu de 6,417) ;
//    · mars, nuit de 23 h — la maison paie l'heure SAUTÉE : 4,875 h de
//      dimanche au lieu de 4,643. Le total de nuit, lui, ne bouge pas en
//      mars, et c'est normal : toute la vacation est dans la fenêtre de
//      nuit, donc son compte vaut déjà `net`.
//
//  CE QUI NE DOIT PAS BOUGER, et c'est la moitié de la décision : toute
//  vacation d'une semaine ORDINAIRE rend exactement le même résultat
//  qu'avant, et l'attribution du JOUR (Wortlaut 455) reste la même règle.
//  Les sections ③ et ④ tiennent ces deux promesses.
//
//  AUCUNE HORLOGE N'EST TRUQUÉE ICI : les deux nuits portent le cas pour de
//  vrai, il suffit de les dater. Le banc veut `TZ=Europe/Berlin` ; sans ce
//  fuseau il ne mesure pas la maison, et il le dit au lieu de passer.
// ============================================================
import { describe, it, expect } from "vitest";
import { zuschlaegeFuer, netMinutes, ZUSCHLAG_DEF } from "../lohn.js";
// Le banc veut TZ=Europe/Berlin (sa garde le dit) : les minutes vécues du changement d'heure n'existent qu'à Berlin. Aucun calcul touché. Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

const SD = { zuschlaege: ZUSCHLAG_DEF };
const TAUX = 20;

/** Les majorations d'UNE vacation, par nom de règle. */
const zu = (datum, net, von = "22:00", bis = "06:00") => {
  const z = zuschlaegeFuer(SD, { von, bis, net }, datum, TAUX);
  const parNom = {};
  for (const l of z.list) parNom[l.name] = l;
  return { ...z, parNom };
};
const ecoule = (a, b) => (b - a) / 60000;

describe("X18-ZUSCHLAG ⓪ le banc mesure bien la maison", () => {
  it("le fuseau est celui de l'entreprise, et les deux nuits sont irrégulières", () => {
    expect(Intl.DateTimeFormat().resolvedOptions().timeZone,
      "lance ce banc avec TZ=Europe/Berlin").toBe("Europe/Berlin");
    expect(ecoule(new Date(2026, 9, 24, 22), new Date(2026, 9, 25, 6)),
      "la nuit du 24 au 25.10.2026 dure neuf heures").toBe(540);
    expect(ecoule(new Date(2026, 2, 28, 22), new Date(2026, 2, 29, 6)),
      "la nuit du 28 au 29.03.2026 dure sept heures").toBe(420);
  });

  it("la durée nette, elle, est déjà juste depuis le geste A", () => {
    expect(netMinutes("22:00", "06:00", new Date(2026, 9, 24))).toBe(495);
    expect(netMinutes("22:00", "06:00", new Date(2026, 2, 28))).toBe(390);
  });
});

describe("X18-ZUSCHLAG ① octobre : la nuit de 25 h paie ses 8:15 h", () => {
  it("la majoration de nuit couvre les 495 minutes payées, pas 480", () => {
    const { parNom } = zu("2026-10-24", 495);
    expect(parNom.Nachtzuschlag.h, "8,250 h de présence de nuit réelle").toBeCloseTo(8.25, 9);
    expect(parNom.Nachtzuschlag.eur, "8,250 h × 20 € × 25 %").toBeCloseTo(41.25, 9);
  });

  it("la part dimanche suit les minutes vécues du 25.10, l'heure doublée comprise", () => {
    const { parNom } = zu("2026-10-24", 495);
    // 420 minutes vécues tombent le dimanche 25.10 (00:00 → 06:00, dont 02:00-03:00 deux fois),
    // réduites par le rapport 495/540 de la pause de la maison.
    expect(parNom.Sonntagszuschlag.h).toBeCloseTo(420 * (495 / 540) / 60, 9);
    expect(parNom.Sonntagszuschlag.h, "6,417 h et non 6,000").toBeCloseTo(6.4166667, 6);
    expect(parNom.Sonntagszuschlag.eur).toBeCloseTo(64.1666667, 6);
  });

  it("la somme de la nuit de 25 h", () => {
    expect(zu("2026-10-24", 495).sum).toBeCloseTo(105.4166667, 6);
  });
});

describe("X18-ZUSCHLAG ② mars : l'heure sautée ne se paie pas", () => {
  it("la part dimanche ne compte que les 300 minutes réellement vécues le 29.03", () => {
    const { parNom } = zu("2026-03-28", 390);
    expect(parNom.Sonntagszuschlag.h).toBeCloseTo(300 * (390 / 420) / 60, 9);
    expect(parNom.Sonntagszuschlag.h, "4,643 h et non 4,875 — l'heure sautée n'est pas due")
      .toBeCloseTo(4.6428571, 6);
    expect(parNom.Sonntagszuschlag.eur).toBeCloseTo(46.4285714, 6);
  });

  it("la majoration de nuit, elle, ne bouge pas : toute la vacation est dans la fenêtre", () => {
    const { parNom } = zu("2026-03-28", 390);
    expect(parNom.Nachtzuschlag.h).toBeCloseTo(6.5, 9);
    expect(parNom.Nachtzuschlag.eur).toBeCloseTo(32.5, 9);
  });

  it("la somme de la nuit de 23 h", () => {
    expect(zu("2026-03-28", 390).sum).toBeCloseTo(78.9285714, 6);
  });
});

describe("X18-ZUSCHLAG ③ aucune semaine ordinaire ne bouge", () => {
  it("la même vacation une semaine ordinaire rend exactement ce qu'elle rendait", () => {
    const { parNom, sum } = zu("2026-10-17", 450);
    expect(parNom.Nachtzuschlag.h).toBe(7.5);
    expect(parNom.Nachtzuschlag.eur).toBe(37.5);
    expect(parNom.Sonntagszuschlag.h).toBe(5.625);
    expect(parNom.Sonntagszuschlag.eur).toBe(56.25);
    expect(sum).toBe(93.75);
  });

  it("une nuit de semaine sans dimanche ni férié : la seule majoration de nuit", () => {
    const { list, parNom } = zu("2026-10-20", 450);
    expect(list.map((l) => l.name)).toEqual(["Nachtzuschlag"]);
    expect(parNom.Nachtzuschlag.h).toBe(7.5);
  });

  it("un férié qui tombe un samedi garde ses trois lignes", () => {
    const { list, sum } = zu("2026-10-03", 450);
    expect(list.map((l) => l.name)).toEqual(["Nachtzuschlag", "Sonntagszuschlag", "Feiertagszuschlag"]);
    expect(sum).toBe(140.625);
  });

  it("une journée en plein jour le 25.10 ne voit pas le changement d'heure", () => {
    const { list, parNom } = zu("2026-10-25", 450, "08:00", "16:00");
    expect(list.map((l) => l.name)).toEqual(["Sonntagszuschlag"]);
    expect(parNom.Sonntagszuschlag.h, "le saut a eu lieu à 03:00, avant la vacation").toBe(7.5);
  });
});

describe("X18-ZUSCHLAG ④ les gardes déjà posées tiennent", () => {
  it("S073-5/7 — le rapport ne dépasse jamais un, même la nuit du changement d'heure", () => {
    const { parNom } = zu("2026-10-24", 600, "22:00", "02:00");
    expect(parNom.Nachtzuschlag.h, "240 minutes de plage, pas 600").toBe(4);
    expect(parNom.Sonntagszuschlag.h).toBe(2);
  });

  it("S073-6 — « 25:99 » n'est toujours pas une heure", () => {
    expect(zu("2026-10-24", 495, "25:99", "99:99").list).toEqual([]);
  });

  it("sans date lisible, la lecture d'horloge d'avant tient — on n'invente pas une saison", () => {
    const { list, parNom } = zu(null, 495);
    expect(list.map((l) => l.name), "aucune règle de JOUR sans date").toEqual(["Nachtzuschlag"]);
    expect(parNom.Nachtzuschlag.h).toBe(8);
  });
});
