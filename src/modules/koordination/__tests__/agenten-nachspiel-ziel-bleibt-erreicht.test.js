// ============================================================
//  03.09.2026 — NACHSPIEL (rejeu) · « Un objectif ATTEINT redevient "offen"
//  quand on corrige son titre » (koordination/repository.js `zielSpeichern`).
//
//  POURQUOI CE BANC EXISTE. Le 02-03.09 le cas a été écarté à la LECTURE :
//  « `grep zielSpeichern` ne donne qu'un seul appelant produit, et son `form`
//  ne porte pas d'id ». le propriétaire n'accepte plus un verdict rendu à la lecture.
//  On ne compte donc pas les appelants : on ESSAIE de faire reculer le taux
//  d'atteinte, par toutes les portes que le produit offre au Teamleiter, sur un
//  magasin en mémoire — puis on relit `uebersicht`, la même porte que l'écran.
//
//  CE QUI EST MESURÉ : ce que le magasin porte après chaque geste, et ce que la
//  lecture d'ensemble en dit. Le dernier témoin nomme, sans détour, le seul
//  chemin par lequel l'état dénoncé SE PRODUIT — le repository appelé avec un
//  `id` — pour que le jour où un écran d'édition de Ziel naîtra, on sache
//  exactement quoi reprendre (le repli `uebernehmen` de `todoSpeichern`).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { koordinationRepository } from "../repository.js";

const zieleAus = async () => ((await koordinationRepository.uebersicht()).ziele || []);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

async function erreichtesZiel() {
  const z = await koordinationRepository.zielSpeichern({
    periode: "woche", datum: "2026-09-03", titel: "Null Pannen",
    beschreibung: "Woche 36", rolle: "einsatzleiter",
  });
  await koordinationRepository.zielStatus({ id: z.id, status: "erreicht", wer: "Teamleiter" });
  return z;
}

describe("NACHSPIEL koordination — on essaie de faire RECULER un objectif atteint", () => {
  it("le statut ATTEINT survit à tous les gestes que l'écran ZieleTab offre", async () => {
    const z = await erreichtesZiel();
    expect((await zieleAus()).find((x) => x.id === z.id).status).toBe("erreicht");

    // 1) le seul bouton de la liste : rejouer un statut (erreicht/verfehlt/offen)
    await koordinationRepository.zielStatus({ id: z.id, status: "erreicht", wer: "Teamleiter" });
    // 2) créer un AUTRE Ziel — le seul autre geste du panneau
    await koordinationRepository.zielSpeichern({
      periode: "woche", datum: "2026-09-10", titel: "Zweites Ziel", rolle: "lnb",
    });
    // 3) un bericht et un todo à côté : le magasin est partagé
    await koordinationRepository.todoSpeichern({ titel: "Aufgabe", besitzerRolle: "lnb" });

    const nach = (await zieleAus()).find((x) => x.id === z.id);
    expect(nach.status, "toujours ATTEINT après les gestes du produit").toBe("erreicht");
    expect(nach.rolle, "et son Abteilung n'a pas été effacée").toBe("einsatzleiter");
  });

  it("verfehlt → erreicht → verfehlt : le dernier geste humain gagne, rien ne dérive", async () => {
    const z = await erreichtesZiel();
    await koordinationRepository.zielStatus({ id: z.id, status: "verfehlt", wer: "GF" });
    expect((await zieleAus()).find((x) => x.id === z.id).status).toBe("verfehlt");
    await koordinationRepository.zielStatus({ id: z.id, status: "erreicht", wer: "GF" });
    const nach = (await zieleAus()).find((x) => x.id === z.id);
    expect(nach.status).toBe("erreicht");
    expect(nach.rolle).toBe("einsatzleiter");
  });

  // LE SEUL CHEMIN QUI PRODUIT L'ÉTAT DÉNONCÉ, nommé et fixé. `zielSpeichern`
  // est aujourd'hui une porte de CRÉATION : elle RE-DÉCLARE le Ziel tel qu'on le
  // lui donne (`status: z.status || "offen"`, `rolle: z.rolle || null`), sans le
  // repli `uebernehmen` que `todoSpeichern` possède. Aucun écran ne l'appelle
  // avec un `id` — c'est ce qui rend la chose inoffensive AUJOURD'HUI, pas la
  // forme du code. Si un écran d'édition de Ziel naît un jour, CE TÉMOIN
  // rougira : il faudra alors reprendre l'existant comme `todoSpeichern`, jamais
  // lever le garde-fou.
  // 03.09.2026 — CE QU'IL FALLAIT REPRENDRE EST REPRIS. `zielSpeichern` a
  // reçu le repli `uebernehmen` de `todoSpeichern` : ce que l'appelant ne
  // NOMME pas est conservé. Le test dit maintenant l'état RÉPARÉ.
  it("réparé — appelée AVEC un id, la porte corrige le titre et garde le jugement", async () => {
    const z = await erreichtesZiel();
    const neu = await koordinationRepository.zielSpeichern({
      id: z.id, periode: "woche", datum: "2026-09-03", titel: "Null Pannen (korrigiert)",
    });
    expect(neu.titel).toBe("Null Pannen (korrigiert)");
    expect(neu.status,
      "l'objectif ATTEINT le reste : corriger un titre n'est pas juger")
      .toBe("erreicht");
    expect(neu.rolle, "et l'Abteilung n'est pas re-déclarée à null").toBe("einsatzleiter");
  });

  it("n°158 — chaque geste laisse sa ligne : rien ne bouge en silence", async () => {
    const { verlaufListe } = await import("../../../lib/verlauf.js");
    const z = await erreichtesZiel();
    const aktionen = (await verlaufListe()).map((e) => e.aktion);
    expect(aktionen, "la pose de l'objectif est écrite").toContain("ziel_angelegt");
    expect(aktionen.some((a) => String(a).startsWith("ziel_status")),
      "le changement de statut aussi").toBe(true);
    expect(z.id).toBeTruthy();
  });
});
