// ============================================================
//  12.11.2026 · M3.vitesse — W1, ENVELOPPE NAVIGATEUR pour M2.preuves-36.
//  Ne lance RIEN sans M3_NAV=1 (sauté). M3.vitesse ne la lance jamais.
//  Avec M3_NAV=1 (fenêtre de preuves, SOUS le lanceur-piège M2, N=0) :
//    M3_NAV=1 lanceur-sur.sh ./node_modules/.bin/vitest run \
//      src/__tests__/m3-vitesse-w1-1112/wochenplan-verlauf-seite-nav.test.js
//  elle joue scripts/r33/boot-bank/bank.mjs (--vite-dev : aucun build, vite de
//  développement sur 127.0.0.1, clés bidon, monde PGlite) par le lanceur
//  officiel src/__tests__/sondes-garde/sonde-lauf.test.js (garde navigateur),
//  une fois par profil, écran Wochenplan (--pfad view:plan), puis lit le JSON.
//  CRITÈRE VERT :
//   - einsatzleiter (Dispo) : `POST rpc/verlauf_seite` ×1 à l'ouverture
//     (ligne de base du 34 : ×2), aucun doublon verlauf_seite ;
//   - verwaltung et chefin : aucun doublon à l'ouverture du Wochenplan ;
//   - aucun `fehler`, `fremd` = 0 (aucun hôte réel).
//  Seulement des COMPTES : aucun temps n'est jugé ici.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const AN = process.env.M3_NAV === "1";
const SONDE = "scripts/r33/boot-bank/bank.mjs";
const LANCEUR = "src/__tests__/sondes-garde/sonde-lauf.test.js";

function messen(rolle) {
  const json = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "w1-nav-")), `${rolle}-plan.json`);
  const env = { ...process.env, SONDE, SONDE_ARGS: `--vite-dev --rollen ${rolle} --cpu 4 --vor-klick-ms 10000 --pfad view:plan --json ${json}`, TZ: "Europe/Berlin" };
  delete env.M3_NAV;
  const r = spawnSync(path.join(WURZEL, "node_modules/.bin/vitest"), ["run", LANCEUR], { cwd: WURZEL, env, encoding: "utf8", timeout: 900000 });
  expect(r.status, `lanceur sonde-lauf (${rolle}) :\n${String(r.stdout).slice(-2000)}\n${String(r.stderr).slice(-2000)}`).toBe(0);
  const e = JSON.parse(fs.readFileSync(json, "utf8")).ergebnisse.find((x) => x.rolle === rolle);
  expect(e && e.pfad, `pas de mesure d'écran pour ${rolle}`).toBeTruthy();
  return e;
}
const verlaufSeite = (p) => (p.req_liste || []).filter((x) => /^POST rpc\/verlauf_seite\b/.test(x)).length;

describe.skipIf(!AN)("W1 · navigateur : Wochenplan, verlauf_seite ×1 à l'ouverture (M3_NAV=1)", () => {
  it("einsatzleiter : verlauf_seite ×1, aucun doublon verlauf_seite", () => {
    const e = messen("einsatzleiter");
    expect(verlaufSeite(e.pfad), JSON.stringify(e.pfad.req_liste)).toBe(1);
    expect((e.pfad.doppelt || []).filter((d) => d.includes("verlauf_seite"))).toEqual([]);
    expect(e.fehler).toEqual([]);
    expect(e.fremd).toBe(0);
  }, 960000);
  it.each(["verwaltung", "chefin"])("%s : aucun doublon à l'ouverture du Wochenplan", (rolle) => {
    const e = messen(rolle);
    expect(e.pfad.doppelt || []).toEqual([]);
    expect(e.fehler).toEqual([]);
    expect(e.fremd).toBe(0);
  }, 960000);
});
