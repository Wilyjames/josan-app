// R3.3 · LN anfordern — die Glocke des Sakra las « (2026-11-04 → 2026-11-06) » :
//  das ISO des Speichers, nicht das Datum, das Menschen lesen.
import { it, expect, beforeEach } from "vitest";
import { setDemo, MEM } from "../../../lib/storage.js";
import { _resetDemo, notificationsRepository } from "../../notifications/repository.js";
import { lnAnfrageRepository } from "../anfrageRepository.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); });
const warte = () => new Promise((r) => setTimeout(r, 60));

it("Zeitraum in der Glocke als TT.MM.JJJJ", async () => {
  await lnAnfrageRepository.anfordern({
    key: "02.11-08.11.26|1|2", tag: "02.11-08.11.26", bi: 1, titel: "P-LN Box", anr: "A1",
    von: "2026-11-04", bis: "2026-11-06", wer: "TL Tanja",
    empfaenger: [{ id: "m21", name: "M21 Sakra" }],
  });
  await warte();
  const [n] = ((await notificationsRepository.meldungenVomTyp(["ln_angefordert"])) || []).filter((x) => x.an === "ma:m21");
  expect(n.text).toContain("(04.11.2026 → 06.11.2026)");
  expect(n.text).not.toMatch(/2026-11-0/);
});
