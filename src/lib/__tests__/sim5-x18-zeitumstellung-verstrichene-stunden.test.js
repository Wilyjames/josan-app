import "../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  SIM5 · X18 — UNE NUIT DE CHANGEMENT D'HEURE SE COMPTE EN TEMPS ÉCOULÉ.
//
//  DÉCISION DE PROPRIETAIRE, 21.10.2026 au soir, qui ferme
//  `SOLL-TO-DECIDE-X18-DST-01` : « la nuit du 25.10 compte le temps
//  réellement écoulé (la nuit fait 9 h de présence réelle), pour le repos
//  ET la paie ». La lecture déjà écrite dans `ruheVerstoesse`
//  (`woche.js`, « Ruhezeit-Radar V11 » : de vrais instants, des
//  millisecondes réellement écoulées) devient la loi de la maison ; les
//  jumelles à l'horloge s'alignent sur elle.
//
//  CE QUE CE BANC TIENT, ET POURQUOI IL EXISTE. Trois lois du même nom
//  répondaient à la question « combien de temps ? » : deux comptaient à
//  l'horloge (`arbzgMessung`, `arbzgMap`, et `netMinutes` pour la paie),
//  une comptait en temps écoulé (`ruheVerstoesse`). Mesuré le 21.10 sur la
//  semaine réelle 19-25.10.2026, la divergence vaut exactement une heure,
//  et elle va DANS LES DEUX SENS :
//
//    · octobre, nuit de 25 h — la lecture horloge paie 45 min nettes de
//      moins qu'il n'a été travaillé, et crie « <11h Ruhe » sur un repos
//      qui a réellement duré 11:30 h : un faux constat ;
//    · mars, nuit de 23 h — la lecture horloge SE TAIT sur un repos qui
//      n'a réellement duré que 10 h, parce que l'horloge en affiche 11.
//      C'est le sens le plus coûteux : le radar est muet pendant une
//      violation réelle, et c'est exactement la faute que le commentaire
//      de `ruheVerstoesse` nomme déjà pour le 25.10.2026.
//
//  AUCUNE HORLOGE N'EST TRUQUÉE ICI. Ni `page.clock`, ni `Date` falsifiée :
//  les deux semaines portent le cas POUR DE VRAI, il suffit de les dater.
//  Le banc veut `TZ=Europe/Berlin` ; sans ce fuseau il ne mesure pas la
//  maison, et il le dit au lieu de passer.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock, ruheVerstoesse } from "../woche.js";
import { arbzgMap } from "../planungsAssistent.js";
import { namensSchluessel } from "../format.js";
import { arbzgMessung, ARBZG_MINUTEN } from "../arbzg.js";
import { netMinutes } from "../lohn.js";
// Le banc veut TZ=Europe/Berlin (sa garde le dit) : les nuits du changement d'heure n'existent qu'à Berlin. Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

const OKT = new Date(2026, 9, 19);   // lundi 19.10.2026 — la semaine de la nuit de 25 h
const MRZ = new Date(2026, 2, 23);   // lundi 23.03.2026 — la semaine de la nuit de 23 h
const SA = 5, SO = 6;
const NAME = "P-X18-MA Muster";
const KEY = namensSchluessel(NAME);

const mkPers = (name, tage) => {
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  tage.forEach((d) => { perDay[d] = { funktion: "100 SI", gemeldet: name, abgerechnet: "", auto: "" }; });
  return { perDay };
};

/** Une semaine RÉELLE, datée par son lundi : c'est la date qui porte le cas. */
function mkWoche(monday, tag, stunden) {
  const b = emptyBlock();
  const tage = Object.keys(stunden).map(Number);
  for (const d of tage) {
    b.titles[d] = "P-X18-MUSTERSTADT";
    b.days[d] = { ...b.days[d], uhrzeit: stunden[d], status: "Erfolgreich" };
  }
  b.pers = [mkPers(NAME, tage)];
  return { tag, monday: monday.toISOString(), blocks: [b] };
}

const berlin = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const ecoule = (a, b) => (b - a) / 60000;

describe("X18 ⓪ le banc mesure bien la maison", () => {
  it("le fuseau est celui de l'entreprise, et les deux nuits sont bien irrégulières", () => {
    expect(berlin(), "lance ce banc avec TZ=Europe/Berlin").toBe("Europe/Berlin");
    expect(ecoule(new Date(2026, 9, 24, 22), new Date(2026, 9, 25, 6)),
      "la nuit du 24 au 25.10.2026 dure neuf heures").toBe(540);
    expect(ecoule(new Date(2026, 2, 28, 22), new Date(2026, 2, 29, 6)),
      "la nuit du 28 au 29.03.2026 dure sept heures").toBe(420);
  });
});

describe("X18 ① la paie compte ce qui s'est écoulé", () => {
  it("la nuit de 25 h : 22:00-06:00 vaut 540 min brutes, donc 495 nettes", () => {
    expect(netMinutes("22:00", "06:00", new Date(2026, 9, 24)),
      "neuf heures de présence, pause de la maison déduite").toBe(495);
  });

  it("la nuit de 23 h : la même saisie vaut 420 min brutes, donc 390 nettes", () => {
    expect(netMinutes("22:00", "06:00", new Date(2026, 2, 28)),
      "sept heures de présence, pause de la maison déduite").toBe(390);
  });

  it("une nuit ordinaire ne bouge pas : 480 brutes, 450 nettes", () => {
    expect(netMinutes("22:00", "06:00", new Date(2026, 9, 17))).toBe(450);
    expect(netMinutes("22:00", "06:00"), "sans date, la lecture d'aujourd'hui tient").toBe(450);
  });

  it("une saisie impossible reste à zéro, même datée", () => {
    expect(netMinutes("07:00", "07:00", new Date(2026, 9, 24))).toBe(0);
    expect(netMinutes("25:99", "99:99", new Date(2026, 9, 24))).toBe(0);
  });
});

describe("X18 ② le plafond du jour compte ce qui s'est écoulé", () => {
  it("la nuit de 25 h : la mesure du samedi vaut 495 min, pas 450", () => {
    const w = mkWoche(OKT, "19.10-25.10.26", { [SA]: "22:00-06:00" });
    expect(arbzgMessung(w, NAME).jeTag[SA]).toBe(495);
  });

  it("la nuit de 23 h : la mesure du samedi vaut 390 min, pas 450", () => {
    const w = mkWoche(MRZ, "23.03-29.03.26", { [SA]: "22:00-06:00" });
    expect(arbzgMessung(w, NAME).jeTag[SA]).toBe(390);
  });
});

describe("X18 ③ le repos compte ce qui s'est écoulé — et les trois lois disent pareil", () => {
  it("octobre : un repos réellement de 11:30 h ne prend AUCUN constat", () => {
    const w = mkWoche(OKT, "19.10-25.10.26", { [SA]: "14:00-22:00", [SO]: "08:30-16:00" });
    expect(ecoule(new Date(2026, 9, 24, 22), new Date(2026, 9, 25, 8, 30)),
      "onze heures et demie réellement reposées").toBe(690);
    // la loi de la maison, déjà juste
    expect(ruheVerstoesse({ weeks: [w] }), "le radar se tait, et il a raison").toEqual([]);
    // les deux jumelles, qui doivent dire la même chose
    const luecke = arbzgMessung(w, NAME).ruheLuecken.find((l) => l.tag === SO);
    expect(luecke.minuten, "la mesure suit les instants, pas l'horloge").toBe(690);
    expect(luecke.minuten).toBeGreaterThanOrEqual(ARBZG_MINUTEN.ruhe);
    expect(arbzgMap(w)[`${KEY}|${SO}`], "aucun faux constat sur la cellule").toBeUndefined();
  });

  it("mars : un repos réellement de 10 h PREND un constat, bien que l'horloge en affiche 11", () => {
    const w = mkWoche(MRZ, "23.03-29.03.26", { [SA]: "13:00-21:00", [SO]: "08:00-16:00" });
    expect(ecoule(new Date(2026, 2, 28, 21), new Date(2026, 2, 29, 8)),
      "dix heures réellement reposées").toBe(600);
    // la loi de la maison, déjà juste : elle voit la violation
    expect(ruheVerstoesse({ weeks: [w] }).map((v) => v.gap), "le radar voit la violation").toEqual([10]);
    // les deux jumelles, aujourd'hui muettes pendant une violation réelle
    const luecke = arbzgMessung(w, NAME).ruheLuecken.find((l) => l.tag === SO);
    expect(luecke.minuten, "dix heures, pas onze").toBe(600);
    expect(luecke.minuten).toBeLessThan(ARBZG_MINUTEN.ruhe);
    expect(arbzgMap(w)[`${KEY}|${SO}`], "la cellule doit le dire aussi").toContain("<11h Ruhe");
  });
});
