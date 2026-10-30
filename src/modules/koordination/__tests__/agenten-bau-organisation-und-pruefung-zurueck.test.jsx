// ============================================================
//  RONDE 6 · CONSTRUCTION — « LA SECONDE MOITIÉ DE LA DOCTRINE Q34 ».
//
//  DEUX POINTS DE L'AUDIT ENTSCHEIDUNGEN-OHNE-RUECKWEG-2026-09-04 :
//
//   ① l.168 / l.288 — Organisation « akzeptiert » : « IRRÉVERSIBLE — LE CODE
//     PROMET LE GESTE MANQUANT : `koordination/repository.js:225` lève
//     "Organisation bereits akzeptiert — erst zurückziehen" alors qu'AUCUN
//     `zurückziehen` n'existe. Doctrine `:219-223` (Q34) : "on REFUSE une
//     re-proposition… tant qu'elle n'est pas retirée explicitement" — LA
//     SECONDE MOITIÉ N'A JAMAIS ÉTÉ CONSTRUITE. »
//     Recommandation : `todoOrganisationZurueckziehen({id, wer, grund})`.
//
//   ② l.169 / l.285 — Aufgabe `geprueft` : « AUCUN retour pour le validateur —
//     les cinq gardes de TeamleiterBereich.jsx:272-286 excluent toutes
//     `geprueft` ; il ne reste que le 🗑 ». Et l'effet de bord : le porteur
//     pouvait la défaire « SANS QUE `geprueftVon`/`geprueftAm` SOIENT
//     EFFACÉS → le chip 🔎 prüfer continue d'affirmer une Endabnahme sur une
//     tâche redevenue `in_arbeit` ».
//     Recommandation : `todoPruefungAufheben({id, wer, grund})`.
//
//  Ce banc joue les portes sur le magasin en mémoire (MEM/DEMO), relit le
//  journal par `verlaufListe` et la cloche par `notificationsRepository.list`,
//  et rend le bloc d'écran par react-dom/server.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { koordinationRepository } from "../repository.js";
import { _kvBackend as notifKv, _resetDemo } from "../../notifications/repository.js";
import { darfOrganisationZuruecknehmen, darfPruefungAufheben } from "../logic.js";
import { OrganisationRuecknahme } from "../components/TeamleiterBereich.jsx";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  _resetDemo && _resetDemo();
  setVerlaufAkteur({ name: "Sabine", rolle: "teamleiter" });
});

const eintraege = async (aktion) =>
  (await verlaufListe("koordination")).filter((e) => e.aktion === aktion);

/** Une tâche déléguée par le Teamleiter au LNB, organisée puis acceptée. */
async function bisAkzeptiert() {
  const t = await koordinationRepository.todoSpeichern({
    // 30.10.2026 · QCM K23.9 — Termin Pflicht pour une tâche confiée ailleurs.
    titel: "Vier LN nacherfassen", quelle: "zugewiesen", deadline: "2026-09-22",
    besitzerRolle: "lnb", zugewiesenVon: "teamleiter", status: "zugewiesen",
  });
  await koordinationRepository.todoOrganisation({
    id: t.id, organisationDeadline: "2026-09-21", wer: "lnb" });
  await koordinationRepository.todoOrganisationAkzeptieren({ id: t.id });
  return t;
}

describe("KOORDINATION · R6 ① — l'organisation acceptée se retire", () => {
  it("MESURE DU TORT : le refus désignait une porte qui n'existait pas", async () => {
    const t = await bisAkzeptiert();
    // Le message que l'audit a relevé — il est toujours là, et c'est bien :
    // il refuse la re-proposition silencieuse (doctrine Q34, inchangée).
    await expect(koordinationRepository.todoOrganisation({
      id: t.id, organisationDeadline: "2026-09-28", wer: "lnb" }))
      .rejects.toThrow(/erst zurückziehen/);
    // … et désormais la porte qu'il désigne EXISTE.
    expect(typeof koordinationRepository.todoOrganisationZurueckziehen).toBe("function");
  });

  it("LA PORTE : le demandeur retire son acceptation, la re-proposition redevient possible", async () => {
    const t = await bisAkzeptiert();
    const neu = await koordinationRepository.todoOrganisationZurueckziehen({
      id: t.id, wer: "teamleiter", grund: "Frist war zu spät angesetzt" });
    expect(neu.organisationStatus).toBe("vorgeschlagen");
    expect(neu.organisationAkzeptiertAm,
      "le verrou d'acceptation tombe, sinon rien n'est retiré").toBe(null);
    // Le porteur peut de nouveau proposer — la doctrine Q34 est servie, pas contournée.
    const wieder = await koordinationRepository.todoOrganisation({
      id: t.id, organisationDeadline: "2026-09-28", wer: "lnb" });
    expect(wieder.organisationDeadline).toBe("2026-09-28");
  });

  it("LA TRACE : akteur, ancien → nouveau, et le MOTIF", async () => {
    const t = await bisAkzeptiert();
    await koordinationRepository.todoOrganisationZurueckziehen({
      id: t.id, wer: "teamleiter", grund: "Frist war zu spät angesetzt" });
    const [e] = await eintraege("aufgabe_organisation_zurueckgezogen");
    expect(e, "retirer une acceptation ne laisse aucune trace").toBeTruthy();
    // n°159 : la colonne « qui » porte la PERSONNE de la session, jamais un
    // nom de rôle — le rôle qui décide reste dans `details`.
    expect(e.akteur).toBe("Sabine");
    expect(e.details.zugewiesenVon).toBe("teamleiter");
    expect(e.ref).toBe(t.id);
    expect(e.vorher).toBe("akzeptiert");
    expect(e.nachher).toBe("vorgeschlagen");
    expect(e.grund).toBe("Frist war zu spät angesetzt");
  });

  it("LA CLOCHE : le porteur apprend que la promesse est reprise, avec le motif", async () => {
    const t = await bisAkzeptiert();
    await koordinationRepository.todoOrganisationZurueckziehen({
      id: t.id, wer: "teamleiter", grund: "Frist war zu spät angesetzt" });
    const liste = await notifKv.list({ art: "dispo", id: "lnb", drole: "lnb" });
    const glocke = liste.find((n) => n.typ === "aufgabe_organisation_zurueckgezogen");
    expect(glocke, "sans cloche, le porteur organise contre une Frist morte").toBeTruthy();
    expect(glocke.text).toContain("Frist war zu spät angesetzt");
  });

  it("LE REFUS DE RÔLE : le PORTEUR n'efface pas l'acceptation d'un autre", async () => {
    const t = await bisAkzeptiert();
    await expect(koordinationRepository.todoOrganisationZurueckziehen({
      id: t.id, wer: "lnb", grund: "passt mir nicht" }))
      .rejects.toThrow(/Berechtigung/);
    const uebersicht = await koordinationRepository.uebersicht();
    expect(uebersicht.todos.find((x) => x.id === t.id).organisationStatus,
      "l'acceptation tient — c'est tout le sens de Q34").toBe("akzeptiert");
  });

  it("LE MOTIF EST OBLIGATOIRE, et un état non accepté ne se retire pas", async () => {
    const t = await bisAkzeptiert();
    await expect(koordinationRepository.todoOrganisationZurueckziehen({
      id: t.id, wer: "teamleiter", grund: "  " })).rejects.toThrow(/Begründung/);
    const frisch = await koordinationRepository.todoSpeichern({
      titel: "ohne Organisation", quelle: "zugewiesen", deadline: "2026-09-22",
      besitzerRolle: "lnb", zugewiesenVon: "teamleiter" });
    await expect(koordinationRepository.todoOrganisationZurueckziehen({
      id: frisch.id, wer: "teamleiter", grund: "x" })).rejects.toThrow(/nicht akzeptiert/);
  });

  it("LA RÈGLE PURE : le décideur ou plus haut, jamais le porteur", () => {
    const t = { zugewiesenVon: "teamleiter", besitzerRolle: "lnb" };
    expect(darfOrganisationZuruecknehmen(t, "teamleiter")).toBe(true);
    expect(darfOrganisationZuruecknehmen(t, "chefin")).toBe(true);
    expect(darfOrganisationZuruecknehmen(t, "master")).toBe(true);
    expect(darfOrganisationZuruecknehmen(t, "lnb")).toBe(false);
    expect(darfOrganisationZuruecknehmen(t, "")).toBe(false);
  });
});

describe("KOORDINATION · R6 ② — la Prüfung se défait sans mentir sur son prüfer", () => {
  const geprueft = async () => {
    const t = await koordinationRepository.todoSpeichern({
      titel: "Endabnahme", quelle: "zugewiesen", deadline: "2026-09-22",
      besitzerRolle: "lnb", zugewiesenVon: "teamleiter" });
    await koordinationRepository.todoStatus({ id: t.id, status: "erledigt", wer: "lnb" });
    await koordinationRepository.todoStatus({ id: t.id, status: "geprueft", wer: "teamleiter" });
    return t;
  };

  // 27.10.2026 R3.3 Inhaber-Entscheid : geprüft/storniert/verworfen sont des
  // états FINAUX. Ce banc mesurait le tort (`todoStatus` reculait le statut
  // et laissait geprueftVon affirmer une Endabnahme disparue) comme un fait
  // établi ; il est retourné : la porte REFUSE maintenant, et le seul chemin
  // de sortie est le Wiederöffnen (motif, GF/Administrator) qui défait la
  // marque en la datant.
  it("TORT FERMÉ (27.10.2026, Inhaber-Entscheid) : `todoStatus` ne recule plus un statut geprüft", async () => {
    const t = await geprueft();
    await expect(koordinationRepository.todoStatus({
      id: t.id, status: "in_arbeit", wer: "lnb", rolle: "lnb" })).rejects.toThrow(/Abgeschlossene Aufgabe/);
    await expect(koordinationRepository.todoStatus({
      id: t.id, status: "in_arbeit", wer: "teamleiter", rolle: "teamleiter" })).rejects.toThrow(/Abgeschlossene Aufgabe/);
    await expect(koordinationRepository.todoStatus({
      id: t.id, status: "offen", wer: "chefin", rolle: "chefin" })).rejects.toThrow(/Grund/);
    const zurueck = await koordinationRepository.todoStatus({
      id: t.id, status: "offen", wer: "chefin", rolle: "chefin", grund: "Mängel nachträglich gefunden" });
    expect(zurueck.status).toBe("offen");
    expect(zurueck.geprueftVon, "la marque ne doit plus affirmer une Endabnahme disparue").toBe(null);
    expect(zurueck.pruefungVerlauf.at(-1).grund).toBe("Mängel nachträglich gefunden");
    expect(zurueck.statusVerlauf.at(-1).grund).toBe("Mängel nachträglich gefunden");
  });

  it("LA PORTE : le validateur défait sa validation, et la marque cesse d'affirmer", async () => {
    const t = await geprueft();
    const neu = await koordinationRepository.todoPruefungAufheben({
      id: t.id, wer: "teamleiter", grund: "Mängel nachträglich gefunden" });
    expect(neu.status).toBe("erledigt");
    expect(neu.geprueftVon, "l'écran ne doit plus affirmer une Endabnahme").toBe(null);
    expect(neu.geprueftAm).toBe(null);
    // … mais le FAIT reste daté : quelqu'un A validé ce jour-là.
    expect(neu.pruefungVerlauf.length).toBe(1);
    expect(neu.pruefungVerlauf[0].von).toBe("teamleiter");
    expect(neu.pruefungVerlauf[0].grund).toBe("Mängel nachträglich gefunden");
    // L'histoire locale du statut suit, comme pour tout autre changement.
    const letzte = neu.statusVerlauf[neu.statusVerlauf.length - 1];
    expect(letzte.von).toBe("geprueft");
    expect(letzte.nach).toBe("erledigt");
  });

  it("LA TRACE au journal universel : ancien → nouveau, akteur, motif", async () => {
    const t = await geprueft();
    await koordinationRepository.todoPruefungAufheben({
      id: t.id, wer: "teamleiter", grund: "Mängel nachträglich gefunden" });
    const [e] = await eintraege("aufgabe_pruefung_aufgehoben");
    expect(e).toBeTruthy();
    expect(e.vorher).toBe("geprueft");
    expect(e.nachher).toBe("erledigt");
    expect(e.grund).toBe("Mängel nachträglich gefunden");
    expect(e.details.geprueftVon).toBe("teamleiter");
  });

  it("LE REFUS : le porteur ne lève pas l'Endabnahme d'un autre, et le motif est obligatoire", async () => {
    const t = await geprueft();
    await expect(koordinationRepository.todoPruefungAufheben({
      id: t.id, wer: "lnb", grund: "fertig ist fertig" })).rejects.toThrow(/Berechtigung/);
    await expect(koordinationRepository.todoPruefungAufheben({
      id: t.id, wer: "teamleiter", grund: " " })).rejects.toThrow(/Begründung/);
    expect(darfPruefungAufheben({ geprueftVon: "teamleiter" }, "lnb")).toBe(false);
    expect(darfPruefungAufheben({ geprueftVon: "einsatzleiter" }, "einsatzleiter")).toBe(true);
  });

  it("une tâche qui n'est pas geprüft ne se dé-valide pas", async () => {
    const t = await koordinationRepository.todoSpeichern({
      titel: "offen", quelle: "zugewiesen", besitzerRolle: "lnb", zugewiesenVon: "teamleiter",
      deadline: "2026-09-22" });
    await expect(koordinationRepository.todoPruefungAufheben({
      id: t.id, wer: "teamleiter", grund: "x" })).rejects.toThrow(/nicht geprüft/);
  });
});

describe("KOORDINATION · R6 — le geste de retrait, rendu", () => {
  const todo = { id: "t1", zugewiesenVon: "teamleiter", besitzerRolle: "lnb",
    organisationStatus: "akzeptiert" };

  it("le décideur voit le geste", () => {
    const html = renderToStaticMarkup(
      <OrganisationRuecknahme todo={todo} akteur="teamleiter" onZurueck={() => {}} />);
    expect(html, "le décideur n'a aucun moyen de revenir").toContain("↺");
  });

  it("le porteur ne le voit pas — la doctrine Q34 reste servie à l'écran", () => {
    for (const akteur of ["lnb", "material", "mitarbeiter"]) {
      const html = renderToStaticMarkup(
        <OrganisationRuecknahme todo={todo} akteur={akteur} onZurueck={() => {}} />);
      expect(html, akteur + " voit un geste qui ne lui appartient pas").toBe("");
    }
  });
});
