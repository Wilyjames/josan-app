// WILY ANTWORTET ZUERST (S2, 25.12.2026 ; Chef, 17:02) : keine der 151 Fragen des Alltags wird ein Auftrag oder ein geöffneter Schirm. Die Welt ist die der Bank (ma2-sprache-1224/_lauf.js).
import { beforeAll, expect, it, vi } from "vitest";
vi.mock("../../modules/assistent/handelnKonto.js", async (o) => ({ ...(await o()), kontoHandelnAn: () => true }));
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { KARTE, laden, lauf, welt } from "../ma2-sprache-1224/_lauf.js"; import { ALLE } from "../../../scripts/wily-tafel-1225/fragen-alltag.mjs"; import { schirmVonSelbst } from "../../lib/assistent/antwortZuerst1225.js";
schalterLeserSetzen(() => KARTE); beforeAll(laden);
it.each(["chefin", "teamleiter", "einsatzleiter"])("%s : jede Frage bekommt eine Antwort, kein Schirm öffnet sich von selbst", (drole) => {
  const W = welt(), auf = []; for (const s of ALLE) { const r = lauf(s, drole, W); if (r.art === "befehl" && (!r.ziel.includes("oeffnen") || schirmVonSelbst(s))) auf.push(`${s} : ${r.ziel.join(",")} ${r.text}`); } expect(auf).toEqual([]);
}, 90000);
