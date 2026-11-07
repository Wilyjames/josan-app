// ============================================================
//  LAUF 4 · D-IDEM ㉗ · PORTE `todoRepository.aufgabeErinnerungenSenden`
//  (fiche confiée par A, venue de K4)
//  GARDE : le registre des rappels partis, par tâche et par JOUR
//  (`src/modules/todo/repository.js:141-147`, écrit l.165), et la file
//  (l.228-234) qui sérialise deux appels simultanés.
//  LE GESTE : deux ouvertures de l'écran le même jour, ou deux appels lancés
//  ensemble (deux composants qui montent au même instant).
//
//  MESURÉ À LA POSE DE CE BANC (tête 39f14f7cc) : VERT. Le second envoi est
//  IGNORÉ (forme (a), tenue par la clef `aufgabeId` + jour). Aucun correctif
//  posé. Mutant : ne plus filtrer par le registre (l.146) → ② et ③ rougissent.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { koordinationRepository } from "../../modules/koordination/repository.js";
import { todoRepository } from "../../modules/todo/repository.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";
import { erinnerungsId } from "../../modules/todo/aufgabe.js";
import { monde, journal } from "./_didem-banc.js";

const PORTE = "todoRepository.aufgabeErinnerungenSenden";
const JETZT = new Date("2026-12-08T09:00:00.000Z");
const faellig = () => koordinationRepository.todoSpeichern({
  titel: "Stundenzettel KW49 prüfen", besitzerRolle: "lohn", quelle: "zugewiesen",
  zugewiesenVon: "teamleiter", deadline: "2026-12-07T10:00:00.000Z" });
const glocken = async (t) => (await notificationsRepository.list({ art: "dispo", drole: "lohn" }))
  .filter((n) => n.id === erinnerungsId(t.id));
const ARG = { drole: "teamleiter", now: JETZT };

describe(`LAUF 4 · D-IDEM ㉗ · ${PORTE} — deux ouvertures, un rappel`, () => {
  beforeEach(() => monde());

  it("① une ouverture sonne une fois", async () => {
    const t = await faellig();
    const r = await todoRepository.aufgabeErinnerungenSenden({ ...ARG });
    expect(r.neu).toBe(1);
    expect(await glocken(t)).toHaveLength(1);
  });

  it("② la seconde ouverture du même jour est IGNORÉE : neu = 0, une seule ligne au Verlauf", async () => {
    await faellig();
    await todoRepository.aufgabeErinnerungenSenden({ ...ARG });
    const deux = await todoRepository.aufgabeErinnerungenSenden({ ...ARG });
    expect(deux.neu, `${PORTE} : le second appel a renvoyé ${deux.neu} rappel(s)`).toBe(0);
    expect((await journal("koordination", "aufgabe_erinnert")).length).toBe(1);
  });

  it("③ deux appels SIMULTANÉS : un seul rappel, une seule ligne", async () => {
    const t = await faellig();
    const [a, b] = await Promise.all([
      todoRepository.aufgabeErinnerungenSenden({ ...ARG }),
      todoRepository.aufgabeErinnerungenSenden({ ...ARG })]);
    expect(a.neu + b.neu, `${PORTE} : ${a.neu + b.neu} rappels pour une tâche`).toBe(1);
    expect(await glocken(t)).toHaveLength(1);
    expect((await journal("koordination", "aufgabe_erinnert")).length).toBe(1);
  });

  it("④ RIEN DE LÉGITIME N'EST REFUSÉ : le lendemain, la relance repart", async () => {
    await faellig();
    await todoRepository.aufgabeErinnerungenSenden({ ...ARG });
    const r = await todoRepository.aufgabeErinnerungenSenden({ ...ARG, now: new Date("2026-12-09T09:00:00.000Z") });
    expect(r.neu).toBe(1);
  });
});
