// ============================================================
//  MESUREUR · 03.09.2026 (soir) · K-1727 (R21, cascade de suppression d'une
//  Baustelle).
//
//  CONSTAT (18 h 30, KONSTATE.jsonl) : « state:dateien_status n'est pas
//  cascadé : l'overlay de suivi d'un fichier supprimé survit (banc
//  agenten-axe-r21-a1-a8-a10 A10, cas nommé). A poser dans baustelleCascade
//  / dateienRepository comme pour les photos et l'index. »
//
//  LE CAS NOMMÉ existe déjà, tel quel, dans
//  agenten-axe-r21-a1-a8-a10-transversal-rechte-sprachen-kaskaden.test.js,
//  describe "A10 · orphelins et cascades" :
//
//      it("le statut de suivi d'un fichier disparu reste, lui aussi
//          (l'overlay n'est pas cascadé)", ... {
//        ...
//        // Constat, pas verdict : la clef de l'overlay est un dateiId, PAS
//        // une clef `tag|bi` — la cascade la laisse donc passer intacte...
//        expect(overlay["foto:foto-a"]).toBeTruthy();
//      });
//
//  Ce banc-là DOCUMENTE le fait comme acquis (assertion sur l'état actuel,
//  pas sur l'état voulu) — il appartient à un autre agent, hors propriété
//  du mesureur. CE banc-ci pose la même porte réelle mais affirme ce qui
//  DEVRAIT se passer (comme pour state:baustellenfotos, déjà cascadé
//  correctement deux tests plus haut dans le même fichier) : l'entrée de
//  suivi d'un fichier dont la Baustelle disparaît doit disparaître AVEC
//  lui, pas y survivre.
//
//  CAUSE LUE À LA SOURCE (lib/baustelleCascade.js) : la boucle
//  `for (const key of ["state:ln", ..., "state:dateien_status", ...])`
//  appelle `remapMap`, qui route TOUT par `remapPipeKey(k, plan)` — une
//  clef qui NE MATCHE PAS le motif `tag|bi(|...)` est renvoyée TELLE
//  QUELLE (remapPipeKey, branche `if (!m) return key;`). Or les clefs de
//  `state:dateien_status` sont de la forme `foto:<id>` / `tankbeleg:<id>` /
//  un dateiId brut (dateien/repository.js#statusSetzen, jamais indexé par
//  `tag|bi`) : la reconnaissance échoue TOUJOURS, et comme la VALEUR de
//  l'entrée ({status, ts, bearbeiter}) ne porte elle-même aucun nom de
//  chantier, `hatBaustellenFeld` ne la voit pas non plus. L'entrée
//  traverse la cascade intacte, quel que soit le fichier qu'elle suit.
//
//  PORTE RÉELLE, NON MOCKÉE : `baustellenLoeschplan` + `baustelleSidecarsLoeschen`
//  (lib/baustelleCascade.js), sur le magasin en mémoire (MEM/DEMO) — la
//  même porte que le banc frère, un scénario neuf.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { emptyBlock } from "../../../lib/woche.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../../../lib/baustelleCascade.js";
import { dateienRepository, BAUSTELLENFOTOS_KEY, DATEIEN_STATUS_KEY } from "../repository.js";

const TAG = "24.08-30.08.26";

function mkWeek() {
  const mk = (titel) => {
    const b = emptyBlock();
    b.titles[0] = titel;
    b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-1", status: "Erfolgreich" };
    return b;
  };
  return { tag: TAG, monday: "2026-08-24", blocks: [mk("P-K1727-CHANTIER"), mk("Chantier Voisin")] };
}

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("K-1727 · state:dateien_status ne suit pas la cascade de suppression d'une Baustelle", () => {
  it("le dossier photo du chantier supprimé disparaît (réparé) MAIS son statut de suivi survit — il ne devrait pas", async () => {
    const weeks = [mkWeek()];
    await sSet(BAUSTELLENFOTOS_KEY, { [`${TAG}|0`]: [{ id: "foto-k1727", fileId: "f-k1727", name: "Vue chantier" }] });
    await dateienRepository.statusSetzen("foto:foto-k1727", "bearbeitet", "Julia Frank");

    const plan = baustellenLoeschplan(weeks, { weekTag: TAG, bi: 0 });
    await baustelleSidecarsLoeschen(plan, { wer: "Sarah Kim", grund: "K-1727 · banc" });

    // Le dossier lui-même part bien — c'est la cascade §IV déjà réparée,
    // prise ici comme témoin que la porte fonctionne pour ce fichier.
    const fotos = await sGet(BAUSTELLENFOTOS_KEY, {});
    expect(fotos[`${TAG}|0`], "le Postfach du chantier supprimé est bien parti").toBeUndefined();

    // K-1727 : le suivi du MÊME fichier, lui, devrait partir avec lui —
    // « comme pour les photos et l'index » (le konstat, mot pour mot).
    const overlay = await sGet(DATEIEN_STATUS_KEY, {});
    expect(overlay["foto:foto-k1727"],
      "K-1727 vit : l'overlay de suivi d'un fichier supprimé survit à la cascade").toBeUndefined();
  });
});
