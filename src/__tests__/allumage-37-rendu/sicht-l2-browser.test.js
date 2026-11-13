// ============================================================
//  M1.allumage (13.11.2026, programme complet …eq1n) — CONTRÔLE VISUEL des clés L2/L3 qui ont déjà un écran dans rendu-37.
//  Clés (défaut) : verwaltung:kosten_archiviert (303), material:stueck_familien (318), kraftstoff:ma_nachtraeglich (314),
//  ma:arbeitsunfall + arbeitsunfall:foto_nur_verbandbuch (313, 313-verbandbuch, 324), verlauf:archiv_tabelle (310), plansperre (321).
//  Autre lot : SICHT_NR="nr,nr" et SICHT_SCHL="k=v,k=v" (même forme que --nur / --schluessel) ; SICHT_WELT=1 = monde --welt-cles
//  (ex. l.9 : SICHT_WELT=1 SICHT_NR=B9-brett SICHT_SCHL=anschlaege:nur_besetzte_rollen=an). Arbre = tête de prod + bancs.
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
const DIST = path.join(TMP, "sicht-l2-dist");
const BILDER = path.join(TMP, "sicht-l2-bilder");
const SKRIPT = path.join("src", "__tests__", "allumage-37-rendu", "rendu-37.mjs");
const SCHL = process.env.SICHT_SCHL || "verwaltung:kosten_archiviert=an,material:stueck_familien=an,kraftstoff:ma_nachtraeglich=ein,ma:arbeitsunfall=an,arbeitsunfall:foto_nur_verbandbuch=an,verlauf:archiv_tabelle=an,plan.sperre_serveur=ein,plansperre.je_funktion=ein";
const NR = process.env.SICHT_NR ? process.env.SICHT_NR.split(",").map((x) => x.trim()).filter(Boolean) : ["303", "318", "314", "313", "313-verbandbuch", "324", "310", "321"];
// élément de la clé : true = présent sous EIN, false = disparu sous EIN (lu dans SCHIRME de rendu-37.mjs ; 318, 310 : pas d élément propre).
const ZEICHEN = { "303": true, "313": true, "313-verbandbuch": true, "314": true, "324": true, "321": false, "K15-leitstand": true, "K15-ma": true };
const MATRIX = [[390, false], [390, true], [1440, false], [1440, true]];
const lauf = (args) => {
  const aus = execFileSync(process.execPath, [SKRIPT, "--dist", DIST, "--bilder", BILDER, "--nur", NR.join(","), "--schluessel", SCHL, ...(process.env.SICHT_WELT === "1" ? ["--welt-cles"] : []), ...args],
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
  try { fs.writeFileSync(path.join(TMP, "sicht-l2-ergebnis.json"), JSON.stringify(R, null, 1)); } catch { /* rapport seul */ }
}, 7200000);

const finde = (r, nr) => (r.schirme || []).find((s) => s.nr === nr) || { nr, fehler: "absent du rapport" };
const maengel = (x) => ({ kahl: (x.mass && x.mass.kahl) || [], kleber: (x.mass && x.mass.kleber) || [], fokus: x.fokus || [],
  ueberlauf: x.breite && x.breite.scroll > x.breite.sicht ? [`${x.breite.scroll}>${x.breite.sicht}`] : [],
  zeichenKahl: (x.zeichenMass && x.zeichenMass.kahl) || [], zeichenKleber: (x.zeichenMass && x.zeichenMass.kleber) || [] });

for (const [b, d] of MATRIX) {
  describe(`${b} px · ${d ? "sombre" : "clair"} · EIN (lot de clés)`, () => {
    for (const nr of NR) {
      it(`${nr} : ouvert, thème, rien de collé, aucun bouton natif, focus visible, aucun débordement, 0 sortie`, () => {
        const e = finde(R[`ein-${b}-${d}`], nr); const a = finde(R[`aus-${b}-${d}`], nr);
        console.log("SICHT-AUS", b, d ? "dunkel" : "hell", nr, JSON.stringify(maengel(a)));
        expect(e.fehler, `EIN ${nr}`).toBeUndefined();
        expect(e.wurzel, `racine ${nr}`).toBe(true);
        expect(e.thema, "thème").toBe(d ? "dark" : "light");
        expect(e.fremd, "sorties").toEqual([]);
        expect(maengel(e), `défauts vus sous EIN (${nr}, ${b}, ${d ? "sombre" : "clair"})`).toEqual({ kahl: [], kleber: [], fokus: [], ueberlauf: [], zeichenKahl: [], zeichenKleber: [] });
        if (ZEICHEN[nr] === true) expect(e.zeichen, `élément de la clé sous EIN (${nr})`).toBeGreaterThan(0);
        if (ZEICHEN[nr] === false) expect(e.zeichen, `élément retiré sous EIN (${nr})`).toBe(0);
      });
    }
  });
}
