// ============================================================
//  K1-UMZUG-D5 · GREP-BANK — bei EIN schreibt außerhalb der Tür niemand den
//  ganzen Wert der sechs Schlüssel :
//   · kein Modul ausser supabase.js schreibt app_state direkt (alle Wege der
//     Anwendung : sSet / sSeriell / spiegelSchreiben → storage.js → Haken
//     zeilenTuerSchreiben des KERN, Outbox → zeilenTuerNachsenden) ;
//   · der Haken steht in sSet und im Nachsenden (KERN) ;
//   · main.jsx lädt die Anmeldung (lib/umzug/d5Zeilen.js) ;
//   · die alten Doppel-Schreiber der Spiegel-Tabellen fahrzeuge /
//     dokument_typen halten bei EIN still (eine Hand je Zeile).
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";

const SRC = path.join(process.cwd(), "src");
const lies = (p) => fs.readFileSync(path.join(SRC, p), "utf8");
function alle(dir, aus = []) {
  for (const n of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, n.name);
    if (n.isDirectory()) { if (n.name !== "__tests__") alle(p, aus); }
    else if (/\.(js|jsx)$/.test(n.name)) aus.push(p);
  }
  return aus;
}

describe("D5 · d5EinSchreiber — still nur mit Schalter UND Spiegel an", () => {
  it.each([
    ["fuhrpark", { "schreib_zeile.fuhrpark": "ein" }, { fuhrpark: "an" }, true],
    ["fuhrpark", { "schreib_zeile.fuhrpark": "ein" }, null, false],
    ["fuhrpark", { "schreib_zeile.fuhrpark": "ein" }, { fuhrpark: "aus" }, false],
    ["fuhrpark", {}, { fuhrpark: "an" }, false],
    ["verwaltung", { "schreib_zeile.verwaltung": "ein" }, { verwaltung: "an", verwaltung_dokumente: "an" }, true],
    ["verwaltung", { "schreib_zeile.verwaltung": "ein" }, { verwaltung: "an" }, false],
    ["verwaltung", { "schreib_zeile.verwaltung": "ein" }, { verwaltung_dokumente: "an" }, false],
    ["verwaltung", { "schreib_zeile.verwaltung": "an" }, { verwaltung: "an", verwaltung_dokumente: "an" }, false],
    ["qualis", { "schreib_zeile.qualis": "ein" }, { qualis: "an" }, false],
  ])("%s · read_from %j · kv_spiegel %j → %s", async (d, rf, sp, soll) => {
    const flag = await import("../../data/backendFlag.js");
    const reg = await import("../../data/quellenRegister.js");
    const { d5EinSchreiber } = await import("../../lib/umzug/d5Zeilen.js");
    flag._readFromFuerBank(rf); reg.spiegelStandSetzen(sp);
    try { expect(d5EinSchreiber(d)).toBe(soll); }
    finally { flag._readFromFuerBank(null); reg.spiegelStandSetzen(null); }
  });
});

describe("D5 · Schreibstellen", () => {
  it("niemand ausser supabase.js schreibt app_state direkt", () => {
    const treffer = alle(SRC).filter((f) => !f.endsWith(path.join("src", "supabase.js")))
      .filter((f) => /from\(\s*["'`]app_state["'`]\s*\)\s*\.\s*(insert|update|upsert|delete)/.test(fs.readFileSync(f, "utf8")));
    expect(treffer.map((f) => path.relative(SRC, f))).toEqual([]);
  });

  it("der Haken des KERN steht in sSet und im Nachsenden", () => {
    const s = lies("lib/storage.js");
    // KERN v2 : sSet merkt die Tür (`tuer=zeilenTuerZu(key)`) und schreibt in der Schlange über zeilenTuerInDerSchlange ; das Nachsenden über zeilenTuerNachsenden
    expect(s).toMatch(/export async function sSet\([^\n]*const tuer=zeilenTuerZu\(key\)/);
    expect(s).toMatch(/=await zeilenTuerInDerSchlange\(key,/);
    expect(s).toMatch(/if\(zeilenTuerZu\(key\)\)\{try\{if\(await seriellSchreiben\(key,\(\)=>zeilenTuerNachsenden\(key,/);
  });

  it("main.jsx lädt die Anmeldung der sechs Domänen", () => {
    expect(lies("main.jsx")).toMatch(/import "\.\/lib\/umzug\/d5Zeilen\.js";/);
    expect(lies("lib/umzug/d5Zeilen.js")).toMatch(/\nd5Anmelden\(\);\n/);
  });

  it("die Schreiber der sechs Schlüssel gehen über sSet / sSeriell / spiegelSchreiben", () => {
    const keys = ["app:stammdaten", "state:verwaltung", "state:personalakte", "state:qualis", "state:fuhrpark", "state:dispoprofiles"];
    const roh = alle(SRC).flatMap((f) => fs.readFileSync(f, "utf8").split("\n").map((l, i) => [path.relative(SRC, f), i + 1, l]));
    const fremd = roh.filter(([, , l]) => keys.some((k) => l.includes(`"${k}"`)) && /window\.storage\.set\(|SUPABASE_SPEICHER\.set\(|\.rpc\("app_state_(setzen|schreiben)/.test(l));
    expect(fremd.map(([f, n]) => f + ":" + n)).toEqual([]);
  });

  it("Doppel-Schreiber fahrzeuge / dokument_typen halten bei EIN still", () => {
    const fp = lies("modules/fuhrpark/repository.js").split("\n");
    const i = fp.findIndex((l) => l.includes("await tSpeichern(neu)"));
    expect(fp[i - 1]).toMatch(/dualSchreiben\(\) && !d5EinSchreiber\("fuhrpark"\)/);
    const vw = lies("modules/verwaltung/repository.js").split("\n");
    const dt = vw.map((l, n) => [l, n]).filter(([l]) => /"dokument_typen"/.test(l) && /tUpsert|tAktivSetzen|tEndgueltigLoeschen/.test(l));
    expect(dt.length).toBeGreaterThan(0);
    for (const [l, n] of dt) expect(/dualSchreiben\(\)/.test(l) ? l : vw[n - 1], "Zeile " + (n + 1)).toMatch(/dualSchreiben\(\) && !d5EinSchreiber\("verwaltung"\)/);
  });
});
