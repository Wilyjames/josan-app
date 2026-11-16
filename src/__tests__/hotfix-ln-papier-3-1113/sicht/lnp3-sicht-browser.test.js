// ============================================================
//  M3.lnp3 (13.11.2026) — CONTRÔLE VISUEL de l'express LN papier phase 3, demandé par M2.nav37b …q1ak (via M3).
//  Modèle : planungsassistent-sicht-browser (M3.css37b, m3/hotfix-planungsassistent-css-1113 @79da8254b4), même jugement.
//  Matrice : ln:vorbereitet_nur_auf_wunsch AN et AUS × 1440 et 390 px × clair et sombre ; lnb, master, chefin.
//  Écrans : 07 Leistungsnachweise (bouton « 🗂 LN selbst hochladen »), son dialogue Leistungszeitraum (AN seulement),
//  Baustellen-Postfach. Sous AN, le dialogue dépose un PDF INVENTÉ et les pastilles ✓ sont comptées avant/après
//  DANS la 1re box qui a encore une pastille « LN? » (nav37b …yx8x : la 1re box du monde était déjà toute ✓).
//  Jugé : écran ouvert, thème, aucun bouton natif, rien de collé au bord d'une carte, focus visible, aucun débordement,
//  0 sortie ; sous AUS le dialogue n'existe pas (prod mot pour mot). Captures pleine page dans $BANK_TMP/lnp3-bilder.
//  Banc NAVIGATEUR : il ne se lance que par nav37/nav37b, sous le lanceur-piège. DONNÉES INVENTÉES (monde du banc).
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const TMP = process.env.BANK_TMP || os.tmpdir();
const DIST = path.join(TMP, "lnp3-dist");
const BILDER = path.join(TMP, "lnp3-bilder");
const SKRIPT = path.join("src", "__tests__", "hotfix-ln-papier-3-1113", "sicht", "rendu-lnp3.mjs");
const DROLES = ["lnb", "master", "chefin"];
const NR = DROLES.flatMap((d) => ["lnp3-07-" + d, "lnp3-dialog-" + d, "lnp3-postfach-" + d]);
const MATRIX = [];
for (const an of [true, false]) for (const b of [1440, 390]) for (const d of [false, true]) MATRIX.push([an, b, d]);
const schl = (an) => `${an ? "an" : "aus"}`;
const lauf = (args) => {
  const aus = execFileSync(process.execPath, [SKRIPT, "--dist", DIST, "--bilder", BILDER, "--nur", NR.join(","), ...args],
    { env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k))), TZ: "Europe/Berlin" },
      encoding: "utf8", timeout: 1700000, maxBuffer: 1 << 26 });
  return JSON.parse(aus.split("\n").find((z) => z.startsWith("ERGEBNIS ")).slice("ERGEBNIS ".length));
};
const R = {};
beforeAll(() => {
  let erst = true;
  for (const [an, b, d] of MATRIX) {
    R[`${schl(an)}-${b}-${d}`] = lauf([...(an ? ["--ein", "--schluessel", "ln:vorbereitet_nur_auf_wunsch=an"] : []),
      "--breite", String(b), ...(d ? ["--dunkel"] : []), ...(erst ? ["--neu-bauen"] : [])]);
    erst = false;
  }
  try { fs.writeFileSync(path.join(TMP, "lnp3-ergebnis.json"), JSON.stringify(R, null, 1)); } catch { /* rapport seul */ }
}, 7200000);

const finde = (r, nr) => ((r && r.schirme) || []).find((s) => s.nr === nr) || { nr, fehler: "absent du rapport" };
const maengel = (x) => ({ kahl: (x.mass && x.mass.kahl) || [], kleber: (x.mass && x.mass.kleber) || [], fokus: x.fokus || [],
  ueberlauf: x.breite && x.breite.scroll > x.breite.sicht ? [`${x.breite.scroll}>${x.breite.sicht}`] : [] });

for (const [an, b, d] of MATRIX) {
  describe(`LN papier p3 · ${an ? "AN" : "AUS"} · ${b} px · ${d ? "sombre" : "clair"}`, () => {
    for (const nr of NR) {
      const dialog = nr.startsWith("lnp3-dialog-");
      it(`${nr} : ${dialog && !an ? "dialogue ABSENT sous AUS (prod)" : "ouvert, thème, rien de collé, aucun bouton natif, focus visible, aucun débordement"}, 0 sortie`, () => {
        const e = finde(R[`${schl(an)}-${b}-${d}`], nr);
        console.log("DEFAUTS-VUS", an ? "AN" : "AUS", b, d ? "dunkel" : "hell", nr, "zeichen", e.zeichen,
          dialog ? `ziel ${JSON.stringify(e.ziel || null)} haken ${e.hakenVor}→${e.hakenNach} toast ${JSON.stringify(e.toast || [])}` : "", JSON.stringify(maengel(e)));
        expect(e.fehler, nr).toBeUndefined();
        expect(e.fremd, "sorties").toEqual([]);
        if (dialog && !an) { expect(e.wurzel, `dialogue absent sous AUS (${nr})`).toBe(false); return; }
        expect(e.wurzel, `racine ${nr}`).toBe(true);
        expect(e.thema, "thème").toBe(d ? "dark" : "light");
        expect(maengel(e), `défauts vus (${nr}, ${an ? "AN" : "AUS"}, ${b}, ${d ? "sombre" : "clair"})`).toEqual({ kahl: [], kleber: [], fokus: [], ueberlauf: [] });
        if (dialog) {
          expect(e.ziel, "une box avec une pastille « LN? » est visée (nav37b …yx8x)").toBeTruthy();
          expect(e.dateiDialog, "« Datei wählen » ouvre le sélecteur").toBe(true);
          expect(e.toastWarten, "fin du dépôt (toast) dans les 60 s").toBe(true);
          expect((e.toast || []).join(" "), "toast de succès du dépôt").toMatch(/Papier-LN hinzugefügt/);
          expect(e.hakenNach, "pastilles ✓ après le dépôt").toBeGreaterThan(e.hakenVor);
        }
      });
    }
  });
}
