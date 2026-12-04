// ============================================================
//  11.11.2026 · AUDIT dispoteam · D1 — « gestern » am Montag nach der Zeitumstellung.
//
//  Der Sonntag der Sommerzeit hat 23 Stunden. « gestern » wurde als « jetzt − 24 h »
//  gerechnet : am Montag zwischen 00:00 und 00:59 fiel das auf den SAMSTAG — eine
//  Nachricht vom Sonntag hieß « 29.03. 18:30 », eine vom Samstag « gestern ».
//  D2 — « vor 60 Min. » : 59 min 40 s wurden zu 60 gerundet.
//  Verhalten, nicht Quelltext : die drei Zeitwörter des Moduls, in Europe/Berlin.
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import process from "node:process";
import { zeitLabel } from "../../modules/dispoteam/logic.js";
import { tagUndZeit, tagTrenner, mitTagen, anwesenheit } from "../../modules/dispoteam/modern.js";

// Le fuseau est fixé AU CHARGEMENT (M13, 04.12) : `J` du bloc D2 est calculé à la collecte, avant tout beforeAll ;
// fixé dans beforeAll, il naissait en fuseau machine (UTC en CI → « heute 12:00 » au lieu de « heute 11:00 »).
const TZ = process.env.TZ;
process.env.TZ = "Europe/Berlin";
afterAll(() => { process.env.TZ = TZ; });

// 2026 : Sommerzeit ab So. 29.03. 02:00 (→ 03:00), Winterzeit ab So. 25.10. 03:00 (→ 02:00).
const MONTAG_0030 = () => new Date(2026, 2, 30, 0, 30).getTime();
const SONNTAG_1830 = () => new Date(2026, 2, 29, 18, 30).getTime();
const SAMSTAG_2345 = () => new Date(2026, 2, 28, 23, 45).getTime();

describe("dispoteam D1 · « gestern » ist der Kalendertag davor, auch nach dem 23-Stunden-Sonntag", () => {
  it("die Uhr steht wirklich in Berlin (sonst misst der Banc nichts)", () => {
    expect(SONNTAG_1830() - new Date(2026, 2, 29, 0, 0).getTime()).toBe(17.5 * 3600000);   // 23-h-Tag
  });
  it("zeitLabel : Sonntag 18:30 heißt am Montag 00:30 « gestern 18:30 » ; der Samstag ist ein Datum", () => {
    expect(zeitLabel(SONNTAG_1830(), MONTAG_0030())).toBe("gestern 18:30");
    expect(zeitLabel(SAMSTAG_2345(), MONTAG_0030())).toBe("28.03. 23:45");
  });
  it("tagUndZeit (« zuletzt … ») : dieselbe Regel", () => {
    expect(tagUndZeit(SONNTAG_1830(), MONTAG_0030())).toBe("gestern 18:30");
    expect(tagUndZeit(SAMSTAG_2345(), MONTAG_0030())).toBe("28.03. 23:45");
    expect(anwesenheit({ online: false, zuletzt: SONNTAG_1830() }, MONTAG_0030()).text).toBe("zuletzt gestern 18:30");
  });
  it("tagTrenner / mitTagen : Sonntag = « Gestern », Samstag = « Sa., 28. März »", () => {
    expect(tagTrenner(SONNTAG_1830(), MONTAG_0030())).toBe("Gestern");
    expect(tagTrenner(SAMSTAG_2345(), MONTAG_0030())).toBe("Sa., 28. März");
    const f = mitTagen([{ id: "a", ts: new Date(SAMSTAG_2345()).toISOString() }, { id: "b", ts: new Date(SONNTAG_1830()).toISOString() }], MONTAG_0030());
    expect(f.map((x) => x.tag)).toEqual(["Sa., 28. März", "Gestern"]);
  });
  it("der 25-Stunden-Sonntag (Winterzeit) und ein gewöhnlicher Tag bleiben richtig ; Monats- und Jahreswechsel auch", () => {
    const mo = new Date(2026, 9, 26, 0, 30).getTime(), so = new Date(2026, 9, 25, 0, 10).getTime(), sa = new Date(2026, 9, 24, 23, 50).getTime();
    expect(zeitLabel(so, mo)).toBe("gestern 00:10");
    expect(zeitLabel(sa, mo)).toBe("24.10. 23:50");
    expect(tagTrenner(so, mo)).toBe("Gestern");
    expect(tagUndZeit(new Date(2026, 10, 30, 22, 0).getTime(), new Date(2026, 11, 1, 9, 0).getTime())).toBe("gestern 22:00");
    expect(tagTrenner(new Date(2026, 11, 31, 22, 0).getTime(), new Date(2027, 0, 1, 9, 0).getTime())).toBe("Gestern");
    expect(zeitLabel(new Date(2026, 10, 10, 8, 0).getTime(), new Date(2026, 10, 10, 12, 0).getTime())).toBe("heute 08:00");
  });
});

describe("dispoteam D2 · « vor n Min. » zählt volle Minuten, nie « vor 60 Min. »", () => {
  const J = new Date(2026, 10, 10, 12, 0, 0).getTime();
  it("59 min 40 s → « vor 59 Min. » ; 1 min 40 s → « vor 1 Min. » ; 59 s → « gerade eben »", () => {
    expect(zeitLabel(J - (59 * 60 + 40) * 1000, J)).toBe("vor 59 Min.");
    expect(zeitLabel(J - 100 * 1000, J)).toBe("vor 1 Min.");
    expect(zeitLabel(J - 59 * 1000, J)).toBe("gerade eben");
    expect(zeitLabel(J - 3600 * 1000, J)).toBe("heute 11:00");
  });
});
