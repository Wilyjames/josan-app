// AUDIT-1111 komm N2 (MINEURE) — le lien du push « /?notif=<id> » n'est pas encodé
// (push.js bauePushPayload, et son miroir supabase/functions/push-dispatch/index.ts:91/186).
// Les ids nés d'un nom de Baustelle (materialGeplantId, uebernommenBasis, …) gardent « + & # ».
// tieflinkLesen lit alors un autre id : la cloche s'ouvre, l'avis non.
// Attendu : l'id lu au retour du push est l'id envoyé. ROUGE sur la prod 32i @c15b37dde7.
import { describe, it, expect } from "vitest";
import { bauePushPayload } from "../push.js";
import { tieflinkLesen } from "../logic.js";
import { materialGeplantId } from "../ereignisse.js";

const rundreise = (id) => tieflinkLesen("https://app.erfunden.test" + bauePushPayload({ id, titel: "t" }).url);

describe("AUDIT komm N2 — push → ?notif= → le même id", () => {
  it("témoin : id simple", () => {
    expect(rundreise("abc-1").id).toBe("abc-1");
  });
  for (const bs of ["Gleis 3+4", "Hbf A&B", "Bf #2"]) {
    it("Baustelle « " + bs + " »", () => {
      const id = materialGeplantId(bs);
      expect(id).toBeTruthy();
      expect(rundreise(id) && rundreise(id).id).toBe(id);
    });
  }
});
