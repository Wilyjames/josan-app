// ============================================================
//  RONDE 6 · CONSTRUCTION — « LE POINT DE NOTE POSÉ À LA MAIN SE REPREND ».
//
//  CE QUI L'A FAIT NAÎTRE (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG-2026-09-04,
//  l.163) : « Point de note posé à la main · notation/repository.js:194,
//  déclenché par StellungnahmeBereich.jsx:331-334 objektivBuchen · −5 / −3 sur
//  la note d'un homme · retour : AUCUN — bewertungZuruecknehmen (:240) exige
//  un refId (:241) que objektivBuchen ne passe JAMAIS · verdict IRRÉVERSIBLE —
//  la porte existe et est inatteignable ». Et l.453, la recommandation :
//  « bewertungLoeschen({bewertungId, grund, akteur}) + ✕ par ligne ».
//
//  RÈGLE POSÉE PAR LE PROPRIÉTAIRE le 04.09.2026 : toute décision tranchée reste
//  RÉVISABLE par un rôle habilité, avec un MOTIF obligatoire, une ligne de
//  Verlauf avant/après (n°158 : akteur, vorher, nachher, grund) et le verrou
//  du mois clos qui refuse.
//
//  PAS DE CLOCHE ICI, ET C'EST VOULU : la note reste interne (Wortlaut 32 —
//  l'écran lui-même le redit, « nie für den Mitarbeiter »). Prévenir l'homme
//  du retrait d'un malus lui apprendrait qu'il en portait un. Il n'y a pas de
//  demandeur dans cette décision : la trace est le seul destinataire.
//
//  Ce banc ne lit AUCUNE source : il joue la porte sur le magasin en mémoire
//  (MEM/DEMO), puis relit par `verlaufListe` — le lecteur réel de l'écran
//  Verlauf. Le composant est rendu par react-dom/server.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { notationRepository } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { darfNoteKorrigieren, bewertungKorrekturFehler, bewertungMonat } from "../logic.js";
import { NotenPosten } from "../components/StellungnahmeBereich.jsx";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

const eintraege = async (aktion) =>
  (await verlaufListe("notation")).filter((e) => e.aktion === aktion);

/** Le −5 exactement comme `objektivBuchen` le pose : SANS refId — c'est la
 *  raison pour laquelle l'ancienne reprise ne pouvait pas l'atteindre. */
const poseHandpunkt = () => notationRepository.bewertungHinzufuegen({
  mitarbeiterId: "m1", quelle: "ln_verspaetet", delta: -5,
  notiz: "LN verspätet", erstelltVon: "Anna",
});

describe("NOTATION · R6 — le point posé à la main se reprend", () => {
  it("MESURE DU TORT : l'ancienne reprise n'atteint pas un point sans refId", async () => {
    await poseHandpunkt();
    const r = await notationRepository.bewertungZuruecknehmen({ mitarbeiterId: "m1", refId: null });
    expect(r.entfernt, "sans refId, l'ancienne porte ne retire rien").toBe(0);
    const uebersicht = await notationRepository.uebersicht();
    expect(uebersicht.bewertungEreignisse.length, "le malus est toujours là").toBe(1);
  });

  it("LA PORTE : un rôle habilité reprend le point, avec motif", async () => {
    const b = await poseHandpunkt();
    const r = await notationRepository.bewertungLoeschen({
      bewertungId: b.id, grund: "Falsch gebucht — LN war fristgerecht da",
      akteur: "Sabine", drole: "chefin",
    });
    expect(r.entfernt).toBe(1);
    const uebersicht = await notationRepository.uebersicht();
    expect(uebersicht.bewertungEreignisse.length, "le point est parti").toBe(0);
  });

  it("LA TRACE : une ligne de Verlauf avec akteur, vorher → nachher et le MOTIF", async () => {
    const b = await poseHandpunkt();
    await notationRepository.bewertungLoeschen({
      bewertungId: b.id, grund: "Falsch gebucht", akteur: "Sabine", drole: "chefin",
    });
    const [e] = await eintraege("bewertung_geloescht");
    expect(e, "reprendre un point de note ne laisse aucune trace").toBeTruthy();
    expect(e.domaene).toBe("notation");
    expect(e.akteur).toBe("Sabine");
    expect(e.ref).toBe(b.id);
    expect(e.grund).toBe("Falsch gebucht");
    // vorher/nachher = le TOTAL de points de cet homme — l'état qui change.
    expect(e.vorher).toBe("-5");
    expect(e.nachher).toBe("0");
    expect(e.details.mitarbeiterId).toBe("m1");
    expect(e.details.delta).toBe(-5);
  });

  it("LE REFUS DE RÔLE : un profil sans droit ne reprend rien, et le dit", async () => {
    const b = await poseHandpunkt();
    await expect(notationRepository.bewertungLoeschen({
      bewertungId: b.id, grund: "egal", akteur: "Kadir", drole: "material",
    })).rejects.toThrow(/Berechtigung/);
    const uebersicht = await notationRepository.uebersicht();
    expect(uebersicht.bewertungEreignisse.length, "rien n'a bougé").toBe(1);
    expect((await eintraege("bewertung_geloescht")).length, "un refus n'écrit pas").toBe(0);
  });

  it("LE MOTIF EST OBLIGATOIRE : sans lui, la porte refuse", async () => {
    const b = await poseHandpunkt();
    await expect(notationRepository.bewertungLoeschen({
      bewertungId: b.id, grund: "   ", akteur: "Sabine", drole: "chefin",
    })).rejects.toThrow(/Begründung/);
    expect((await notationRepository.uebersicht()).bewertungEreignisse.length).toBe(1);
  });

  it("LE VERROU DU MOIS CLOS refuse la correction d'un point daté d'un mois fermé", async () => {
    const b = await poseHandpunkt();
    const monat = bewertungMonat(b);
    expect(monat, "un point de note porte son mois").toMatch(/^\d{4}-\d{2}$/);
    await abschlussRepository.schliessen({ monat, akteur: "Sabine", rolle: "chefin" });
    expect(await abschlussRepository.istGeschlossen(monat)).toBe(true);
    await expect(notationRepository.bewertungLoeschen({
      bewertungId: b.id, grund: "Falsch gebucht", akteur: "Sabine", drole: "chefin",
    })).rejects.toThrow(/abgeschlossen/);
    expect((await notationRepository.uebersicht()).bewertungEreignisse.length,
      "un mois photographié ne se réécrit pas par la bande").toBe(1);
  });

  it("L'IDENTITÉ D'ABORD : un id qui ne désigne rien ne se corrige pas", async () => {
    await expect(notationRepository.bewertungLoeschen({
      bewertungId: "gibt-es-nicht", grund: "x", akteur: "Sabine", drole: "chefin",
    })).rejects.toThrow(/nicht gefunden/);
  });

  it("LA RÈGLE PURE : les quatre profils de la vue `notation`, pas un de plus", () => {
    for (const r of ["master", "chefin", "teamleiter", "einsatzleiter"])
      expect(darfNoteKorrigieren(r), r).toBe(true);
    for (const r of ["material", "lohn", "kraftstoff", "mitarbeiter", "", null])
      expect(darfNoteKorrigieren(r), String(r)).toBe(false);
    expect(bewertungKorrekturFehler({ bewertung: null, drole: "master", grund: "x" }))
      .toMatch(/nicht gefunden/);
  });
});

// ------------------------------------------------------------
//  L'ÉCRAN — le bouton est là pour le rôle habilité, absent pour les autres.
//  (audit l.453 : « + ✕ par ligne ».) Rendu par react-dom/server, sans DOM
//  ni base : c'est le composant RÉEL de l'écran, pas une copie de banc.
// ------------------------------------------------------------
describe("NOTATION · R6 — le geste de reprise, rendu", () => {
  const ereignisse = [{ id: "b1", quelle: "ln_verspaetet", delta: -5,
    notiz: "LN verspätet", createdAt: "2026-09-01T08:00:00.000Z" }];

  it("un rôle habilité voit l'entrée du bloc de correction", () => {
    const html = renderToStaticMarkup(
      <NotenPosten ereignisse={ereignisse} drole="chefin" onLoeschen={() => {}} />);
    expect(html, "le rôle habilité n'a aucun geste de correction").toContain("✎");
  });

  it("un rôle SANS droit ne voit rien du tout", () => {
    for (const drole of ["material", "lohn", "mitarbeiter", "kraftstoff"]) {
      const html = renderToStaticMarkup(
        <NotenPosten ereignisse={ereignisse} drole={drole} onLoeschen={() => {}} />);
      expect(html, drole + " voit un geste qui ne lui appartient pas").toBe("");
    }
  });

  it("sans aucun poste, le bloc ne s'affiche pas — un écran vide ne ment pas", () => {
    const html = renderToStaticMarkup(
      <NotenPosten ereignisse={[]} drole="master" onLoeschen={() => {}} />);
    expect(html).toBe("");
  });
});
