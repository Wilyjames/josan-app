// M10-B1 (04.12.2026) — circuit Plan (tables `schichten`, relevé D11).
// `v2kv.monday` est l'instant du lundi 00:00 de BERLIN (« …T22:00:00.000Z » la
// veille en UTC). Lu par `isoDay(revDate(…))`, il tombait au dimanche sous
// TZ=UTC : le lundi « du Beifahrer » reculait d'une semaine et toute ligne
// était déclarée `beifahrerAbweichend`. Le jour se lit en Berlin.
// Données inventées. Doit être vert sous TZ=UTC ET TZ=Europe/Berlin.
import { describe, it, expect } from "vitest";
import { zelleLesen } from "../notizenWochenwechsel.js";

const row = (monday) => ({ source_key: "plan:05.10-11.10.26:b0:t2", datum: "2026-10-07",
  notiz: JSON.stringify({ v2kv: { monday, z: null } }) });

describe("B1 · le lundi du Beifahrer se lit à Berlin", () => {
  it("heure d'été : minuit de Berlin = 22:00Z la veille", () => {
    const r = zelleLesen(row("2026-10-04T22:00:00.000Z"));
    expect(r.montagBeifahrer).toBe("2026-10-05");
    expect(r.beifahrerAbweichend).toBe(false);
  });
  it("heure d'hiver : minuit de Berlin = 23:00Z la veille", () => {
    const r = zelleLesen({ ...row("2026-11-29T23:00:00.000Z"), source_key: "plan:30.11-06.12.26:b0:t1", datum: "2026-12-01" });
    expect(r.montagBeifahrer).toBe("2026-11-30");
    expect(r.beifahrerAbweichend).toBe(false);
  });
  it("GARDE · un Beifahrer d'une autre semaine reste signalé", () => {
    const r = zelleLesen(row("2026-09-27T22:00:00.000Z"));
    expect(r.beifahrerAbweichend).toBe(true);
  });
});
