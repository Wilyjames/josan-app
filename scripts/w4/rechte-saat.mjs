// ============================================================
//  W4 · RECHTE-EINHEIT (27.10.2026) — la SAAT SQL des droits, tirée du code.
//  `node scripts/w4/rechte-saat.mjs` imprime le bloc que la migration
//  20261028030000_w4_rechte_einheit.sql porte entre ses deux marqueurs ;
//  `--pruefen` compare (sortie 1 si le SQL a dérivé du code). Le banc
//  w4-rechte-einheit fait la même comparaison.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { rechteKatalog, ANSICHT_BRAUCHT } from "../../src/lib/rechteKatalog.js";
import { DROLE_ZU_ROLLE } from "../../src/lib/rechteSpeicher.js";

export const MIGRATION = path.join(process.cwd(), "supabase", "migrations", "20261028030000_w4_rechte_einheit.sql");
export const ANFANG = "-- >>> W4-SAAT (generiert: node scripts/w4/rechte-saat.mjs — nicht von Hand ändern)";
export const ENDE = "-- <<< W4-SAAT";
/** Droits serveur déjà semés par leurs migrations : on ne les ressème pas. */
export const SERVER_VORHANDEN = new Set(["rechte.write", "mitarbeiter.write",
  "lohn.vertragsstunden_pflegen",   // 27.10.2026 : semé par 20261028040000 (Stundenkonto)
  "sonder.doku_schwellen", "sonder.papierkorb_lesen"]);   // 27.10.2026 · r33 : semé par 20261029130000 (Dokumentation, Schwellen) · 29.10.2026 Koordinator #36 6493013719 (A5) : sonder.papierkorb_lesen semé par 20261031097010

const lit = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const arr = (l) => "array[" + l.map(lit).join(", ") + "]::text[]";

export function saatBlock() {
  const k = rechteKatalog();
  const z = [ANFANG];
  z.push("insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values");
  z.push(k.map((e) => `  (${lit(e.recht)}, ${lit(e.art)}, ${lit(e.gruppe)}, ${lit(e.label)}, ${lit(e.erklaerung)}, ${arr(e.standard)}, ${arr(e.unentziehbar)})`).join(",\n"));
  z.push("on conflict (recht) do update set art = excluded.art, gruppe = excluded.gruppe, label = excluded.label,");
  z.push("  erklaerung = excluded.erklaerung, standard = excluded.standard, unentziehbar = excluded.unentziehbar;");
  const zeilen = [];
  for (const e of k) {
    if (e.art === "schreiben" || SERVER_VORHANDEN.has(e.recht)) continue;   // schreiben : surcharge comprise, plus bas
    for (const d of e.standard) zeilen.push(`  (${lit(DROLE_ZU_ROLLE[d])}, ${lit(e.recht)})`);
  }
  z.push("insert into public.role_permissions (rolle, permission) values");
  z.push(zeilen.join(",\n"));
  z.push("on conflict do nothing;");
  z.push("insert into public.ansicht_rechte (ansicht, permission) values");
  z.push(Object.entries(ANSICHT_BRAUCHT).flatMap(([v, ps]) => ps.map((p) => `  (${lit(v)}, ${lit(p)})`)).join(",\n"));
  z.push("on conflict do nothing;");
  z.push(ENDE);
  return z.join("\n");
}

export function saatAusMigration(sql = fs.readFileSync(MIGRATION, "utf8")) {
  const a = sql.indexOf(ANFANG), e = sql.indexOf(ENDE);
  return a < 0 || e < 0 ? null : sql.slice(a, e + ENDE.length);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  if (process.argv.includes("--pruefen")) {
    const ok = saatAusMigration() === saatBlock();
    console.log(ok ? "W4-Saat = Code" : "W4-Saat WEICHT VOM CODE AB — node scripts/w4/rechte-saat.mjs --schreiben");
    process.exit(ok ? 0 : 1);
  } else if (process.argv.includes("--schreiben")) {
    const sql = fs.readFileSync(MIGRATION, "utf8");
    const alt = saatAusMigration(sql);
    if (!alt) { console.error("Marqueurs absents"); process.exit(1); }
    fs.writeFileSync(MIGRATION, sql.replace(alt, saatBlock()));
    console.log("geschrieben");
  } else console.log(saatBlock());
}
