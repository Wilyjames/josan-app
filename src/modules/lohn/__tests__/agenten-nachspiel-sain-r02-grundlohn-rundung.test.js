import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  03.09.2026 · NACHSPIEL — LES « SAINS » DU BANC r02-grundlohn-rundung,
//  REJOUÉS PAR LES PORTES RÉELLES DE L'APP.
//
//  POURQUOI CE FICHIER EXISTE. Les trois entrées « sains » de ce banc ont été
//  rendues le 02–03.09 en LISANT le code et en appelant `nachweisMonat` /
//  `berechneLohnMonat` sur des Einsätze fabriqués à la main dans le fichier de
//  test. le propriétaire n'accepte plus ce genre de verdict : « tout ce qui a été mis
//  en faux positif doit être REJOUÉ ». Un objet littéral n'est pas une porte —
//  il ne prouve rien sur ce que l'app produit vraiment.
//
//  CE QUI CHANGE ICI, ET C'EST TOUT CE QUI CHANGE : la matière n'est plus
//  écrite dans le test. Elle traverse le magasin en mémoire (`setDemo(true)`,
//  MEM) par les portes que l'app emprunte, dans l'ordre où elle les emprunte :
//
//    ① `stammdatenSchreiben(sd, { schreiben: sSet, drole: "lohn" })`
//       — la porte des Stammdaten + des Lohnsätze (lib/lohnsaetze.js, n°370 :
//         les taux vivent dans `state:lohnsaetze`, pas dans le blob).
//    ② `stammdatenLesen()` puis `normSd(...)` — la relecture, celle
//       qu'App.jsx:774 fait au démarrage.
//    ③ `planungRepository.writeWeek(tag, week)` / `readWeek(tag)`
//       — la porte du plan (`plan:week:<tag>`, packWeek/unpackWeek). En démo
//         `planungBackend()` rend "kv" : tout reste en mémoire, rien ne part.
//    ④ `allEinsaetze({ weeks })` + `dayDate(monday, tag)` — EXACTEMENT la
//       ligne de LohnBereich.jsx:1246-1249.
//    ⑤ `lohnRepository.konfig()` — les réglages de paie, lus au magasin.
//    ⑥ `nachweisMonat` / `nachweisVorlageDaten` (le gabarit PDF) et
//       `berechneLohnMonat` / `maVerlauf` (la porte de la paie).
//
//  Une seule Schicht est saisie : 06:45–15:20 sur le chantier, la durée que
//  la règle de pause ramène à 485 minutes nettes — le cas qui a fait naître
//  la réparation du 03.09 (l'euro suit la vraie durée, l'heure imprimée reste
//  l'affichage). Les trois entrées « sains » sont rejouées sur cette matière
//  vivante, et le verdict est écrit au-dessus de chacune.
// ============================================================
import { describe, it, expect, beforeAll, vi } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { stammdatenSchreiben, stammdatenLesen, lohnsaetzeVergessen } from "../../../lib/lohnsaetze.js";
import { normSd, geldLinie } from "../../../lib/lohn.js";
import { allEinsaetze, emptyBlock } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { nachweisMonat } from "../nachweis.js";
import { nachweisVorlageDaten } from "../nachweisVorlage.js";
import { berechneLohnMonat, maVerlauf } from "../logic.js";

// Le magasin sonne des cloches best-effort ; on n'observe pas les cloches ici.
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});
const { planungRepository } = await import("../../../data/repositories/planung.js");
const { lohnRepository } = await import("../repository.js");

const MONAT = "2026-08";
const NAME = "P-R02-CENT";
const MA = { id: "ma-r02", name: NAME, personalnr: "P-4711", steuerklasse: 1, vertrag: "vollzeit_168" };
const MONTAG = "2026-08-10T00:00:00.000Z"; // lundi 10.08.2026
const WOCHE_TAG = "10.08-16.08.26";

/** Une semaine telle que l'écran de planification la produit : un bloc, un
 *  titre de chantier, un horaire, une ligne de personne. */
function planWoche({ tag, monday, tagIndex, uhrzeit, name, funktion = "100 SI",
  baustelle = "Speyer Bf" }) {
  const b = emptyBlock();
  b.titles[tagIndex] = baustelle;
  b.days[tagIndex] = { ...b.days[tagIndex], uhrzeit, kunde: "DB Netz", anr: "A-1" };
  b.pers = [{ perDay: Array.from({ length: 7 },
    () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[tagIndex] = { funktion, gemeldet: name, abgerechnet: "", auto: "" };
  return { tag, monday, blocks: [b] };
}

/** Le trajet complet : on écrit la semaine au magasin, on la relit, et on en
 *  tire la liste d'Einsätze comme LohnBereich le fait. */
async function einsaetzeAusDemMagazin(wochen) {
  for (const w of wochen) await planungRepository.writeWeek(w.tag, w);
  const gelesen = [];
  for (const w of wochen) gelesen.push(await planungRepository.readWeek(w.tag));
  return allEinsaetze({ weeks: gelesen })
    .map((e) => ({ ...e, date: dayDate(e.monday, e.tag) }))
    .filter((e) => e.date);
}

let SD;        // les Stammdaten RELUES au magasin
let KONFIG;    // les réglages de paie RELUS au magasin
let EINS;      // l'Einsatz 06:45–15:20, sorti du plan enregistré

beforeAll(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  lohnsaetzeVergessen();
  // ① la porte des Stammdaten + des taux (n°370 : deux clés, une porte).
  await stammdatenSchreiben(
    { mitarbeiter: [MA], loehne: { [MA.id]: { std: 18 } } },
    { schreiben: sSet, drole: "lohn" }
  );
  // ② la relecture — c'est CE `sd` que tous les calculs reçoivent.
  SD = normSd(await stammdatenLesen());
  KONFIG = await lohnRepository.konfig();
  EINS = await einsaetzeAusDemMagazin([
    planWoche({ tag: WOCHE_TAG, monday: MONTAG, tagIndex: 0, uhrzeit: "06:45-15:20", name: NAME }),
  ]);
});

describe("NACHSPIEL R02 · la matière vient du magasin, pas du test", () => {
  it("le socle : la Schicht enregistrée ressort du plan avec 485 minutes nettes et compte pour la paie", () => {
    // Sans ce socle, les trois rejeux ci-dessous ne prouveraient rien : ils
    // mesureraient un plan vide. Les taux aussi ont fait l'aller-retour.
    expect(EINS).toHaveLength(1);
    expect(EINS[0].name).toBe(NAME);
    expect(EINS[0].net, "515 min brutes − 30 min de pause").toBe(485);
    expect(EINS[0].wirk.zaehlt, "une Schicht ordinaire compte").toBe(true);
    expect(SD.loehne[MA.id].std, "le taux a traversé state:lohnsaetze").toBe(18);
  });
});

// ------------------------------------------------------------
//  ① REJEU — « l'heure IMPRIMÉE n'a pas bougé : c'est l'euro qui a rejoint
//     la durée, pas l'inverse » (garde ajoutée le 03.09).
//
//  VERDICT : SAIN, PROUVÉ PAR LES PORTES. Le scénario redouté — un prochain
//  agent « alignant » aussi l'affichage et déplaçant l'AZK-Ist de tous les
//  Mitarbeiter — ne s'est pas produit, et il ne peut pas se produire sans
//  faire rougir ce bloc : les TROIS surfaces qui impriment une heure
//  (panneau Lohnkosten, en-tête du Stundenzettel, gabarit PDF) et le
//  compteur AZK sont mesurées ici sur une matière sortie du magasin.
// ------------------------------------------------------------
describe("NACHSPIEL R02 ① · l'heure imprimée reste une HEURE, l'euro reste l'euro de la durée", () => {
  it("SAIN — 8,08 h aux trois surfaces imprimées, 145,50 € à la porte de la paie", () => {
    const nw = nachweisMonat({ monat: MONAT, name: NAME, sd: SD, einsaetze: EINS });
    const res = berechneLohnMonat({ einsaetze: EINS, sd: SD, konfig: KONFIG, monat: MONAT });

    // L'AFFICHAGE — deux décimales, des heures, jamais des minutes.
    expect(nw.lohnkosten.grundlohn.stunden).toBe(8.08);
    expect(nw.kopf.grundlohnStunden).toBe(8.08);
    expect(nw.kopf.gesLohnStunden).toBe(8.08);
    // …et le gabarit officiel remis au Mitarbeiter imprime la même chose.
    const pdf = nachweisVorlageDaten(nw);
    expect(pdf.kopf.zaehlerRechts[0]).toEqual({ label: "Grundlohn", wert: 8.08, einheit: "Stunden" });

    // L'ARGENT — la vraie durée, arrondie une seule fois, et l'euro de la paie.
    expect(nw.lohnkosten.grundlohn.summe).toBe(145.5);
    expect(nw.lohnkosten.grundlohn.summe).toBe(res.rows[0].grund);
    expect(nw.lohnkosten.grundlohn.summe).not.toBe(145.44); // l'euro d'avant le 03.09
  });

  it("SAIN — l'AZK-Ist compte des HEURES (8,08), et la chaîne d'un mois à l'autre reste juste", () => {
    const nw = nachweisMonat({ monat: MONAT, name: NAME, sd: SD, einsaetze: EINS });
    expect(nw.azk.ist).toBe(8.08);
    expect(nw.azk.ist).not.toBe(485);            // le garde-fou nommé : pas des minutes
    expect(nw.azk.soll, "Vollzeit 168 h").toBe(168);
    expect(nw.kontrollen.azkKette).toBe(true);
    // Le mois suivant reçoit le NEU du mois d'avant : le report reste en heures.
    const nw2 = nachweisMonat({ monat: "2026-09", name: NAME, sd: SD, einsaetze: EINS,
      azkVormonat: nw.azk.neu });
    expect(nw2.azk.vormonat).toBe(nw.azk.neu);
    expect(nw2.azk.neu).toBe(nw.azk.neu);        // septembre n'est pas tenu : rien ne bouge
    expect(nw.azk.neu).toBe(Math.round((nw.azk.vormonat + nw.azk.aufbau - nw.azk.abbau) * 100) / 100);
  });

  it("SAIN — le damier et les lignes du document disent la même heure que le panneau", () => {
    // Contrôle n° 1 du décodage : si l'affichage bougeait d'un côté seulement,
    // c'est ici que la contradiction se verrait sur le feuillet imprimé.
    const nw = nachweisMonat({ monat: MONAT, name: NAME, sd: SD, einsaetze: EINS });
    expect(nw.zeilen[0].std).toBe(8.08);
    expect(nw.zeilen[0].netMin, "les minutes exactes voyagent sous l'affichage").toBe(485);
    expect(nw.kontrollen.zeilenGleichZaehler).toBe(true);
    expect(nw.kontrollen.summeZeilen).toBe(8.08);
    expect(nw.kontrollen.summeZaehler).toBe(8.08);
  });
});

// ------------------------------------------------------------
//  ② REJEU — « les heures de MAJORATION restent exactes : le n°65 n'a pas
//     régressé ».
//
//  La preuve d'origine se contentait de `sz.summe === geldLinie(sz.summe)` —
//  une identité d'arrondi, vraie de n'importe quel nombre à deux décimales :
//  elle n'aurait PAS rougi si les heures étaient reparties arrondies. On
//  rejoue donc le cas chiffré que le n°65 a lui-même écrit dans nachweis.js
//  (So 18:00–02:00) : SZ 5,625 h et NZ 2,8125 h.
//    exact   : 5,625 × 18 × 50 % = 50,63 €   ·   2,8125 × 18 × 25 % = 12,66 €
//    arrondi : 5,63  × 18 × 50 % = 50,67 €   ·   2,81   × 18 × 25 % = 12,65 €
//  Les deux euros diffèrent : le test distingue enfin les deux régimes.
//
//  VERDICT : SAIN, PROUVÉ. Le dimanche est saisi au plan comme le reste.
// ------------------------------------------------------------
describe("NACHSPIEL R02 ② · le n°65 tient sur une Schicht sortie du plan", () => {
  it("SAIN — l'euro des majorations suit l'heure EXACTE, l'affichage seul est arrondi", async () => {
    const eins = await einsaetzeAusDemMagazin([
      planWoche({ tag: "17.08-23.08.26", monday: "2026-08-17T00:00:00.000Z",
        tagIndex: 6, uhrzeit: "18:00-02:00", name: NAME }), // dimanche 23.08.2026
    ]);
    const so = eins.find((e) => e.date && e.date.getDay() === 0);
    expect(so, "le dimanche est bien sorti du plan").toBeTruthy();
    expect(so.net, "480 min brutes − 30 min de pause").toBe(450);

    const nw = nachweisMonat({ monat: MONAT, name: NAME, sd: SD, einsaetze: eins });
    const sz = nw.lohnkosten.zuschlaege.sz;
    const nz = nw.lohnkosten.zuschlaege.nz;
    // L'AFFICHAGE arrondit (c'est sa place) …
    expect(sz.stunden).toBe(5.63);
    // … et l'ARGENT ne le lit pas : il descend des heures exactes.
    expect(sz.summe).toBe(50.63);
    expect(sz.summe).not.toBe(geldLinie(sz.stunden * 18 * 0.5)); // 50,67 € — l'euro d'avant le n°65
    // LE NZ NE DISCRIMINE PAS SUR CE CAS, et il faut le dire plutôt que de
    // laisser croire le contraire : mesuré ici, la fenêtre de nuit retenue par
    // les règles du magasin donne 4 h brutes → 3,75 h exactes au prorata de la
    // pause, une valeur qui tombe déjà juste à deux décimales. Son euro est
    // donc le même dans les deux régimes ; c'est le SZ, ci-dessus, qui sépare.
    expect(nz.stunden).toBe(3.75);
    expect(nz.summe).toBe(16.88);
    // Un seul arrondi, et il est déjà posé : le repasser ne bouge rien.
    expect(geldLinie(sz.summe)).toBe(sz.summe);
    expect(geldLinie(nz.summe)).toBe(nz.summe);
  });
});

// ------------------------------------------------------------
//  ③ REJEU — « une durée RONDE : les deux documents s'accordaient déjà au
//     centime, et s'accordent toujours » (07:00–15:00, 450 min → 135,00 €).
//
//  VERDICT : SAIN, PROUVÉ. C'est l'étalon P-T48-ROND du n°230 et la grande
//  majorité des journées planifiées : la réparation du 03.09 n'y déplace pas
//  un centime. Le rejeu ajoute la TROISIÈME surface (le Mitarbeiter-Verlauf),
//  que la preuve d'origine ne regardait pas sur ce cas-là.
// ------------------------------------------------------------
describe("NACHSPIEL R02 ③ · une durée ronde ne bouge d'aucun côté", () => {
  it("SAIN — 07:00–15:00 : 135,00 € au Stundenzettel, à la paie et au Verlauf", async () => {
    const eins = await einsaetzeAusDemMagazin([
      planWoche({ tag: "24.08-30.08.26", monday: "2026-08-24T00:00:00.000Z",
        tagIndex: 0, uhrzeit: "07:00-15:00", name: NAME }),
    ]);
    expect(eins[0].net, "480 min brutes − 30 min de pause").toBe(450);

    const nw = nachweisMonat({ monat: MONAT, name: NAME, sd: SD, einsaetze: eins });
    const res = berechneLohnMonat({ einsaetze: eins, sd: SD, konfig: KONFIG, monat: MONAT });
    const vm = maVerlauf({ einsaetze: eins, sd: SD, konfig: KONFIG, name: NAME, periode: "monat" });

    expect(nw.lohnkosten.grundlohn.stunden).toBe(7.5);
    expect(nw.lohnkosten.grundlohn.summe).toBe(135);
    expect(res.rows[0].grund).toBe(135);
    expect(vm.rows[0].brutto).toBe(135);
    expect(nw.lohnkosten.stdUndZulagen).toBe(res.rows[0].brutto);
  });
});
