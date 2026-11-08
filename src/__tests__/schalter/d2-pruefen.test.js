// Bank SCHALTER D2 (K3-SCHALTER-D2, #36 6498385156) : le garde de ref et les
// octets je Boot, vorher (kv) / nachher (tables). Aucun réseau.
import { describe, it, expect } from "vitest";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { refZugelassen, bytesJeBoot, bytes, urteil } from "../../../scripts/schalter/d2-pruefen.mjs";

const STAGING = "sbiwnyrmfroabvnbjslj";
const ANDERE = "abcdefghijklmnopqrst";

describe("d2-pruefen · Garde", () => {
  it("Staging frei, jede andere Ref nur mit --nur-lesen-prod", () => {
    expect(refZugelassen(STAGING)).toBe(true);
    expect(refZugelassen(ANDERE)).toBe(false);
    expect(refZugelassen(ANDERE, ["--nur-lesen-prod"])).toBe(true);
    expect(refZugelassen(null)).toBe(false);
  });
  it("ohne --nur-lesen-prod endet das Skript mit Exit 2", () => {
    const r = spawnSync(process.execPath, ["scripts/schalter/d2-pruefen.mjs", "--ref", ANDERE], { encoding: "utf8", env: { PATH: process.env.PATH, SUPABASE_ANON_KEY: "x", KONTO_EMAIL: "x", KONTO_PASSWORT: "x" } });
    expect(r.status).toBe(2);
    expect(r.stderr).toMatch(/Ref nicht zugelassen/);   // la garde, pas l'env manquant (PRÜFER-9 H2)
  });
});

describe("d2-pruefen · Bytes je Boot", () => {
  // Une ligne de 1 000 fiches pleines contre leurs têtes : sous tables le boot tire les têtes seules.
  const fiche = (i) => ({ id: `d${i}`, typ: "ln", titel: `T${i}`, version: 1, inhalt: "x".repeat(3000) });
  const zeile = Array.from({ length: 1000 }, (_, i) => fiche(i));
  const koepfe = { liste: zeile.map(({ id, typ, titel, version }) => ({ id, typ, titel, version })), n: 1000, version: 7 };
  it("tables tirent nettement moins que kv", () => {
    const b = bytesJeBoot({ kvBytes: bytes(zeile), koepfeBytes: bytes(koepfe) });
    expect(b.vorher).toBeGreaterThan(3_000_000);
    expect(b.nachher).toBeLessThan(100_000);
    expect(b.faktor).toBeGreaterThan(30);
  });
  it("Urteil : grün mit Köpfen und lesbarer Fiche, Befund sonst", () => {
    expect(urteil({ modus: "tables", kvBytes: bytes(zeile), koepfe, fiche: { da: true } }).gruen).toBe(true);
    expect(urteil({ modus: "kv", kvBytes: bytes(zeile), koepfe: null, fiche: null }).gruen).toBe(false);
    expect(urteil({ modus: "tables", kvBytes: bytes(zeile), koepfe, fiche: { da: false } }).gruen).toBe(false);
    expect(urteil({ modus: "x", kvBytes: 0, koepfe, fiche: { da: true } }).modus).toBe("kv");
  });
});
