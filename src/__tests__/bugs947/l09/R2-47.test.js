// ============================================================
//  BUGS-947 · L09 · R2-47 — LA GARDE « MOTIF OBLIGATOIRE » NE COUVRAIT
//  QU'UN SEUL DES TROIS CHEMINS DE `zeileEntfernt`.
//
//  Le registre des portes (gate-sweep.json) lisait la ligne
//  `if (r.zahl.entfernt && !sauberGrund) …` et comptait le contrôle
//  MISSING REASON comme VERT. Le banc le relevait FAIL
//  (BEWEIS-BANC-2026-12-10 l.6, « sans grund, l'écriture passe ») : la
//  condition ne regardait que le chemin où une réponse PART. Restaient deux
//  chemins muets —
//    · celui qui ne fait que DÉCALER (la Bestätigung d'un homme change de
//      rangée, donc de clé, sans qu'aucun motif ne soit exigé) ;
//    · et celui qui ne trouve rien à faire, qui rendait « ok ».
//
//  Mesure : une semaine où la rangée p1 porte une Bestätigung et p2 une
//  autre ; on efface p0 (rangée vide de réponses). Avant : `verschoben: 2`,
//  `state:conf2` réécrit, aucun refus. Après : `refus: "ohne_grund"` et le
//  magasin intact.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { bestaetigungRepository, CONF2_KEY } from "../../../modules/bestaetigung/repository.js";

const TAG = "03.08-09.08.26";
const WK = TAG + "_hans müller";

/** La rangée 0 est vide de réponses ; p1 et p2 en portent une. */
function semaine() {
  MEM[CONF2_KEY] = { [WK]: { ts: "2026-08-03T07:00:00.000Z", schichten: {
    "b0:t1:p1": { st: "bestaetigt", ts: "2026-08-03T07:00:00.000Z", quelle: "app" },
    "b0:t2:p2": { st: "abgelehnt", ts: "2026-08-03T07:10:00.000Z", quelle: "app", grund: "krank" },
  } } };
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
});

describe("R2-47 · le motif est exigé sur TOUS les chemins", () => {
  it("DÉFAUT · un simple décalage sans motif est refusé, et rien n'est écrit", async () => {
    semaine();
    const avant = JSON.stringify(MEM[CONF2_KEY]);
    const r = await bestaetigungRepository.zeileEntfernt(TAG, 0, 0);
    expect(r.refus).toBe("ohne_grund");
    expect(JSON.stringify(MEM[CONF2_KEY])).toBe(avant);
  });

  it("DÉFAUT · un motif fait de blancs ne vaut pas un motif", async () => {
    semaine();
    const r = await bestaetigungRepository.zeileEntfernt(TAG, 0, 0, "   ");
    expect(r.refus).toBe("ohne_grund");
  });

  it("DÉFAUT · le chemin « rien à faire » refuse aussi, au lieu de rendre ok", async () => {
    const r = await bestaetigungRepository.zeileEntfernt(TAG, 9, 9);
    expect(r.refus).toBe("ohne_grund");
  });

  it("SAIN · avec son motif, le décalage se fait", async () => {
    semaine();
    const r = await bestaetigungRepository.zeileEntfernt(TAG, 0, 0, "Zeile irrtümlich gesetzt");
    expect(r.refus).toBeUndefined();
    expect(r.verschoben).toBe(2);
    expect(Object.keys(MEM[CONF2_KEY][WK].schichten).sort()).toEqual(["b0:t1:p0", "b0:t2:p1"]);
  });

  it("SAIN · effacer une rangée qui porte une réponse reste refusé sans motif", async () => {
    semaine();
    const r = await bestaetigungRepository.zeileEntfernt(TAG, 0, 1);
    expect(r.refus).toBe("ohne_grund");
  });

  it("SAIN · avec son motif, la réponse de la rangée effacée part", async () => {
    semaine();
    const r = await bestaetigungRepository.zeileEntfernt(TAG, 0, 1, "M10 hat abgelehnt");
    expect(r.entfernt).toBe(1);
    expect(Object.keys(MEM[CONF2_KEY][WK].schichten)).toEqual(["b0:t2:p1"]);
  });

  it("SAIN · sans semaine, la porte rend toujours sa forme neutre", async () => {
    expect(await bestaetigungRepository.zeileEntfernt("", 0, 0)).toEqual({ verschoben: 0, entfernt: 0 });
  });
});
