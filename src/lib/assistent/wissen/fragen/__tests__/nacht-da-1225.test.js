// A1 · 25.12.2026 — « Sind die Nachtschichtler schon alle da? » : die Meldungen « Vor Ort » dieser Nacht, nicht die Nachtstunden des Monats.
import { it, expect } from "vitest"; import { frag, id, text } from "./hilfe-neu-1224.js";
it.each(["Sind die Nachtschichtler schon alle da, ich seh nur drei", "ist die nachtschicht komplett da", "Wer ist heute Nacht eingestempelt?"])("%s", (q) => { const e = frag("einsatzleiter", q); expect(id(e)).toContain("plan-f22"); expect(text(e)).toContain("Nacht ab Mittwoch, 16.12.2026: 0 von 1 Schicht"); expect(text(e)).not.toContain("Max Muster"); });
it("ohne Nacht bleibt der ganze Tag", () => { const e = frag("einsatzleiter", "Wer hat heute noch nicht eingestempelt?"); expect(text(e)).toContain("1 von 2 Schichten"); });
