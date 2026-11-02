// ============================================================
//  EXT-26 · 28.10.2026 — RETEST-354d · le script de repérage
//  scripts/r3541/duplizieren-betroffen.mjs, sur une monde INVENTÉ : il trouve
//  la semaine où la copie est partie à la fin alors que state:ln avait été
//  décalé, laisse les semaines saines, et ne rend que des nombres.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import process from "node:process";
import { betroffen } from "../../../scripts/r3541/duplizieren-betroffen.mjs";
import { emptyBlock, packWeek } from "../../lib/woche.js";

const kasten = (t) => { const b = emptyBlock(); b.titles = Array(7).fill(t); b.days = b.days.map((d) => ({ ...d, uhrzeit: "07:00 - 16:00" })); return b; };
const woche = (tag, namen) => packWeek({ tag, monday: tag + "T00:00:00.000Z", blocks: namen.map(kasten) });
const ev = (tag, quelle, ziel, ansEnde, name) => ({ aktion: "kasten_dupliziert", ref: tag, nachher: name,
  details: { woche: tag, quelleBlock: quelle, zielBlock: ziel, ansEnde } });

const WELT = {
  // KW48 : Beta (1) dupliziert « daneben », la copie est à la FIN ; state:ln a été décalé d'un cran
  "plan:week:2026-11-23": woche("2026-11-23", ["Alpha", "Beta", "Gamma", "Delta", "Beta"]),
  // KW47 : saine — la copie est bien derrière sa source
  "plan:week:2026-11-16": woche("2026-11-16", ["Nord", "Nord", "Süd"]),
  // KW46 : « ans Ende » voulu (dupEnde) — rien n'a bougé
  "plan:week:2026-11-09": woche("2026-11-09", ["Ost", "West", "Ost"]),
  "state:eventlog": [ev("2026-11-23", 1, 2, false, "Beta"), ev("2026-11-16", 0, 1, false, "Nord"), { aktion: "andere" }],
  "state:eventlog_tag_2026-11-09": [ev("2026-11-09", 0, 2, true, "Ost")],
  "state:ln": {
    "2026-11-23|0|1": { baustelle: "Alpha" },
    "2026-11-23|3|1": { baustelle: "Gamma" },    // Gamma (2) décalé en 3 = Delta → faux
    "2026-11-23|4|2": { baustelle: "Delta" },    // Delta (3) décalé en 4 = copie Beta → faux
    "2026-11-23|3|3": { st: "hochgeladen" },     // sans baustelle : non prouvable
    "2026-11-16|2|1": { baustelle: "Süd" },
  },
  "state:durchfuehrung": { "2026-11-23_Muster": { schichten: { "b3:t1": {}, "b0:t1": {} } } },
};

describe("EXT-26 · duplizieren-betroffen.mjs", () => {
  it("trouve KW48 (copie à la fin, 2 LN faux, 1 non prouvable, 1 Durchführung suspecte), laisse KW47 et KW46", () => {
    const r = betroffen(WELT);
    expect(r.ereignisse_gesamt).toBe(3);
    expect(r.betroffen).toBe(1);
    const kw48 = r.wochen.find((z) => z.woche === "2026-11-23");
    expect(kw48).toMatchObject({ kopieAmEnde: true, ln_hinter_ziel: 3, ln_falsch: 2, ln_unbelegt: 1, df_verdacht: 1, zielMin: 2 });
    const kw47 = r.wochen.find((z) => z.woche === "2026-11-16");
    expect(kw47).toMatchObject({ kopieAmEnde: false, ln_falsch: 0 });
    expect(r.wochen.find((z) => z.woche === "2026-11-09")).toBeUndefined();
  });

  it("ne rend que des nombres et des clés de semaine — aucun nom, aucun contenu", () => {
    const txt = JSON.stringify(betroffen(WELT));
    for (const n of ["Alpha", "Beta", "Gamma", "Delta", "Süd", "Muster", "hochgeladen"]) expect(txt).not.toContain(n);
  });

  it("CLI --json : même verdict", () => {
    const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "ext26-")), "welt.json");
    fs.writeFileSync(f, JSON.stringify(Object.fromEntries(Object.entries(WELT).map(([k, v]) => [k, JSON.stringify(v)]))));
    const out = JSON.parse(execFileSync(process.execPath, ["scripts/r3541/duplizieren-betroffen.mjs", "--json", f], { encoding: "utf8" }));
    expect(out.betroffen).toBe(1);
  });
});
