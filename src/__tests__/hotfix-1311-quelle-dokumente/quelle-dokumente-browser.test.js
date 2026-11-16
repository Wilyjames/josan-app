// ============================================================
//  HOTFIX 13.11.2026 · « Quelle fehlt — Dokumente » — CONTRÔLE VISUEL (règle du propriétaire 16:54Z).
//  Lance rendu.mjs (même dossier) : build de prod local à adresses FACTICES, monde PGlite, la première lecture
//  de la VALEUR de state:dokumente tombe (500, non rejoué par postgrest-js ; toute la session) ; chez le MA, la porte des têtes tombe d'abord une fois (repli du catalogue, nav37b d6au). Matrice : Mitarbeiter (Plan) 390 clair + sombre ; Dispo (master) 390 clair.
//  Jugé : la chute a bien eu lieu ; MA → AUCUNE bande « Quelle fehlt » ni « Eingeschränkte Sicht » ;
//  Dispo → « Quelle fehlt » avec « Dokumente » (une vraie panne reste dite) ; thème, débordement, 0 sortie.
//  ROUGE attendu sur 1e9ec7af02 (MA : bande ambre), VERT sur la tête du hotfix. Captures : $BANK_TMP/quelle-dok-bilder.
//  Navigateur : nav37 / nav37b seuls (règle M1), garde @6dfaaf9adb dans l'arbre, env -u des VITE_SUPABASE_*.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const TMP = process.env.BANK_TMP || os.tmpdir();
const DIST = path.join(TMP, "quelle-dok-dist");
const BILDER = path.join(TMP, "quelle-dok-bilder");
const SKRIPT = path.join("src", "__tests__", "hotfix-1311-quelle-dokumente", "rendu.mjs");
const MATRIX = [["mitarbeiter", false], ["mitarbeiter", true], ["master", false]];
const lauf = (args) => {
  const aus = execFileSync(process.execPath, [SKRIPT, "--dist", DIST, "--bilder", BILDER, "--breite", "390", ...args],
    { env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k))), TZ: "Europe/Berlin" },
      encoding: "utf8", timeout: 1700000, maxBuffer: 1 << 26 });
  return JSON.parse(aus.split("\n").find((z) => z.startsWith("ERGEBNIS ")).slice("ERGEBNIS ".length));
};
const R = {};
beforeAll(() => {
  let erst = true;
  for (const [d, dunkel] of MATRIX) { R[`${d}-${dunkel}`] = lauf(["--drole", d, ...(dunkel ? ["--dunkel"] : []), ...(erst ? ["--neu-bauen"] : [])]); erst = false; }
  try { fs.writeFileSync(path.join(TMP, "quelle-dok-ergebnis.json"), JSON.stringify(R, null, 1)); } catch { /* rapport seul */ }
}, 7200000);

for (const [d, dunkel] of MATRIX) {
  describe(`${d} · 390 px · ${dunkel ? "sombre" : "clair"}`, () => {
    it(d === "mitarbeiter" ? "Plan : la lecture de state:dokumente est tombée, et AUCUNE bande n'en parle" : "Dispo : la même chute reste dite « Quelle fehlt — Dokumente »", () => {
      const r = R[`${d}-${dunkel}`];
      console.log("QUELLE-DOK", d, dunkel ? "dunkel" : "hell", JSON.stringify({ tuerFall: r.tuerFall, gefallen: r.gefallen, band: r.band, dok: (r.dokAnfragen || []).length, thema: r.thema }));
      if (d === "mitarbeiter") expect(r.tuerFall, "la porte des têtes est tombée une fois (le MA passe au repli)").toHaveLength(1);
      expect(r.fehler, "rendu").toBeUndefined();
      expect(r.wurzel, "écran ouvert").toBe(true);
      expect(r.gefallen.length, "la chute injectée a eu lieu").toBeGreaterThan(0);
      expect(r.thema, "thème").toBe(dunkel ? "dark" : "light");
      expect(r.fremd, "sorties").toEqual([]);
      expect(r.breiteMass.scroll, "débordement horizontal").toBeLessThanOrEqual(r.breiteMass.sicht);
      const band = (r.band || []).join(" | ");
      if (d === "mitarbeiter") {
        expect(band, "bande ambre").not.toMatch(/Quelle fehlt/);
        expect(band, "bande grise").not.toMatch(/Eingeschränkte Sicht/);
      } else {
        expect(band).toMatch(/Quelle fehlt/);
        expect(band).toMatch(/Dokumente/);
      }
    });
  });
}
