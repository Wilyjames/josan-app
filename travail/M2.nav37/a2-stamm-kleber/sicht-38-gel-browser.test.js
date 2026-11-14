// ============================================================
//  M3.css37b (13.11.2026, train 38) — CONTRÔLE VISUEL DU GEL 38 (règle du propriétaire 16:54Z ; liste
//  travail/chef-38/VISUEL-38.md ; demande M1.ba-24 …6k0d). Modèle : sicht-37-browser (m1/rendu-37-1113 @7b4996dd3d).
//  Écrans ouverts par le menu : uk-06/07 (Unterkunft), A2-droits-03 (Stammdaten, master), A2-ma-07 (MA › Material),
//  A2-sql (Plan, clés planung:archivierte_woche_gesperrt et uebernahme:rueckgabe_gesperrt), ArbZG GF (Plan,
//  planung:arbzg_streng aus). Matrice : 390 et 1440 × clair et sombre ; AUS (relevé) puis EIN (jugé) quand il y a
//  une clé, sinon l'écran tel quel (jugé). Jugé : écran ouvert, thème, aucun bouton natif, rien de collé, focus
//  visible, aucun débordement, 0 sortie. Captures : $BANK_TMP/sicht-38-gel-bilder.
//  Banc NAVIGATEUR : il ne se lance que par nav37/nav37b, sous le lanceur-piège.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const TMP = process.env.BANK_TMP || os.tmpdir();
const DIST = path.join(TMP, "sicht-38-gel-dist");
const BILDER = path.join(TMP, "sicht-38-gel-bilder");
const SKRIPT = path.join("src", "__tests__", "sicht-38-gel", "rendu-gel.mjs");
const GRUPPEN = [
  { name: "ohne Schlüssel", schl: null, nr: ["uk-chefin", "uk-verwaltung", "a2droits03-stamm-master", "a2ma07-ma-material"] },
  { name: "A2-sql", schl: "planung:archivierte_woche_gesperrt=an,uebernahme:rueckgabe_gesperrt=an", nr: ["a2sql-plan-chefin"] },
  { name: "ArbZG GF", schl: "planung:arbzg_streng=aus", nr: ["arbzg-plan-chefin", "arbzg-plan-master"] },
];
const MATRIX = [[390, false], [390, true], [1440, false], [1440, true]];
const lauf = (g, args) => {
  const aus = execFileSync(process.execPath, [SKRIPT, "--dist", DIST, "--bilder", BILDER, "--nur", g.nr.join(","), ...(g.schl ? ["--schluessel", g.schl] : []), ...args],
    { env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k))), TZ: "Europe/Berlin" },
      encoding: "utf8", timeout: 1700000, maxBuffer: 1 << 26 });
  return JSON.parse(aus.split("\n").find((z) => z.startsWith("ERGEBNIS ")).slice("ERGEBNIS ".length));
};
const R = {};
beforeAll(() => {
  let erst = true;
  for (const [gi, g] of GRUPPEN.entries()) {
    for (const [b, d] of MATRIX) {
      const opt = ["--breite", String(b), ...(d ? ["--dunkel"] : [])];
      R[`${gi}-aus-${b}-${d}`] = lauf(g, [...opt, ...(erst ? ["--neu-bauen"] : [])]); erst = false;
      R[`${gi}-ein-${b}-${d}`] = g.schl ? lauf(g, [...opt, "--ein"]) : R[`${gi}-aus-${b}-${d}`];
    }
  }
  try { fs.writeFileSync(path.join(TMP, "sicht-38-gel-ergebnis.json"), JSON.stringify(R, null, 1)); } catch { /* rapport seul */ }
}, 7200000);

const finde = (r, nr) => ((r && r.schirme) || []).find((s) => s.nr === nr) || { nr, fehler: "absent du rapport" };
const maengel = (x) => ({ kahl: (x.mass && x.mass.kahl) || [], kleber: (x.mass && x.mass.kleber) || [], fokus: x.fokus || [],
  ueberlauf: x.breite && x.breite.scroll > x.breite.sicht ? [`${x.breite.scroll}>${x.breite.sicht}`] : [] });

for (const [gi, g] of GRUPPEN.entries()) {
  for (const [b, d] of MATRIX) {
    describe(`${g.name} · ${b} px · ${d ? "sombre" : "clair"}`, () => {
      for (const nr of g.nr) {
        it(`${nr} : ouvert, thème, rien de collé, aucun bouton natif, focus visible, aucun débordement, 0 sortie`, () => {
          const e = finde(R[`${gi}-ein-${b}-${d}`], nr); const a = finde(R[`${gi}-aus-${b}-${d}`], nr);
          console.log("SICHT-GEL", g.name, b, d ? "dunkel" : "hell", nr, "AUS", JSON.stringify(maengel(a)), "EIN", JSON.stringify(maengel(e)));
          expect(e.fehler, nr).toBeUndefined();
          expect(e.wurzel, `racine ${nr}`).toBe(true);
          expect(e.thema, "thème").toBe(d ? "dark" : "light");
          expect(e.fremd, "sorties").toEqual([]);
          expect(maengel(e), `défauts vus (${nr}, ${b}, ${d ? "sombre" : "clair"})`).toEqual({ kahl: [], kleber: [], fokus: [], ueberlauf: [] });
        });
      }
    });
  }
}
