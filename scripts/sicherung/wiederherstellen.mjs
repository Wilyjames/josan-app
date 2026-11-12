// =============================================================================
// T18 · restauration depuis une copie chiffrée.
//
//   node scripts/sicherung/wiederherstellen.mjs --datei X.jsc --pruefen
//       → déchiffre, contrôle le paquet, imprime le résumé (rien n'est écrit)
//   node scripts/sicherung/wiederherstellen.mjs --datei X.jsc --sql restore.sql
//       → écrit le SQL de restauration (UNE transaction) ; on le joue avec
//         psql "$ZIEL_DB_URL" -X -v ON_ERROR_STOP=1 -f restore.sql
//
// Le SQL : session_replication_role = replica (ni gardes ni FK pendant le
// remplacement), chaque table remplacée par sicherung_tabelle_einspielen, puis
// CONTRÔLE : compte et empreinte md5 de chaque table relus dans la base et
// comparés au paquet. Un seul écart → exception → TOUT est annulé.
// La base cible doit porter la migration 20261112400100 (mêmes fonctions).
// ATTENTION : le restore.sql contient les données EN CLAIR : le créer dans un
// dossier temporaire, le jouer, le détruire (shred) ; jamais dans le dépôt.
// =============================================================================
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { randomBytes } from "node:crypto";
import { schluesselAus, entschluesseln } from "./krypto.mjs";
import { buendelPruefen, zusammenfassung } from "./exportieren.mjs";

function dollar(text) {
  let tag;
  do tag = `$t18_${randomBytes(6).toString("hex")}$`; while (text.includes(tag));
  return `${tag}${text}${tag}`;
}

export function wiederherstellungsSql(b) {
  const namen = Object.keys(b.tabellen).sort();
  const soll = Object.fromEntries(namen.map((t) => [t, { anzahl: b.tabellen[t].anzahl, md5: b.tabellen[t].md5 }]));
  const zeilen = [
    "-- T18 · restauration générée par scripts/sicherung/wiederherstellen.mjs",
    `-- paquet du ${b.erstellt_am}, schéma ${b.schema}`,
    "begin;",
    "set local session_replication_role = replica;",
  ];
  for (const t of namen) {
    zeilen.push(`select public.sicherung_tabelle_einspielen(${dollar(t)}, ${dollar(JSON.stringify(b.tabellen[t].zeilen))}::jsonb);`);
  }
  zeilen.push(
    "do $t18$ declare r record; ist jsonb; fehler text[] := '{}'; begin",
    `  for r in select key t, value v from jsonb_each(${dollar(JSON.stringify(soll))}::jsonb) loop`,
    "    ist := public.sicherung_tabelle_fingerabdruck(r.t);",
    "    if ist->>'anzahl' <> r.v->>'anzahl' or ist->>'md5' <> r.v->>'md5' then",
    "      fehler := fehler || format('%s soll %s/%s ist %s/%s', r.t, r.v->>'anzahl', r.v->>'md5', ist->>'anzahl', ist->>'md5');",
    "    end if;",
    "  end loop;",
    "  if array_length(fehler, 1) > 0 then",
    "    raise exception 'T18 Wiederherstellung abgebrochen, Abdrücke weichen ab: %', array_to_string(fehler, '; ');",
    "  end if;",
    `  raise notice 'T18 Wiederherstellung geprueft: % Tabellen, Abdruecke gleich', ${namen.length};`,
    "end $t18$;",
    "commit;",
  );
  return zeilen.join("\n") + "\n";
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
  const datei = arg("--datei");
  if (!datei) { console.error("Aufruf: wiederherstellen.mjs --datei X.jsc (--pruefen | --sql AUS.sql)"); process.exit(2); }
  const b = buendelPruefen(entschluesseln(readFileSync(datei), schluesselAus()));
  const sql = arg("--sql");
  if (sql) writeFileSync(sql, wiederherstellungsSql(b), { mode: 0o600 });
  console.log(JSON.stringify({ geprueft: true, sql: sql || null, ...zusammenfassung(b) }));
}
