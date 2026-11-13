// M1.allumage (13.11.2026) — aide commune des bancs rendu-serveur (une clé serveur livrée AUS par banc).
// Lance rendu-serveur.mjs deux fois (AUS puis EIN) et pose les jugements communs à chaque écran.
import { expect } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const SKRIPT = path.join("src", "__tests__", "allumage-37-rendu", "rendu-serveur.mjs");

export function laufen(satz) {
  const TMP = process.env.BANK_TMP || os.tmpdir();
  const dist = path.join(TMP, "rendu-srv-dist"); const bilder = path.join(TMP, "rendu-srv-bilder-" + satz);
  const lauf = (args) => {
    const aus = execFileSync(process.execPath, [SKRIPT, "--dist", dist, "--bilder", bilder, "--satz", satz, ...args],
      { env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k))), TZ: "Europe/Berlin" },
        encoding: "utf8", timeout: 1700000, maxBuffer: 1 << 26 });
    return JSON.parse(aus.split("\n").find((z) => z.startsWith("ERGEBNIS ")).slice("ERGEBNIS ".length));
  };
  const aus = lauf(["--neu-bauen"]); const ein = lauf(["--ein"]);
  try { fs.writeFileSync(path.join(TMP, "rendu-srv-" + satz + "-ergebnis.json"), JSON.stringify({ aus, ein }, null, 1)); } catch { /* rapport seul */ }
  return { aus, ein };
}

export const finde = (r, nr) => (r.schirme || []).find((s) => s.nr === nr) || { nr, fehler: "absent du rapport" };
const neu = (e = [], a = []) => (e || []).filter((x) => !(a || []).includes(x));

// Jugements communs : l'écran s'ouvre sous AUS et sous EIN ; rien de neuf sous EIN (console, sorties, boutons natifs,
// textes collés, focus invisible, appels REST en erreur) ; rien ne déborde à 390 px.
export function gemeinsam(aus, ein, nr) {
  const e = finde(ein, nr); const a = finde(aus, nr);
  expect(e.fehler, `EIN ${nr}`).toBeUndefined();
  expect(a.fehler, `AUS ${nr}`).toBeUndefined();
  expect(e.navigiert, `menu/onglet de ${nr}`).toBe(true);
  expect(e.wurzel, `racine de ${nr} sous EIN`).toBe(true);
  expect(a.wurzel, `racine de ${nr} sous AUS`).toBe(true);
  expect(e.fremd, "requêtes sortantes").toEqual([]);
  expect(neu(e.konsole, a.konsole), "erreurs console neuves sous EIN").toEqual([]);
  expect(neu(e.restFehler, a.restFehler), "appels REST en erreur NEUFS sous EIN").toEqual([]);
  if (e.mass) {
    expect(neu(e.mass.kahl, a.mass && a.mass.kahl), "boutons natifs neufs").toEqual([]);
    expect(neu(e.mass.kleber, a.mass && a.mass.kleber), "textes collés neufs").toEqual([]);
  }
  expect(neu(e.fokus, a.fokus), "focus invisible neuf").toEqual([]);
  expect(e.breite.scroll, `débordement horizontal à 390 px (${nr})`).toBeLessThanOrEqual(e.breite.sicht);
  return { e, a };
}

export function schluessel(aus, ein, cle, wert) {
  expect(ein.readFrom && ein.readFrom[cle], `EIN : ${cle}`).toBe(wert);
  expect(aus.readFrom && aus.readFrom[cle], `AUS : ${cle} absente`).toBeUndefined();
}
