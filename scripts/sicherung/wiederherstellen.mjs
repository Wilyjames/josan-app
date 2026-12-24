// =============================================================================
// T18 · restauration depuis une copie chiffrée.
//
//   node scripts/sicherung/wiederherstellen.mjs --datei X.jsc --pruefen [--privat CLE-PRIVEE.jwk]
//       → déchiffre, contrôle le paquet, imprime le résumé (rien n'est écrit)
//   node scripts/sicherung/wiederherstellen.mjs --datei X.jsc --sql restore.sql
//       → écrit le SQL de restauration (UNE transaction) ; on le joue avec
//         psql "$ZIEL_DB_URL" -X -v ON_ERROR_STOP=1 -f restore.sql
//
// Le SQL : session_replication_role = replica (ni gardes ni FK pendant le
// remplacement) ; la fonction de remplacement pg_temp.t18_einspielen est créée
// DANS la transaction, sur la base CIBLE seulement, et retirée avant le commit
// (aucune migration ne la porte : la prod ne garde aucun outil qui vide une
// table). Chaque table est remplacée, séquences recalées, puis
// CONTRÔLE : compte et empreinte md5 de chaque table relus dans la base et
// comparés au paquet. Un seul écart → exception → TOUT est annulé.
// La base cible doit porter la migration 20261113432690 (mêmes fonctions).
// T18 (C) : une copie « JOSAN-SICHERUNG-2 » (Worker, chiffrement hybride) se lit avec la clé PRIVÉE du
// propriétaire : --privat FICHIER.jwk (ou SICHERUNG_PRIVAT_DATEI) ; une copie v1 garde SICHERUNG_SCHLUESSEL.
// T18 (C) v3 « JOSAN-SICHERUNG-3 » (par table, en segments) : DEUX objets, le manifeste et les données :
//   --manifest X.manifest.json --datei X.<lauf>.daten --privat FICHIER.jwk (chaque segment contrôlé par son SHA-256).
// ATTENTION : le restore.sql contient les données EN CLAIR : le créer dans un
// dossier temporaire, le jouer, le détruire (shred) ; jamais dans le dépôt.
// =============================================================================
import { readFileSync, writeFileSync, createReadStream, createWriteStream } from "node:fs";
import { once } from "node:events";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";
import { randomBytes } from "node:crypto";
import { schluesselAus, entschluesseln } from "./krypto.mjs";
import { istHybrid, hybridEntschluesseln } from "./hybrid.mjs";
import { buendelAusSegmenten, segmenteOeffnen } from "./segmente.mjs";
import { buendelPruefen, zusammenfassung } from "./exportieren.mjs";

// Vit le temps de la transaction de restauration, dans pg_temp de la session.
const EINSPIELEN = `create function pg_temp.t18_einspielen(p_tabelle text, p_zeilen jsonb)
returns int language plpgsql as $f$
declare spalten text; n int; s record;
begin
  if not exists (select 1 from public.sicherung_export_tabellen() t where t = p_tabelle) then
    raise exception 'T18: Tabelle % fehlt im Ziel oder ist ausgeschlossen', p_tabelle using errcode = '42P01';
  end if;
  select string_agg(format('%I', a.attname), ', ' order by a.attnum) into spalten
    from pg_attribute a
   where a.attrelid = format('public.%I', p_tabelle)::regclass
     and a.attnum > 0 and not a.attisdropped and a.attgenerated = '';
  execute format('delete from public.%I', p_tabelle);
  execute format('insert into public.%1$I (%2$s) overriding system value select %2$s from jsonb_populate_recordset(null::public.%1$I, $1)',
                 p_tabelle, spalten) using p_zeilen;
  get diagnostics n = row_count;
  for s in select a.attname, pg_get_serial_sequence(format('public.%I', p_tabelle), a.attname) seq
             from pg_attribute a
            where a.attrelid = format('public.%I', p_tabelle)::regclass and a.attnum > 0 and not a.attisdropped
              and pg_get_serial_sequence(format('public.%I', p_tabelle), a.attname) is not null loop
    execute format('select setval(%L, coalesce((select max(%I) from public.%I), 0) + 1, false)', s.seq, s.attname, p_tabelle);
  end loop;
  return n;
end $f$;`;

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
    EINSPIELEN,
  ];
  for (const t of namen) {
    zeilen.push(`select pg_temp.t18_einspielen(${dollar(t)}, ${dollar(JSON.stringify(b.tabellen[t].zeilen))}::jsonb);`);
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
    "drop function pg_temp.t18_einspielen(text, jsonb);",
    "commit;",
  );
  return zeilen.join("\n") + "\n";
}

// G1 (24.12) · la copie v3 se rejoue EN FLUX : un segment = un ordre SQL (≈ 4 Mo). Ni le fichier ni une table n'entrent en entier
// en mémoire (Node : 512 Mo par texte ; Postgres : 256 Mo par valeur jsonb) ; le journal seul dépasse ces bornes.
const STUECKWEISE = `create function pg_temp.t18_rel(p_tabelle text) returns text language sql as $f$
  select case when p_tabelle like 'archiv.%' then format('archiv.%I', substr(p_tabelle, 8)) else format('public.%I', p_tabelle) end $f$;
create function pg_temp.t18_leeren(p_tabelle text) returns void language plpgsql as $f$
begin
  if to_regclass(pg_temp.t18_rel(p_tabelle)) is null or (p_tabelle not like 'archiv.%'
     and not exists (select 1 from public.sicherung_export_tabellen() t where t = p_tabelle)) then
    raise exception 'T18: Tabelle % fehlt im Ziel oder ist ausgeschlossen', p_tabelle using errcode = '42P01';
  end if;
  execute 'delete from ' || pg_temp.t18_rel(p_tabelle);
end $f$;
create function pg_temp.t18_anfuegen(p_tabelle text, p_zeilen jsonb) returns void language plpgsql as $f$
declare spalten text; v_rel text := pg_temp.t18_rel(p_tabelle);
begin
  select string_agg(format('%I', a.attname), ', ' order by a.attnum) into spalten
    from pg_attribute a where a.attrelid = v_rel::regclass and a.attnum > 0 and not a.attisdropped and a.attgenerated = '';
  execute format('insert into %1$s (%2$s) overriding system value select %2$s from jsonb_populate_recordset(null::%1$s, $1)', v_rel, spalten) using p_zeilen;
end $f$;
create function pg_temp.t18_pruefen(p_soll jsonb) returns void language plpgsql as $f$
declare r record; ist jsonb; fehler text[] := '{}'; n int := 0;
begin
  for r in select e ->> 'tabelle' t, e v from jsonb_array_elements(p_soll) e loop
    n := n + 1;
    if r.v ? 'summe' then ist := public.sicherung_tabelle_summe(r.t);
    else execute format('select jsonb_build_object(''anzahl'', count(*), ''md5'', md5(coalesce(string_agg(x, chr(10) order by x), ''''))) from (select to_jsonb(t)::text x from %s t) q', pg_temp.t18_rel(r.t)) into ist;
    end if;
    if ist ->> 'anzahl' is distinct from r.v ->> 'anzahl' or coalesce(ist ->> 'summe', ist ->> 'md5') is distinct from coalesce(r.v ->> 'summe', r.v ->> 'md5') then
      fehler := fehler || format('%s soll %s ist %s', r.t, r.v ->> 'anzahl', ist ->> 'anzahl');
    end if;
  end loop;
  if cardinality(fehler) > 0 then
    raise exception 'T18 Wiederherstellung abgebrochen, Abdrücke weichen ab: %', array_to_string(fehler, '; ');
  end if;
  raise notice 'T18 Wiederherstellung geprueft: % Tabellen, Abdruecke gleich', n;
end $f$;`;

/** v3 : écrit le SQL de restauration morceau par morceau. `schreiben(texte)` peut rendre une promesse. Rend { tabellen, zeilen, schema, erstellt_am }. */
export async function wiederherstellungsStrom(manifest, obj, privatJwk, schreiben) {
  if (!privatJwk) throw new Error("T18: Sicherung v3 — privater Schlüssel nötig (--privat DATEI.jwk oder SICHERUNG_PRIVAT_DATEI)");
  const gelesen = {};
  const plan = await segmenteOeffnen(manifest, obj, privatJwk, {
    beiPlan: async (p) => {
      await schreiben(`-- T18 · restauration générée par scripts/sicherung/wiederherstellen.mjs (en flux)\n-- paquet du ${p.erstellt_am}, schéma ${p.schema}\nbegin;\nset local session_replication_role = replica;\nset local statement_timeout = 0;\n${STUECKWEISE}\n`);
      for (const t of p.tabellen) await schreiben(`select pg_temp.t18_leeren(${dollar(t.tabelle)});\n`);
    },
    beiZeilen: async (tabelle, text) => {
      const zeilen = text.split("\n");   // to_jsonb(...)::text ne porte jamais de saut de ligne
      gelesen[tabelle] = (gelesen[tabelle] || 0) + zeilen.length;
      await schreiben(`select pg_temp.t18_anfuegen(${dollar(tabelle)}, ${dollar(`[${zeilen.join(",")}]`)}::jsonb);\n`);
    },
  });
  for (const t of plan.tabellen) if ((gelesen[t.tabelle] || 0) !== Number(t.anzahl)) throw new Error(`T18: Tabelle ${t.tabelle}: ${gelesen[t.tabelle] || 0} Zeilen, Plan ${t.anzahl}`);
  for (const s of plan.sequenzen || []) await schreiben(`select setval(to_regclass(${dollar(s.name)}), ${BigInt(s.wert)}, ${s.gerufen === true}) where to_regclass(${dollar(s.name)}) is not null;\n`);
  const soll = plan.tabellen.map(({ tabelle, anzahl, md5, summe }) => ({ tabelle, anzahl, ...(summe ? { summe } : { md5 }) }));
  await schreiben(`select pg_temp.t18_pruefen(${dollar(JSON.stringify(soll))}::jsonb);\ndrop function pg_temp.t18_pruefen(jsonb), pg_temp.t18_anfuegen(text, jsonb), pg_temp.t18_leeren(text), pg_temp.t18_rel(text);\ncommit;\n`);
  return { erstellt_am: plan.erstellt_am, schema: plan.schema, tabellen: plan.tabellen.length, zeilen: soll.reduce((n, t) => n + Number(t.anzahl), 0) };
}

/** v1 (clé symétrique) ou v2 (clé privée), selon le kopf du fichier. */
export async function lesen(datei, { privatJwk = null, schluessel = null } = {}) {
  if (istHybrid(datei)) {
    if (!privatJwk) throw new Error("T18: Sicherung v2 — privater Schlüssel nötig (--privat DATEI.jwk oder SICHERUNG_PRIVAT_DATEI)");
    return hybridEntschluesseln(new Uint8Array(datei), privatJwk);
  }
  return entschluesseln(datei, schluessel || schluesselAus());
}

/** v3 : manifeste (texte) + données (octets) → texte du paquet v1, contrôlé par buendelPruefen. Clé PRIVÉE. */
export async function lesen3(manifestText, daten, privatJwk) {
  if (!privatJwk) throw new Error("T18: Sicherung v3 — privater Schlüssel nötig (--privat DATEI.jwk oder SICHERUNG_PRIVAT_DATEI)");
  const b = await buendelAusSegmenten(JSON.parse(manifestText), { body: new Blob([daten]).stream() }, privatJwk);
  return JSON.stringify(b);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
  const datei = arg("--datei");
  if (!datei) { console.error("Aufruf: wiederherstellen.mjs --datei X.jsc (--pruefen | --sql AUS.sql)"); process.exit(2); }
  const privatPfad = arg("--privat") || process.env.SICHERUNG_PRIVAT_DATEI || null;
  const manifest = arg("--manifest");
  const sql = arg("--sql");
  if (manifest) {                                                  // v3, en flux : rien n'est gardé en mémoire
    const privatJwk = privatPfad ? JSON.parse(readFileSync(privatPfad, "utf8")) : null;
    const aus = sql ? createWriteStream(sql, { mode: 0o600 }) : null;
    const info = await wiederherstellungsStrom(JSON.parse(readFileSync(manifest, "utf8")), { body: Readable.toWeb(createReadStream(datei)) }, privatJwk,
      async (t) => { if (aus && !aus.write(t)) await once(aus, "drain"); });
    if (aus) { aus.end(); await once(aus, "finish"); }
    console.log(JSON.stringify({ geprueft: true, sql: sql || null, ...info }));
    process.exit(0);
  }
  const roh = readFileSync(datei);
  const privatJwk = istHybrid(roh) && privatPfad ? JSON.parse(readFileSync(privatPfad, "utf8")) : null;
  const b = buendelPruefen(await lesen(roh, { privatJwk }));
  if (sql) writeFileSync(sql, wiederherstellungsSql(b), { mode: 0o600 });
  console.log(JSON.stringify({ geprueft: true, sql: sql || null, ...zusammenfassung(b) }));
}
