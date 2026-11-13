// AUDIT2-1113 · A2-gestes-02 (MAJEUR) — banc ROUGE sur ee18deeb2c.
// Geste : GF/Dispo, Lage/Kompass : « aufschieben bis D » → « wieder öffnen »
// → « aufschieben bis D » (même date) → « wieder öffnen ».
// La 2e vertagung crée une 2e ligne au MÊME lfd ; le 2e retrait trouve la
// 1re ligne (déjà retirée) et la rend sans rien écrire : le fait reste caché.
// Vert quand le 2e « wieder öffnen » rouvre vraiment le fait.
import { it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../../lib/storage.js";
import { koordinationRepository, KOORD_KEY } from "../../../modules/koordination/repository.js";
import { aufschubFuer } from "../../../lib/kompass.js";

beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); });

it("A2-gestes-02 · le second « wieder öffnen » rouvre le fait", async () => {
  const a = { id: "fakt-1", bis: "2026-11-20", grund: "später", wer: "GF" };
  const v1 = await koordinationRepository.entscheidungVertagen(a);
  await koordinationRepository.entscheidungAufschubZuruecknehmen({ lfd: v1.lfd, grund: "Irrtum", wer: "GF" });
  const v2 = await koordinationRepository.entscheidungVertagen({ ...a, grund: "doch später" });
  const r = await koordinationRepository.entscheidungAufschubZuruecknehmen({ lfd: v2.lfd, grund: "wieder Irrtum", wer: "GF" });
  expect(r.zurueckGrund).toBe("wieder Irrtum");
  const S = await sGet(KOORD_KEY, null);
  const k = aufschubFuer({ id: "fakt-1" }, S.entscheidungAufschuebe, "2026-11-13");
  expect(k.vertagt).toBe(null);
});
