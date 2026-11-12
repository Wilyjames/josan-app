import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  DÉFAUT n°292 — LA LOHNART TENAIT À L'ORDRE D'APPARITION.
//
//  Wortlaut 159 (le propriétaire, 20.08) : « il faut des numero fixe et saisissable »
//  · « le numero suit le rang de regle » · « pour l instant mais le
//  steueruberater doit avoir la possiblite de mettre ses numero lui meme
//  apres ».
//
//  MESURÉ EN PRODUCTION le 20.08 sur `index-2U8b9eXL.js`, même mois, même
//  Mitarbeiter, mêmes euros, UNE seule case changée (l'`AKTIV` du
//  Nachtzuschlag) :
//     règles actives   → 8100 Nachtzuschlag 22,00 € · 8101 Sonntagszuschlag 44,00 €
//     Nacht désactivé  → 8100 SONNTAGSZUSCHLAG 44,00 €
//  Le même Zuschlag avait deux numéros ; le même numéro, deux Zuschläge.
//
//  Famille (ii) — UNE VALEUR QUE PERSONNE NE LISAIT : la règle n'a jamais
//  porté son numéro, alors chaque export en inventait un dans son coin
//  (`let laNext = 8100`), et les DEUX portes DATEV le faisaient séparément.
//
//  Les valeurs attendues ci-dessous viennent du Wortlaut 159 ② (8100 + rang :
//  Nacht 8100, Sonntag 8101, Feiertag 8102, Samstag 8103) et de la mesure de
//  production ci-dessus — jamais de l'implémentation testée.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  ZUSCHLAG_DEF, lohnartFuerRegel, naechsteFreieLohnart, mitFestenLohnarten,
  lohnartKollisionen, lohnartFuerZuschlagName, ZUSCHLAG_LOHNART_BASIS,
  zuschlaegeFuer, normSd, statusWirkung,
} from "../../../lib/lohn.js";
import { berechneLohnMonat, datevZeilen } from "../logic.js";

// Le sol de production, tel qu'il est lu à l'écran des Konditionen le 20.08 :
// Nacht 25 % actif, Sonntag 50 % actif, Feiertag 125 % actif, Samstag 20 % inactif.
const REGELN_PROD = () => ([
  { id: "z-nacht", name: "Nachtzuschlag", proz: 25, typ: "nacht", von: "00:00", bis: "23:59", tage: [], aktiv: true },
  { id: "z-so", name: "Sonntagszuschlag", proz: 50, typ: "tag", von: "", bis: "", tage: [3, 6], aktiv: true },
  { id: "z-fei", name: "Feiertagszuschlag", proz: 125, typ: "feiertag", von: "", bis: "", tage: [], aktiv: true },
  { id: "z-sa", name: "Samstagszuschlag", proz: 20, typ: "tag", von: "", bis: "", tage: [5], aktiv: false },
]);

// L'Einsatz réellement mesuré : T4-MA-STORNO, Do 20.08.2026, 09:00–13:00,
// 4 h nettes, 22,00 €/h → Grundlohn 88,00 €, NZ 22,00 €, SZ 44,00 €.
// 22,00 €/h : le taux effectif lu sur le Stundenzettel de production
// (Grundlohn 15,00 € + Zulage 100-SI 7,00 €) — 4 h → 88,00 €.
const SD = (regeln) => normSd({
  mitarbeiter: [{ id: "74mhuf0", name: "T4-MA-STORNO", personalnr: "74mhuf0" }],
  loehne: { "74mhuf0": { std: 22 } },
  zuschlaege: { regeln: regeln || REGELN_PROD(), feiertage: [] },
});
const EINSATZ = {
  id: "e-n292", name: "T4-MA-STORNO", date: new Date("2026-08-20T00:00:00"),
  monday: new Date(2026, 7, 17), tag: 3, funktion: "100 SI",
  von: "09:00", bis: "13:00", net: 240, uhrzeit: "09:00-13:00",
  baustelle: "P-TEST17-STORNO", wirk: statusWirkung(""),
};

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : la règle porte son numéro, et il ne bouge pas.
// ------------------------------------------------------------
describe("n292 · UNIT — le numéro de Lohnart appartient à la règle", () => {
  it("le défaut suit le rang : Nacht 8100, Sonntag 8101, Feiertag 8102, Samstag 8103", () => {
    const rs = REGELN_PROD();
    expect(rs.map((r, i) => lohnartFuerRegel(r, i))).toEqual([8100, 8101, 8102, 8103]);
    // Les quatre règles de la maison sortent d'usine avec le numéro écrit.
    expect(ZUSCHLAG_DEF.regeln.map((r) => r.lohnart)).toEqual([8100, 8101, 8102, 8103]);
  });

  it("un numéro saisi à la main prime sur le rang — le Steuerberater met les siens", () => {
    const rs = REGELN_PROD();
    rs[1] = { ...rs[1], lohnart: 4711 };
    expect(lohnartFuerRegel(rs[1], 1)).toBe(4711);
    // Et il ne contamine pas ses voisines.
    expect(lohnartFuerRegel(rs[0], 0)).toBe(8100);
    expect(lohnartFuerRegel(rs[2], 2)).toBe(8102);
  });

  it("LA CLAUSE ④ : désactiver, réordonner ou supprimer ne déplace personne", () => {
    const gefroren = mitFestenLohnarten(REGELN_PROD());
    // désactivé
    const ohneNacht = gefroren.map((r) => (r.id === "z-nacht" ? { ...r, aktiv: false } : r));
    expect(lohnartFuerRegel(ohneNacht[1], 1)).toBe(8101);
    // supprimé — le Sonntagszuschlag devient le rang 0 et garde 8101
    const geloescht = gefroren.filter((r) => r.id !== "z-nacht");
    expect(geloescht.map((r, i) => lohnartFuerRegel(r, i))).toEqual([8101, 8102, 8103]);
    // réordonné
    const umgestellt = [gefroren[2], gefroren[0], gefroren[3], gefroren[1]];
    expect(umgestellt.map((r, i) => lohnartFuerRegel(r, i))).toEqual([8102, 8100, 8103, 8101]);
  });

  it("une config d'avant le Wortlaut 159 reçoit son numéro par IDENTITÉ, pas par place", () => {
    // Aucun champ `lohnart` — et le Nachtzuschlag a déjà été supprimé.
    const alt = REGELN_PROD().filter((r) => r.id !== "z-nacht").map((r) => { const c = { ...r }; delete c.lohnart; return c; });
    expect(alt.map((r, i) => lohnartFuerRegel(r, i))).toEqual([8101, 8102, 8103]);
    // normSd les gèle pour tous ses lecteurs.
    expect(normSd({ zuschlaege: { regeln: alt } }).zuschlaege.regeln.map((r) => r.lohnart)).toEqual([8101, 8102, 8103]);
  });

  it("une règle NEUVE prend son rang, et le premier libre si ce rang est pris", () => {
    expect(naechsteFreieLohnart(REGELN_PROD())).toBe(8104);
    // Sonntag supprimé : la neuve est au rang 3, mais 8103 appartient à Samstag.
    const ohneSo = mitFestenLohnarten(REGELN_PROD()).filter((r) => r.id !== "z-so");
    expect(ohneSo.map((r, i) => lohnartFuerRegel(r, i))).toEqual([8100, 8102, 8103]);
    expect(naechsteFreieLohnart(ohneSo)).toBe(8104);
  });

  it("deux règles sur un même numéro : l'écran le NOMME, il ne le corrige pas", () => {
    const rs = mitFestenLohnarten(REGELN_PROD());
    expect(lohnartKollisionen(rs)).toEqual([]);
    rs[1] = { ...rs[1], lohnart: 8100 };
    const k = lohnartKollisionen(rs);
    expect(k).toHaveLength(1);
    expect(k[0].lohnart).toBe(8100);
    expect(k[0].namen).toEqual(["Nachtzuschlag", "Sonntagszuschlag"]);
    // La saisie n'est PAS annulée — « saisissable » veut dire saisissable.
    expect(lohnartFuerRegel(rs[1], 1)).toBe(8100);
  });

  it("le nom d'un Zuschlag retrouve son numéro ; un nom inconnu n'en invente aucun", () => {
    const sd = SD();
    expect(lohnartFuerZuschlagName(sd, "Sonntagszuschlag")).toBe(8101);
    expect(lohnartFuerZuschlagName(sd, "Mondzuschlag")).toBe(null);
    expect(ZUSCHLAG_LOHNART_BASIS).toBe(8100);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la règle → le calcul de paie → la porte DATEV.
//  Vrais voisins, aucun mock de logique métier.
// ------------------------------------------------------------
describe("n292 · KETTE — de la règle de Zuschlag jusqu'au fichier du Steuerberater", () => {
  const datevFuer = (regeln) => {
    const sd = SD(regeln);
    const res = berechneLohnMonat({ sd, einsaetze: [EINSATZ], monat: "2026-08" });
    return { res, zeilen: datevZeilen(res, sd) };
  };
  const zuschlagZeilen = (zeilen) => zeilen.filter((z) => z.lohnart >= 8100)
    .map((z) => [z.lohnart, z.bezeichnung, z.betrag]);

  it("AMONT → AVAL : le numéro écrit dans la règle arrive dans la ligne DATEV", () => {
    const { res, zeilen } = datevFuer();
    // Amont : la paie a bien produit les deux majorations mesurées.
    const A = res.rows.find((r) => r.name === "T4-MA-STORNO");
    expect(A.grund).toBe(88);
    expect(Object.values(A.zuschlaege).map((z) => [z.name, z.lohnart, z.eur]))
      .toEqual([["Nachtzuschlag", 8100, 22], ["Sonntagszuschlag", 8101, 44]]);
    // Aval : la porte DATEV les écrit sous CES numéros.
    expect(zuschlagZeilen(zeilen)).toEqual([[8100, "Nachtzuschlag", 22], [8101, "Sonntagszuschlag", 44]]);
    // Les numéros constants du reste ne bougent pas (Wortlaut 159, dernier §).
    expect(zeilen.find((z) => z.bezeichnung === "Grundlohn").lohnart).toBe(1000);
  });

  it("LE DIFFÉRENTIEL DE PRODUCTION : Nacht désactivé, Sonntag RESTE à 8101", () => {
    const aktiv = datevFuer();
    expect(zuschlagZeilen(aktiv.zeilen)).toEqual([[8100, "Nachtzuschlag", 22], [8101, "Sonntagszuschlag", 44]]);
    // Une seule case change — celle mesurée à l'écran le 20.08.
    const aus = REGELN_PROD().map((r) => (r.id === "z-nacht" ? { ...r, aktiv: false } : r));
    const nachher = datevFuer(aus);
    // Avant le n°292, cette ligne sortait sous 8100. Le Wortlaut 159 ④ l'interdit.
    expect(zuschlagZeilen(nachher.zeilen)).toEqual([[8101, "Sonntagszuschlag", 44]]);
    // L'euro, lui, est exactement celui de l'écran : 132,00 € de Brutto.
    const A = nachher.res.rows.find((r) => r.name === "T4-MA-STORNO");
    expect(A.grund + A.zuschlagSum).toBe(132);
  });

  it("LE NUMÉRO DU STEUERBERATER traverse la chaîne entière", () => {
    const eigene = REGELN_PROD().map((r) => (r.id === "z-so" ? { ...r, lohnart: 4711 } : r));
    const { zeilen } = datevFuer(eigene);
    expect(zeilen.filter((z) => z.bezeichnung === "Sonntagszuschlag").map((z) => z.lohnart)).toEqual([4711]);
    expect(zeilen.filter((z) => z.bezeichnung === "Nachtzuschlag").map((z) => z.lohnart)).toEqual([8100]);
  });

  it("AVAL → AMONT : chaque ligne DATEV de Zuschlag se retrouve dans SA règle", () => {
    const sd = SD();
    const { zeilen } = datevFuer();
    for (const z of zeilen.filter((x) => x.lohnart >= 8100))
      expect(lohnartFuerZuschlagName(sd, z.bezeichnung)).toBe(z.lohnart);
  });

  it("le moteur de Zuschlag lui-même nomme le numéro de chaque ligne", () => {
    const sd = SD();
    const zu = zuschlaegeFuer(sd, EINSATZ, EINSATZ.date, 22);
    expect(zu.list.map((z) => [z.name, z.lohnart])).toEqual([["Nachtzuschlag", 8100], ["Sonntagszuschlag", 8101]]);
    expect(zu.sum).toBe(66);
  });
});
