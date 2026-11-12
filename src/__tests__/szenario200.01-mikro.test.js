// ============================================================
//  LES 200 SCÉNARIOS — ① L'INFINIMENT PETIT (1 à 40)
//
//  Demande de le propriétaire (07.08) : « 200 scénarios qui simulent tous les
//  workflows de tous les modules et fonctions — de l'action infiniment
//  petite à l'infiniment grande ».
//
//  Ce premier fichier tient le bas de l'échelle : UN geste, UN champ, UNE
//  valeur limite. Ce sont les briques sur lesquelles tout le reste repose —
//  une heure mal découpée, un zéro pris pour un vide, et la paie ment.
//
//  Chaque `it` porte son numéro : la numérotation court de 1 à 200 sur les
//  huit fichiers `szenario200.*`.
// ============================================================
import { describe, it, expect } from "vitest";
import { clean, parseHM, splitUhrzeit, fmtH, euro, normTel, initials, slug, isX } from "../lib/format.js";
import { isoDay, dayDate, monthKey, isoWeek, revDate } from "../lib/dates.js";
import { funktionsCode, funktionsLabel, normFunktion, istSakra, zeitKategorie, nurGrundlohn, funktionsZusatz } from "../lib/funktionen.js";
import { istVollzeit, istTeilzeit, urlaubsAnspruchStandard, steuerklasseVon, azkMonat, azkKette } from "../lib/vertrag.js";
import { plzVon, ortVon, naehe } from "../lib/geo.js";
import { statusLabel, STATUS, emptyBlock, blockHatEinsatz, weekEinsaetze } from "../lib/woche.js";
import { zusatzFuer } from "../lib/lohn.js";

describe("① l'infiniment petit — un geste, un champ, une valeur limite", () => {
  // ---------- La saisie brute : ce que l'utilisateur tape ----------
  it("001 · un nom tapé avec des espaces en trop est nettoyé, jamais rejeté", () => {
    expect(clean("  Dorian   Hellmann  ")).toBe("Dorian Hellmann");
  });

  it("002 · un champ vide, null ou undefined donne la même chaîne vide", () => {
    for (const v of ["", null, undefined, "   "]) expect(clean(v)).toBe("");
  });

  it("003 · une heure se lit avec deux-points ou avec un point", () => {
    expect(parseHM("07:30")).toBe(450);
    expect(parseHM("07.30")).toBe(450);
  });

  it("004 · une heure invalide ne rend pas zéro — elle rend null", () => {
    // La nuance décide tout : 0 minute est une heure valable (minuit),
    // « rien » ne l'est pas. Les confondre paierait une nuit entière.
    expect(parseHM("")).toBeNull();
    expect(parseHM("blabla")).toBeNull();
    expect(parseHM("00:00")).toBe(0);
  });

  it("005 · une plage horaire se découpe en début et fin", () => {
    expect(splitUhrzeit("07:00-15:30")).toEqual(["07:00", "15:30"]);
    expect(splitUhrzeit("07.00 – 15.30")).toEqual(["07:00", "15:30"]);
  });

  it("006 · une plage illisible ne fabrique pas d'horaire", () => {
    expect(splitUhrzeit("toute la journée")).toEqual([null, null]);
  });

  it("007 · les minutes s'affichent en heures:minutes, jamais en décimal", () => {
    expect(fmtH(450)).toBe("7:30");
    expect(fmtH(0)).toBe("0:00");
  });

  it("008 · un montant s'écrit à l'allemande, virgule décimale", () => {
    expect(euro(1234.5)).toBe("1.234,50 €");   // AUD-D17-301 (04.11.2026) : virgule décimale ET point de milliers (de-DE)
    expect(euro(0)).toBe("0,00 €");
  });

  it("009 · un téléphone allemand se normalise en indicatif international", () => {
    expect(normTel("0160 3341804")).toBe("491603341804");
    expect(normTel("+49 160 3341804")).toBe("491603341804");
  });

  it("010 · les initiales d'un nom composé prennent deux lettres", () => {
    expect(initials("Dorian Hellmann")).toBe("DH");
    expect(initials("")).toBe("");
  });

  it("011 · un slug supporte les accents allemands sans les casser", () => {
    expect(slug("Gökhan Boybeyi")).toBe("gokhan-boybeyi");
  });

  it("012 · une croix de tableur se lit sous toutes ses graphies", () => {
    for (const v of ["x", "X", "1", "ja", "✓"]) expect(isX(v)).toBe(true);
    expect(isX("")).toBe(false);
  });

  // ---------- Les dates : la source la plus fréquente d'erreur ----------
  it("013 · une date se rend en ISO local, sans décalage de fuseau", () => {
    // Le piège classique : toISOString() en UTC recule d'un jour le soir.
    expect(isoDay(new Date(2026, 7, 3))).toBe("2026-08-03");
  });

  it("014 · le lundi + décalage donne le bon jour de la semaine", () => {
    const lundi = new Date("2026-08-03T00:00:00").toISOString();
    expect(isoDay(dayDate(lundi, 0))).toBe("2026-08-03");
    expect(isoDay(dayDate(lundi, 6))).toBe("2026-08-09");
  });

  it("015 · une semaine à cheval sur deux mois garde ses deux mois", () => {
    const lundi = new Date("2026-08-31T00:00:00").toISOString();
    expect(monthKey(dayDate(lundi, 0))).toBe("2026-08");
    expect(monthKey(dayDate(lundi, 2))).toBe("2026-09");
  });

  it("016 · le numéro de semaine ISO tient au passage d'année", () => {
    expect(isoWeek(new Date(2026, 0, 1))).toBe(1);
    expect(isoWeek(new Date(2025, 11, 29))).toBe(1); // lundi de la S1 2026
  });

  it("017 · une date illisible rend null, pas la date du jour", () => {
    expect(revDate("pas une date")).toBeNull();
    expect(revDate(null)).toBeNull();
  });

  // ---------- Les fonctions métier : le code qui paie ----------
  it("018 · le code d'une fonction se lit sur le nombre de tête", () => {
    expect(funktionsCode("100 SI")).toBe("100");
    expect(funktionsCode("250-BE")).toBe("250");
  });

  it("019 · un code inconnu du catalogue n'est pas inventé", () => {
    expect(funktionsCode("999 Zauberer")).toBeNull();
  });

  it("020 · le libellé officiel se reconstruit depuis le code seul", () => {
    expect(funktionsLabel("100")).toContain("100");
    expect(normFunktion("100 si")).toBeTruthy();
  });

  it("021 · une fonction SAKRA est reconnue comme telle", () => {
    expect(istSakra("150 SA")).toBe(true);
    expect(istSakra("200 ARB")).toBe(false);
  });

  it("022 · les catégories de temps se reconnaissent par leur sigle", () => {
    expect(zeitKategorie("Krank").id).toBe("krank");
    expect(zeitKategorie("Urlaub").id).toBe("urlaub");
    expect(zeitKategorie("n'importe quoi")).toBeFalsy();
  });

  it("023 · une catégorie au Grundlohn nu ne porte aucun Zusatz", () => {
    const k = zeitKategorie("Urlaub");
    expect(k.zusatz).toBe(false);
    expect(nurGrundlohn("Urlaub")).toBe(true);
  });

  it("024 · le Zusatz global d'un code se lit dans la table", () => {
    expect(funktionsZusatz("250 BE", { "250": 1.5 })).toBe(1.5);
    expect(funktionsZusatz("250 BE", {})).toBe(0);
  });

  it("025 · un Zusatz individuel à ZÉRO est une décision, pas un vide", () => {
    // Le piège de falsy : 0 doit gagner sur le barème global.
    const sd = { funktionsZusaetze: { "250": 2 } };
    expect(zusatzFuer("250 BE", { zusaetze: { "250": 0 } }, sd)).toBe(0);
    expect(zusatzFuer("250 BE", { zusaetze: { "250": "" } }, sd)).toBe(2);
  });

  // ---------- Le contrat : ce qui décide du droit ----------
  it("026 · le régime du contrat se lit sur son identifiant", () => {
    expect(istVollzeit({ vertrag: "vollzeit" })).toBe(true);
    expect(istTeilzeit({ vertrag: "teilzeit_80" })).toBe(true);
    expect(istVollzeit({ vertrag: "teilzeit_80" })).toBe(false);
  });

  it("027 · le droit aux congés se DÉRIVE du contrat (n°64.2)", () => {
    expect(urlaubsAnspruchStandard({ vertrag: "vollzeit" })).toBe(24);
    expect(urlaubsAnspruchStandard({ vertrag: "teilzeit_80" })).toBe(12);
  });

  it("028 · sans contrat réglé, le droit ne s'invente pas", () => {
    expect(urlaubsAnspruchStandard({})).toBeNull();
  });

  it("029 · la classe d'imposition reste dans 1..6 ou vide", () => {
    expect(steuerklasseVon({ steuerklasse: 3 })).toBe(3);
    expect(steuerklasseVon({ steuerklasse: 9 })).toBeFalsy();
    expect(steuerklasseVon({})).toBeFalsy();
  });

  // n°282 : le régime ne se règle plus (Wortlaut 154) — il n'en reste qu'un.
  it("030 · l'heure supplémentaire va au compte, sans exception réglable", () => {
    expect(azkMonat({ soll: 80, ist: 92, vormonat: 0 }).aufbau).toBe(12);
    expect(azkMonat({ soll: 80, ist: 92, vormonat: 3 }).neu).toBe(15);
  });

  // ---------- L'AZK : le compteur d'heures, au sou près ----------
  it("031 · un mois pile au contrat ne bouge pas le compte", () => {
    const r = azkMonat({ soll: 168, ist: 168, vormonat: 0 });
    expect(r.aufbau).toBe(0); expect(r.abbau).toBe(0); expect(r.neu).toBe(0);
  });

  it("032 · l'excédent alimente le compte, le manque le vide", () => {
    expect(azkMonat({ soll: 168, ist: 180 }).aufbau).toBe(12);
    expect(azkMonat({ soll: 168, ist: 150 }).abbau).toBe(18);
  });

  it("033 · un solde NÉGATIF est possible — il se signale, il ne se maquille pas", () => {
    const r = azkMonat({ soll: 168, ist: 100, vormonat: 0 });
    expect(r.neu).toBe(-68);
    expect(r.unterdeckung).toBe(true);
  });

  it("034 · la chaîne AZK reporte le solde de mois en mois", () => {
    const k = azkKette([{ soll: 80, ist: 92 }, { soll: 80, ist: 70 }, { soll: 80, ist: 81 }], 0);
    expect(k.map((m) => m.neu)).toEqual([12, 2, 3]);
    expect(k[1].vormonat).toBe(12);
  });

  it("035 · NEU = Vormonat + Aufbau − Abbau, toujours", () => {
    for (const cas of [{ soll: 168, ist: 200, vormonat: 5 }, { soll: 168, ist: 12, vormonat: -3 }]) {
      const r = azkMonat(cas);
      expect(r.neu).toBe(Math.round((r.vormonat + r.aufbau - r.abbau) * 100) / 100);
    }
  });

  // ---------- La géographie : qui habite près de qui ----------
  it("036 · une PLZ allemande se repère dans une adresse libre", () => {
    expect(plzVon("Hauptstr. 3, 67655 Kaiserslautern")).toBe("67655");
    expect(plzVon("sans code")).toBe("");
  });

  it("037 · la même PLZ vaut « nah », la même région « mittel »", () => {
    expect(naehe("67655 KL", "67655 KL").stufe).toBe("nah");
    expect(naehe("67655 KL", "67657 KL").stufe).toBe("mittel");
    expect(naehe("67655 KL", "76131 KA").stufe).toBe("fern");
  });

  it("038 · sans PLZ, la ville sert de repli", () => {
    expect(ortVon("Musterweg 1, Kaiserslautern")).toBeTruthy();
    expect(naehe("Musterweg 1, Kaiserslautern", "Andere Str. 2, Kaiserslautern").stufe).toBe("nah");
  });

  // ---------- Le Kasten : la brique de la planification ----------
  it("039 · le catalogue des statuts ne contient QUE ceux décidés", () => {
    // le propriétaire le 06.08 : « les seuls statuts sont Erfolgreich, Ausfallschicht
    // bezahlt, Ausfallschicht unbezahlt, Storniert et Problem ».
    expect(STATUS).toEqual(["", "Erfolgreich", "Ausfallschicht bezahlt",
      "Ausfallschicht unbezahlt", "Storniert", "Problem"]);
    expect(statusLabel("Storniert")).toBe("Storniert");
    expect(statusLabel("Geplannt"), "un statut supprimé n'a plus de libellé").toBe("");
  });

  it("040 · un Kasten vide n'invente aucun Einsatz", () => {
    const b = emptyBlock();
    expect(blockHatEinsatz(b)).toBe(false);
    expect(weekEinsaetze({ tag: "KW32", monday: new Date("2026-08-03T00:00:00").toISOString(), blocks: [b] }))
      .toEqual([]);
  });
});
