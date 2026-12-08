// ============================================================
//  AUDIT-FIX modB 08.12.2026 · B02 — POSTFACH-DOMÄNEN : « DIESE WOCHE » ÜBER
//  DEN JAHRESWECHSEL.
//  `dringlichkeit` verglich die ISO-WOCHENNUMMER und das KALENDERJAHR des
//  Tages. Di 29.12.2026 und Fr 01.01.2027 liegen in DERSELBEN ISO-Woche
//  (KW 53 / 2026) : die Frist am Freitag fiel trotzdem unter « Später ».
//  Umgekehrt hätte eine Frist in KW 53 des Vorjahres nie gezählt. Richtig :
//  ISO-Jahr + ISO-Woche (isoJahr, lib/dates.js).
//  ROT auf c7856fce90.
// ============================================================
import { describe, it, expect } from "vitest";
import { dringlichkeit, zuErledigen, eintrag } from "../../modules/postfachDomaenen/logik.js";

describe("B02 · diese Woche = dieselbe ISO-Woche, auch über Silvester", () => {
  const jetzt = new Date("2026-12-29T09:00:00Z");   // Di 29.12.2026, KW 53/2026
  it("Frist Fr 01.01.2027 (KW 53/2026) → diese_woche", () => {
    expect(dringlichkeit(eintrag({ stand: "neu", frist: "2027-01-01" }), jetzt)).toBe("diese_woche");
  });
  it("Frist Mo 04.01.2027 (KW 1/2027) → spaeter", () => {
    expect(dringlichkeit(eintrag({ stand: "neu", frist: "2027-01-04" }), jetzt)).toBe("spaeter");
  });
  it("Mitte des Jahres unverändert", () => {
    const j = new Date("2026-06-09T09:00:00Z");   // Di
    expect(dringlichkeit(eintrag({ stand: "neu", frist: "2026-06-12" }), j)).toBe("diese_woche");
    expect(dringlichkeit(eintrag({ stand: "neu", frist: "2026-06-15" }), j)).toBe("spaeter");
    expect(zuErledigen([eintrag({ id: "a", stand: "neu", frist: "2026-06-12" })], j).gruppen.diese_woche).toHaveLength(1);
  });
});
