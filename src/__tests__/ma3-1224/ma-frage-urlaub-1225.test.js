// Z0 25.12 — zwei Sätze, die der Zug 47 verloren hatte. Erfundene Welt.
import { expect, it } from "vitest"; import { maFrage, tageWorte } from "../../modules/assistent/voll1224/maFrage1225.js";
it("beide Tage des Urlaubs", () => { expect(tageWorte("will urlaub von elf januar bis fünfzehn, familie in polen")).toContain("11.1. bis 15.1."); expect(tageWorte("von elf januar bis fünfzehn uhr")).not.toContain("15.1."); expect(tageWorte("acht februar bis neunzehn februar")).toBe("8.2. bis 19.2."); });
it("« bei wem » fragt, es sagt nicht zu", () => { expect(maFrage("mitfahrn bei wem heute", { jetzt: new Date("2026-12-24T10:00:00Z"), welt: null }).satz).toBe("Mit wem fahre ich heute?"); });
