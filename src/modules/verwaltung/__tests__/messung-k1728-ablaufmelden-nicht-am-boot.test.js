// ============================================================
//  03.09.2026 (soir) · MESURE K-1728 — LE DÉCLENCHEUR N'EST TOUJOURS PAS
//  AU BOOT.
//
//  DOCTRINE DU MESUREUR : ce banc ne répare rien. Il REJOUE, sur le magasin
//  en mémoire (MEM / setDemo), très exactement la séquence que le boot de
//  l'app exécute — `seedeDemoVerwaltung()`, l'appel que `App.jsx` fait dans
//  son effet de chargement démo (l. 646/1218) — et compte les cloches
//  d'échéance (`dok-ablauf:*`) qui existent APRÈS cette séquence, SANS que
//  personne n'ait monté `VerwaltungBereich` (le seul site qui appelle
//  `verwaltungRepository.dokumentAblaufMelden`, cf. son useEffect l. 1449).
//
//  `seedeDemoVerwaltung()` pose elle-même un document à J-15 (Dorian,
//  SiPO, warnungTage [30,7] — donc dans la fenêtre du palier 30) et un
//  document EXPIRÉ (Bertil, BÜP, −10 j) : deux échéances qui DEVRAIENT
//  sonner si l'alerte partait vraiment « avant expiration », sans dépendre
//  du regard de quiconque (promesse du Bloc 9, citée par le commentaire de
//  repository.js l. 923-928).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository, seedeDemoVerwaltung } from "../repository.js";
import { notificationsRepository } from "../../notifications/repository.js";

const VERW = { art: "dispo", drole: "verwaltung" };
const glocken = async () => (await notificationsRepository.list(VERW))
  .filter((m) => String(m.id || "").startsWith("dok-ablauf:"));

// Les mêmes Mitarbeiter que `seedeDemoVerwaltung` connaît par id (repository.js
// l. 1446-1452) — sans cette liste, `dokumentAblaufMelden` ne retrouverait même
// pas les noms, mais la boîte du magasin (`maDokumente`) resterait la même.
const MA = [
  { id: "enno-sandmark", name: "Enno Sandmark" },
  { id: "arvid-brachfeld", name: "Arvid Brachfeld" },
  { id: "linus-tannreich", name: "Linus Tannreich" },
  { id: "sverre-morgental", name: "Sverre Morgental" },
  { id: "joris-fernbach", name: "Joris Fernbach" },
];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("K-1728 — le boot seul (sans ouvrir la Verwaltung) n'émet aucune cloche d'échéance", () => {
  it("REJOUE le boot démo : seedeDemoVerwaltung() seule, PERSONNE ne monte VerwaltungBereich → 0 cloche, alors que deux échéances existent déjà dans le magasin", async () => {
    // Exactement l'appel du boot (App.jsx l. 646 / 1218) — rien d'autre.
    seedeDemoVerwaltung(new Date("2026-09-03T08:00:00"));

    // Preuve que les échéances sont bien LÀ, dans le magasin, prêtes à
    // alarmer — ce n'est pas un magasin vide qui expliquerait le silence.
    const geprueft = await (async () => {
      // On lit SANS émettre : `laeuftAbListe` est la fonction pure derrière
      // la porte — l'appeler ne pose aucune notification.
      const { laeuftAbListe } = await import("../logic.js");
      const { sGet } = await import("../../../lib/storage.js");
      const S = await sGet("state:verwaltung", {});
      return laeuftAbListe(S.maDokumente, S.dokumentTypen, MA, new Date("2026-09-03T08:00:00"));
    })();
    expect(geprueft.length, "le semis démo pose bien des échéances actives (J-15 et un expiré)").toBeGreaterThan(0);

    // LE FAIT MESURÉ : après le boot seul, le magasin des cloches est MUET.
    const avant = await glocken();
    expect(avant.length, "K-1728 vit : aucune cloche n'est partie au boot, alors que des échéances existent").toBe(0);

    // Contrôle : la porte du magasin FONCTIONNE — il suffit qu'un écran
    // l'appelle (ici on rejoue exactement ce que fait le useEffect de
    // VerwaltungBereich.jsx l. 1449-1457) pour que les cloches sonnent.
    const r = await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date("2026-09-03T08:00:00") });
    expect(r.gesendet, "la porte n'est pas cassée : ouvrir l'écran fait sonner les échéances existantes").toBeGreaterThan(0);
    const apres = await glocken();
    expect(apres.length).toBe(r.gesendet);
  });
});
