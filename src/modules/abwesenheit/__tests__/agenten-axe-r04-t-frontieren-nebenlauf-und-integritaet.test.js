// ============================================================
//  03.09.2026 — R04 · LE TRANSVERSAL DU LIEU (V10, DOSSIERS/R04.md §IV).
//
//  VERBATIM du dossier : « Concurrence : deux sessions sur le même compteur ;
//  une approbation pendant une correction. Intégrité : l'absence et sa Schicht
//  planifiée (la porte du planning refuse un absent : frontière R8) ; le
//  report et le Verfall. Panne : la correction interrompue. Répétition : le
//  même jour saisi deux fois ne compte qu'une (n°217). […]
//  FRONTIERES NOMMEES : R1 (ce que la paie paie), R5 (la clôture qui fige les
//  compteurs du mois), R7 (la planbarkeit), R8 (la porte du planning qui
//  refuse un absent), R18 (la naissance des Antraege). Une frontière se prouve
//  des deux côtés. »
//
//  CHAQUE FRONTIÈRE EST JOUÉE DES DEUX CÔTÉS DANS LE MÊME `it` : ce que R04
//  produit, et ce que le voisin en fait — par SA porte réelle, jamais par une
//  copie de sa règle.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { sonstigeAntraegeRepository } from "../../antraege/repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { buildAbsences, isAbsent } from "../../../lib/woche.js";
import {
  urlaubRest, uebertragGueltig, belegteTageAusFakten, maPlanbar,
} from "../../verwaltung/logic.js";
import { absenzBezahlt } from "../../../lib/vertrag.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { abwesenheitsListe, heuteAbwesend, mitAuNachgereicht } from "../logic.js";

const MA = { id: "P-R04-QUER", name: "R04 Quermann", vertrag: "vollzeit_168" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ============================================================
//  T · CONCURRENCE
// ============================================================
describe("R04 · transversal — la concurrence sur le compteur", () => {
  it("① DEUX SESSIONS SUR LE MÊME COMPTEUR — aucune écriture n'est perdue", async () => {
    await verwaltungRepository.urlaubSpeichern(
      MA.id, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Ida");
    // Deux approbations lancées EN MÊME TEMPS, deux Anträge distincts. Le
    // motif lecture-modification-écriture serait mortel sans sérialisation :
    // le second relirait l'état d'AVANT le premier et l'écraserait.
    const [a, b] = await Promise.all([
      verwaltungRepository.urlaubVerbuchen({
        maId: MA.id, antragId: "Q-1", von: "2026-06-01", bis: "2026-06-02", akteur: "Ida" }),
      verwaltungRepository.urlaubVerbuchen({
        maId: MA.id, antragId: "Q-2", von: "2026-06-08", bis: "2026-06-09", akteur: "Ott" }),
    ]);
    expect(a.tage).toBe(2);
    expect(b.tage).toBe(2);
    const k = (await verwaltungRepository.uebersicht()).urlaubKonto[MA.id];
    expect(k.genommen, "2 + 2 : aucune des deux n'a écrasé l'autre").toBe(4);
    expect(Object.keys(k.gebuchteAntraege).sort()).toEqual(["Q-1", "Q-2"]);
    expect(urlaubRest(k, new Date("2026-06-10T09:00:00"))).toBe(20);
  });

  it("② UNE APPROBATION PENDANT UNE CORRECTION — la correction ne rend pas les jours décomptés", async () => {
    await verwaltungRepository.urlaubSpeichern(
      MA.id, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Ida");
    // La Verwaltung ouvre la fiche (elle y lit genommen 0) pendant que le
    // Teamleiter approuve un congé. Les deux gestes partent ensemble.
    const [, verbucht] = await Promise.all([
      verwaltungRepository.urlaubSpeichern(
        MA.id, { anspruch: 26, genommen: 0, uebertrag: 2, jahr: 2026 }, "Ida"),
      verwaltungRepository.urlaubVerbuchen({
        maId: MA.id, antragId: "Q-3", von: "2026-06-01", bis: "2026-06-05", akteur: "Ott" }),
    ]);
    expect(verbucht.tage).toBe(5);
    const k = (await verwaltungRepository.uebersicht()).urlaubKonto[MA.id];
    // Le REGISTRE des Anträge décomptés survit dans les deux ordres possibles :
    // c'est lui qui garantit que le storno rendra juste (JOSAN-P1-026).
    expect(Object.keys(k.gebuchteAntraege || {})).toContain("Q-3");
    expect(k.anspruch, "la correction manuelle n'est pas perdue non plus").toBe(26);
    expect(k.uebertrag).toBe(2);
    // Et si la saisie est passée EN DERNIER, elle a écrasé `genommen` avec le
    // chiffre lu à l'ouverture de la fiche — c'est le risque documenté du
    // formulaire, pas une perte silencieuse : le storno retrouve son entrée.
    const s = await verwaltungRepository.urlaubStornieren({ maId: MA.id, antragId: "Q-3", akteur: "Ott", grund: "Banc: geprüfte Löschung" });
    expect(s.tage, "les 5 jours se retrouvent, quel que soit l'ordre").toBe(5);
  });

  it("③ les deux gestes concurrents laissent CHACUN leur ligne au Verlauf", async () => {
    await verwaltungRepository.urlaubSpeichern(
      MA.id, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Ida");
    await Promise.all([
      verwaltungRepository.urlaubVerbuchen({
        maId: MA.id, antragId: "Q-4", von: "2026-06-01", bis: "2026-06-02", akteur: "Ida" }),
      verwaltungRepository.urlaubVerbuchen({
        maId: MA.id, antragId: "Q-5", von: "2026-06-08", bis: "2026-06-09", akteur: "Ott" }),
    ]);
    const lignes = (await verlaufListe("verwaltung")).filter((e) => e.aktion === "urlaub_verbucht");
    expect(lignes, "n°158 : deux écritures, deux traces").toHaveLength(2);
    expect(lignes.map((e) => e.details.antragId).sort()).toEqual(["Q-4", "Q-5"]);
  });
});

// ============================================================
//  T · INTÉGRITÉ ET CASCADES
// ============================================================
describe("R04 · transversal — intégrité : l'absence, sa Schicht, son report", () => {
  it("① le report et le Verfall restent cohérents avec le solde affiché, des deux côtés du 30.03", () => {
    const k = { anspruch: 24, genommen: 4, uebertrag: 6, jahr: 2026 };
    expect(uebertragGueltig(k, new Date("2026-02-01T09:00:00"))).toBe(true);
    expect(urlaubRest(k, new Date("2026-02-01T09:00:00"))).toBe(26);
    expect(uebertragGueltig(k, new Date("2026-04-01T09:00:00"))).toBe(false);
    expect(urlaubRest(k, new Date("2026-04-01T09:00:00")), "les 6 reportés sont morts, les 4 pris restent pris").toBe(20);
  });

  it("② une absence approuvée et sa Schicht planifiée ne peuvent pas coexister en silence", async () => {
    // Côté R04 : l'Urlaub est approuvé et décompté.
    await verwaltungRepository.urlaubSpeichern(
      MA.id, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Ida");
    await verwaltungRepository.urlaubVerbuchen({
      maId: MA.id, antragId: "Q-INT", von: "2026-06-01", bis: "2026-06-05", akteur: "Ida" });
    // Côté R08 : la Schicht planifiée déclenche une demande de LIBÉRATION —
    // le congé ne retire personne du plan tout seul (Wortlaut n°33).
    await verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: "Q-INT", maId: MA.id, maName: MA.name, von: "2026-06-01", bis: "2026-06-05",
      schichten: [{ baustelle: "B1", datum: "2026-06-02", bestaetigt: true }] });
    const f = (await verwaltungRepository.einsatzFreigaben()).find((x) => x.antragId === "Q-INT");
    expect(f.status, "tant que l'Einsatzleitung n'a pas tranché, le conflit est OUVERT").toBe("offen");
    expect(f.schichten).toHaveLength(1);
    // Et la décision se prend : la file ne reste pas ouverte pour l'éternité.
    await verwaltungRepository.einsatzFreigabeEntscheiden({
      antragId: "Q-INT", status: "freigegeben", akteur: "Einsatzleitung Ott" });
    const nach = (await verwaltungRepository.einsatzFreigaben()).find((x) => x.antragId === "Q-INT");
    expect(nach.status).toBe("freigegeben");
    expect(nach.entschiedenVon).toBe("Einsatzleitung Ott");
  });
});

// ============================================================
//  T · PANNE  ·  T · RÉPÉTITION
// ============================================================
describe("R04 · transversal — la panne et la répétition", () => {
  it("① PANNE — un storno sur un Antrag jamais décompté ne casse rien et ne rend rien de faux", async () => {
    // L'écran peut appeler le storno sans que le décompte ait eu lieu (hors
    // ligne au moment de l'approbation, ou congé posé sur un week-end).
    const s = await verwaltungRepository.urlaubStornieren({
      maId: MA.id, antragId: "Q-NIE", akteur: "Ida", grund: "Banc: geprüfte Löschung" });
    expect(s.tage).toBe(0);
    expect(s.konto).toEqual({});
  });

  it("② RÉPÉTITION — le même jour saisi deux fois ne compte qu'une (n°217), jusque dans le Nachweis", async () => {
    await verwaltungRepository.urlaubSpeichern(
      MA.id, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Ida");
    await verwaltungRepository.urlaubVerbuchen({
      maId: MA.id, antragId: "R-1", von: "2026-06-01", bis: "2026-06-03", akteur: "Ida" });
    const zweite = await verwaltungRepository.urlaubVerbuchen({
      maId: MA.id, antragId: "R-2", von: "2026-06-02", bis: "2026-06-04", akteur: "Ida" });
    expect(zweite.tage, "seul le 04 est neuf").toBe(1);
    expect(zweite.konto.genommen).toBe(4);
    // Côté Nachweis, la même vérité : quatre jours, pas six.
    const belegt = belegteTageAusFakten({ ma: MA, antraege: [
      { id: "R-1", name: MA.name, typ: "urlaub", status: "genehmigt", von: "2026-06-01", bis: "2026-06-03" },
      { id: "R-2", name: MA.name, typ: "urlaub", status: "genehmigt", von: "2026-06-02", bis: "2026-06-04" }] });
    expect(Object.keys(belegt)).toHaveLength(4);
    // Et le bandeau ne montre l'homme qu'UNE fois, même doublement absent.
    const l = abwesenheitsListe({ antraege: [
      { id: "R-1", name: MA.name, typ: "urlaub", status: "genehmigt", von: "2026-06-01", bis: "2026-06-03" },
      { id: "R-2", name: MA.name, typ: "urlaub", status: "genehmigt", von: "2026-06-02", bis: "2026-06-04" }],
    mitarbeiter: [MA], heute: "2026-06-02" });
    expect(heuteAbwesend(l)).toHaveLength(1);
  });

  it("③ RÉPÉTITION — deux dépôts d'AU sur la même liste : le fait acquis tient", () => {
    const liste = [{ id: "k", name: MA.name, typ: "krank", status: "genehmigt",
      von: "2026-06-01", bis: "2026-06-03" }];
    const un = mitAuNachgereicht(liste, "k", { fileId: "AU-A", akteur: "Büro", jetzt: "2026-06-05T08:00:00Z" });
    const zwei = mitAuNachgereicht(un, "k", { fileId: "AU-B", akteur: "Büro", jetzt: "2026-06-05T08:00:04Z" });
    expect(zwei[0].fileId).toBe("AU-A");
    expect(zwei[0].auNachgereicht.am).toBe("2026-06-05T08:00:00Z");
  });
});

// ============================================================
//  T · LES FRONTIÈRES NOMMÉES, PROUVÉES DES DEUX CÔTÉS
// ============================================================
describe("R04 · transversal — les cinq frontières, chacune des deux côtés", () => {
  it("R18 · LA NAISSANCE DES ANTRÄGE — l'Urlaub naît HORS repository, et R04 ne compte que le genehmigt", async () => {
    // CÔTÉ R18, MESURÉ : le seul dépôt d'Anträge de la maison
    // (`sonstigeAntraegeRepository`, state:sonstige_antraege) ne connaît PAS
    // l'Urlaub — sa porte le refuse par son propre motif. Les Urlaub/Krank
    // vivent dans `state:antraege`, « qui n'a pas de repository »
    // (src/legacy/App.jsx l.873) : ils naissent dans l'écran, par
    // `setAntraege`/`spiegelSchreiben`. La frontière R18↔R04 n'avait donc
    // AUCUNE porte testable en machine côté naissance.
    //
    // 05.09.2026 · S36, TROISIÈME OUVERTURE — CETTE PHRASE EST PÉRIMÉE, ET
    // C'EST LE BILAN DES CENT QUI L'A FAIT (5.4, point 7 : la garde du
    // chevauchement est une garde d'ÉCRAN, la garde définitive vit dans une
    // porte de repository). `state:antraege` a maintenant SA porte —
    // `abwesenheitTor` (modules/abwesenheit/repository.js) : elle relit l'état
    // des absences juste avant d'écrire, elle refuse ou suspend, et elle passe
    // la plume à `setAntraege`, qui reste l'unique écrivain. On la NOMME ici
    // pour que la carte cesse de mentir ; ce qu'elle tient est joué chez elle
    // (agenten-szenario-s36-die-tuer-liest-vor-dem-schreiben).
    await expect(sonstigeAntraegeRepository.antragStellen({
      id: "F-R18", typ: "urlaub", name: MA.name, mitarbeiterId: MA.id,
      von: "2026-06-01", bis: "2026-06-05", grund: "Sommerurlaub" }))
      .rejects.toThrow(/Art wählen/);
    // La porte de R18 accepte ce qui est SIEN, et le crée « eingereicht ».
    const neu = await sonstigeAntraegeRepository.antragStellen({
      id: "F-R18b", typ: "vorschuss", name: MA.name, mitarbeiterId: MA.id,
      betrag: 100, grund: "Vorschuss" });
    expect(neu.status, "une demande naît en attente, jamais approuvée d'office").toBe("beantragt");
    expect(neu.status).not.toBe("genehmigt");
    // Et le rejeu du MÊME dépôt (R18/A6) ne fait pas naître une seconde ligne.
    const wieder = await sonstigeAntraegeRepository.antragStellen({
      id: "F-R18b", typ: "vorschuss", name: MA.name, mitarbeiterId: MA.id,
      betrag: 100, grund: "Vorschuss" });
    expect(wieder.id).toBe(neu.id);
    expect((await sonstigeAntraegeRepository.uebersicht()).antraege
      .filter((a) => a.id === "F-R18b")).toHaveLength(1);

    // CÔTÉ R04 : quelle que soit sa naissance, un Antrag n'agit nulle part
    // tant qu'il n'est pas `genehmigt` — c'est CE contrat-là que R04 tient.
    const beantragt = { id: "F-R18c", name: MA.name, typ: "urlaub", status: "eingereicht",
      von: "2026-06-01", bis: "2026-06-05" };
    const liste = abwesenheitsListe({ antraege: [beantragt], mitarbeiter: [MA], heute: "2026-06-02" });
    expect(liste.urlaub).toHaveLength(0);
    expect(heuteAbwesend(liste)).toHaveLength(0);
    expect(abwesenheitsListe({ antraege: [{ ...beantragt, status: "genehmigt" }],
      mitarbeiter: [MA], heute: "2026-06-02" }).urlaub).toHaveLength(1);
  });

  it("R08 · LA PORTE DU PLANNING — l'absence approuvée par R04 ferme la porte, la demande non", () => {
    const genehmigt = { id: "F-R8", name: MA.name, typ: "urlaub", status: "genehmigt",
      von: "2026-06-01", bis: "2026-06-05" };
    const eingereicht = { ...genehmigt, id: "F-R8b", status: "eingereicht" };
    // CÔTÉ R04 : l'absence est dans la liste, active le 02.06.
    expect(abwesenheitsListe({ antraege: [genehmigt], mitarbeiter: [MA], heute: "2026-06-02" })
      .urlaub[0].status).toBe("aktiv");
    // CÔTÉ R08 : la porte du planning, par SA fonction.
    const abs = buildAbsences([genehmigt]);
    expect(isAbsent(abs, MA.name, new Date("2026-06-02T12:00:00")),
      "la porte du planning refuse un absent").toBeTruthy();
    expect(isAbsent(abs, MA.name, new Date("2026-06-09T12:00:00")),
      "hors période, la porte est ouverte").toBeFalsy();
    // Et une demande NON approuvée ne ferme aucune porte, des deux côtés.
    expect(isAbsent(buildAbsences([eingereicht]), MA.name, new Date("2026-06-02T12:00:00"))).toBeFalsy();
  });

  it("R08 · LA PORTE DIT AUSSI POURQUOI — Krank et Urlaub ne ferment pas la porte du même mot", () => {
    const krank = { id: "F-K", name: MA.name, typ: "krank", status: "genehmigt",
      von: "2026-06-02", bis: "2026-06-02" };
    const urlaub = { id: "F-U", name: MA.name, typ: "urlaub", status: "genehmigt",
      von: "2026-06-03", bis: "2026-06-03" };
    const abs = buildAbsences([krank, urlaub]);
    expect(isAbsent(abs, MA.name, new Date("2026-06-02T12:00:00"))).toBe("Krank");
    expect(isAbsent(abs, MA.name, new Date("2026-06-03T12:00:00"))).toBe("Abwesend");
  });

  it("R01 · CE QUE LA PAIE PAIE — R04 donne la catégorie du jour, R01 donne l'euro ou non", () => {
    const urlaub = { id: "F-R1", name: MA.name, typ: "urlaub", status: "genehmigt",
      von: "2026-06-01", bis: "2026-06-05" };
    const krank = { id: "F-R1b", name: MA.name, typ: "krank", status: "genehmigt", fileId: "AU-R1b" /* 27.10 R3.2 : avec AU */,
      von: "2026-06-03", bis: "2026-06-03" };
    // CÔTÉ R04 : la catégorie de chaque jour, une seule par jour.
    const belegt = belegteTageAusFakten({ ma: MA, antraege: [urlaub, krank] });
    expect(belegt["2026-06-02"]).toBe("Urlaub");
    expect(belegt["2026-06-03"]).toBe("Krank");
    // CÔTÉ R01 : la grille décide de l'argent, catégorie par catégorie et
    // contrat par contrat — et le Krank d'un non-Vollzeit reste DOCUMENTÉ,
    // seul l'euro ne suit pas (n°104).
    expect(absenzBezahlt(null, MA, "krank")).toBe(true);
    expect(absenzBezahlt(null, { vertrag: "teilzeit_80" }, "krank")).toBe(false);
    const belegtTeil = belegteTageAusFakten({
      ma: { id: "P-T", name: "R04 Teil", vertrag: "teilzeit_80" },
      antraege: [{ ...krank, name: "R04 Teil" }] });
    expect(belegtTeil["2026-06-03"], "non payé ≠ effacé").toBe("Krank");
  });

  it("R05 · LA CLÔTURE — le mois fermé est une question que R04 doit savoir poser", async () => {
    // CÔTÉ R05 : la porte de la clôture, par SA fonction.
    expect(await abschlussRepository.istGeschlossen("2026-06")).toBe(false);
    await abschlussRepository.schliessen({
      monat: "2026-06", schnappschuss: { quelle: "R04-test" }, akteur: "Chefin Josan",
      rolle: "chefin", schreibRechte: true });
    expect(await abschlussRepository.istGeschlossen("2026-06"),
      "R05 fige le mois — c'est SA vérité, R04 la LIT").toBe(true);
    // CÔTÉ R04 : le compteur d'Urlaub n'est PAS daté au mois — il est annuel.
    // La clôture d'un mois ne le fige donc pas, et ce n'est pas un défaut :
    // c'est la frontière elle-même. Ce qui appartient au mois (les heures, les
    // Nachweise) est gelé chez R05 ; le droit annuel vit ici.
    await verwaltungRepository.urlaubSpeichern(
      MA.id, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Ida");
    const v = await verwaltungRepository.urlaubVerbuchen({
      maId: MA.id, antragId: "F-R5", von: "2026-06-01", bis: "2026-06-05", akteur: "Ida" });
    expect(v.tage, "MESURÉ : le compte annuel bouge encore sur un mois clos").toBe(5);
    // La trace, elle, existe des deux côtés : R05 a sa ligne, R04 la sienne.
    const spur = await verlaufListe("verwaltung");
    expect(spur.some((e) => e.aktion === "urlaub_verbucht")).toBe(true);
  });

  it("R07 · LA PLANBARKEIT — R04 dit l'absence, R07 dit l'aptitude : deux refus distincts", () => {
    const typen = [{ id: "T1", name: "Prüfungsschein", pflicht: true }];
    const dok = [{ id: "D1", mitarbeiterId: MA.id, typId: "T1",
      ablaufAm: "2020-01-01", status: "geprueft", geprueftVon: "Ida" }];
    // CÔTÉ R07 : un document Pflicht périmé bloque, indépendamment de toute
    // absence — la personne est là, elle n'est simplement pas planifiable.
    const p = maPlanbar(dok, typen, [], new Date("2026-06-02T09:00:00"));
    expect(p.planbar, "document périmé : R07 refuse").toBe(false);
    // CÔTÉ R04 : elle n'est pas ABSENTE pour autant — la liste ne la connaît pas.
    const l = abwesenheitsListe({ antraege: [], mitarbeiter: [MA], heute: "2026-06-02" });
    expect(l.urlaub).toHaveLength(0);
    expect(l.krank).toHaveLength(0);
    expect(heuteAbwesend(l), "« pas planifiable » n'est pas « absent »").toHaveLength(0);
  });
});
