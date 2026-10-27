// ============================================================
//  03.09.2026 — R04 · BATTERIE V10, AXES A2 (un chiffre suivi de bout en
//  bout), A11 (l'argent) et A13 (la trace).
//
//  CE QUE LA BATTERIE DEMANDE ICI, mot pour mot (DOSSIERS/R04.md) :
//   · A2 — « Un jour d'Urlaub suivi : la demande, l'approbation, le compteur,
//     le calendrier, la paie qui le paie ou non selon le contrat (153), le
//     Nachweis, l'AZK. »
//   · A11 — « le jour payé ou non (153), l'Überzeit reportée jamais payée
//     (154), le férié n'est PAS un compteur (il vit en R1, entrée 152) ;
//     l'accord au centime à la frontière. »
//   · A13 — « Chaque mouvement de compteur porte son humain, sa règle, son
//     retour (n°210, n°227, n°228) ; l'escalade nommée (n°211). »
//
//  ON NE REJOUE PAS la campagne du 02.09 (INSTRUIT/AGENTEN/R04.md) : ses neuf
//  défauts sont réparés et tenus par ses deux bancs. Ce banc-ci joue la
//  CHAÎNE, que personne n'avait suivie d'un bout à l'autre en une seule
//  course — de l'Antrag jusqu'au barème de paie et jusqu'à la ligne du
//  Verlauf — sur le magasin en mémoire, par les portes réelles.
//
//  Le segment euro appartient à R1 (frontière nommée du dossier) : on prouve
//  ICI ce que R1 LIT d'ici (la catégorie du jour et le droit du contrat), pas
//  le centime lui-même.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import {
  urlaubRest, urlaubstageListe, belegteTageAusFakten, urlaubKontoAnzeige,
} from "../../verwaltung/logic.js";
import { einTagEineKategorie, KATEGORIE_VORRANG } from "../../lohn/nachweis.js";
import { absenzBezahlt, urlaubsAnspruchStandard, krankBezahlt, istVollzeit } from "../../../lib/vertrag.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { abwesenheitsListe, heuteAbwesend, AU_ESKALATION_EMPFAENGER } from "../logic.js";

const VOLL = { id: "P-R04-V", name: "R04 Vollmann", vertrag: "vollzeit_168" };
const TEIL = { id: "P-R04-T", name: "R04 Teilfrau", vertrag: "teilzeit_80" };
// Wortlaut (153), VERBATIM : « les SEPT Vertragsarten non-Vollzeit —
// geringfuegig_36, geringfuegig_40, teilzeit_80, teilzeit_80_oz,
// teilzeit_100, teilzeit_100_oz, werkstudent_80 — n'y ont droit ni pour l'un
// ni pour l'autre » ; « les sept surcharges `urlaub:false` sont VOULUES ».
// La grille est une DONNÉE de production (sd.absenzRegeln), pas un défaut du
// code : on la pose donc telle qu'elle est en production pour la jouer.
const SIEBEN = ["geringfuegig_36", "geringfuegig_40", "teilzeit_80", "teilzeit_80_oz",
  "teilzeit_100", "teilzeit_100_oz", "werkstudent_80"];
const SD_PROD = { absenzRegeln: Object.fromEntries(SIEBEN.map((v) => [v, { urlaub: false }])) };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ============================================================
//  A2 · UN JOUR SUIVI DE BOUT EN BOUT
// ============================================================
describe("R04 · A2 — un jour d'Urlaub, de la demande jusqu'au barème de paie", () => {
  it("① la demande → l'approbation → le compteur → le calendrier → le Nachweis → le droit du contrat", async () => {
    // LA DEMANDE. Un seul jour ouvré, pour qu'il n'y ait rien à interpréter :
    // le mardi 02.06.2026.
    const antrag = {
      id: "A-R04-A2", name: VOLL.name, typ: "urlaub", status: "genehmigt",
      von: "2026-06-02", bis: "2026-06-02", quelle: "buero",
    };
    // Le droit de départ, posé par la porte manuelle (celle de la Verwaltung).
    await verwaltungRepository.urlaubSpeichern(
      VOLL.id, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Verwaltung Ida");

    // L'APPROBATION décompte — la porte réelle, pas un calcul refait ici.
    const v = await verwaltungRepository.urlaubVerbuchen({
      maId: VOLL.id, antragId: antrag.id, von: antrag.von, bis: antrag.bis, akteur: "Verwaltung Ida" });
    expect(v.tage, "un mardi est un jour ouvré : exactement UN jour part du compte").toBe(1);

    // LE COMPTEUR. 24 de droit, 1 pris → 23 restants, et l'écran le dit sans
    // « je ne sais pas » (n°215 : le solde inconnu ne s'invente pas, mais
    // celui-ci est connu).
    const uebersicht = await verwaltungRepository.uebersicht();
    const konto = uebersicht.urlaubKonto[VOLL.id];
    expect(konto.genommen).toBe(1);
    expect(urlaubRest(konto, new Date("2026-06-03T09:00:00"))).toBe(23);
    expect(urlaubKontoAnzeige(konto, new Date("2026-06-03T09:00:00")).konto.genommen).toBe(1);

    // LE CALENDRIER. Le jour est UN jour ouvré, et l'écran des absences le
    // montre à sa date, du bon côté du statut.
    expect(urlaubstageListe(antrag.von, antrag.bis)).toEqual(["2026-06-02"]);
    const liste = abwesenheitsListe({ antraege: [antrag], mitarbeiter: [VOLL], heute: "2026-06-02" });
    expect(liste.urlaub).toHaveLength(1);
    expect(liste.urlaub[0]).toMatchObject({ name: VOLL.name, art: "Urlaub", status: "aktiv" });
    expect(heuteAbwesend(liste)).toEqual([{ name: VOLL.name, art: "Urlaub" }]);

    // LE NACHWEIS. Le jour arrive au document de paie sous SA catégorie, une
    // seule fois — c'est ce que R1 lit d'ici.
    const belegt = belegteTageAusFakten({ ma: VOLL, antraege: [antrag] });
    // La carte est un jour → UNE catégorie : la structure elle-même interdit
    // qu'un jour soit compté deux fois.
    expect(Object.keys(belegt)).toEqual(["2026-06-02"]);
    expect(belegt["2026-06-02"]).toBe("Urlaub");

    // LE DROIT DU CONTRAT (Wortlaut 153/64) : « seul le contrat Vollzeit
    // ouvre droit à l'Urlaub payé ET au Krank payé ». Le nôtre est Vollzeit —
    // le jour se paie, grille de production posée ou non.
    expect(absenzBezahlt(null, VOLL, "urlaub")).toBe(true);
    expect(absenzBezahlt(SD_PROD, VOLL, "urlaub")).toBe(true);
  });

  it("② le retour du même jour : le storno le rend, et le compte revient à son chiffre d'avant", async () => {
    await verwaltungRepository.urlaubSpeichern(
      VOLL.id, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Verwaltung Ida");
    await verwaltungRepository.urlaubVerbuchen({
      maId: VOLL.id, antragId: "A-R04-A2b", von: "2026-06-02", bis: "2026-06-02", akteur: "Verwaltung Ida" });
    const s = await verwaltungRepository.urlaubStornieren({
      maId: VOLL.id, antragId: "A-R04-A2b", akteur: "Teamleiter Ott", grund: "Banc: geprüfte Löschung" });
    expect(s.tage).toBe(1);
    expect(s.konto.genommen).toBe(0);
    expect(urlaubRest(s.konto, new Date("2026-06-03T09:00:00"))).toBe(24);
  });
});

// ============================================================
//  A11 · L'ARGENT — CE QUE LA PAIE LIT D'ICI
// ============================================================
describe("R04 · A11 — ce que la paie lit d'ici, et ce qu'elle n'y lit pas", () => {
  it("① Wortlaut 153/64 — le Krank n'est payé qu'en Vollzeit, et l'Urlaub l'est pour tous", () => {
    expect(istVollzeit(VOLL)).toBe(true);
    expect(istVollzeit(TEIL)).toBe(false);
    expect(krankBezahlt(VOLL), "« le krank est payé UNIQUEMENT pour Vollzeit »").toBe(true);
    expect(krankBezahlt(TEIL)).toBe(false);
    expect(absenzBezahlt(null, VOLL, "krank")).toBe(true);
    expect(absenzBezahlt(null, TEIL, "krank")).toBe(false);
    // L'URLAUB : le code NU le paie pour tous (n°104 : « Urlaub/Feiertag/UP/
    // Büro payés pour tous »), et c'est la GRILLE qui porte la loi 153 — les
    // sept surcharges `urlaub:false`. Les deux moitiés se jouent ici, sinon on
    // croirait le code fautif alors que la règle vit dans la donnée.
    expect(absenzBezahlt(null, TEIL, "urlaub"), "défaut du code, hors grille").toBe(true);
    for (const v of SIEBEN)
      expect(absenzBezahlt(SD_PROD, { vertrag: v }, "urlaub"), `${v} : 153 ne lui ouvre pas l'Urlaub`).toBe(false);
    expect(absenzBezahlt(SD_PROD, VOLL, "urlaub"), "le seul Vollzeit y a droit").toBe(true);
    for (const v of SIEBEN)
      expect(absenzBezahlt(SD_PROD, { vertrag: v }, "krank"), `${v} : ni Krank non plus`).toBe(false);
  });

  it("② Wortlaut 64 — Urlaub 12/24 jours : le droit standard suit le contrat", () => {
    expect(urlaubsAnspruchStandard(VOLL)).toBe(24);
    expect(urlaubsAnspruchStandard(TEIL)).toBe(12);
    expect(urlaubsAnspruchStandard({ vertrag: "teilzeit_100_oz" })).toBe(12);
    // Un contrat qui n'est ni l'un ni l'autre ne se voit PAS inventer un
    // droit : « je ne sais pas » (n°215) plutôt qu'un chiffre plausible.
    expect(urlaubsAnspruchStandard({ vertrag: "minijob_520" })).toBe(null);
  });

  it("③ un jour Krank tombé dans un Urlaub ne se paie qu'UNE fois, et c'est Krank qui gagne", () => {
    const urlaub = { id: "u", name: VOLL.name, typ: "urlaub", status: "genehmigt", von: "2026-06-01", bis: "2026-06-05" };
    const krank = { id: "k", name: VOLL.name, typ: "krank", status: "genehmigt", fileId: "AU-k" /* 27.10 R3.2 : avec AU */, von: "2026-06-03", bis: "2026-06-03" };
    const belegt = belegteTageAusFakten({ ma: VOLL, antraege: [urlaub, krank] });
    expect(belegt["2026-06-03"], "un jour ne compte JAMAIS deux fois (n°217)").toBe("Krank");
    // Et le barème lui-même, joué à nu, tranche dans le même sens.
    const einTag = einTagEineKategorie([
      { datum: "2026-06-03", kuerzel: "Urlaub" }, { datum: "2026-06-03", kuerzel: "Krank" }]);
    expect(einTag).toHaveLength(1);
    expect(einTag[0].kuerzel).toBe("Krank");
    // Et le bandeau de l'écran des absences dit la MÊME chose que la paie :
    // un seul barème dans la maison (n°235).
    const liste = abwesenheitsListe({ antraege: [urlaub, krank], mitarbeiter: [VOLL], heute: "2026-06-03" });
    expect(heuteAbwesend(liste)).toEqual([{ name: VOLL.name, art: "Krank" }]);
    expect(KATEGORIE_VORRANG.indexOf("Krank")).toBeLessThan(KATEGORIE_VORRANG.indexOf("Urlaub"));
  });

  it("④ entrée 152 — le férié n'est PAS un compteur de ce territoire : il ne touche pas urlaubKonto", async () => {
    await verwaltungRepository.urlaubSpeichern(
      VOLL.id, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Verwaltung Ida");
    // Le 01.05.2026 est un vendredi férié. Il arrive au Nachweis par la porte
    // des FAITS (`feiertage`), jamais par le compte d'Urlaub.
    const belegt = belegteTageAusFakten({ ma: VOLL, antraege: [], feiertage: ["2026-05-01"] });
    expect(belegt["2026-05-01"]).toBe("Feiertag");
    const k = (await verwaltungRepository.uebersicht()).urlaubKonto[VOLL.id];
    expect(k.genommen, "un férié ne consomme pas un jour de congé").toBe(0);
    expect(urlaubRest(k, new Date("2026-05-04T09:00:00"))).toBe(24);
  });
});

// ============================================================
//  A13 · LA TRACE — SON HUMAIN, SA RÈGLE, SON RETOUR
// ============================================================
describe("R04 · A13 — chaque mouvement de compteur porte son humain et son retour", () => {
  it("① les trois portes du compte écrivent chacune leur ligne, nommée (n°210, n°227, n°228)", async () => {
    await verwaltungRepository.urlaubSpeichern(
      VOLL.id, { anspruch: 24, genommen: 3, uebertrag: 0, jahr: 2026 }, "Verwaltung Ida");
    await verwaltungRepository.urlaubVerbuchen({
      maId: VOLL.id, antragId: "A-R04-SPUR", von: "2026-06-01", bis: "2026-06-05", akteur: "Teamleiter Ott" });
    await verwaltungRepository.urlaubStornieren({
      maId: VOLL.id, antragId: "A-R04-SPUR", akteur: "Chefin Josan", grund: "Banc: geprüfte Löschung" });

    const spur = await verlaufListe("verwaltung");
    const meins = spur.filter((e) => JSON.stringify(e.details || {}).includes(VOLL.id)
      || JSON.stringify(e.ref || {}).includes(VOLL.id));
    const aktionen = meins.map((e) => e.aktion);
    expect(aktionen, "n°228 : la correction MANUELLE a son chemin de retour")
      .toContain("urlaubkonto_korrigiert");
    expect(aktionen, "n°210 : le décompte est VISIBLE, pas seulement écrit")
      .toContain("urlaub_verbucht");
    expect(aktionen).toContain("urlaub_storniert");
    // n°227 : chacune de ces lignes NOMME son humain — aucun mouvement muet.
    for (const e of meins) expect(String(e.akteur || "").trim(), `${e.aktion} sans humain`).not.toBe("");
    expect(meins.find((e) => e.aktion === "urlaubkonto_korrigiert").akteur).toBe("Verwaltung Ida");
    expect(meins.find((e) => e.aktion === "urlaub_verbucht").akteur).toBe("Teamleiter Ott");
    expect(meins.find((e) => e.aktion === "urlaub_storniert").akteur).toBe("Chefin Josan");
  });

  it("② la ligne dit d'où l'on vient et où l'on va — un chiffre sans son avant ne se relit pas", async () => {
    await verwaltungRepository.urlaubSpeichern(
      VOLL.id, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Verwaltung Ida");
    await verwaltungRepository.urlaubVerbuchen({
      maId: VOLL.id, antragId: "A-R04-VB", von: "2026-06-01", bis: "2026-06-05", akteur: "Verwaltung Ida" });
    const l = (await verlaufListe("verwaltung")).find((e) => e.aktion === "urlaub_verbucht");
    expect(l.vorher).toBe("0");
    expect(l.nachher).toBe("5");
    expect(l.details.tage).toBe(5);
  });

  it("③ n°211 — l'escalade est NOMMÉE, et elle arrive au-dessus du Mitarbeiter", () => {
    // Le dossier exige que l'escalade ait des destinataires écrits, pas une
    // notion floue de « quelqu'un s'en occupera ».
    expect(AU_ESKALATION_EMPFAENGER).toEqual(["verwaltung", "lohn"]);
    expect(AU_ESKALATION_EMPFAENGER.length).toBeGreaterThan(0);
  });
});
