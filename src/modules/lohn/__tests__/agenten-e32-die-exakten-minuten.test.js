// ============================================================
//  06.09.2026 · DÉCISION 32 — LE GRUNDLOHN DU JOUR SE CALCULE SUR LES
//  MINUTES EXACTES, JAMAIS SUR L'HEURE AFFICHÉE.
//
//  « Grundlohn du jour — minutes exactes ou heures arrondies puis multipliées
//  (S04 ; écart 0,06 €/Schicht) : MINUTES EXACTES (`net/60 × taux`, l'app) ;
//  le cahier se corrige. »
//  (docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md, décision 32.)
//
//  CE QUE LE CAHIER DISAIT (SZENARIEN-100-TERRAIN.md, S04, jeudi 10.09.2026) :
//  « le Grundlohn du jour : 9,67 × 16,50 = 159,56 € (exact 159,555 → 159,56) ».
//  Il prenait l'HEURE IMPRIMÉE — 9,67 h, c'est-à-dire 580 minutes déjà
//  arrondies au centième — et la multipliait par le taux. L'app, elle, n'a
//  jamais fait cela : `lohnVoll` calcule `eff.net / 60 * rate`, sur les 580
//  minutes elles-mêmes. Six centimes d'écart par Schicht, dans le sens où le
//  cahier paie PLUS que la maison.
//
//  LA DÉCISION CONFIRME L'APP, et ce banc est là pour que personne ne
//  « corrige » l'app vers le cahier un jour. Le motif est déjà écrit deux fois
//  dans la maison :
//   · n°65 — « l'arrondi n'a rien à faire dans la donnée : il appartient à
//     l'AFFICHAGE … l'argent se calcule une seule fois, sur la vraie durée » ;
//   · n°230 — l'unique arrondi d'argent est celui de la LIGNE DE LOHNART du
//     mois (`geldLinie`), et un total n'est que la somme de lignes déjà
//     arrondies. Arrondir les HEURES d'abord, ce serait arrondir la MATIÈRE
//     puis calculer sur l'arrondi : exactement le n°65 rouvert.
//
//  À BLANC : magasin en mémoire (MEM/DEMO), la matière traverse les portes
//  réelles (Stammdaten + taux, plan, réglages de paie), aucune base, aucun
//  réseau, aucun écran.
// ============================================================
import { describe, it, expect, beforeAll, vi } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { stammdatenSchreiben, stammdatenLesen, lohnsaetzeVergessen } from "../../../lib/lohnsaetze.js";
import { normSd, geldLinie, lohnVoll, netMinutes } from "../../../lib/lohn.js";
import { allEinsaetze, emptyBlock } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { berechneLohnMonat, rund2 } from "../logic.js";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});
const { planungRepository } = await import("../../../data/repositories/planung.js");
const { lohnRepository } = await import("../repository.js");

// Le terrain de S04, à la minute et au centime.
const MONAT = "2026-09";
const NAME = "P-E32-MAREK";
const SATZ = 16.5;
const MA = { id: "ma-e32", name: NAME, personalnr: "P-0904", steuerklasse: 1, vertrag: "vollzeit_168" };
const MONTAG = "2026-09-07T00:00:00.000Z";   // lundi 07.09.2026
const WOCHE_TAG = "07.09-13.09.26";
const DONNERSTAG = 3;                         // jeudi 10.09.2026
const UHRZEIT = "13:00-23:40";                // le train de service a 40 min de retard

/** Une semaine telle que l'écran de planification la produit. */
function planWoche() {
  const b = emptyBlock();
  b.titles[DONNERSTAG] = "Hannover-Linden";
  b.days[DONNERSTAG] = { ...b.days[DONNERSTAG], uhrzeit: UHRZEIT, kunde: "DB Netz", anr: "A-4718" };
  b.pers = [{ perDay: Array.from({ length: 7 },
    () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[DONNERSTAG] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
  return { tag: WOCHE_TAG, monday: MONTAG, blocks: [b] };
}

let SD, KONFIG, EINS;

beforeAll(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  lohnsaetzeVergessen();
  await stammdatenSchreiben(
    { mitarbeiter: [MA], loehne: { [MA.id]: { std: SATZ } } },
    { schreiben: sSet, drole: "lohn" },
  );
  SD = normSd(await stammdatenLesen());
  KONFIG = await lohnRepository.konfig();
  await planungRepository.writeWeek(WOCHE_TAG, planWoche());
  EINS = allEinsaetze({ weeks: [await planungRepository.readWeek(WOCHE_TAG)] })
    .map((e) => ({ ...e, date: dayDate(e.monday, e.tag) }))
    .filter((e) => e.date);
});

describe("DÉCISION 32 · le socle — la Schicht de S04 sort du plan avec ses 580 minutes", () => {
  it("13:00–23:40 moins la pause de 60 min = 580 minutes nettes", () => {
    expect(EINS, "une seule Schicht au plan").toHaveLength(1);
    expect(EINS[0].name).toBe(NAME);
    // 640 minutes brutes : au-delà de 10 h la règle de pause retire 60 min.
    expect(netMinutes("13:00", "23:40")).toBe(580);
    expect(EINS[0].net, "la porte du plan rend la même durée").toBe(580);
    expect(SD.loehne[MA.id].std, "le taux a traversé state:lohnsaetze").toBe(SATZ);
  });
});

describe("DÉCISION 32 · les deux chemins, et les six centimes qui les séparent", () => {
  it("l'app calcule `net/60 × taux` — 159,50 €, pas 159,56 €", () => {
    const L = lohnVoll(SD, EINS[0], EINS[0].date, null);
    expect(L.rate).toBe(SATZ);
    expect(L.net).toBe(580);
    // LE CHEMIN DE LA MAISON : la vraie durée, une seule fois.
    expect(L.grund).toBeCloseTo(580 / 60 * SATZ, 10);
    expect(geldLinie(L.grund), "l'euro de la ligne, arrondi UNE fois (n°230)").toBe(159.5);
  });

  it("LE CHEMIN DU CAHIER, écrit ici pour être NOMMÉ et refusé", () => {
    // 9,67 h — l'heure IMPRIMÉE, déjà arrondie au centième — puis multipliée.
    const stundenAngezeigt = rund2(580 / 60);
    expect(stundenAngezeigt, "c'est bien ce que l'écran affiche").toBe(9.67);
    expect(geldLinie(stundenAngezeigt * SATZ), "159,555 → 159,56 €").toBe(159.56);
    // …et l'écart que la décision chiffre, à la Schicht.
    expect(rund2(geldLinie(stundenAngezeigt * SATZ) - geldLinie(580 / 60 * SATZ)),
      "« écart 0,06 €/Schicht », mot pour mot").toBe(0.06);
  });

  it("la porte de la paie du mois dit le même euro que le moteur", () => {
    const res = berechneLohnMonat({ einsaetze: EINS, sd: SD, konfig: KONFIG, monat: MONAT });
    expect(res.rows, "une ligne, celle de Marek").toHaveLength(1);
    const z = res.rows[0];
    expect(z.name).toBe(NAME);
    expect(rund2(z.grund), "le Grundlohn du mois — les minutes, pas l'heure affichée").toBe(159.5);
    expect(rund2(z.grund), "…et surtout PAS le produit de l'heure affichée").not.toBe(159.56);
    // Le Brutto porte AUSSI le Nachtzuschlag de 22:00–23:40 : la décision 32 ne
    // parle que du Grundlohn, et le Brutto reste la somme de ses deux morceaux.
    expect(rund2(z.brutto)).toBe(rund2(z.grund + z.zuschlagSum));
    // L'HEURE AFFICHÉE, elle, ne bouge pas : c'est un affichage, pas un euro.
    expect(z.einsatzStd, "9,67 h à l'écran (n°229), 159,50 € à la caisse").toBe(9.67);
  });
});

describe("DÉCISION 32 · l'écart n'est pas un cas particulier de S04", () => {
  it("toute durée qui ne tombe pas juste montre le même sens : la maison paie la durée", () => {
    // Trois durées quelconques, le même taux : l'euro de la maison est celui
    // des minutes, et jamais celui de l'heure arrondie.
    for (const min of [485, 580, 461, 137]) {
      const exakt = geldLinie(min / 60 * SATZ);
      const gerundet = geldLinie(rund2(min / 60) * SATZ);
      expect(exakt, `${min} min — l'euro de la durée`).toBe(geldLinie((min * SATZ) / 60));
      expect(Math.abs(rund2(gerundet - exakt)), `${min} min — l'écart reste sous le centime du taux`)
        .toBeLessThanOrEqual(0.09);
    }
  });
});
