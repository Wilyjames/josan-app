// M2.audit-verwaltung · AV-11 — BANC .ROUGE. Faute : src/modules/bestaetigung/repository.js:528
// (bloeckeVerschieben) : `if (!verschoben && !ruf) return 0;` sort AVANT positionenNachziehen. L'appelant de
// prod (App.jsx:8568, bloeckeVerschieben(week.tag, bi+1)) ne passe pas de clé : quand aucune entrée conf2 ne
// bouge, les retours ouverts (state:warueck) restent sur l'ancien bloc et visent le clone.
// ATTENDU APRÈS CORRECTION : le retour suit le bloc (b2 → b3), avec ou sans clé.
// Ne joue que sur demande : VERW_ROUGE=1. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach } from "vitest";
import process from "node:process";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { bestaetigungRepository, CONF2_KEY, RUECK_KEY } from "../../modules/bestaetigung/repository.js";

const AN = process.env.VERW_ROUGE === "1";
const TAG = "21.09-27.09.26";
describe.skipIf(!AN)("AV-11 .rouge — un retour ouvert ne suit pas le bloc déplacé sans clé", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); setVerlaufAkteur(null); });
  it("témoin : avec une clé, le retour suit", async () => {
    await sSet(CONF2_KEY, {});
    await sSet(RUECK_KEY, [{ id: "wr-1", tag: TAG, name: "Erfunden A", umfang: "schicht", schichtKey: "b2:t1:p0", antwort: "bestaetigt", st: "offen" }]);
    await bestaetigungRepository.bloeckeVerschieben(TAG, 1, "ruf-erf");
    expect((await sGet(RUECK_KEY, []))[0].schichtKey).toBe("b3:t1:p0");
  });
  it("sans clé (appel de prod), le retour suit aussi", async () => {
    await sSet(CONF2_KEY, {});
    await sSet(RUECK_KEY, [{ id: "wr-1", tag: TAG, name: "Erfunden A", umfang: "schicht", schichtKey: "b2:t1:p0", antwort: "bestaetigt", st: "offen" }]);
    await bestaetigungRepository.bloeckeVerschieben(TAG, 1);
    expect((await sGet(RUECK_KEY, []))[0].schichtKey).toBe("b3:t1:p0");   // ROUGE aujourd'hui : b2:t1:p0
  });
});
