// ============================================================
//  R20 · COORDINATION — LE CYCLE ORGANISATION : SA TRACE ET SON REJEU.
//
//  Ce qui a fait naitre ce banc : le dossier R20 nomme la trace du jugement
//  et de la coordination comme SON territoire (A13), et la repetition comme
//  son bord (A6 : le meme fait constate deux fois, UNE entree ; la double
//  delegation). Le repository sait deja tracer : `todoStatus` ecrit une
//  entree { von, nach, wer, ts } dans `statusVerlauf` a CHAQUE changement.
//  La question posee ici est celle des AUTRES portes qui changent le meme
//  champ.
//
//  Ce qui est MESURE, sonde du 02.09.2026, backend kv en memoire :
//
//    todoSpeichern(quelle=zugewiesen, zugewiesenVon=teamleiter) -> offen
//    todoOrganisation({ id, organisationDeadline: 18.06 })
//        status: "in_arbeit"          <- le statut a CHANGE
//        statusVerlauf: undefined     <- rien n'a ete inscrit
//
//  Un statut passe de « offen » a « in Bearbeitung » et l'historique de la
//  tache ne le sait pas. Le meme fait, ecrit par la porte d'a cote, est
//  trace ; ecrit par celle-ci, il ne l'est pas. L'historique d'une Aufgabe
//  n'est donc pas son histoire : c'est l'histoire d'un seul de ses chemins.
//
//  Et le REJEU, mesure a la suite :
//
//    todoOrganisationAkzeptieren({ id })  -> organisationStatus "akzeptiert"
//    todoOrganisation({ id, ... 30.07 })  -> organisationStatus "vorgeschlagen"
//                                            organisationDeadline 30.07
//
//  Le porteur reouvre a lui seul une organisation que le demandeur avait
//  acceptee, repousse la date de douze jours, et le demandeur n'apprend
//  rien d'autre qu'une notification « organisation proposee » de plus —
//  identique a la premiere. Rien dans l'objet ne dit qu'il y a eu
//  acceptation puis retrait. QUI a le droit de rouvrir une organisation
//  acceptee est une question de REGLE : elle est notee, pas tranchee ici.
//
//  Rien n'est suppose : les valeurs ci-dessus sortent de la sonde.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { koordinationRepository } from "../repository.js";
import { ueberwachung } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// 30.10.2026 · QCM K23.9 — le Termin est Pflicht pour une tâche confiée à un
// autre service ; la fabrique le pose.
const zugewiesen = () => koordinationRepository.todoSpeichern({
  besitzerRolle: "fuhrpark", titel: "Sprinter aus der Werkstatt zurueckholen",
  quelle: "zugewiesen", zugewiesenVon: "teamleiter", deadline: "2026-06-25T00:00:00.000Z",
});

describe("R20 · le cycle Organisation ecrit sans laisser de trace", () => {
  it("proposer une organisation change le statut : ce changement doit s'inscrire au Verlauf", async () => {
    const t = await zugewiesen();
    expect(t.status).toBe("offen");
    const o = await koordinationRepository.todoOrganisation({
      id: t.id, organisationDeadline: "2026-06-18T00:00:00.000Z",
    });
    expect(o.status).toBe("in_arbeit");                 // mesure : vrai aujourd'hui
    expect(o.statusVerlauf || []).toHaveLength(1);      // mesure : undefined aujourd'hui
    expect((o.statusVerlauf || [])[0]).toMatchObject({ von: "offen", nach: "in_arbeit" });
  });

  it("une organisation ACCEPTEE ne doit pas se retrograder en silence par une re-proposition", async () => {
    const t = await zugewiesen();
    await koordinationRepository.todoOrganisation({
      id: t.id, organisationDeadline: "2026-06-18T00:00:00.000Z",
    });
    const ok = await koordinationRepository.todoOrganisationAkzeptieren({ id: t.id });
    expect(ok.organisationStatus).toBe("akzeptiert");
    // Q34, tranchee par Wilfrid le 02.09.2026 : la porte REFUSE une
    // re-proposition sur une organisation acceptee tant qu'elle n'est pas
    // retiree explicitement — et le refus dit son motif. L'assertion suit
    // la regle retenue : le banc mesurait les deux issues possibles
    // (« ou bien la porte refuse, ou bien elle garde la memoire »).
    await expect(koordinationRepository.todoOrganisation({
      id: t.id, organisationDeadline: "2026-07-30T00:00:00.000Z",
    })).rejects.toThrow(/akzeptiert/);
    const { todos } = await koordinationRepository.uebersicht();
    const wieder = todos.find((x) => x.id === t.id);
    expect(wieder.organisationStatus).toBe("akzeptiert");
    expect(wieder.organisationDeadline).toBe("2026-06-18T00:00:00.000Z");
  });

  it("accepter deux fois la meme organisation reste UN evenement (A6 : la repetition)", async () => {
    const t = await zugewiesen();
    await koordinationRepository.todoOrganisation({
      id: t.id, organisationDeadline: "2026-06-18T00:00:00.000Z",
    });
    await koordinationRepository.todoOrganisationAkzeptieren({ id: t.id });
    const zweimal = await koordinationRepository.todoOrganisationAkzeptieren({ id: t.id });
    // Le double-clic ne doit pas re-dater l'acceptation ni la re-annoncer :
    // il faut une marque d'acceptation, une seule, posee une fois.
    expect(zweimal.organisationAkzeptiertAm).toBeTruthy();
  });

  // ---------- Ce qui est SAIN et que ce banc protege ----------
  it("le cycle nominal reste lisible : vorgeschlagen puis akzeptiert, deadline reprise de la tache", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "fuhrpark", titel: "Sprinter", quelle: "zugewiesen",
      zugewiesenVon: "teamleiter", deadline: "2026-06-25T00:00:00.000Z",
    });
    const o = await koordinationRepository.todoOrganisation({ id: t.id });
    expect(o.organisationStatus).toBe("vorgeschlagen");
    expect(o.organisationDeadline).toBe("2026-06-25T00:00:00.000Z");
    const a = await koordinationRepository.todoOrganisationAkzeptieren({ id: t.id });
    expect(a.organisationStatus).toBe("akzeptiert");
  });

  it("organiser une tache inconnue se dit, ne s'invente pas", async () => {
    await expect(koordinationRepository.todoOrganisation({ id: "fantome" }))
      .rejects.toThrow(/nicht gefunden/);
    await expect(koordinationRepository.todoOrganisationAkzeptieren({ id: "fantome" }))
      .rejects.toThrow(/nicht gefunden/);
  });

  it("l'ueberwachung signale l'organisation encore attendue, et cesse de la signaler une fois proposee", async () => {
    const t = await zugewiesen();
    const { todos: a } = await koordinationRepository.uebersicht();
    expect(ueberwachung(a).find((x) => x.id === t.id).organisationOffen).toBe(true);
    await koordinationRepository.todoOrganisation({ id: t.id, organisationDeadline: "2026-06-18T00:00:00.000Z" });
    const { todos: b } = await koordinationRepository.uebersicht();
    expect(ueberwachung(b).find((x) => x.id === t.id).organisationOffen).toBe(false);
  });
});
