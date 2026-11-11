// ============================================================
//  REV-RECHTE-1111 · D3 (TRANCHÉ, délégation du 10.11) : « Module je Profil » —
//  bleibt ein Modul nach dem Speichern in einem anderen Modus als gewählt
//  (Schreib-Bereich mit einem anderen Modul geteilt, oder fest), sagt es ein
//  Satz unter der Vorschau. Vorher : nur die Rohzeile « schreiben.x bleibt — … »,
//  und das Feld sprang nach dem Speichern still auf « Lesen + Schreiben » zurück.
//  Nur Auskunft : die Zeilen an den Server bleiben dieselben.
// ============================================================
import { describe, it, expect, vi, beforeAll, beforeEach, afterAll } from "vitest";

vi.mock("react", async (orig) => (await import("../mod-rechte-1111/spiel.js")).reactSpiel(await orig()));
vi.mock("../../modules/gemeinsam/JosanWahl.jsx", async () => (await import("../mod-rechte-1111/spiel.js")).josanWahlSpiel());

const { default: ModuleJeProfil } = await import("../../modules/rechte/ModuleJeProfil.jsx");
const { DROLE_ZU_ROLLE } = await import("../../lib/rechteSpeicher.js");
const { modulListe, modusVon, modiFuer, rechteVonRolle, vorschauBerechnen } = await import("../../lib/rechteModule.js");
const { rendern, anker, text, neuesSpiel } = await import("../mod-rechte-1111/spiel.js");
const { welt, leeren } = await import("./welt.js");

let server, fall, props;
const spiel = () => rendern(ModuleJeProfil, props);

beforeAll(leeren); afterAll(leeren);
beforeEach(async () => {
  neuesSpiel();
  server = await welt();
  fall = null;
  for (const r of Object.keys(DROLE_ZU_ROLLE)) {
    if (r === "master" || fall) continue;
    const hat = rechteVonRolle(r);
    for (const m of modulListe()) {
      if (fall || modusVon(m.ansicht, hat) !== "beides" || !modiFuer(r, m).includes("lesen")) continue;
      const v = vorschauBerechnen(r, { [m.ansicht]: "lesen" }, hat);
      if (modusVon(m.ansicht, v.danach) === "beides") fall = { rolle: r, m };
    }
  }
  expect(fall, "ein Modul, das « Lesen » gewählt « Lesen + Schreiben » bleibt").toBeTruthy();
  props = { supabase: server.supabase, rolleStart: fall.rolle, toast: () => {} };
});

describe("REV-RECHTE-1111 · D3 der Satz « bleibt … »", () => {
  it("« Lesen » gewählt, Schreiben geteilt → Satz mit Modul, Ergebnis und Wahl", () => {
    expect(anker(spiel(), "module.bleibt." + fall.m.ansicht)).toBeUndefined();
    anker(spiel(), `module.${fall.m.ansicht}.${fall.rolle}`).props.onChange({ target: { value: "lesen" } });
    const satz = text(anker(spiel(), "module.bleibt." + fall.m.ansicht));
    expect(satz).toContain(`„${fall.m.label}“ bleibt „Lesen + Schreiben“ (gewählt: „Lesen“)`);
    expect(satz).toContain("geteilt");
  });
  it("eine Wahl, die genau so wirkt → kein Satz", () => {
    const anders = modulListe().find((m) => m.ansicht !== fall.m.ansicht && modusVon(m.ansicht, rechteVonRolle(fall.rolle)) === "kein" && modiFuer(fall.rolle, m).includes("lesen"));
    expect(anders).toBeTruthy();
    anker(spiel(), `module.${anders.ansicht}.${fall.rolle}`).props.onChange({ target: { value: "lesen" } });
    expect(anker(spiel(), "module.bleibt." + anders.ansicht)).toBeUndefined();
  });
});
