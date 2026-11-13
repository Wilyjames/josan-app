// ============================================================
//  M1.allumage (13.11.2026) — CONTRÔLE VISUEL avant allumage (règle du propriétaire 16:54Z, M4 …kacj).
//  Clés : ma:plan_nur_echter_storno=an (307, MA), komm:anfragen_nur_mit_recht=an (326, Teamleiter et QM),
//  postfach:domaenen=an (334 : chefin, lohn, material, einsatzleiter). Arbre = tête de prod 3bba51ba4b + bancs.
//  Matrice : 390 et 1440 px × clair et sombre ; AUS (relevé) puis EIN (jugé). Captures pleine page dans $BANK_TMP/sicht-37-bilder.
//  Jugé sous EIN, ABSOLU (pas « neuf ») : écran ouvert, thème demandé appliqué, aucun bouton natif, aucun texte collé au bord
//  d'une carte, focus visible, aucun débordement horizontal, élément de la clé présent, 0 sortie. Les défauts déjà là sous AUS
//  sont RELEVÉS (console « SICHT-AUS ») pour dire s'ils sont préexistants. On regarde AUSSI les captures (rapport : liste).
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const TMP = process.env.BANK_TMP || os.tmpdir();
const DIST = path.join(TMP, "sicht-37-dist");
const BILDER = path.join(TMP, "sicht-37-bilder");
const SKRIPT = path.join("src", "__tests__", "allumage-37-rendu", "rendu-37.mjs");
const SCHL = "ma:plan_nur_echter_storno=an,komm:anfragen_nur_mit_recht=an,postfach:domaenen=an";
const NR = ["307", "326", "326-qm", "334-chefin", "334-lohn", "334-material", "334-einsatzleiter"];
const MATRIX = [[390, false], [390, true], [1440, false], [1440, true]];
const lauf = (args) => {
  const aus = execFileSync(process.execPath, [SKRIPT, "--dist", DIST, "--bilder", BILDER, "--nur", NR.join(","), "--schluessel", SCHL, ...args],
    { env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k))), TZ: "Europe/Berlin" },
      encoding: "utf8", timeout: 1700000, maxBuffer: 1 << 26 });
  return JSON.parse(aus.split("\n").find((z) => z.startsWith("ERGEBNIS ")).slice("ERGEBNIS ".length));
};
const R = {};
beforeAll(() => {
  let erst = true;
  for (const [b, d] of MATRIX) {
    const opt = ["--breite", String(b), ...(d ? ["--dunkel"] : [])];
    R[`aus-${b}-${d}`] = lauf([...opt, ...(erst ? ["--neu-bauen"] : [])]); erst = false;
    R[`ein-${b}-${d}`] = lauf([...opt, "--ein"]);
  }
  try { fs.writeFileSync(path.join(TMP, "sicht-37-ergebnis.json"), JSON.stringify(R, null, 1)); } catch { /* rapport seul */ }
}, 7200000);

const finde = (r, nr) => (r.schirme || []).find((s) => s.nr === nr) || { nr, fehler: "absent du rapport" };
const maengel = (x) => ({ kahl: (x.mass && x.mass.kahl) || [], kleber: (x.mass && x.mass.kleber) || [], fokus: x.fokus || [],
  ueberlauf: x.breite && x.breite.scroll > x.breite.sicht ? [`${x.breite.scroll}>${x.breite.sicht}`] : [],
  zeichenKahl: (x.zeichenMass && x.zeichenMass.kahl) || [], zeichenKleber: (x.zeichenMass && x.zeichenMass.kleber) || [] });

for (const [b, d] of MATRIX) {
  describe(`${b} px · ${d ? "sombre" : "clair"} · EIN (3 clés)`, () => {
    for (const nr of NR) {
      it(`${nr} : ouvert, thème, rien de collé, aucun bouton natif, focus visible, aucun débordement, 0 sortie`, () => {
        const e = finde(R[`ein-${b}-${d}`], nr); const a = finde(R[`aus-${b}-${d}`], nr);
        console.log("SICHT-AUS", b, d ? "dunkel" : "hell", nr, JSON.stringify(maengel(a)));
        expect(e.fehler, `EIN ${nr}`).toBeUndefined();
        expect(e.wurzel, `racine ${nr}`).toBe(true);
        expect(e.thema, "thème").toBe(d ? "dark" : "light");
        expect(e.fremd, "sorties").toEqual([]);
        expect(maengel(e), `défauts vus sous EIN (${nr}, ${b}, ${d ? "sombre" : "clair"})`).toEqual({ kahl: [], kleber: [], fokus: [], ueberlauf: [], zeichenKahl: [], zeichenKleber: [] });
        if (/^334-/.test(nr)) expect(e.zeichen, "volet Postfach sous EIN").toBeGreaterThan(0);
      });
    }
  });
}
