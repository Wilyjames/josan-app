// ============================================================
//  BEFUND LNS-003 — LE CONTRÔLE N° 3 DU NACHWEIS CRIAIT SUR UNE CHAÎNE AZK
//  JUSTE. Banc de non-régression, 05.09.2026.
//
//  CE QUI SE PASSAIT. `azkMonat` ne bornait ni `aufbau`, ni `abbau`, ni `neu` :
//  ces trois valeurs naissaient telles que le flottant les rend. Dès que les
//  heures du mois ne tombaient pas sur un rond, le compte portait la traîne
//  binaire — 53,05000000000001 pour 53,05 — et le contrôle n° 3 du gabarit
//  (« NEU = Vormonat + Aufbau − Abbau », docs/VORLAGE-NACHWEIS.md) comparait ce
//  brut au R2 de la même somme. Il rendait donc FALSE sur une chaîne exacte :
//  le document officiel s'accusait d'une erreur qu'il n'avait pas faite, et
//  l'écran refusait la case verte sur une paie juste. Deux des six Nachweise du
//  test allégé VT-LNS étaient touchés (NW01 et NW02, octobre).
//
//  LA RÈGLE : un compte-temps se tient au centième d'heure LÀ OÙ IL NAÎT.
//  La borne vit dans `azkMonat` — le NEU d'un mois EST le Vormonat du suivant,
//  et toute la chaîne en hérite ; le contrôle, lui, compare des centièmes des
//  deux côtés de l'égalité.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { azkMonat, azkKette } from "../../../lib/vertrag.js";
import { nachweisMonat } from "../nachweis.js";

const R2 = (x) => Math.round(x * 100) / 100;
const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString(); // lundi 10.08.2026
const NAME = "P-LNS003-HUNDERTSTEL";

//  Un Teilzeit dont le volume est réglé à 20 h (Bloc 12 : tous les volumes
//  restent configurables). Trois journées de 400, 401 et 436 minutes nettes —
//  6,67 + 6,68 + 7,27 = 20,62 h d'Ist — contre 20 h de Soll : un Aufbau de
//  0,62 h que le flottant rend 0,620000000000001.
const SD = normSd({
  mitarbeiter: [{ id: "m1", name: NAME, vertrag: "teilzeit_80" }],
  loehne: { m1: { std: 18 } },
  vertragStunden: { teilzeit_80: 20 },
});

const schicht = (tag, net, von, bis) => ({
  name: NAME, monday: MONTAG, tag, funktion: "100 SI",
  von, bis, net, baustelle: "Speyer Bf", uhrzeit: `${von}-${bis}`,
  wirk: statusWirkung(""),
});

const EINSAETZE = [
  schicht(0, 400, "07:00", "13:40"),
  schicht(1, 401, "07:00", "13:41"),
  schicht(2, 436, "07:00", "14:16"),
];

describe("LNS-003 · le compte-temps naît au centième, et le contrôle n° 3 se tait", () => {
  it("LE DÉFAUT, NOMMÉ — l'arithmétique nue rendait la traîne du flottant", () => {
    // Les chiffres du monde VT-LNS, NW01 · octobre : Soll 168, Ist 202,05,
    // Vormonat 19. C'est la somme, non bornée, qui portait la traîne.
    const rohAufbau = 202.05 - 168;
    const rohNeu = 19 + rohAufbau;
    expect(rohAufbau).not.toBe(34.05);
    expect(rohNeu).not.toBe(53.05);
    expect(R2(rohNeu), "et pourtant la chaîne est juste").toBe(53.05);
  });

  it("RÉPARÉ — azkMonat borne Aufbau, Abbau et NEU là où ils naissent", () => {
    const a = azkMonat({ soll: 168, ist: 202.05, vormonat: 19 });
    expect(a.aufbau).toBe(34.05);
    expect(a.abbau).toBe(0);
    expect(a.neu, "53,05 — et non 53,05000000000001").toBe(53.05);
    expect(a.neu).toBe(R2(a.vormonat + a.aufbau - a.abbau));
    // L'autre document du monde qui s'accusait : NW02 · octobre.
    const b = azkMonat({ soll: 168, ist: 195.93, vormonat: 30 });
    expect(b.neu).toBe(57.93);
    expect(b.neu).toBe(R2(b.vormonat + b.aufbau - b.abbau));
  });

  it("RÉPARÉ — le côté Abbau se tient au centième lui aussi", () => {
    const a = azkMonat({ soll: 168, ist: 157.45, vormonat: 12.4 });
    expect(a.abbau).toBe(10.55);
    expect(a.aufbau).toBe(0);
    expect(a.neu).toBe(1.85);
    expect(a.neu).toBe(R2(a.vormonat + a.aufbau - a.abbau));
    expect(a.unterdeckung).toBe(false);
  });

  it("RÉPARÉ — le contrôle n° 3 du Nachweis rend TRUE sur une chaîne juste", () => {
    const nw = nachweisMonat({ monat: "2026-08", name: NAME, sd: SD,
      einsaetze: EINSAETZE, azkVormonat: 43 });
    expect(nw.azk.soll, "le volume réglé, pas celui du catalogue").toBe(20);
    expect(nw.azk.ist).toBe(20.62);
    expect(nw.azk.aufbau, "0,62 h — et non 0,620000000000001").toBe(0.62);
    expect(nw.azk.neu).toBe(43.62);
    expect(nw.kontrollen.azkKette, "le document ne s'accuse plus").toBe(true);
  });

  it("LA GARDE — la traîne ne s'accumule sur aucun maillon de la chaîne", () => {
    // Douze mois de restes non ronds, enchaînés : chaque NEU est le Vormonat
    // du suivant, et aucun d'eux ne s'écarte de son propre centième.
    const monate = Array.from({ length: 12 }, (_, i) => ({ soll: 168, ist: 202.05 + i * 0.07 }));
    const kette = azkKette(monate, 19);
    let saldo = 19;
    for (const [i, r] of kette.entries()) {
      expect(r.vormonat, `maillon ${i} · le NEU du mois d'avant`).toBe(saldo);
      for (const k of ["aufbau", "abbau", "neu"])
        expect(r[k], `maillon ${i} · ${k} au centième`).toBe(R2(r[k]));
      expect(r.neu).toBe(R2(r.vormonat + r.aufbau - r.abbau));
      saldo = r.neu;
    }
    expect(kette[11].neu).toBe(R2(kette[11].neu));
  });
});
