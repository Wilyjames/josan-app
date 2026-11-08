// ============================================================
//  B-05 · K1E-16 (docs/INHABER-ENTSCHEIDE/K1-ENTSCHEIDE-2026-10-31.md,
//  Bauliste B-05) — DIE UP-REGEL GILT AB EINEM STICHTAG.
//
//  Die Regel aus QCM B3/W1I.5 (UP nur bei Vollzeit bezahlt, unbezahlte UP
//  nicht im AZK-Ist) gilt für Monate AB dem Stichtag. Davor rechnet jeder
//  Monat mit der alten Regel (UP für alle bezahlt, jede UP im AZK-Ist), auch
//  wenn er neu gerechnet wird. Der Stichtag ist eine Einstellung im
//  Lohn-Panel (`sd.upRegelAb`), Standard 01.11.2026.
//
//  ROT VORHER (ext/train-r363.4s @ 4e04d8064) : die Regel wirkte rückwirkend
//  auf September/Oktober, ein Stichtag existierte nicht.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import * as vertrag from "../../lib/vertrag.js";
import { absenzBezahlt } from "../../lib/vertrag.js";
import { kategorienLohn } from "../../lib/lohn.js";
import { nachweisMonat } from "../../modules/lohn/nachweis.js";
import { AKTION_LABEL } from "../../modules/verlauf/aktionen.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const lies = (p) => readFileSync(join(RACINE, p), "utf8");
const TZ = { id: "m1", name: "Anna Muster", vertrag: "teilzeit_80" };
const VZ = { id: "m1", name: "Anna Muster", vertrag: "vollzeit_168" };
const SD = (ma, extra = {}) => ({ mitarbeiter: [ma], loehne: { m1: { std: 20 } }, ...extra });
const UP = (datum) => [{ kuerzel: "UP", stunden: 8, datum }];
const nw = (ma, monat, extra = {}) => nachweisMonat({ monat, name: ma.name, sd: SD(ma, extra),
  kategorien: [{ kuerzel: "UP", stunden: 8, datum: `${monat}-05` }, { kuerzel: "Krank", stunden: 8, datum: `${monat}-06` }] });

describe("① Standard-Stichtag 01.11.2026", () => {
  it("der Stichtag ist eine Einstellung mit Standard 2026-11-01", () => {
    expect(vertrag.UP_REGEL_AB_STANDARD).toBe("2026-11-01");
    expect(vertrag.upRegelAb({})).toBe("2026-11-01");
    expect(vertrag.upRegelAb({ upRegelAb: "2027-01-01" })).toBe("2027-01-01");
    expect(vertrag.upRegelAb({ upRegelAb: "kaputt" }), "unlesbar = Standard").toBe("2026-11-01");
  });
  it("Oktober (vor dem Stichtag): Teilzeit-UP bezahlt wie bisher", () => {
    expect(absenzBezahlt({}, TZ, "up", "2026-10-05")).toBe(true);
    const kl = kategorienLohn(SD(TZ), TZ, UP("2026-10-05"));
    expect(kl.je.up.bezahlt).toBe(true);
    expect(kl.betrag).toBe(160);
  });
  it("November (ab dem Stichtag): Teilzeit-UP unbezahlt, Vollzeit bezahlt", () => {
    expect(absenzBezahlt({}, TZ, "up", "2026-11-02")).toBe(false);
    expect(absenzBezahlt({}, VZ, "up", "2026-11-02")).toBe(true);
    const kl = kategorienLohn(SD(TZ), TZ, UP("2026-11-02"));
    expect(kl.je.up.bezahlt).toBe(false);
    expect(kl.betrag).toBe(0);
  });
  it("AZK-Ist: Oktober zählt die UP (alt), November nicht (neu)", () => {
    expect(nw(TZ, "2026-10").azk.ist, "UP 8 + Krank 8").toBe(16);
    expect(nw(TZ, "2026-11").azk.ist, "nur Krank 8").toBe(8);
    expect(nw(VZ, "2026-11").azk.ist, "Vollzeit: UP bezahlt, gutgeschrieben").toBe(16);
  });
  it("ein Oktober, der im Dezember NEU gerechnet wird, bleibt alt", () => {
    // Die Uhr spielt keine Rolle: entscheidend ist der Monat der UP.
    const kl = kategorienLohn(SD(TZ), TZ, [...UP("2026-10-05"), ...UP("2026-11-02")]);
    expect(kl.stunden, "nur die Oktober-UP ist bezahlt").toBe(8);
    expect(kl.betrag).toBe(160);
  });
});

describe("② Ein geänderter Stichtag wirkt", () => {
  it("Stichtag 01.12.2026: November rechnet noch alt", () => {
    const extra = { upRegelAb: "2026-12-01" };
    expect(absenzBezahlt(SD(TZ, extra), TZ, "up", "2026-11-02")).toBe(true);
    expect(nw(TZ, "2026-11", extra).azk.ist).toBe(16);
    expect(absenzBezahlt(SD(TZ, extra), TZ, "up", "2026-12-01")).toBe(false);
    expect(nw(TZ, "2026-12", extra).azk.ist).toBe(8);
  });
  it("Stichtag 01.10.2026: Oktober rechnet schon neu", () => {
    const extra = { upRegelAb: "2026-10-01" };
    expect(absenzBezahlt(SD(TZ, extra), TZ, "up", "2026-10-05")).toBe(false);
    expect(nw(TZ, "2026-10", extra).azk.ist).toBe(8);
    expect(absenzBezahlt(SD(TZ, extra), TZ, "up", "2026-09-30")).toBe(true);
  });
  it("ein Stichtag mitten im Monat lässt diesen Monat ganz bei der alten Regel", () => {
    const extra = { upRegelAb: "2026-11-15" };
    expect(absenzBezahlt(SD(TZ, extra), TZ, "up", "2026-11-20")).toBe(true);
    expect(absenzBezahlt(SD(TZ, extra), TZ, "up", "2026-12-01")).toBe(false);
  });
  it("die Grille bleibt einstellbar: eine gesetzte Zelle gewinnt vor und nach dem Stichtag", () => {
    const sd = { absenzRegeln: { teilzeit_80: { up: false }, vollzeit_168: { up: false } } };
    expect(absenzBezahlt(sd, TZ, "up", "2026-10-05")).toBe(false);
    expect(absenzBezahlt(sd, VZ, "up", "2026-12-05")).toBe(false);
  });
  it("AZK-Ist vor dem Stichtag: auch eine per Grille unbezahlte UP zählt (alte Regel), ab dem Stichtag nicht", () => {
    const extra = { absenzRegeln: { teilzeit_80: { up: false } } };
    expect(nw(TZ, "2026-10", extra).azk.ist, "alt: jede UP im Ist").toBe(16);
    expect(nw(TZ, "2026-11", extra).azk.ist, "neu: unbezahlte UP nicht im Ist").toBe(8);
  });
  it("Krank und die anderen Kategorien hängen nicht am Stichtag", () => {
    expect(absenzBezahlt({}, TZ, "krank", "2026-10-05")).toBe(false);
    expect(absenzBezahlt({ upRegelAb: "2027-01-01" }, TZ, "krank", "2026-11-05")).toBe(false);
    expect(absenzBezahlt({}, TZ, "urlaub", "2026-11-05")).toBe(true);
  });
});

describe("③ Das Lohn-Panel trägt den Stichtag", () => {
  const LB = lies("src/modules/lohn/components/LohnBereich.jsx");
  const KOND = LB.slice(LB.indexOf("function KonditionenTab("), LB.indexOf("export default function LohnBereich"));
  it("ein Datumsfeld in Konditionen, das `sd.upRegelAb` liest und schreibt", () => {
    expect(KOND).toContain('data-testid="lohn-up-regel-ab"');
    expect(KOND).toContain('type="date"');
    expect(KOND).toContain("value={upRegelAb(sd)}");
    expect(KOND).toMatch(/neu\.upRegelAb = neuWert/);
  });
  it("die Änderung steht im Verlauf", () => {
    expect(KOND).toContain('journal("up_regel_ab_geaendert"');
    expect(AKTION_LABEL.up_regel_ab_geaendert).toBe("UP-Regel-Stichtag geändert");
  });
});
