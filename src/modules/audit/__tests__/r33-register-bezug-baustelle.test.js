// ============================================================
//  R3.3 QM/Audit — eine im Register erfasste Abweichung „Bezug: Baustelle“
//  war für die Baustellen-Sicht unsichtbar.
//
//  Das Register bietet als Bezug „Baustelle“ an und füllt die Auswahl mit
//  den TITELN der Plan-Kästen (App.jsx: `{ id: titel, name: titel }`). Es
//  schrieb aber `ziel.art = "akte"` — zu einem Baustellentitel, nicht zu
//  einer Akte-Nummer. Die Mitarbeiter-Meldung, die Demo-Welt und die
//  Baustellen-Sicht (smart/verbunden.js, „Mängel & Maßnahmen“ mit
//  `nkFuerProbe({ ziel: { art: "baustelle", id: name } })`) sprechen alle
//  `art: "baustelle"`. Eine vom QM oder Teamleiter im Register erfasste
//  Abweichung fehlte dort — die Liste blieb leer, obwohl Daten da waren.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import {
  nichtkonformitaetenRepository as REGISTER, nkFuerProbe,
} from "../../../lib/audit/nichtkonformitaeten.js";

const SRC = readFileSync(new URL("../components/NkRegister.jsx", import.meta.url), "utf8");

/** Die Art, die das Register für den Bezug „Baustelle“ schreibt. */
function artFuerBaustelle() {
  const m = SRC.match(/\{\s*art:\s*"([a-z]+)",\s*wort:\s*"Baustelle"\s*\}/);
  return m ? m[1] : null;
}

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  setVerlaufAkteur({ name: "Gerda Muster", drole: "qm" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("R3.3 · Register — Bezug Baustelle spricht die Sprache der Baustellen-Sicht", () => {
  it("der Bezug „Baustelle“ schreibt art „baustelle“", () => {
    expect(artFuerBaustelle()).toBe("baustelle");
  });

  it("die Baustellen-Sicht findet die im Register erfasste Abweichung", async () => {
    const titel = "Musterstadt Hbf";
    // genau das, was ErfassenPanel an die Tür gibt
    const r = await REGISTER.erfassen({
      herkunft: "kontrolle", titel: "Absperrung fehlte",
      ziel: { art: artFuerBaustelle(), id: titel, bezeichnung: titel },
      jetzt: "2026-10-05T08:00:00.000Z",
    });
    expect(r.refus).toBeUndefined();
    const treffer = nkFuerProbe(await REGISTER.liste(), { ziel: { art: "baustelle", id: titel } });
    expect(treffer.map((n) => n.id)).toEqual([r.nichtkonformitaet.id]);
  });
});
