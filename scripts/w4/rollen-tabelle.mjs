// ============================================================
//  W4 · RECHTE-EINHEIT (27.10.2026) — LA TABLE RÔLE × DROIT DES 16 RÔLES.
//
//  Inhaber (via coordination) : « Nachweis, dass ALLE 16 Rollen in der
//  Rechte-Einheit vollständig eingerichtet sind ». La table de la doc est
//  RENDUE depuis la base après 030000–030400 (PGlite), jamais écrite à la
//  main ; le banc w4-rechte-alle-rollen-pglite la compare.
//
//    node scripts/w4/rollen-tabelle.mjs --schreiben   (écrit la doc)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../src/__tests__/bugs947/l15/_pglite-dekor.js";
import { modulListe } from "../../src/lib/rechteModule.js";

export const DOC = path.join(process.cwd(), "docs", "W4-RECHTE-EINHEIT.md");
export const ANFANG = "<!-- >>> W4-ROLLEN-TABELLE (generiert: node scripts/w4/rollen-tabelle.mjs --schreiben) -->";
export const ENDE = "<!-- <<< W4-ROLLEN-TABELLE -->";
export const LETZTE = "20261029181000_r35_email_nur_verwaltung.sql";   // 27.10.2026 R3.3 (Koordinator, Merge) : la table suit la base entière — dernière migration de la branche ; r35 (28.10) : la chaîne r35 renumérotée 180400–180700, puis 180800, 180900, 181000
const ERSTE = "20261028030000_w4_rechte_einheit.sql";

// Les 16 valeurs de l'enum `rolle`, dans l'ordre de la matrice.
export const ROLLEN_16 = [
  ["administrator", "Admin"], ["geschaeftsfuehrung", "GF"], ["teamleiter", "TL"],
  ["einsatzleiter", "EL"], ["unterkunft", "UK"], ["fahrgemeinschaft", "FG"],
  ["statistiker", "Stat"], ["projektmanager", "PM"], ["lohn", "Lohn"],
  ["kraftstoff", "KS"], ["fuhrpark", "FP"], ["verwaltung", "Verw"],
  ["materialwirtschaft", "Mat"], ["ln_manager", "LN"], ["qualitaetsmanagement", "QM"],
  ["mitarbeiter", "MA"],
];
const ART = { sonder: 0, schreiben: 1, ansicht: 2, lesen: 3 };

/** La base W4 complète : toutes les migrations jusqu'à 030400 incluse. */
export async function w4Datenbank() {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe().filter((f) => f <= LETZTE);
  for (const f of dateien.filter((x) => x < ERSTE)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const f of dateien.filter((x) => x >= ERSTE)) await spielen(db, f);
  return db;
}

export function tabelleAus(rows, katalog) {
  const hat = new Set(rows.map((r) => r.rolle + " " + r.permission));
  const k = [...katalog].sort((a, b) => (ART[a.art] ?? 9) - (ART[b.art] ?? 9)
    || String(a.gruppe).localeCompare(String(b.gruppe)) || a.recht.localeCompare(b.recht));
  const z = [
    `| Recht | Art | ${ROLLEN_16.map(([, l]) => l).join(" | ")} |`,
    `|---|---|${ROLLEN_16.map(() => ":-:").join("|")}|`,
    ...k.map((e) => `| \`${e.recht}\` ${String(e.label || "").replace(/\|/g, "/")} | ${e.art} | `
      + ROLLEN_16.map(([r]) => (hat.has(r + " " + e.recht) ? "✓" : "·")).join(" | ") + " |"),
    "",
    `Summe je Rolle: ${ROLLEN_16.map(([r, l]) => `${l} ${k.filter((e) => hat.has(r + " " + e.recht)).length}`).join(" · ")} (von ${k.length}).`,
  ];
  return [ANFANG, ...z, ENDE].join("\n");
}

export async function tabelleAusDb(db) {
  const rows = (await db.query("select rolle::text as rolle, permission from public.role_permissions")).rows;
  const katalog = (await db.query("select recht, art, gruppe, label from public.rechte_katalog")).rows;
  return tabelleAus(rows, katalog);
}

export const M_ANFANG = "<!-- >>> W4-MODUL-TABELLE (generiert: node scripts/w4/rollen-tabelle.mjs --schreiben) -->";
export const M_ENDE = "<!-- <<< W4-MODUL-TABELLE -->";
/** La carte des modules, telle que « Module je Profil » l'applique. */
export function modulTabelle() {
  const z = ["| Gruppe | Modul | Lesen gibt | nie über Lesen | Schreiben gibt |", "|---|---|---|---|---|",
    ...modulListe().map((m) => `| ${m.gruppe} | ${m.label} (\`${m.ansicht}\`) | ${m.liest.map((x) => "`" + x + "`").join(", ") || "—"} | ${m.maskiert.map((x) => "`" + x + "`").join(", ") || "—"} | ${m.schreibt.map((x) => "`" + x + "`").join(", ") || "— (nur Lesen)"} |`)];
  return [M_ANFANG, ...z, M_ENDE].join("\n");
}
export function modulTabelleAusDoc(md = fs.readFileSync(DOC, "utf8")) {
  const a = md.indexOf(M_ANFANG), e = md.indexOf(M_ENDE);
  return a < 0 || e < 0 ? null : md.slice(a, e + M_ENDE.length);
}

export function tabelleAusDoc(md = fs.readFileSync(DOC, "utf8")) {
  const a = md.indexOf(ANFANG), e = md.indexOf(ENDE);
  return a < 0 || e < 0 ? null : md.slice(a, e + ENDE.length);
}

if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const db = await w4Datenbank();
  const t = await tabelleAusDb(db);
  if (process.argv.includes("--schreiben")) {
    const md = fs.readFileSync(DOC, "utf8");
    const alt = tabelleAusDoc(md);
    let neu = alt ? md.replace(alt, t) : md.trimEnd() + "\n\n## 8. Rolle × Recht (alle 16 Rollen, nach 030000–030400)\n\n" + t + "\n";
    const mAlt = modulTabelleAusDoc(neu), mt = modulTabelle();
    neu = mAlt ? neu.replace(mAlt, mt) : neu.trimEnd() + "\n\n## 11. Module je Profil — die Karte\n\n" + mt + "\n";
    fs.writeFileSync(DOC, neu);
    console.log("geschrieben");
  } else console.log(tabelleAusDoc() === t && modulTabelleAusDoc() === modulTabelle() ? "Tabellen = Datenbank/Karte" : "Tabelle WEICHT AB");
}
