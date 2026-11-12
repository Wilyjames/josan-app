import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  ÜZ AU BANC — LA JOURNÉE DE 9 H 30 QUE LE JEU N'AVAIT PAS.
//
//  Demande de la coordination (23.10, 02 h 24) : au train 2 posé, la ligne
//  Lohn n'a trouvé AUCUNE instance d'ÜZ — aucun sujet du jeu n'a de journée
//  de plus de 8 h. Ce banc en fabrique une (Schicht et Istzeiten de la FORME
//  RÉELLE, sujet M01 de la fixture de campagne) et ÉPINGLE ce que la paie en
//  tire AUJOURD'HUI, selon les règles écrites :
//   · ordre de le propriétaire 22.10, 15 h 05 (« on bezahlt tjr 8 stunden ») : le
//     plancher est un PLANCHER, pas un plafond — une journée de 9 h 30 paie
//     9 h 30, et la ligne Lohnart 1006 reste muette (rien à aufstocken) ;
//   · n°282 (le propriétaire 19.08, Wortlaut 154) : AUCUNE majoration ÜZ n'est
//     versée le mois même — l'excédent du mois part au COMPTEUR (AZK,
//     Aufbau) et compte le mois d'après ;
//   · ordre 15 h 12 (famille clause 553) : l'heure allongée ne périme pas la
//     Bestätigung — les volets 5 et les 18 verts le portent déjà, ici le
//     témoin est que l'Ist CONSTATÉ commande l'euro (n°275).
//
//  CE BANC N'EST PAS LA CORRECTION DE L'ORDRE 2 (« ÜZ reconnu ») : celle-ci
//  attend la preuve d'écran de la ligne Lohn (CONSIGNES:312, « aucune
//  correction avant la preuve »). Si l'ordre 2 part, les clauses ② et ③
//  rougiront et se mettront à jour EN LE NOMMANT — c'est voulu : vertes
//  aujourd'hui, elles font de la preuve d'écran une simple confirmation.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { normSd, statusWirkung, geldLinie, netMinutes } from "../../../lib/lohn.js";
import { azkMonat, azkKette } from "../../../lib/vertrag.js";
import { berechneLohnMonat, lohnEinsatz, zaehltMit, normLohnKonfig, mindestJeTag } from "../logic.js";
import { karteOder } from "../../zeitbefund/leser.js";

const BASIS = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21";
const FIXTURE = JSON.parse(readFileSync(`${BASIS}/paket/03-FIXTURE-5-MA.json`, "utf8"));
const M01 = FIXTURE.employees.find((e) => e.id === "M01"); // Alice, 20,00 + 2,00 = 22,00 €/h
const NAME = `P-UEZ-${M01.name}`;
const ct = (eur) => Number(eur) * 100;
const EXACT = 9;

const SD = normSd({
  mitarbeiter: [{ id: "M01", name: NAME, vertrag: "vollzeit_168" }],
  loehne: { M01: { std: M01.grundlohn_cents / 100 } },
  funktionsZusaetze: { "150": M01.function_bonus_cents / 100 },
  zuschlaege: { feiertage: [], regeln: [] },
});
const KONFIG = { nurBestaetigt: false };
const MONAT = "2026-11";
/** Une Schicht de la forme réelle du jeu (comme les financial_shifts). */
const schicht = (tag, von, bis, id) => ({
  id, name: NAME, funktion: M01.function,
  date: new Date(`2026-11-${String(tag).padStart(2, "0")}T00:00:00.000Z`),
  von, bis, net: netMinutes(von, bis), baustelle: "SIM-A",
  status: "", wirk: statusWirkung(""), uhrzeit: `${von}-${bis}`,
});
// Le PLAN dit 8 h (08:00-16:30, 480 nettes) ; le CONSTAT dit 9 h 30 :
// 08:00-18:30 = 630 brutes − 60 (Pausenregel ≥ 10 h) = 570 nettes.
const TAG_UEZ = schicht(3, "08:00", "16:30", "uez-tag");
const IST = { "uez-tag": { st: "ok", von: "08:00", bis: "18:30" } };

describe("ÜZ au banc · ① la journée de 9 h 30 paie 9 h 30 — le réel, au-delà de 8 h aussi", () => {
  it("l'Ist constaté (forme réelle st/von/bis) commande : 570 min × 22,00 = 209,00 €", () => {
    const K = normLohnKonfig(KONFIG);
    const karte = karteOder(null, { ist: IST });
    expect(zaehltMit(TAG_UEZ, K, null)).toBe(true);
    const L = lohnEinsatz(SD, K, TAG_UEZ, karte.istFuer(TAG_UEZ));
    expect(L.ist, "les heures CONSTATÉES ont servi (n°275)").toBe(true);
    expect(L.netMin, "630 brutes − 60 de pause (≥ 10 h)").toBe(570);
    expect(ct(L.grund)).toBeCloseTo(ct(570 / 60 * 22), EXACT);
    expect(ct(geldLinie(L.grund))).toBeCloseTo(20900, EXACT);
  });
});

describe("ÜZ au banc · ② AUCUNE majoration ÜZ le mois même (n°282 — l'ordre 2 la changera EN LE NOMMANT)", () => {
  it("la liste des Zuschläge est vide, le Brutto est le Grundlohn seul", () => {
    const K = normLohnKonfig(KONFIG);
    const karte = karteOder(null, { ist: IST });
    const L = lohnEinsatz(SD, K, TAG_UEZ, karte.istFuer(TAG_UEZ));
    expect(L.zuschlaege.list, "aucune ligne ÜZ n'existe aujourd'hui").toEqual([]);
    expect(ct(L.zuschlaege.sum)).toBeCloseTo(0, EXACT);
    expect(ct(L.brutto)).toBeCloseTo(ct(L.grund), EXACT);
  });
});

describe("ÜZ au banc · ③ le plancher reste muet : 9 h 30 > 8 h, rien à aufstocken (ordre 15 h 05)", () => {
  it("mindestJeTag ne pose ni minute ni euro sur ce jour", () => {
    const K = normLohnKonfig(KONFIG);
    const karte = karteOder(null, { ist: IST });
    const L = lohnEinsatz(SD, K, TAG_UEZ, karte.istFuer(TAG_UEZ));
    const mi = mindestJeTag([{ ...TAG_UEZ, L }], { name: NAME });
    expect(mi.tage).toEqual([]);
    expect(mi.minuten).toBe(0);
    expect(ct(mi.eur)).toBeCloseTo(0, EXACT);
  });
});

describe("ÜZ au banc · ④ l'excédent va au COMPTEUR : AZK Aufbau +1,5 h, la chaîne tient", () => {
  it("un mois plein (20 × 8 h) + la journée de 9 h 30 = 169,5 h ist pour 168 soll", () => {
    // Le mois du sujet : vingt journées pleines du plan + la journée ÜZ.
    const einsaetze = [TAG_UEZ];
    for (let t = 4; t <= 23; t++) einsaetze.push(schicht(t, "08:00", "16:30", `voll-${t}`));
    const res = berechneLohnMonat({ einsaetze, sd: SD, konfig: KONFIG,
      ist: IST, monat: MONAT });
    const A = res.rows.find((x) => x.name === NAME);
    expect(A.netMin, "20 × 480 + 570").toBe(20 * 480 + 570);
    const azk = azkMonat({ soll: 168, ist: A.netMin / 60, vormonat: 0 });
    expect(azk.aufbau, "l'heure et demie au-delà du contrat part en Aufbau").toBe(1.5);
    expect(azk.abbau).toBe(0);
    expect(azk.neu).toBe(1.5);
    // et la chaîne du mois suivant la reprend (« compte le mois d'après »)
    const kette = azkKette([{ soll: 168, ist: A.netMin / 60 }, { soll: 168, ist: 166.5 }], 0);
    expect(kette[1].vormonat).toBe(1.5);
    expect(kette[1].neu, "le mois d'après la consomme").toBe(0);
    // l'euro du mois : 169,5 h × 22,00 — pas un centime d'ÜZ dedans
    expect(ct(A.brutto)).toBeCloseTo(ct(geldLinie(169.5 * 22)), EXACT);
    expect(A.zuschlagSum).toBe(0);
    expect(A.mindest || 0, "aucun jour court : la Lohnart 1006 est muette").toBe(0);
  });
});
