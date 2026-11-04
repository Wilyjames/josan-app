import "../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  WORTLAUT 479 · LA MAJORATION FZ DE 125 %, ET LA NUIT QUI DÉBORDE DESSUS.
//
//  08.10.2026. Le LAUF 3 déplace la fenêtre du Vollunternehmenstest du
//  24.09 → 07.10 vers le 26.11 → 09.12.2026 (concept §3). La fenêtre de
//  septembre portait le Feiertag du 03.10, travaillé par douze hommes : la
//  majoration FZ de 125 % était donc prouvée en passant, par le monde
//  VT2609 et son banc maître. La nouvelle fenêtre n'a AUCUN Feiertag, ni en
//  Hesse ni en Bade-Wurtemberg. Sans ce banc-ci, la preuve se perdrait avec
//  la fenêtre — et un monde qui ne prouve plus rien ne dit pas qu'il a cessé
//  de prouver.
//
//  CE BANC NE DÉPEND D'AUCUNE FENÊTRE. Il ne lit ni `datensatz.json`, ni
//  l'oracle, ni le calendrier du lauf. Il nomme ses propres jours fériés et
//  interroge le moteur de la maison, `zuschlaegeFuer` (src/lib/lohn.js), qui
//  est le seul endroit où une majoration se calcule.
//
//  LE CAS DIFFICILE EST LE SECOND. Une Schicht de nuit 22:00 → 06:00 vit sur
//  DEUX jours du calendrier. Si le lendemain est un Feiertag, les six heures
//  brutes d'après minuit sont majorées de 125 % — en plus des 25 % de nuit
//  sur toute la vacation. C'est le cas que le monde de septembre n'a JAMAIS
//  joué : WELT.md §7.2 dit pourquoi la nuit de M14 avait été posée le 01.10
//  et non la veille du Feiertag. Il n'était donc prouvé nulle part, et il
//  l'est ici.
//
//  LES SOURCES, et rien d'autre :
//    · le barème de la maison, `ZUSCHLAG_DEF` de src/lib/lohn.js :
//      z-fei « Feiertagszuschlag », 125 %, typ `feiertag`, lohnart 8102 ;
//      z-nacht « Nachtzuschlag », 25 %, 22:00-06:00, lohnart 8100 ;
//    · la Pausenregel de la maison (`netMinutes`) : huit heures brutes font
//      sept heures et demie nettes, et c'est ce rapport net/brut que le
//      moteur applique minute par minute ;
//    · docs/AUTOPILOT/VT2609/WELT.md §7.2, pour la parité des centimes.
//
//  Les nombres ci-dessous ne recopient pas l'implémentation : ils sont
//  recalculés depuis ces règles, à la main, dans le commentaire de chaque
//  cas, et le banc rejoue le calcul à partir des minutes brutes.
//
//    npx vitest run src/lib/__tests__/wortlaut-479-fz-125-die-nacht-auf-dem-feiertag.test.js
// ============================================================
import { describe, it, expect } from "vitest";
import { zuschlaegeFuer, netMinutes, ZUSCHLAG_DEF } from "../lohn.js";

/** Le barème de la maison, avec un calendrier de jours fériés que CE banc nomme : jeudi 24.12.2026
 *  et vendredi 25.12.2026, deux jours de semaine consécutifs. Deux jours consécutifs sont ce qui
 *  permet de poser une nuit du 24 au 25 : elle commence un jour férié et finit sur un autre. */
const SD = {
  zuschlaege: {
    regeln: ZUSCHLAG_DEF.regeln.map((r) => ({ ...r })),
    feiertage: ["2026-12-24", "2026-12-25"],
  },
};
/** Un jour NON férié et non dominical dans le même barème : jeudi 17.12.2026. */
const SD_OHNE = {
  zuschlaege: { regeln: ZUSCHLAG_DEF.regeln.map((r) => ({ ...r })), feiertage: [] },
};
const e = (von, bis) => ({ von, bis, net: netMinutes(von, bis) });
/** `new Date(a, m - 1, j)` : minuit local. Jamais une chaîne ISO, qui serait lue en UTC et reculerait
 *  d'un jour ([[lire-la-forme-chez-son-producteur]], et la leçon du Wortlaut 455). */
const jour = (a, m, j) => new Date(a, m - 1, j);
const par = (z, nom) => z.list.find((x) => x.name === nom);

describe("Wortlaut 479 · le barème porte bien une règle FZ de 125 %", () => {
  it("z-fei : 125 %, typ feiertag, actif, lohnart 8102 — c'est la règle que les deux cas éprouvent", () => {
    const fz = ZUSCHLAG_DEF.regeln.find((r) => r.typ === "feiertag");
    expect(fz).toMatchObject({ name: "Feiertagszuschlag", proz: 125, aktiv: true, lohnart: 8102 });
    const nz = ZUSCHLAG_DEF.regeln.find((r) => r.typ === "nacht");
    expect(nz).toMatchObject({ name: "Nachtzuschlag", proz: 25, von: "22:00", bis: "06:00", aktiv: true, lohnart: 8100 });
  });
  it("la Pausenregel : huit heures brutes font 450 minutes nettes, et le rapport net/brut vaut 0,9375", () => {
    expect(netMinutes("08:00", "16:00")).toBe(450);
    expect(netMinutes("22:00", "06:00")).toBe(450);
    expect(450 / 480).toBe(0.9375);
  });
});

describe("Wortlaut 479 · CAS 1 — une journée entière travaillée un jour férié", () => {
  // Le 24.12.2026 est férié dans SD. La vacation 08:00-16:00 y tient tout entière :
  //   480 minutes brutes, toutes fériées → 480 × 0,9375 / 60 = 7,5 h majorées
  //   7,5 h × 20,00 €/h × 125 % = 187,50 €
  // Aucune minute n'est dans la fenêtre de nuit, aucun Nachtzuschlag.
  it("08:00-16:00 le 24.12 férié, à 20 €/h : 7,5 h à 125 % = 187,50 € et rien d'autre", () => {
    const z = zuschlaegeFuer(SD, e("08:00", "16:00"), jour(2026, 12, 24), 20);
    expect(z.list.map((x) => x.name)).toEqual(["Feiertagszuschlag"]);
    expect(par(z, "Feiertagszuschlag").proz).toBe(125);
    expect(par(z, "Feiertagszuschlag").h).toBeCloseTo(7.5, 9);
    expect(z.sum).toBeCloseTo(187.5, 9);
  });
  it("le même jour hors du calendrier férié : zéro — c'est le CALENDRIER qui majore, pas la date", () => {
    const z = zuschlaegeFuer(SD_OHNE, e("08:00", "16:00"), jour(2026, 12, 24), 20);
    expect(z.list).toEqual([]);
    expect(z.sum).toBe(0);
  });
});

describe("Wortlaut 479 · CAS 2 — la nuit qui déborde sur un jour férié", () => {
  // La vacation 22:00 → 06:00 du mercredi 23.12 au JEUDI 24.12 férié :
  //   · Nachtzuschlag 25 % sur les 480 minutes brutes de la fenêtre 22:00-06:00
  //       480 × 0,9375 / 60 = 7,5 h  ·  7,5 × 20,00 × 25 %  =  37,50 €
  //   · Feiertagszuschlag 125 % sur les SEULES minutes d'après minuit, qui tombent le 24
  //       360 × 0,9375 / 60 = 5,625 h  ·  5,625 × 20,00 × 125 % = 140,625 €
  //   somme 178,125 €
  // Les deux majorations se CUMULENT : ce sont deux règles distinctes du barème.
  it("22:00 → 06:00 la veille du férié, à 20 €/h : nuit 7,5 h à 25 % et FZ 5,625 h à 125 %", () => {
    const z = zuschlaegeFuer(SD, e("22:00", "06:00"), jour(2026, 12, 23), 20);
    expect(z.list.map((x) => x.name).sort()).toEqual(["Feiertagszuschlag", "Nachtzuschlag"]);
    expect(par(z, "Nachtzuschlag").h).toBeCloseTo(7.5, 9);
    expect(par(z, "Nachtzuschlag").eur).toBeCloseTo(37.5, 9);
    expect(par(z, "Feiertagszuschlag").proz).toBe(125);
    expect(par(z, "Feiertagszuschlag").h, "les six heures brutes d'après minuit, au rapport net/brut").toBeCloseTo(360 * (450 / 480) / 60, 9);
    expect(par(z, "Feiertagszuschlag").h).toBeCloseTo(5.625, 9);
    expect(par(z, "Feiertagszuschlag").eur).toBeCloseTo(140.625, 9);
    expect(z.sum).toBeCloseTo(178.125, 9);
  });
  it("la nuit qui COMMENCE le férié et finit un jour ordinaire : 2 h brutes majorées, pas 6", () => {
    // 22:00 le jeudi 24.12 férié → 06:00 le vendredi 25.12, lui AUSSI férié dans SD : tout est majoré.
    const z2 = zuschlaegeFuer(SD, e("22:00", "06:00"), jour(2026, 12, 24), 20);
    expect(par(z2, "Feiertagszuschlag").h, "les huit heures brutes, deux jours fériés d'affilée").toBeCloseTo(7.5, 9);
    // 22:00 le vendredi 25.12 férié → 06:00 le samedi 26.12, qui n'est PAS férié ici :
    //   120 minutes brutes seulement  ·  120 × 0,9375 / 60 = 1,875 h  ·  × 20 × 125 % = 46,875 €
    const z1 = zuschlaegeFuer(SD, e("22:00", "06:00"), jour(2026, 12, 25), 20);
    expect(par(z1, "Feiertagszuschlag").h).toBeCloseTo(120 * (450 / 480) / 60, 9);
    expect(par(z1, "Feiertagszuschlag").h).toBeCloseTo(1.875, 9);
    expect(par(z1, "Feiertagszuschlag").eur).toBeCloseTo(46.875, 9);
  });
  it("la veille d'un jour ORDINAIRE : la nuit n'a que ses 25 %", () => {
    const z = zuschlaegeFuer(SD_OHNE, e("22:00", "06:00"), jour(2026, 12, 23), 20);
    expect(z.list.map((x) => x.name)).toEqual(["Nachtzuschlag"]);
    expect(z.sum).toBeCloseTo(37.5, 9);
  });
});

describe("Wortlaut 479 · la parité des centimes, qui a écarté ce cas du monde VT2609", () => {
  // WELT.md §7.2 : « Une nuit qui déborde sur un Feiertag laisse un centime impair impossible à
  // refermer ; la nuit de M14 a été placée le 01.10. » Voici l'arithmétique qu'il nomme.
  //   FZ = 5,625 h × taux × 1,25, soit 703,125 × taux en centimes.
  // Entier seulement si le taux est un multiple de 0,64 € : 703,125 × 0,64 = 450 centimes pile.
  // Le générateur du monde en fait sa garde (`nachtCode` : `s % 64 === 0` dès qu'une nuit déborde).
  const centsFZ = (taux) => 5.625 * taux * 1.25 * 100;
  const entier = (x) => Math.abs(x - Math.round(x)) < 1e-9;
  it("un taux multiple de 0,64 € ferme au centime ; un multiple de 0,80 € laisse un demi-centime", () => {
    expect(centsFZ(0.64)).toBeCloseTo(450, 9);
    for (const k of [1, 2, 3, 10, 50, 100]) expect(entier(centsFZ(0.64 * k)), `taux ${0.64 * k} €`).toBe(true);
    expect(entier(centsFZ(0.8)), "0,80 € → 562,5 centimes").toBe(false);
    expect(centsFZ(0.8)).toBeCloseTo(562.5, 9);
  });
  it("et le moteur rend bien ces centimes-là, à un taux multiple de 0,64 €", () => {
    const z = zuschlaegeFuer(SD, e("22:00", "06:00"), jour(2026, 12, 23), 51.2);
    const cts = par(z, "Feiertagszuschlag").eur * 100;
    expect(entier(cts), "51,20 € = 80 × 0,64 €").toBe(true);
    expect(Math.round(cts)).toBe(Math.round(centsFZ(51.2)));
  });
});
