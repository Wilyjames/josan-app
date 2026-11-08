// ============================================================
//  K1E-21 (Bauliste B-10, `K1-ENTSCHEIDE-2026-10-31.md` auf
//  `docs/inhaber-entscheide`) — COCKPIT-PDF NACH DOC1/DOC2.
//  Entscheidung (c): eine NEUE Fassung neben die alte legen, die alte bleibt
//  unverändert, eine Zeile in `docs/COCKPIT-TEST/STAND.md` sagt, welche neuer
//  ist.
//
//  ROT AUF DER BASIS `d199b2bca` (`docs/cockpit-test`): die neue PDF gibt es
//  dort nicht, `beschreibung.txt` trägt DOC1/DOC2 noch nicht, und die Zeile
//  in STAND.md fehlt.
//
//  Die neue PDF trägt in ihren Metadaten den SHA-256 der `beschreibung.txt`,
//  aus der sie erzeugt wurde (`pdf_aus_beschreibung.py`). Ändert jemand den
//  Text, ohne die PDF neu zu erzeugen, wird ② rot — genau die Drift, die die
//  alte PDF nach DOC1/DOC2 veralten ließ.
// ============================================================
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const ORDNER = new URL("../../docs/COCKPIT-TEST/", import.meta.url);
const NEU = new URL("Josan_Cockpit_Beschreibung_DE-2026-10-31.pdf", ORDNER);
const ALT = new URL("Josan_Cockpit_Beschreibung_DE.pdf", ORDNER);
const TEXT = new URL("beschreibung.txt", ORDNER);
const STAND = new URL("STAND.md", ORDNER);
const sha = (buf) => createHash("sha256").update(buf).digest("hex");

/** Die PDF des Inhabers vom 29.10.2026, wie sie auf `d199b2bca` liegt. */
const ALT_SHA = "2caf31e716478d4a637e18614284858077e5d451ebfed9cb9bfeeee7571ae76b";

describe("K1E-21 · die neue PDF-Fassung", () => {
  it("① sie liegt neben der alten, ist eine PDF und hat 32 Seiten wie die alte", () => {
    expect(existsSync(NEU)).toBe(true);
    const pdf = readFileSync(NEU);
    expect(pdf.subarray(0, 5).toString("latin1")).toBe("%PDF-");
    expect(pdf.toString("latin1")).toMatch(/\/Count 32\b/);
  });

  it("② sie ist aus der AKTUELLEN beschreibung.txt erzeugt (SHA-256 in den Metadaten)", () => {
    const pdf = readFileSync(NEU).toString("latin1");
    const m = pdf.match(/beschreibung\.txt sha256=([0-9a-f]{64})/);
    expect(m, "Fingerabdruck der Quelle fehlt in den Metadaten").toBeTruthy();
    expect(m[1]).toBe(sha(readFileSync(TEXT)));
  });

  it("③ der Text, aus dem sie entsteht, trägt DOC1 und DOC2", () => {
    const t = readFileSync(TEXT, "utf8");
    // DOC1 (K24.8, K25.6, KL.1) und DOC2 (K30.13), Wortlaute aus den GRÜN geprüften Zweigen.
    expect(t).toContain("Nur Deutsch");
    expect(t).not.toContain("Sechs Sprachen");
    expect(t).toContain("ein iOS-Projekt gibt es nicht");
    expect(t).toContain("Monatsbuch beim Abschluss");
    expect(t).toContain("Das Wort hat in der Anwendung drei Bedeutungen");
  });

  it("④ die alte PDF des Inhabers bleibt Byte für Byte unverändert", () => {
    expect(existsSync(ALT)).toBe(true);
    expect(sha(readFileSync(ALT))).toBe(ALT_SHA);
  });

  it("⑤ STAND.md sagt in einer Zeile, welche Fassung neuer ist", () => {
    const zeilen = readFileSync(STAND, "utf8").split(/\r?\n/)
      .filter((z) => z.includes("Josan_Cockpit_Beschreibung_DE-2026-10-31.pdf"));
    expect(zeilen.length).toBe(1);
    expect(zeilen[0]).toMatch(/NEUER als `Josan_Cockpit_Beschreibung_DE\.pdf`/);
    expect(zeilen[0]).toMatch(/^\| 2026-10-31 /);
  });
});
