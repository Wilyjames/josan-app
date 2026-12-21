// ============================================================
//  M3.css37b (13.11.2026) — CONTRÔLE VISUEL du hotfix Planungsassistent (capture du propriétaire 17:20Z), demandé par
//  M2.nav37b …jky7. Modèle : sicht-37-browser (m1/rendu-37-1113 @7b4996dd3d), même jugement, sans clé (correctif toujours là).
//  Matrice : 1440, 1000 et 390 px × clair et sombre ; einsatzleiter, chefin, master ; Wochenplan › Planungsassistent.
//  Jugé : écran ouvert, thème, aucun bouton natif, rien de collé au bord d'une carte, focus visible, aucun débordement,
//  0 sortie. Captures pleine page dans $BANK_TMP/planungsassistent-bilder (à regarder : nom + ellipse, « … h » non collé,
//  marge ≥ 16 px, barre fine). Banc NAVIGATEUR : il ne se lance que par nav37/nav37b, sous le lanceur-piège.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const TMP = process.env.BANK_TMP || os.tmpdir();
const DIST = path.join(TMP, "planungsassistent-dist");
const BILDER = path.join(TMP, "planungsassistent-bilder");
const SKRIPT = path.join("src", "__tests__", "hotfix-1113", "sicht", "rendu-pa.mjs");
const NR = ["pa-zutun-einsatzleiter", "pa-vergleich-einsatzleiter", "pa-vergleich-chefin", "pa-vergleich-master"];
const MATRIX = [[1440, false], [1440, true], [1000, false], [1000, true], [390, false], [390, true]];
const lauf = (args) => {
  const aus = execFileSync(process.execPath, [SKRIPT, "--dist", DIST, "--bilder", BILDER, "--nur", NR.join(","), ...args],
    { env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k))), TZ: "Europe/Berlin" },
      encoding: "utf8", timeout: 1700000, maxBuffer: 1 << 26 });
  return JSON.parse(aus.split("\n").find((z) => z.startsWith("ERGEBNIS ")).slice("ERGEBNIS ".length));
};
const R = {};
beforeAll(() => {
  let erst = true;
  for (const [b, d] of MATRIX) { R[`${b}-${d}`] = lauf(["--breite", String(b), ...(d ? ["--dunkel"] : []), ...(erst ? ["--neu-bauen"] : [])]); erst = false; }
  try { fs.writeFileSync(path.join(TMP, "planungsassistent-ergebnis.json"), JSON.stringify(R, null, 1)); } catch { /* rapport seul */ }
}, 7200000);

const finde = (r, nr) => ((r && r.schirme) || []).find((s) => s.nr === nr) || { nr, fehler: "absent du rapport" };
const maengel = (x) => ({ kahl: (x.mass && x.mass.kahl) || [], kleber: (x.mass && x.mass.kleber) || [], fokus: x.fokus || [],
  ueberlauf: x.breite && x.breite.scroll > x.breite.sicht ? [`${x.breite.scroll}>${x.breite.sicht}`] : [] });

for (const [b, d] of MATRIX) {
  describe(`Planungsassistent · ${b} px · ${d ? "sombre" : "clair"}`, () => {
    for (const nr of NR) {
      it(`${nr} : ouvert, thème, rien de collé, aucun bouton natif, focus visible, aucun débordement, 0 sortie`, () => {
        const e = finde(R[`${b}-${d}`], nr);
        console.log("DEFAUTS-VUS", b, d ? "dunkel" : "hell", nr, "zeichen", e.zeichen, JSON.stringify(maengel(e)));
        expect(e.fehler, nr).toBeUndefined();
        expect(e.wurzel, `racine ${nr}`).toBe(true);
        expect(e.thema, "thème").toBe(d ? "dark" : "light");
        expect(e.fremd, "sorties").toEqual([]);
        expect(maengel(e), `défauts vus (${nr}, ${b}, ${d ? "sombre" : "clair"})`).toEqual({ kahl: [], kleber: [], fokus: [], ueberlauf: [] });
      });
    }
  });
}
