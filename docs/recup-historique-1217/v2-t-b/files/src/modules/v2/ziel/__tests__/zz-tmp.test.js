import { it, expect } from "vitest";
import { normFunktion } from "../../../../lib/funktionen.js";
it("x", () => { expect(["300 SAS","250 BE","425","SI","SA","BAE","100 SiPo","400"].map(f => f + "=>" + normFunktion(f))).toEqual([]); });
