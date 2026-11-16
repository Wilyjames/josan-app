// 27.10.2026 · R3.2 F3 — décision du propriétaire : le report vaut jusqu'au 31.03 inclus, il tombe le 01.04 (dates de ce banc décalées d'autant).
// ============================================================
//  03.09.2026 — R04 · BATTERIE V10, AXES A3 (le cycle de vie), A5 (les bords)
//  et A12 (le temps).
//
//  CE QUE LA BATTERIE DEMANDE ICI, mot pour mot (DOSSIERS/R04.md) :
//   · A3 — « Une absence : demandée, approuvée, vécue, comptée, reportée,
//     périmée au 30.03 ; une correction de compteur et son chemin de retour. »
//   · A5 — « Zéro jour de droit, chevauchement de deux absences (n°217),
//     absence à cheval sur l'année, compteur négatif interdit, 24 jours
//     exactement. »
//   · A12 — « Le territoire EST du temps : 30.03, bords d'année, report,
//     chevauchement, la date de la Schicht contre la date du jour. »
//
//  Le 30.03 lui-même (le banc n°132) et la coupe du 31.12 (Q13/Q22) sont
//  TENUS ailleurs : on ne les re-prouve pas, on joue les BORDS qu'ils
//  laissent — le 29 à 23:00 contre le 30 à 00:00, un compte sans année, le
//  droit exactement épuisé, le compteur qu'on voudrait pousser sous zéro.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import {
  urlaubRest, urlaubRestAnzeige, urlaubstage, urlaubstageListe, urlaubFehler,
  uebertragGueltig, uebertragVerfaelltAm,
} from "../../verwaltung/logic.js";
import { abwesenheitsListe, periodenStatus, urlaubstageImKrank } from "../logic.js";

const MA = "P-R04-RAND";
const NAME = "R04 Randmann";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ============================================================
//  A3 · LE CYCLE DE VIE D'UNE ABSENCE
// ============================================================
describe("R04 · A3 — demandée, approuvée, vécue, comptée, corrigée, rendue", () => {
  it("① les cinq âges d'une même période, lus par la seule porte de l'écran", () => {
    const a = { id: "A", name: NAME, typ: "urlaub", status: "genehmigt", von: "2026-06-01", bis: "2026-06-05" };
    // AVANT : kommend. PENDANT : aktiv. APRÈS : vorbei. Le même enregistrement,
    // trois vérités selon le jour où on le regarde.
    expect(periodenStatus(a.von, a.bis, "2026-05-29")).toBe("kommend");
    expect(periodenStatus(a.von, a.bis, "2026-06-01")).toBe("aktiv");
    expect(periodenStatus(a.von, a.bis, "2026-06-05")).toBe("aktiv");
    expect(periodenStatus(a.von, a.bis, "2026-06-06")).toBe("vorbei");
    // Un `eingereicht` n'agit NULLE PART : il n'entre pas dans la liste.
    const nurBeantragt = abwesenheitsListe({
      antraege: [{ ...a, status: "eingereicht" }], mitarbeiter: [], heute: "2026-06-01" });
    expect(nurBeantragt.urlaub, "un Antrag non approuvé n'est pas une absence").toHaveLength(0);
  });

  it("② comptée, puis corrigée à la main, puis rendue — et le compte revient juste", async () => {
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Ida");
    await verwaltungRepository.urlaubVerbuchen({
      maId: MA, antragId: "A-LEBEN", von: "2026-06-01", bis: "2026-06-05", akteur: "Ida" });
    let k = (await verwaltungRepository.uebersicht()).urlaubKonto[MA];
    expect(k.genommen).toBe(5);

    // LA CORRECTION MANUELLE (n°228) — l'Anspruch passe à 26 : la saisie
    // corrige les chiffres, elle n'efface pas l'histoire des Anträge décomptés.
    k = await verwaltungRepository.urlaubSpeichern(
      MA, { anspruch: 26, genommen: 5, uebertrag: 0, jahr: 2026 }, "Chefin Josan");
    expect(Object.keys(k.gebuchteAntraege || {}), "le registre des Anträge survit à la saisie")
      .toContain("A-LEBEN");

    // LE CHEMIN DE RETOUR — le storno retrouve son entrée et rend ses 5 jours.
    const s = await verwaltungRepository.urlaubStornieren({ maId: MA, antragId: "A-LEBEN", akteur: "Ida", grund: "Banc: geprüfte Löschung" });
    expect(s.tage).toBe(5);
    expect(s.konto.genommen).toBe(0);
    expect(urlaubRest(s.konto, new Date("2026-06-10T09:00:00"))).toBe(26);
  });
});

// ============================================================
//  A5 · LES BORDS
// ============================================================
describe("R04 · A5 — zéro, chevauchement, cheval sur l'année, négatif, 24 pile", () => {
  it("① ZÉRO JOUR DE DROIT — le solde est zéro, pas « négatif », et rien ne s'invente", async () => {
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 0, genommen: 0, uebertrag: 0, jahr: 2026 }, "Ida");
    const k = (await verwaltungRepository.uebersicht()).urlaubKonto[MA];
    expect(urlaubRest(k, new Date("2026-06-01T09:00:00"))).toBe(0);
    // Un compte VIDE (rien de saisi, pas de standard connu) dit « je ne sais
    // pas » plutôt qu'un zéro plausible — n°215.
    expect(urlaubRestAnzeige({}, new Date("2026-06-01T09:00:00"), null).unbekannt).toBe(true);
    expect(urlaubRestAnzeige(k, new Date("2026-06-01T09:00:00"), null).unbekannt).toBe(false);
  });

  it("② CHEVAUCHEMENT (n°217) — deux Anträge sur les mêmes jours ne décomptent qu'une fois", async () => {
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Ida");
    const a = await verwaltungRepository.urlaubVerbuchen({
      maId: MA, antragId: "A-CHEV-1", von: "2026-06-01", bis: "2026-06-05", akteur: "Ida" });
    const b = await verwaltungRepository.urlaubVerbuchen({
      maId: MA, antragId: "A-CHEV-2", von: "2026-06-03", bis: "2026-06-09", akteur: "Ida" });
    expect(a.tage).toBe(5);
    expect(b.tage, "03, 04 et 05 sont DÉJÀ pris : seuls 08 et 09 s'ajoutent").toBe(2);
    expect(b.konto.genommen).toBe(7);
    // Et le retour du PREMIER ne rend pas les jours que le SECOND couvre
    // encore : ils lui sont transférés, le jour reste pris.
    const s = await verwaltungRepository.urlaubStornieren({ maId: MA, antragId: "A-CHEV-1", akteur: "Ida", grund: "Banc: geprüfte Löschung" });
    expect(s.konto.genommen, "01 et 02 rendus ; 03-05 hérités par A-CHEV-2").toBe(5);
    expect(s.konto.gebuchteAntraege["A-CHEV-2"].tage).toBe(5);
  });

  it("③ le même jour couvert par un Krank ET un Urlaub ne se compte qu'une fois", () => {
    const antraege = [
      { id: "u", name: NAME, typ: "urlaub", status: "genehmigt", von: "2026-06-01", bis: "2026-06-05" },
      { id: "u2", name: NAME, typ: "urlaub", status: "genehmigt", von: "2026-06-03", bis: "2026-06-09" },
    ];
    const tage = urlaubstageImKrank(antraege, { name: NAME, von: "2026-06-03", bis: "2026-06-04" });
    expect(tage, "deux congés couvrent ces jours — la liste ne les double pas")
      .toEqual(["2026-06-03", "2026-06-04"]);
  });

  it("④ À CHEVAL SUR L'ANNÉE — les jours de janvier ne mangent pas le droit de décembre", async () => {
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Ida");
    // 28.12.2026 → 08.01.2027 : 10 jours ouvrés, dont 4 en 2026 et 6 en 2027.
    expect(urlaubstageListe("2026-12-28", "2027-01-08")).toHaveLength(10);
    const v = await verwaltungRepository.urlaubVerbuchen({
      maId: MA, antragId: "A-JAHR", von: "2026-12-28", bis: "2027-01-08", akteur: "Ida" });
    expect(v.konto.genommen, "le droit 2026 ne porte QUE ses 4 jours").toBe(4);
    expect(v.konto.genommenJahre["2027"], "les 6 autres attendent dans la poche de 2027").toBe(6);
    // Et la bascule les reprend — la poche n'est pas un trou.
    const u = await verwaltungRepository.urlaubJahrUebernehmen(MA, 2027, "System");
    expect(u.uebernommen).toBe(6);
    expect(u.konto.genommen).toBe(6);
    expect(u.konto.genommenJahre["2026"]).toBe(4);
  });

  it("⑤ COMPTEUR NÉGATIF INTERDIT — la porte refuse la saisie, et le storno ne descend jamais sous zéro", async () => {
    expect(urlaubFehler({ anspruch: -1 })).toBe("Werte dürfen nicht negativ sein");
    expect(urlaubFehler({ genommen: -0.5 })).toBe("Werte dürfen nicht negativ sein");
    await expect(verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: -3 }, "Ida"))
      .rejects.toThrow(/negativ/);
    // Un storno sans entrée au registre ne descend pas le compteur.
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 2, uebertrag: 0, jahr: 2026 }, "Ida");
    const s = await verwaltungRepository.urlaubStornieren({ maId: MA, antragId: "A-JAMAIS-VU", akteur: "Ida", grund: "Banc: geprüfte Löschung" });
    expect(s.tage).toBe(0);
    expect(s.konto.genommen).toBe(2);
  });

  it("⑥ 24 JOURS EXACTEMENT — le droit épuisé rend 0, et le jour suivant rend −1 sans mentir", async () => {
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 24, uebertrag: 0, jahr: 2026 }, "Ida");
    const k = (await verwaltungRepository.uebersicht()).urlaubKonto[MA];
    expect(urlaubRest(k, new Date("2026-06-01T09:00:00")), "24 pris sur 24 : zéro reste").toBe(0);
    // Le dépassement n'est pas caché derrière un `Math.max(0, …)` : la
    // Verwaltung doit VOIR qu'un jour de trop a été accordé.
    expect(urlaubRest({ ...k, genommen: 25 }, new Date("2026-06-01T09:00:00"))).toBe(-1);
  });

  it("⑦ une période dont le début est après la fin ne compte aucun jour", () => {
    expect(urlaubstage("2026-06-05", "2026-06-01")).toBe(0);
    expect(urlaubstageListe("2026-06-05", "2026-06-01")).toEqual([]);
    // Et un week-end pur non plus : le samedi n'a jamais été un jour de congé.
    expect(urlaubstage("2026-06-06", "2026-06-07")).toBe(0);
  });
});

// ============================================================
//  A12 · LE TEMPS — LE 30.03, LES BORDS D'ANNÉE, LE REPORT
// ============================================================
describe("R04 · A12 — le 30.03 et les bords d'année, à l'heure près", () => {
  it("① le report se prend jusqu'au 29 à 23:00 et est mort le 30 à 00:00 (entrée 144)", () => {
    const konto = { anspruch: 24, genommen: 0, uebertrag: 5, jahr: 2026 };
    expect(uebertragVerfaelltAm(2026)).toBe("2026-04-01");
    expect(uebertragGueltig(konto, new Date("2026-03-31T23:00:00"))).toBe(true);
    expect(uebertragGueltig(konto, new Date("2026-04-01T00:00:00"))).toBe(false);
    // Et le SOLDE suit la même bascule — 29 le 29, 24 le 30.
    expect(urlaubRest(konto, new Date("2026-03-31T23:00:00"))).toBe(29);
    expect(urlaubRest(konto, new Date("2026-04-01T00:00:00"))).toBe(24);
  });

  it("② un report de zéro n'a pas de date de péremption : il n'y a rien à faire périr", () => {
    expect(uebertragGueltig({ uebertrag: 0, jahr: 2026 }, new Date("2026-01-15T09:00:00"))).toBe(false);
    expect(uebertragGueltig(null, new Date("2026-01-15T09:00:00"))).toBe(false);
  });

  it("③ LA DATE DE LA SCHICHT CONTRE LA DATE DU JOUR — l'écran juge la période, jamais « maintenant »", () => {
    const a = { id: "A", name: NAME, typ: "urlaub", status: "genehmigt", von: "2026-01-01", bis: "2026-01-02" };
    // Le 1er janvier est un jour férié en Allemagne, mais du point de vue de
    // CET écran c'est une période comme une autre : elle est `aktiv` ce
    // jour-là et `vorbei` le lendemain de sa fin — l'horloge du navigateur ne
    // s'invite pas dans le verdict, la date passée en argument fait foi.
    expect(abwesenheitsListe({ antraege: [a], mitarbeiter: [], heute: "2026-01-01" }).urlaub[0].status).toBe("aktiv");
    expect(abwesenheitsListe({ antraege: [a], mitarbeiter: [], heute: "2026-01-03" }).urlaub[0].status).toBe("vorbei");
    // Une période sans début ne se voit pas attribuer un statut inventé.
    expect(periodenStatus("", "", "2026-01-01")).toBe("unbekannt");
  });

  it("④ le 31.12 et le 01.01 sont deux jours ouvrés distincts, et la liste les nomme tous les deux", () => {
    const liste = urlaubstageListe("2026-12-31", "2027-01-01");
    expect(liste).toEqual(["2026-12-31", "2027-01-01"]);
    // Chacun appartient à SON année : c'est ce que la coupe du 31.12 exploite.
    expect(liste.filter((t) => t.startsWith("2026"))).toHaveLength(1);
    expect(liste.filter((t) => t.startsWith("2027"))).toHaveLength(1);
  });
});
