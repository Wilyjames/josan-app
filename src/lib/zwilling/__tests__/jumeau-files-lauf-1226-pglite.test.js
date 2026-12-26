// LOTS-RESTES (26.12.2026) — 20261226011200 : « Files: Lauf » (lib_files#3) sort du catalogue posé. C'est le renvoi automatique d'un fichier en
//  attente, pas un geste. PGlite, arbre entier sans ce delta. DONNÉES INVENTÉES.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { zeilen } from "../../../../scripts/adapt-jumeau-1216/katalog-sql.mjs";
import { DELTAS_1218 } from "../../../../scripts/adapt-jumeau-1216/deltas-1218.mjs";

const NAME = "20261226011200_jumeau_katalog_files_lauf_1226";
const MIG = fs.readFileSync(`supabase/migrations/${NAME}.sql`, "utf8");
const INV = fs.readFileSync(`supabase/rollback/${NAME}_inverse.sql`, "utf8");
let W;
const katalog = async () => (await W.query("select ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage from public.jumeau_katalog_1216 order by ablauf_id collate \"C\", nr")).rows;
const files = (xs) => xs.filter((r) => r.ablauf_id === "lib_files").map((r) => r.titel);
const sortiert = (xs) => [...xs].sort((a, b) => (a.ablauf_id < b.ablauf_id ? -1 : a.ablauf_id > b.ablauf_id ? 1 : a.nr - b.nr));

beforeAll(async () => { W = await weltAufbauen({ ohne: [`${NAME}.sql`] }); }, 900000);
afterAll(async () => { await W?.close?.(); });

describe("20261226011200 : lib_files#3 hors du catalogue posé", () => {
  let vorher, nach;
  it("① le code n'a que « Save File » et « Datei Entfernen » ; la base posée a encore « Lauf »", async () => {
    expect(DELTAS_1218.map((d) => d.migration)).toContain(NAME);
    expect(files(zeilen())).toEqual(["Files: Save File", "Files: Datei Entfernen"]);
    vorher = await katalog();
    expect(files(vorher)).toEqual(["Files: Save File", "Files: Datei Entfernen", "Files: Lauf"]);
  });
  it("② la ligne part, rien d'autre ne bouge, et la base = le code ; rejouée : rien", async () => {
    await W.exec(MIG);
    nach = await katalog();
    expect(nach).toEqual(vorher.filter((r) => !(r.ablauf_id === "lib_files" && r.nr === 3)));
    expect(nach).toEqual(sortiert(zeilen()));
    await W.exec(MIG);
    expect(await katalog()).toEqual(nach);
  });
  it("③ encore citée par un réglage → elle reste", async () => {
    await W.exec(INV);
    expect(await katalog()).toEqual(vorher);
    await W.exec("insert into public.netz_motor_stufen (art, element, aktion, stufe, grund) values ('schritt', 'lib_files#3', 'alle', 1, 'Banc 1226')");
    await W.exec(MIG);
    expect(await katalog()).toEqual(vorher);
    await W.exec("delete from public.netz_motor_stufen where grund = 'Banc 1226'");   // banc seulement
  });
  it("④ aller, retour, aller ; le texte ne retire que du catalogue", async () => {
    await W.exec(MIG); expect(await katalog()).toEqual(nach);
    await W.exec(INV); expect(await katalog()).toEqual(vorher);
    await W.exec(INV); expect(await katalog()).toEqual(vorher);
    await W.exec(MIG); expect(await katalog()).toEqual(nach);
    const sql = MIG.replace(/^\s*--.*$/gm, "");
    expect([...sql.matchAll(/\bdelete\s+from\s+public\.(\w+)/gi)].map((m) => m[1])).toEqual(["jumeau_katalog_1216"]);
    expect(sql).not.toMatch(/\btruncate\b|\bdrop\b|\bcreate\b|\balter\b|\bupdate\b/i);
  });
});
