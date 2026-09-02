// ============================================================
//  AGENT R03 · 02.09.2026 — LE 15 QUI TOMBE UN JOUR TROP TOT.
//
//  CE QUI L'A FAIT NAITRE. L'entree 115 du Wortlaut fait loi sur ce
//  territoire : « LE VORSCHUSS SE COUPE AU SALAIRE DU 15 ». Une seule
//  fonction la porte, `abzugFaelligkeit` (`src/modules/antraege/logic.js:71`),
//  et le dossier R03 la reclame a sa rubrique A4 (« la coupe au 15 a son
//  declencheur date ») et a sa rubrique A12 (« le 15 du mois »).
//
//  Sa premiere ligne est `const s = String(datumIso || "").slice(0, 10)`.
//  Ce qu'on lui donne n'est pas une date : c'est `a.entschiedenAm`, un
//  horodatage ISO en UTC ecrit par `jetzt()` au moment de l'accord
//  (`antraege/repository.js:215` : `neu.abzugFaellig =
//  abzugFaelligkeit(jetztIso)`). Decouper les dix premiers caracteres
//  d'un horodatage UTC donne le jour de GREENWICH, pas celui de Berlin.
//
//  L'entreprise est allemande : de fin mars a fin octobre Berlin est a
//  UTC+2, l'hiver a UTC+1. Toute decision prise apres 22:00 (l'ete) ou
//  23:00 (l'hiver) porte donc, dans le magasin, la date de la VEILLE.
//
//  Le pivot de la regle est justement une comparaison de jour,
//  `logic.js:76` : `if (+m[3] > 15) { monat++; ... }`. Un accord donne le
//  16 aout a 00:30 heure de Berlin est enregistre « 2026-08-15T22:30:00Z »,
//  se relit « le 15 », et l'echeance devient le 15 AOUT — un 15 deja
//  passe — au lieu du 15 septembre.
//
//  CE QUI EST MESURE. Ce que la fonction rend, et ce que `abzugStand`
//  (`logic.js:97`) en deduit le lendemain. Aucune horloge n'est simulee :
//  les horodatages sont donnes en dur, tels que le magasin les contient.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { abzugFaelligkeit, naechsteFaelligkeit, abzugStand } from "../logic.js";

const REPO = readFileSync(new URL("../repository.js", import.meta.url), "utf8");

/** L'horodatage UTC qu'ecrit `jetzt()` quand, a Berlin (UTC+2 en aout),
 *  il est le 16 aout 2026 a 00:30 — une demi-heure apres minuit. */
const ACCORD_16_AOUT_BERLIN = "2026-08-15T22:30:00.000Z";
/** Le meme minuit, en hiver (UTC+1) : 16 decembre 2026, 00:30 a Berlin —
 *  la coupe doit passer l'annee. */
const ACCORD_16_DEC_BERLIN = "2026-12-15T23:30:00.000Z";

describe("R03 · A4/A12 — la date de la coupe au 15", () => {
  it("SAIN · accorde le 10, la coupe tombe au 15 DU MOIS", () => {
    expect(abzugFaelligkeit("2026-08-10T09:00:00.000Z")).toBe("2026-08-15");
  });

  it("SAIN · accorde le 16, la coupe tombe au 15 du mois SUIVANT", () => {
    expect(abzugFaelligkeit("2026-08-16T09:00:00.000Z")).toBe("2026-09-15");
  });

  it("SAIN · accorde le 20 decembre, la coupe passe l'annee", () => {
    expect(abzugFaelligkeit("2026-12-20T09:00:00.000Z")).toBe("2027-01-15");
  });

  it("SAIN · le report d'un reste ecrete passe l'annee lui aussi", () => {
    expect(naechsteFaelligkeit("2026-12")).toBe("2027-01-15");
    expect(naechsteFaelligkeit("")).toBe(null);
  });

  it("SAIN · une entree qui n'est pas une date ne fabrique pas d'echeance", () => {
    expect(abzugFaelligkeit(null)).toBe(null);
    expect(abzugFaelligkeit("")).toBe(null);
    expect(abzugFaelligkeit("morgen")).toBe(null);
  });

  // CHAINE — c'est bien un horodatage, pas une date, qu'on lui donne.
  it("KETTE · l'echeance est calculee sur l'horodatage de la decision", () => {
    expect(REPO).toContain("neu.abzugFaellig = abzugFaelligkeit(jetztIso)");
    expect(REPO).toContain("a.abzugFaellig || abzugFaelligkeit(a.entschiedenAm || a.updatedAt || a.createdAt)");
  });

  // DEFAUT — `slice(0, 10)` lit le jour de Greenwich, pas celui de Berlin.
  it.fails("un Vorschuss accorde le 16 aout a 00:30 a Berlin est du au 15 SEPTEMBRE", () => {
    // Mesure : la fonction rend « 2026-08-15 » — le 15 d'aout, deja passe.
    expect(abzugFaelligkeit(ACCORD_16_AOUT_BERLIN)).toBe("2026-09-15");
  });

  // DEFAUT — meme minuit, l'hiver (UTC+1), et cette fois l'annee y passe :
  // le 16 decembre a Berlin doit renvoyer au 15 JANVIER de l'annee suivante.
  it.fails("un Vorschuss accorde le 16 decembre a 00:30 a Berlin est du au 15 JANVIER", () => {
    // Mesure : « 2026-12-15T23:30:00.000Z » se relit « le 15 » (pas > 15) et
    // rend « 2026-12-15 » — le 15 de decembre, deja passe, et la mauvaise annee.
    expect(abzugFaelligkeit(ACCORD_16_DEC_BERLIN)).toBe("2027-01-15");
  });

  // DEFAUT — consequence immediate : l'avance est « en retard » le jour meme.
  it.fails("une avance accordee cette nuit n'est pas deja en retard demain matin", () => {
    const antrag = { typ: "vorschuss", status: "genehmigt", betrag: 500,
      entschiedenAm: ACCORD_16_AOUT_BERLIN,
      abzugFaellig: abzugFaelligkeit(ACCORD_16_AOUT_BERLIN) };
    const stand = abzugStand(antrag, "2026-08-16");
    // Mesure : `stufe` vaut « ueberfaellig » — l'ecran reclame en rouge une
    // coupe accordee six heures plus tot.
    expect(stand.stufe, `echeance calculee : ${antrag.abzugFaellig}`).toBe("offen");
  });

  // DEFAUT — et l'argent change de mois de paie : `vorschussAbziehen`
  // (`repository.js:330`) derive `lohnMonat` de cette meme echeance.
  it.fails("le mois de paie vise est celui de l'echeance vraie, pas celui de la veille", () => {
    const faellig = abzugFaelligkeit(ACCORD_16_AOUT_BERLIN);
    // `lohnMonat = String(monat || faellig || jetztIso).slice(0, 7)` :
    // mesure « 2026-08 » la ou l'entree 115 veut « 2026-09 ».
    expect(String(faellig).slice(0, 7)).toBe("2026-09");
  });
});
