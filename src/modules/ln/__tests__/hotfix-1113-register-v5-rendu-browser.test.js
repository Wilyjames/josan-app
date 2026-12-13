// ============================================================
//  M3.rech (13.11.2026) — CONTRÔLE VISUEL de l'express n° 3 « Rechnungsausgang v5 » (règle du propriétaire 16:54Z).
//  Modèle : src/__tests__/allumage-37-rendu/sicht-37-browser.test.js (M1.allumage). Pilote : hotfix-1113-register-v5/rendu-v5.mjs.
//  Clé : rechnung.register_v5 = "an" (EIN) ; AUS = clé absente. Matrice : 390 et 1440 px × clair et sombre ; AUS (relevé) puis EIN (jugé).
//  Captures pleine page dans $BANK_TMP/rech-v5-bilder (<ein|aus>-<nr>-<breite>-<hell|dunkel>.png).
//  Jugé, ABSOLU, sous EIN ET sous AUS (le code de l'écran a changé dans les deux cas) : écran ouvert, thème demandé appliqué,
//  aucun bouton natif, aucun texte collé au bord d'une carte, focus visible, aucun débordement horizontal, 0 sortie ;
//  sous EIN le bloc « erloes-mehrfach » est là (écrans a, b), sous AUS il n'est pas là. DONNÉES INVENTÉES. Aucune donnée réelle.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const TMP = process.env.BANK_TMP || os.tmpdir();
// 13.12 (Z1 t7) : un build PAR fichier — les deux bancs register-v5 tournent en parallèle et se vidaient le dossier commun
// (« marqueur __MA_VORRAT__ absent de sw.js ») ; retiré après le fichier.
const DIST = fs.mkdtempSync(path.join(TMP, "rech-v5-dist-"));
const BILDER = path.join(TMP, "rech-v5-bilder");
const SKRIPT = path.join("src", "modules", "ln", "__tests__", "hotfix-1113-register-v5", "rendu-v5.mjs");
const SCHL = "rechnung.register_v5=an";
const NR = ["a-master", "a-chefin", "a-teamleiter", "a-lnb", "a-qm", "b-master", "b-chefin", "b-statistiker", "b-qm", "c-master", "c-chefin", "c-teamleiter", "c-statistiker"];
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
  try { fs.writeFileSync(path.join(TMP, "rech-v5-ergebnis.json"), JSON.stringify(R, null, 1)); } catch { /* rapport seul */ }
}, 7200000);
afterAll(() => { fs.rmSync(DIST, { recursive: true, force: true }); });

const finde = (r, nr) => (r.schirme || []).find((s) => s.nr === nr) || { nr, fehler: "absent du rapport" };
const maengel = (x) => ({ kahl: (x.mass && x.mass.kahl) || [], kleber: (x.mass && x.mass.kleber) || [], fokus: x.fokus || [],
  ueberlauf: x.breite && x.breite.scroll > x.breite.sicht ? [`${x.breite.scroll}>${x.breite.sicht}`] : [] });
const LEER = { kahl: [], kleber: [], fokus: [], ueberlauf: [] };

for (const [b, d] of MATRIX) {
  for (const ein of [false, true]) {
    describe(`${b} px · ${d ? "sombre" : "clair"} · ${ein ? "EIN" : "AUS"}`, () => {
      for (const nr of NR) {
        it(`${nr} : ouvert, thème, rien de collé, aucun bouton natif, focus visible, aucun débordement, 0 sortie`, () => {
          const e = finde(R[`${ein ? "ein" : "aus"}-${b}-${d}`], nr);
          console.log("SICHT", ein ? "EIN" : "AUS", b, d ? "dunkel" : "hell", nr, JSON.stringify(maengel(e)), JSON.stringify(e.schritte || []));
          expect(e.fehler, `${nr}`).toBeUndefined();
          expect(e.wurzel, `racine ${nr}`).toBe(true);
          expect(e.thema, "thème").toBe(d ? "dark" : "light");
          expect(e.fremd, "sorties").toEqual([]);
          expect(maengel(e), `défauts vus (${nr}, ${b}, ${d ? "sombre" : "clair"}, ${ein ? "EIN" : "AUS"})`).toEqual(LEER);
          if (/^[ab]-/.test(nr)) expect(e.zeichen, `bloc erloes-mehrfach ${ein ? "présent" : "absent"}`).toBe(ein ? 1 : 0);
          if (ein && /^[ab]-/.test(nr)) expect(e.innen, "n°6 : aucune boîte à défilement interne qui cache des cartes").toEqual([]);
        });
      }
    });
  }
}
