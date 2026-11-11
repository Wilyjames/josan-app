// ============================================================
//  BUGS-947 / L14 — LES LOW DE LA BIBLIOTHEQUE ET DES MODULES PURS.
//
//  S039-3 — `tageZwischen` comptait des tranches de 24 h, pas des jours de
//    calendrier : une date nue melee a un horodatage se trompait d un jour.
//  S039-4 — la mediane rendait la valeur du BAS du milieu : 1 pour [1, 10].
//  S061-7 — deux retours identiques citaient la MEME ligne du Verlauf.
//  S063-4 — une recette manuelle dont l `anr` est deja au registre sortait
//    deux fois.
//  S063-5 — un demi-centime tombait du mauvais cote : 1,005 -> « 1,00 ».
//  S063-6 — un montant negatif rendait « H » meme quand « H » etait demande.
//  S076-3 — une source muette faisait affirmer un blocage ferme.
//  S088-6 — le meme homme libre etait compte comme remplacant plusieurs fois.
//  S109-2 — une colonne verte melee de « ohne » se disait « offen ».
//  S109-3 — « Beleg 14093 » comptait comme une erreur de synchronisation 409.
//
//  DONNEES INVENTEES : « Musterstadt », « Theo Muster », « M-1 ».
// ============================================================
import { describe, it, expect } from "vitest";
import { tageZwischen, auditKennzahlen } from "../../../lib/audit/kennzahlen.js";
import { datevBetrag, datevBuchungenCsv, manuelleRechnungenZuBuchungen } from "../../../lib/export/datev.js";
import { pflichtenFuer, PFLICHT_ART, GRENZE } from "../../../lib/pflichten/registre.js";
import { syncFehlerAusJournal } from "../../../modules/diagnose/sammler.js";

// ------------------------------------------------------------
describe("S039-3 — les jours se comptent en jours de calendrier, a Berlin", () => {
  //  LES INSTANTS SONT ECRITS AVEC LEUR DECALAGE. Un horodatage sans fuseau
  //  (« 2026-10-01T23:00 ») est lu par JS dans le fuseau de la MACHINE : le banc
  //  mesurerait alors deux faits differents selon la machine, et c est le piege
  //  que la campagne nomme. Ici, « T21:00Z » EST 23:00 a Berlin — le defaut
  //  d origine se mesurait justement a ce couple-la, et le resultat ne depend
  //  plus du fuseau ambiant.
  it("une date nue et un horodatage du MEME jour de Berlin font zero jour", () => {
    expect(tageZwischen("2026-10-01", "2026-10-01T21:00:00.000Z"),
      "23:00 a Berlin le 1er : toujours le 1er").toBe(0);
    expect(tageZwischen("2026-10-01", "2026-10-01T00:30:00.000Z"),
      "02:30 a Berlin le 1er : le 1er aussi").toBe(0);
  });

  it("un horodatage qui BASCULE le jour a Berlin compte le jour suivant", () => {
    // 23:00 UTC = 01:00 a Berlin le 2 : c est bien un jour d ecart.
    expect(tageZwischen("2026-10-01", "2026-10-01T23:00:00.000Z")).toBe(1);
  });

  it("le lendemain fait bien un jour", () => {
    expect(tageZwischen("2026-10-01", "2026-10-02T06:00:00.000Z")).toBe(1);
  });

  it("une nuit de passage a l'heure d'hiver (25 h) reste UN jour", () => {
    // Le changement d'heure a Berlin tombe dans la nuit du 24 au 25.10.2026.
    expect(tageZwischen("2026-10-24", "2026-10-25")).toBe(1);
  });

  it("une valeur illisible rend null, jamais zero", () => {
    expect(tageZwischen("", "2026-10-02")).toBeNull();
    expect(tageZwischen("pas une date", "2026-10-02")).toBeNull();
  });
});

// ------------------------------------------------------------
describe("S039-4 — la mediane d'un nombre PAIR de cas est le milieu des deux", () => {
  const delais = (paires) => auditKennzahlen({
    quellen: { lnDeckung: paires.map(([sid, von, bis]) => ({ sid, festgestelltAm: von, akzeptiertAm: bis })) },
  });
  const mass = (k, s) => (k.messungen || []).find((m) => m.schluessel === s) || null;

  it("[2, 6] donne 4, non 2", () => {
    const m = mass(delais([["A", "2026-10-01", "2026-10-03"], ["B", "2026-10-01", "2026-10-07"]]), "ln_annahme");
    expect(m.median).toBe(4);
  });

  it("un nombre IMPAIR garde la valeur du milieu", () => {
    const m = mass(delais([
      ["A", "2026-10-01", "2026-10-02"],
      ["B", "2026-10-01", "2026-10-04"],
      ["C", "2026-10-01", "2026-10-09"],
    ]), "ln_annahme");
    expect(m.median).toBe(3);
  });

  it("aucun cas : la mediane est null, jamais zero", () => {
    const m = mass(delais([]), "ln_annahme");
    expect(m.median).toBeNull();
  });
});

// ------------------------------------------------------------
describe("S063-5 — le demi-centime ne tombe plus du mauvais cote", () => {
  it("1,005 fait « 1,01 »", () => {
    expect(datevBetrag(1.005)).toBe("1,01");
  });
  it("les montants ordinaires ne bougent pas d'un centime", () => {
    expect(datevBetrag(1234.5)).toBe("1234,50");
    expect(datevBetrag(0)).toBe("0,00");
    expect(datevBetrag(-8)).toBe("-8,00");
    expect(datevBetrag(2856)).toBe("2856,00");
    expect(datevBetrag(19.99)).toBe("19,99");
    expect(datevBetrag(0.1 + 0.2)).toBe("0,30");
  });
});

// ------------------------------------------------------------
describe("S063-6 — un montant negatif INVERSE le sens, il ne l'ecrase pas", () => {
  const ligne = (satz) => datevBuchungenCsv([satz]).split("\r\n")[2].split(";");

  it("negatif avec « H » demande sort en « S »", () => {
    const f = ligne({ betrag: -100, sollHaben: "H", datum: "2026-10-01" });
    expect(f[0]).toBe("100,00");
    expect(f[1]).toBe('"S"');
  });
  it("negatif avec « S » demande sort en « H » — la regle de Q50 ne bouge pas", () => {
    expect(ligne({ betrag: -500, sollHaben: "S", datum: "2026-10-01" })[1]).toBe('"H"');
  });
  it("positif garde le sens demande", () => {
    expect(ligne({ betrag: 500, sollHaben: "S", datum: "2026-10-01" })[1]).toBe('"S"');
    expect(ligne({ betrag: 500, sollHaben: "H", datum: "2026-10-01" })[1]).toBe('"H"');
  });
});

// ------------------------------------------------------------
describe("S063-4 — les DEUX numeros sont confrontes au registre", () => {
  it("un `anr` deja au registre suffit a ecarter la saisie manuelle", () => {
    const out = manuelleRechnungenZuBuchungen(
      [{ nr: "M-1", anr: "26001", betrag: 500, datum: "2026-10-01" }],
      new Set(["26001"]));
    expect(out, "la meme recette ne sort pas deux fois").toEqual([]);
  });
  it("un `nr` deja au registre l'ecarte aussi — la garde d'avant tient encore", () => {
    expect(manuelleRechnungenZuBuchungen(
      [{ nr: "26001", betrag: 500, datum: "2026-10-01" }], new Set(["26001"]))).toEqual([]);
  });
  it("une recette qu'aucun numero ne relie au registre sort bien", () => {
    const out = manuelleRechnungenZuBuchungen(
      [{ nr: "M-1", anr: "M-9", betrag: 500, datum: "2026-10-01" }], new Set(["26001"]));
    expect(out).toHaveLength(1);
    expect(out[0].betrag).toBe(500);
  });
});

// ------------------------------------------------------------
describe("S076-3 — une source muette n'affirme plus un blocage", () => {
  const PERSON = { art: "person", id: "ma-1", name: "Theo Muster" };
  const JETZT = new Date("2026-10-01T08:00:00Z");
  const TYP = { id: "typ-1", name: "G25-Untersuchung Beispiel", kategorie: "medizinisch", pflicht: true };

  const dok = (quellen) => (pflichtenFuer({ objekt: PERSON, jetzt: JETZT, quellen }).pflichten || [])
    .find((p) => p.art === PFLICHT_ART.DOKUMENT) || null;

  it("sans `maDokumente`, le blocage est « non mesure », et il le dit", () => {
    const p = dok({ dokumentTypen: [TYP], funktionen: [] });
    expect(p, "l obligation existe").toBeTruthy();
    expect(p.blockierend, "ni vrai, ni faux : inconnu").toBeNull();
    expect(p.blockierendGrund).toBe(GRENZE.QUELLE_STUMM);
  });

  it("avec la source LUE et vide, le blocage se prononce comme avant", () => {
    const p = dok({ dokumentTypen: [TYP], maDokumente: [], funktionen: [] });
    expect(p.blockierend).toBe(false);
    expect(p.blockierendGrund).toBeNull();
  });
});

// ------------------------------------------------------------
describe("S109-3 — « 409 » se reconnait comme un mot, pas comme un fragment", () => {
  it("un numero de piece qui contient 409 n'est pas une erreur de sync", () => {
    expect(syncFehlerAusJournal([{ text: "Beleg 14093 fehlt", quelle: "x" }])).toEqual([]);
  });
  it("une vraie 409 compte toujours", () => {
    expect(syncFehlerAusJournal([{ text: "HTTP 409 conflict", quelle: "x" }])).toHaveLength(1);
    expect(syncFehlerAusJournal([{ text: "sync abgebrochen", quelle: "x" }])).toHaveLength(1);
  });
  it("un journal non lu rend null, jamais une liste vide", () => {
    expect(syncFehlerAusJournal(null)).toBeNull();
  });
});
