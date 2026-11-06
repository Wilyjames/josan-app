// ============================================================
//  GARDE (06.11.2026, décision du coordinateur après R6) — AUCUN OUTIL DE
//  scripts/ N'ÉCRIT state:eventlog EN DIRECT. En prod et au staging
//  read_from.verlauf = tables : le Verlauf se lit dans event_log ; une trace
//  écrite dans le TEXTE de state:eventlog n'existe pas pour l'app (R6 : 14
//  traces perdues en prod le 06.11). La trace passe par verlaufAnhaengen
//  (scripts/reparatur/_rahmen.mjs ; verlaufPorte pour les outils hors cadre).
//  Les outils historiques qui le faisaient sont FERMÉS : ils refusent de
//  démarrer (historischGesperrt), avant toute lecture.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { spawnSync } from "node:child_process";
import process from "node:process";

const WURZEL = process.cwd();
const SCRIPTS = join(WURZEL, "scripts");
function alle(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return n === "__tests__" || n === "node_modules" ? [] : alle(p);
    return /\.m?js$/.test(n) ? [p] : [];
  });
}
//  Écrire state:eventlog en direct : appeler eventlogAnhaengen (le texte de la
//  fenêtre vive), ou passer la clé à une écriture app_state (CAS, création, SQL).
const KEY = String.raw`(?:EVENTLOG_KEY|["'\`]state:eventlog["'\`])`;
const MUSTER = [
  /(?<!function )\beventlogAnhaengen\(/,
  new RegExp(String.raw`\b(?:appStateCas|appStateAnlegen|schreiben|anlegen|casSchreiben)\([^)\n]*${KEY}`),
  /(?:update|insert into)\s+public\.app_state[^;\n]*'state:eventlog'(?!_)/i,
];
export const schreibtDirekt = (text) => MUSTER.some((m) => m.test(text));
export const GESCHLOSSEN = [
  "scripts/dispo/kw41-42-ersetzen.mjs", "scripts/dispo/kw41-loeschen.mjs", "scripts/dispo/kw42-name-korrigieren.mjs", "scripts/dispo/kw43-material-artikel.mjs",
  "scripts/v10/balayage/produktion-putzen.mjs", "scripts/v10/balayage/excel-import-zuruecknehmen.mjs", "scripts/v10/balayage/reset-september.mjs", "scripts/v10/balayage/zeugen-wiederherstellen.mjs",
];

describe("garde : aucun outil de scripts/ n'écrit state:eventlog en direct", () => {
  it("le détecteur reconnaît les trois formes, et pas une lecture", () => {
    expect(schreibtDirekt("const neu = eventlogAnhaengen(liste, e).neu;")).toBe(true);
    expect(schreibtDirekt("await appStateCas(SQL, welt, EVENTLOG_KEY, JSON.stringify(l), v);")).toBe(true);
    expect(schreibtDirekt("await schreiben(welt, 'state:eventlog', x, v);")).toBe(true);
    expect(schreibtDirekt("update public.app_state set value = '[]' where key = 'state:eventlog'")).toBe(true);
    expect(schreibtDirekt("export function eventlogAnhaengen(log, eintrag) {")).toBe(false);
    expect(schreibtDirekt("const log = await lesen(EVENTLOG_KEY);")).toBe(false);
    expect(schreibtDirekt("select value from public.app_state where key = 'state:eventlog'")).toBe(false);
  });

  it("tout outil qui écrit state:eventlog en direct est FERMÉ (historischGesperrt), et seulement ceux de la liste", () => {
    const schreiber = alle(SCRIPTS).filter((p) => schreibtDirekt(readFileSync(p, "utf8"))).map((p) => relative(WURZEL, p).split("\\").join("/")).sort();
    const offen = schreiber.filter((p) => !/\bhistorischGesperrt\(\s*["']/.test(readFileSync(join(WURZEL, p), "utf8")));
    expect(offen, `outils qui écrivent state:eventlog en direct sans être fermés : ${offen.join(", ")}`).toEqual([]);
    expect(schreiber).toEqual([...GESCHLOSSEN].sort());
  });

  it.each(GESCHLOSSEN)("%s refuse de démarrer, nommé, rc 2, avant toute lecture", (datei) => {
    const r = spawnSync(process.execPath, [join(WURZEL, datei), "--welt=staging"], { cwd: WURZEL, encoding: "utf8", timeout: 60000,
      env: { ...process.env, SUPABASE_ACCESS_TOKEN: "", HTTPS_PROXY: "http://127.0.0.1:9", HTTP_PROXY: "http://127.0.0.1:9" } });
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(2);
    expect(r.stderr).toMatch(/REFUS : .* — outil historique, écrit state:eventlog en direct, passe par verlaufPorte\. Rien n'est lu ni écrit\./);
    expect(r.stdout).toBe("");
  });
});
