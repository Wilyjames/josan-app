// AUDIT-KOSTEN K16 — aufrechnungFreischalten (kraftstoff/repository.js:2265-2285) écrit au MA
// « Verrechnung mit dem Lohn freigeschaltet … darf jetzt mit dem Lohn verrechnet werden ».
// Or le seul lecteur du drapeau est `annehmen` (l.1255) : la dette se compense sur la PROCHAINE
// AVANCE carburant, jamais sur le salaire (la paie passe par lohnabzugVorschlagen/Bestaetigen).
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { kraftstoffRepository } from "../../modules/kraftstoff/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });

describe("K16 cloche Aufrechnung", () => {
  it("la cloche dit ce que fait le geste : compensation sur la prochaine avance, pas sur le Lohn", async () => {
    await kraftstoffRepository.aufrechnungFreischalten({ maId: "ma-test", an: true });
    const n = (await notificationsRepository.list({ art: "ma", id: "ma-test" })).find((x) => x.id === "ks-aufrechnung:ma-test");
    expect(n, "témoin : cloche partie").toBeTruthy();
    expect(`${n.titel} ${n.text}`, "ROUGE : la cloche annonce une retenue sur salaire").not.toMatch(/Lohn/);
  });
});
