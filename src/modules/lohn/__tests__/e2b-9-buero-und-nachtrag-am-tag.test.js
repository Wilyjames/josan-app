// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  01.10.2026 · MISSION E2b, DEUX LECTEURS DU TAUX QUE LA MISSION NE COMPTAIT
//  PAS, TROUVÉS EN RECOMPTANT (`rg "\.loehne\b|loehne\?\." src`) :
//
//   ⑨ LE BÜRO — `buero.js#bueroMonat` et `#bueroLohnMonat` lisaient
//     `sd.loehne[maId].std` pour chaque écriture, donc le Büro-Lohn et son
//     DATEV (`bueroCsvDatev`) au taux du jour du calcul. Ils lisent
//     maintenant `grundlohnAm(sd, maId, e.datum)`.
//   ⑩ LE NACHTRAG (décision 40) — sa PAIE passe par `lohnVoll(…, e.date)` :
//     la date de la Schicht rattrapée, pas celle du rattrapage. Le taux que
//     la porte range AVEC le Nachtrag (`satzCentProStunde`, l'écart en euros)
//     venait de la table de l'hôte, un taux par personne, sans date :
//     `zeiterfassung.js#satzFuer` accepte maintenant une table DATÉE
//     (`saetzeCentAm(sd)`, ligne d'hôte de la mission) et la lit à `zb.tag`.
//
//  DEUX ÉTAGES chacun : UNIT sur la règle, KETTE sur la surface (DATEV du
//  Büro ; paie d'un mois clos rattrapé et écart affiché du Zeitbefund).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { bueroLohnMonat, bueroMonat, bueroCsvDatev } from "../buero.js";
import { berechneLohnMonat } from "../logic.js";
import { statusWirkung } from "../../../lib/lohn.js";
import { istMitAbrechnung } from "../../zeitbefund/abrechnung.js";
import { satzFuer, saetzeCentAm } from "../../zeitbefund/zeiterfassung.js";
import { konditionenAnwenden } from "../konditionen.js";
import { SD, MA_A, MA_B, BUERO } from "./e2b-welt.js";

const VERSION_B = [{ id: "b1", mitarbeiterId: MA_B.id, art: "grundlohn", wert: 15, gueltigAb: "2026-10-01" }];
const VERSION_A = [{ id: "a1", mitarbeiterId: MA_A.id, art: "grundlohn", wert: 16.5, gueltigAb: "2026-10-01" }];
const BUERO_OKT = [...BUERO, { ...BUERO[0], id: "e2b-bo-3", datum: "2026-09-30" }];

afterEach(() => { konditionenAnwenden(null); });

describe("E2b ⑨ UNIT : une heure de Büro vaut le Grundlohn de SON jour", () => {
  it("29.09 : 4 h × 14 ; 06.10 : 4 h × 15", () => {
    konditionenAnwenden(VERSION_B);
    expect(bueroLohnMonat(BUERO, SD, "2026-09", {})[MA_B.id].betrag).toBe(56);
    expect(bueroLohnMonat(BUERO, SD, "2026-10", {})[MA_B.id].betrag).toBe(60);
    expect(bueroMonat(BUERO, SD, "2026-10")[MA_B.id].betrag, "la vue « erfasst » aussi").toBe(60);
  });
  it("sans version : le barème des Stammdaten, comme hier", () => {
    konditionenAnwenden([]);
    expect(bueroLohnMonat(BUERO, SD, "2026-10", {})[MA_B.id].betrag).toBe(56);
  });
});

describe("E2b ⑨ KETTE : le DATEV du Büro porte l'euro du jour", () => {
  it("septembre inchangé à l'octet, octobre à 60,00", () => {
    konditionenAnwenden([]);
    const septAvant = bueroCsvDatev(bueroLohnMonat(BUERO_OKT, SD, "2026-09", {}), SD, "2026-09");
    konditionenAnwenden(VERSION_B);
    expect(bueroCsvDatev(bueroLohnMonat(BUERO_OKT, SD, "2026-09", {}), SD, "2026-09")).toBe(septAvant);
    expect(bueroCsvDatev(bueroLohnMonat(BUERO_OKT, SD, "2026-10", {}), SD, "2026-10")).toMatch(/;60,00;/);
  });
});

describe("E2b ⑩ UNIT : le taux du Nachtrag se lit au jour de la Schicht", () => {
  it("la table datée rend le Grundlohn du jour, en centimes ; « unbekannt » reste `null`", () => {
    konditionenAnwenden(VERSION_A);
    const t = saetzeCentAm(SD);
    const zb = (tag, maId = MA_A.id) => ({ tag, person: { maId } });
    expect(satzFuer(t, zb("2026-09-10"))).toBe(1500);
    expect(satzFuer(t, zb("2026-10-02"))).toBe(1650);
    expect(satzFuer(t, zb("2026-10-02", "personne")), "homme inconnu").toBe(null);
    expect(saetzeCentAm(null), "Stammdaten non lues").toBe(null);
  });
  it("la table d'hier (objet) se lit telle quelle", () => {
    expect(satzFuer({ [MA_A.id]: 1500 }, { tag: "2026-10-02", person: { maId: MA_A.id } })).toBe(1500);
  });
});

describe("E2b ⑩ KETTE : un Nachtrag de septembre, posé en octobre, paie septembre", () => {
  const S = { id: "nt-1", name: MA_A.name, funktion: "100 SI", monday: "2026-09-07", tag: 3,
    date: "2026-09-10", von: "08:00", bis: "16:30", net: 480, status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") };
  const NACHTRAG = { minuten: 540, nachtrag: { grund: "Stundenzettel kam am 3.", von: "GF Muster",
    ts: "2026-10-03T08:00:00.000Z", monat: "2026-09" } };
  it("9 h au taux de septembre (17 €), pas à celui du jour du rattrapage (18,50 €)", () => {
    konditionenAnwenden(VERSION_A);
    const res = berechneLohnMonat({ einsaetze: [S], sd: SD, konfig: {}, monat: "2026-09",
      befund: { istFuer: () => istMitAbrechnung(null, NACHTRAG) } });
    expect(res.rows[0].nachtraege).toBe(1);
    expect(res.rows[0].grund).toBe(153);
  });
});
