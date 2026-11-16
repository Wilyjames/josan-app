// ============================================================
//  M3.css37b (14.11.2026, train 39) — banc de rendu D15 (demande M3.app37 …ezbc) : RechteJeKonto (master, AUS/EIN de
//  rechte.je_konto) et fzteam (teamleiter, AUS/EIN de fuhrpark:team_sicht). Copie de sicht-39-ui (@0fa425841e), même jugement.
//  Matrice 390/1440 × clair/sombre ; AUS relevé, EIN jugé. Captures : $BANK_TMP/sicht-39-d15-bilder. NAVIGATEUR : nav37/nav37b seuls.
// ============================================================
//  M3.css37b (13.11.2026, train 39 ; copie du banc sicht-38-ui @b33a6a75e8, kopf-lohn/kopf-ln corrigés, --sonde)
//  M3.css37b (13.11.2026, train 38) — CONTRÔLE VISUEL avant allumage de ui:barrierefrei et ui:zentrale_kopf
//  (règle du propriétaire : nav37/nav37b, 390 et 1440, clair et sombre). Demande M2.nav37b …1kv8.
//  Modèle : src/__tests__/allumage-37-rendu/sicht-37-browser.test.js (m1/rendu-37-1113 @7b4996dd3d), même jugement.
//  Deux groupes, chacun avec SA seule clé à EIN : bf-* (ui:barrierefrei=an), kopf-* (ui:zentrale_kopf=an).
//  Matrice : 390 et 1440 px × clair et sombre ; AUS (relevé) puis EIN (jugé). Captures dans $BANK_TMP/sicht-39-d15-bilder.
//  Jugé sous EIN : écran ouvert, thème, aucun bouton natif, rien de collé, focus visible, aucun débordement, 0 sortie ;
//  et pour zeichenEin = true : l'élément de la clé est là sous EIN et absent sous AUS (AUS = écran d'aujourd'hui).
//  Banc NAVIGATEUR : il ne se lance que par nav37/nav37b, sous le lanceur-piège.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const TMP = process.env.BANK_TMP || os.tmpdir();
const DIST = path.join(TMP, "sicht-39-d15-dist");
const BILDER = path.join(TMP, "sicht-39-d15-bilder");
const SKRIPT = path.join("src", "__tests__", "sicht-39-d15", "rendu-d15.mjs");
const GRUPPEN = [
  { schl: "rechte.je_konto=ein", nr: ["d15-jekonto"], ein: ["d15-jekonto"] },
  { schl: "fuhrpark:team_sicht=ein", nr: ["d15-fzteam"], ein: ["d15-fzteam"] },
];
const MATRIX = [[390, false], [390, true], [1440, false], [1440, true]];
const lauf = (g, args) => {
  const aus = execFileSync(process.execPath, [SKRIPT, "--dist", DIST, "--bilder", BILDER, "--nur", g.nr.join(","), "--schluessel", g.schl, ...args],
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
      R[`${gi}-ein-${b}-${d}`] = lauf(g, [...opt, "--ein"]);
    }
  }
  try { fs.writeFileSync(path.join(TMP, "sicht-39-d15-ergebnis.json"), JSON.stringify(R, null, 1)); } catch { /* rapport seul */ }
}, 7200000);

const finde = (r, nr) => ((r && r.schirme) || []).find((s) => s.nr === nr) || { nr, fehler: "absent du rapport" };
const maengel = (x) => ({ kahl: (x.mass && x.mass.kahl) || [], kleber: (x.mass && x.mass.kleber) || [], fokus: x.fokus || [],
  ueberlauf: x.breite && x.breite.scroll > x.breite.sicht ? [`${x.breite.scroll}>${x.breite.sicht}`] : [],
  zeichenKahl: (x.zeichenMass && x.zeichenMass.kahl) || [], zeichenKleber: (x.zeichenMass && x.zeichenMass.kleber) || [] });

for (const [gi, g] of GRUPPEN.entries()) {
  for (const [b, d] of MATRIX) {
    describe(`${g.schl} · ${b} px · ${d ? "sombre" : "clair"}`, () => {
      for (const nr of g.nr) {
        it(`${nr} : ouvert, thème, rien de collé, aucun bouton natif, focus visible, aucun débordement, 0 sortie`, () => {
          const e = finde(R[`${gi}-ein-${b}-${d}`], nr); const a = finde(R[`${gi}-aus-${b}-${d}`], nr);
          if (e.sonde) console.log("SONDE", g.schl, b, d ? "dunkel" : "hell", nr, JSON.stringify(e.sonde)); if (e.sondeZeit || e.sondeBild) console.log("SONDE-ZEIT", g.schl, b, d ? "dunkel" : "hell", nr, JSON.stringify({ zeit: e.sondeZeit, bild: e.sondeBild }));
          console.log("SICHT-AUS", g.schl, b, d ? "dunkel" : "hell", nr, "zeichen AUS", a.zeichen, "EIN", e.zeichen, JSON.stringify(maengel(a)));
          expect(e.fehler, `EIN ${nr}`).toBeUndefined();
          expect(e.wurzel, `racine ${nr}`).toBe(true);
          expect(e.thema, "thème").toBe(d ? "dark" : "light");
          expect(e.fremd, "sorties").toEqual([]);
          expect(maengel(e), `défauts vus sous EIN (${nr}, ${b}, ${d ? "sombre" : "clair"})`).toEqual({ kahl: [], kleber: [], fokus: [], ueberlauf: [], zeichenKahl: [], zeichenKleber: [] });
          if (g.ein.includes(nr)) {
            expect(e.zeichen, `${nr} : l'élément de la clé paraît sous EIN`).toBeGreaterThan(0);
            expect(a.zeichen, `${nr} : AUS = écran d'aujourd'hui (élément absent)`).toBe(0);
          }
        });
      }
    });
  }
}
