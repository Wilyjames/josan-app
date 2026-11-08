// ============================================================================
//  r3638 · K1-BAU-LNRUECK (01.11.2026) — die Archiv-Tür scheitert nicht mehr
//  still. Befund Deploy (Staging 01:35Z) : « An den Sakra senden » (lnb) →
//  rpc/dokument_version_archivieren → 403 42501 « permission denied for table
//  dokumente_versionen » ; die UI meldete nichts.
//  Server : Migration 20261101568000 (Banc ln-rueckgabe-datei-pglite (d)).
//  Client : eine Tür, die WIRFT, wird eine benannte Spur im Verlauf des
//  Dokuments (ablage.js#vorgaengerAuslagern → archivFehlerSpur) ; die
//  Antworten der Tür (gehalten, kollision, schalter_aus) bleiben Antworten.
// ============================================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import * as A from "../../lib/dokument/versionenArchiv.js";
import { AKTION_LABEL } from "../../modules/verlauf/aktionen.js";

const ALT = { id: "k-v1", wurzel: "k", version: 1 };
const PROD = "permission denied for table dokumente_versionen";

describe("r3638 · Archiv-Fehler sichtbar", () => {
  it("eine werfende Tür (42501) wird eine Spur mit dem Fehlertext", async () => {
    const r = await A.versionArchivieren("state:dokumente", "k-v1", 7, { rpc: async () => { throw new Error(PROD); } });
    expect(r).toMatchObject({ ok: false, grund: "porte" });
    expect(typeof A.archivFehlerSpur).toBe("function");
    expect(A.archivFehlerSpur(r, ALT)).toEqual({ wurzel: "k", version: 1, fehler: PROD });
  });
  it("Antworten der Tür sind keine Fehler : ok, gehalten, kollision, schalter_aus → nichts", () => {
    expect(typeof A.archivFehlerSpur).toBe("function");
    for (const r of [{ ok: true }, { ok: false, grund: "gehalten" }, { ok: false, grund: "kollision" }, { ok: false, grund: "schalter_aus" }, null])
      expect(A.archivFehlerSpur(r, ALT), JSON.stringify(r)).toBe(null);
  });
  it("ablage.js schreibt die Spur, und der Verlauf hat ein Wort dafür", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/lib/dokument/ablage.js"), "utf8");
    expect(src).toMatch(/archivFehlerSpur\(r, alt\); if \(fehler\) dokumentSpur\("ausgangsdokument_version_archiv_fehler", alt, fehler\)/);
    const labels = AKTION_LABEL || {};
    expect(labels.ausgangsdokument_version_archiv_fehler).toMatch(/nicht archiviert/);
  });
});
