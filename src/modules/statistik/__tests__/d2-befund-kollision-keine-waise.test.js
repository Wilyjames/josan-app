// ============================================================
//  LOT D2 — UNE COLLISION SUR LE BEFUND NE LAISSE PAS D'AUFGABE ORPHELINE.
//
//  `befundRepository.aufgabeVerknuepfen` écrit la tâche par la porte de la
//  maison (`koordinationRepository.todoSpeichern`) AVANT d'écrire le Befund
//  (`sSet(BEFUND_KEY)`). Quand cette seconde écriture tombe sur une
//  collision de version, la tâche est déjà dans `state:koordination.todos`
//  et le Befund ne la nomme pas. Le rejeu — celui de `seriellesRepository`
//  (`mitWiederholung`, lib/storage.js), qui rejoue la méthode ENTIÈRE après
//  une collision — relit un Befund sans `aufgabeId` et en fabriquait une
//  SECONDE : la première restait orpheline chez son porteur.
//
//  LA RÈGLE : le lien porte une clé stable (`clientRequestId`, l'idiome de
//  `todoSpeichern`) ; le rejeu rend la tâche déjà née. Rien n'est retiré.
//  Après un « Trennen », un nouveau lien reste une NOUVELLE tâche.
//
//  Monde inventé ; aucune donnée personnelle.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const kollision = vi.hoisted(() => ({ einmal: null }));

vi.mock("../../../lib/storage.js", async (original) => {
  const m = await original();
  return {
    ...m,
    async sSet(key, ...rest) {
      if (kollision.einmal && key === kollision.einmal) {
        kollision.einmal = null;
        const k = new Error("Kollision (veraltet): " + key);
        k.kollision = true;
        throw k;
      }
      return m.sSet(key, ...rest);
    },
  };
});

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { befundRepository, BEFUND_KEY } = await import("../befunde.js");
const { koordinationRepository } = await import("../../koordination/repository.js");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  kollision.einmal = null;
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Statistiker", drole: "statistiker" });
});

const BEFUND = {
  baustelle: "BAU-SUED",
  titel: "Kran doppelt abgerechnet",
  besitzerRolle: "verwaltung",
  frist: "2026-12-10",
  nachweis: "Eine der beiden Rechnungen ist storniert.",
  betrag: 500,
  vorherWert: -1000,
  monat: "2026-11",
  belege: [{ art: "kostenposition", id: "KP-9" }],
};

const aufgabenZu = async (id) =>
  (await koordinationRepository.uebersicht()).todos.filter((x) => x.refId === id);

describe("D2 — collision sur le Befund, puis rejeu : une seule Aufgabe", () => {
  it("le rejeu après la collision rend la tâche déjà née et la lie", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND, "le propriétaire");
    kollision.einmal = BEFUND_KEY;
    const lie = await befundRepository.aufgabeVerknuepfen({ id: b.id, akteur: "le propriétaire" });
    const todos = await aufgabenZu(b.id);
    expect(todos).toHaveLength(1);
    expect(lie.aufgabeId).toBe(todos[0].id);
    expect(kollision.einmal).toBeNull();            // la collision a bien eu lieu
    // Un clic de plus ne change rien.
    await befundRepository.aufgabeVerknuepfen({ id: b.id, akteur: "le propriétaire" });
    expect(await aufgabenZu(b.id)).toHaveLength(1);
  });

  it("après un Trennen, un nouveau lien fait une nouvelle tâche ; l'ancienne reste", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND, "le propriétaire");
    const un = await befundRepository.aufgabeVerknuepfen({ id: b.id, akteur: "le propriétaire" });
    await befundRepository.aufgabeTrennen({ id: b.id, akteur: "le propriétaire",
      grund: "Gehört zur Lohnbuchhaltung." });
    kollision.einmal = BEFUND_KEY;
    const deux = await befundRepository.aufgabeVerknuepfen({ id: b.id, akteur: "le propriétaire" });
    expect(deux.aufgabeId).not.toBe(un.aufgabeId);
    const ids = (await aufgabenZu(b.id)).map((x) => x.id).sort();
    expect(ids).toEqual([un.aufgabeId, deux.aufgabeId].sort());
    expect(kollision.einmal).toBeNull();
  });
});
