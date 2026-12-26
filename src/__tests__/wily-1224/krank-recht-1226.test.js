// Z0 · 26.12.2026 — « Wie oft war … krank? » : wer die Krankmeldungen liest, bekommt die Zahl der Tage ; wer nicht, bekommt sie nicht. Erfundene Namen.
import { it, expect } from "vitest"; import { fragenStellen } from "../../lib/assistent/wissen/fragen/index.js";
const welt = { jetzt: new Date("2026-12-24T21:30:00Z"), leute: [{ id: "m1", name: "Enno Sandmark" }], stammdaten: { mitarbeiter: [{ id: "m1", name: "Enno Sandmark" }] }, antraege: [{ id: "a1", typ: "krank", maId: "m1", name: "Enno Sandmark", von: "2026-11-02", bis: "2026-11-04", status: "genehmigt" }] };
const lies = (drole) => { const r = fragenStellen("⇢koo-f7 #krankheit", { drole }, welt, { roh: "wie oft war denn der Enno Sandmark dieses Jahr krank" }); return JSON.stringify(r); };
it("die Geschäftsführung bekommt die Tage", () => { expect(lies("chefin")).toMatch(/pers-f32/); expect(lies("chefin")).not.toMatch(/sage ich nicht/); });
it.each(["fuhrpark", "statistiker", "einsatzleiter"])("%s nicht", (d) => { expect(lies(d)).not.toMatch(/pers-f32/); expect(lies(d)).not.toMatch(/3 (?:Krankheits)?[Tt]age/); });
