// ============================================================
//  05.11.2026 · LAUF 4, Gate Sweep — LA MÊME PROPOSITION, DEUX FOIS, N'EST
//  PAS DEUX PROPOSITIONS.
//
//  Mesuré au banc (2026-11-26, koordinationRepository.todoOrganisation,
//  DOUBLE CLICK et IDEMPOTENCE en FAIL : « <meldungen> : 59 → 60 avis ») et
//  écrit dans la fiche de la porte (kontrollen.mjs, `doppel.zaehlt`) : le
//  second clic sur « Organisation vorschlagen », avec la MÊME Frist, sur une
//  organisation déjà « vorgeschlagen », réécrivait la tâche, ajoutait une
//  seconde ligne aufgabe_organisation_vorgeschlagen au Verlauf et une seconde
//  cloche au demandeur — la cloche n'a pas d'id, elle s'empile.
//
//  Même règle que `todoStatus` (05.11.2026, « le même statut, deux fois,
//  n'est pas deux étapes ») : rien de neuf, la tâche est rendue telle quelle.
//  Une AUTRE Frist reste une nouvelle proposition (le second onglet de la
//  fiche, `cas.zweite`, qui remplace la première).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { koordinationRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "Marek Wolf", rolle: "einsatzleiter" });
});

const aufgabe = () => koordinationRepository.todoSpeichern({
  besitzerRolle: "einsatzleiter", titel: "Keine kritische Schicht unbestätigt",
  quelle: "zugewiesen", zugewiesenVon: "teamleiter", deadline: "2026-12-01T00:00:00.000Z",
});
const vorschlaege = async (id) => (await verlaufListe("koordination"))
  .filter((e) => e.aktion === "aufgabe_organisation_vorgeschlagen" && e.ref === id);
const glocke = async () => (await notificationsRepository.list({ art: "dispo", drole: "teamleiter" }))
  .filter((n) => n.typ === "aufgabe_organisation");

describe("todoOrganisation · le second clic avec la même Frist", () => {
  it("n'écrit ni une seconde ligne de Verlauf ni une seconde cloche", async () => {
    const t = await aufgabe();
    const frist = "2026-11-30T00:00:00.000Z";
    const a = await koordinationRepository.todoOrganisation({ id: t.id, organisationDeadline: frist, wer: "einsatzleiter" });
    const b = await koordinationRepository.todoOrganisation({ id: t.id, organisationDeadline: frist, wer: "einsatzleiter" });
    expect(b.organisationStatus).toBe("vorgeschlagen");
    expect(b.updatedAt).toBe(a.updatedAt);
    expect(await vorschlaege(t.id)).toHaveLength(1);
    expect(await glocke()).toHaveLength(1);
  });

  it("une AUTRE Frist reste une nouvelle proposition, tracée et sonnée", async () => {
    const t = await aufgabe();
    await koordinationRepository.todoOrganisation({ id: t.id, organisationDeadline: "2026-11-30T00:00:00.000Z" });
    const b = await koordinationRepository.todoOrganisation({ id: t.id, organisationDeadline: "2026-12-02T00:00:00.000Z" });
    expect(b.organisationDeadline).toBe("2026-12-02T00:00:00.000Z");
    expect(await vorschlaege(t.id)).toHaveLength(2);
  });
});
