// ============================================================
//  PR-gf-c-05 (M2.p-gf-c, 11.11.2026) — ROUGE VOULU.
//  Koordination › Aufgabe › Unteraufgaben / Anhänge : l'écran envoie la LISTE
//  ENTIÈRE telle qu'il la tient. Deux coches coup sur coup (avant la relecture),
//  deux onglets, ou Geschäftsführung et Teamleiter sur la même tâche : le second
//  envoi part du même instantané et défait le premier, sans erreur.
//
//  Cause : src/modules/koordination/components/TeamleiterBereich.jsx:795-796
//  (`unterSpeichern((t.unteraufgaben || []).map(...))`), :879 (ajout), :894
//  (`dateien: [...(t.dateien || []), {…}]`) ; la porte remplace la liste :
//  src/modules/koordination/repository.js:299 (unteraufgaben) et :369 (dateien).
//  `aufgabeTeil` (schirmRegeln.js:16) a réduit l'envoi au CHAMP, pas à l'ÉLÉMENT.
//  À verdir : un geste par élément, appliqué dans la file sur la tâche relue
//  (p. ex. `todoSpeichern({ id, unteraufgabe: { id, erledigt } })`,
//  `todoSpeichern({ id, dateiDazu: {...} })`), ou une fonction `(alt) => neu`
//  comme `projekteRepository.aendern`.
//  Ce banc joue exactement les deux envois de l'écran (même `aufgabeTeil`).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { koordinationRepository } from "../../modules/koordination/repository.js";
import { aufgabeTeil } from "../../modules/koordination/schirmRegeln.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "GF (erfunden)", rolle: "chefin" }); });

describe("PR-gf-c-05 · deux gestes sur la même tâche ne se défont pas", () => {
  it("deux coches parties du même écran : les deux restent cochées", async () => {
    const t = await koordinationRepository.todoSpeichern({ besitzerRolle: "fuhrpark", titel: "Sprinter (erfunden)",
      unteraufgaben: [{ titel: "A" }, { titel: "B" }] });
    const [a, b] = t.unteraufgaben;
    const kreuz = (id) => aufgabeTeil(t, { unteraufgaben: t.unteraufgaben.map((x) => (x.id === id ? { ...x, erledigt: !x.erledigt } : x)) });
    await koordinationRepository.todoSpeichern(kreuz(a.id));   // onglet 1 (ou 1er clic)
    const nach = await koordinationRepository.todoSpeichern(kreuz(b.id));   // onglet 2 (ou 2e clic avant relecture)
    expect(nach.unteraufgaben.map((u) => !!u.erledigt)).toEqual([true, true]);
  });
  it("deux pièces jointes ajoutées depuis le même écran : les deux restent", async () => {
    const t = await koordinationRepository.todoSpeichern({ besitzerRolle: "fuhrpark", titel: "Mappe (erfunden)" });
    const dazu = (d) => aufgabeTeil(t, { dateien: [...(t.dateien || []), d] });
    await koordinationRepository.todoSpeichern(dazu({ dateiId: "f1", name: "a.pdf" }));
    const nach = await koordinationRepository.todoSpeichern(dazu({ dateiId: "f2", name: "b.pdf" }));
    expect((nach.dateien || []).map((d) => d.dateiId).sort()).toEqual(["f1", "f2"]);
  });
});
