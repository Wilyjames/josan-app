#!/usr/bin/env node
// ============================================================
//  K3-DUPLIKATE-WERKZEUG · 30.10.2026 — DOPPELTE MITARBEITER-FICHEN
//  AUF DIE AKTIVE FICHE ZUSAMMENFÜHREN (Koordinator #20 6516087528, Punkt 2)
//
//    SUPABASE_ACCESS_TOKEN=… node scripts/staging/mitarbeiter-zusammenfuehren.mjs \
//      --ref <ref> (--paar <uuid>:<uuid> … | --paare <datei>) [--ja] [--prod]
//      [--duplikat-ablegen | --rueckfall-hinnehmen] [--max-mb <n>] [--gesamtsicherung-extern]
//    … --ref <ref> --rueckweg <schluessel> [--ja] [--prod]   (Rückweg aus der Skript-Sicherung)
//
//  BEDIENUNG für den Deploy : scripts/staging/mitarbeiter-zusammenfuehren.BEDIENUNG.md
//
//  DIE PAARE kommen zur Laufzeit : `--paar a:b` (mehrfach) oder `--paare`
//  mit einer Datei AUSSERHALB des Repos (eine Zeile „a b“ oder „a,b“, `#`
//  Kommentar, oder JSON [[a,b],…]). Die Reihenfolge im Paar ist egal : Ziel
//  ist die Fiche mit aktiv = true und deleted_at is null. Ist das nicht
//  genau eine der beiden, ist das Paar UNKLAR und es wird nichts geschrieben.
//
//  WAS ES TUT. Alle Fremdschlüssel auf public.mitarbeiter (id) werden im
//  KATALOG gesucht (pg_constraint, keine feste Liste) ; jede Zeile, die auf
//  das Duplikat zeigt, wird auf die aktive Fiche umgehängt — Planung,
//  Zuweisungen, Bestätigungen, Lohn/Stunden, Abwesenheiten und was sonst
//  einen FK trägt. Eine Zeile, die sich nicht umhängen lässt (eindeutiger
//  Schlüssel schon an der aktiven Fiche belegt, ein Trigger lehnt ab), BLEIBT
//  am Duplikat und wird als Konflikt gemeldet. Nichts wird gelöscht ; beide
//  Fichen bleiben, wie sie sind.
//
//  AUSGELASSEN (gezählt und gemeldet, nicht umgehängt) — Befunde K4-PRÜFER-Y :
//   · public.profiles.mitarbeiter_uuid : ein zweites Login-Konto (Profil,
//     auth-Verknüpfung) wird nur gemeldet ;
//   · public.agg_* : abgeleitete Aggregate. Die Trigger der Quelltabellen
//     buchen beim Umhängen selbst um (zuweisung_verbuchung →
//     agg_ma_stunden_delta) ; direkt umhängen hieße doppelt buchen ;
//   · ma_konten + ma_konto_bewegungen : die Bewegungen sind unveränderlich,
//     also bleibt das Konto mit ihnen am Duplikat.
//  KOPIEN OHNE FK (Text-Spalten mitarbeiter_id/_ref, namens_schluessel,
//  uuid-Spalten ohne FK, app_state) werden in der Vorschau gezählt, nicht
//  angeglichen.
//
//  RÜCKFALL ÜBER DEN KV-SPIEGEL (Hinweis H1 K3-PRÜFER-B). Der Spiegel
//  `uebernahme_bestaetigungen()` sucht die Fiche über den Namensschlüssel,
//  nur mit `deleted_at is null` (ohne `aktiv`, ohne Reihenfolge). Solange
//  das Duplikat nicht abgelegt ist, kann die nächste Bestätigung umgehängte
//  Zeilen auf das Duplikat zurückhängen. Die Vorschau markiert jedes solche
//  Paar mit RÜCKFALL ; --ja verlangt dann einen AUSDRÜCKLICHEN Entscheid :
//  --duplikat-ablegen (setzt deleted_at am Duplikat, in derselben
//  Transaktion, die Fiche selbst steht in der Sicherung) oder
//  --rueckfall-hinnehmen. Ohne Entscheid : Exit 3, nichts geschrieben.
//  LOGIN BLEIBT (Befund 1 K3-PRÜFER-B) : deleted_at löst trg_96_profil_link
//  aus, der profiles.mitarbeiter_uuid des Duplikats auf null setzt. Darum
//  wird --duplikat-ablegen für ein Paar VERWEIGERT, dessen Duplikat ein
//  Profil hat (Exit 3) ; und eine Login-Wache in der Transaktion rollt alles
//  zurück, sobald sich ein Profil beider Fichen ändert (sqlstate ZM004).
//
//  AUFLAGEN K4-PRÜFER-Y (#43 6516713436), im Skript erzwungen :
//   · Stunden : die Summe aus agg_ma_stunden beider Fichen je Paar steht in
//     der Vorschau und nach dem Lauf ; IN der Transaktion wird geprüft, dass
//     die Summe aller Paare gleich bleibt — sonst Rollback, Exit 1.
//   · Gesamtsicherung : --ja nur, wenn in public.sicherungen eine fremde
//     Sicherung (nicht von diesem Werkzeug, welt 'real', mit Inhalt oder
//     Datei) jünger als 24 h liegt — die Vorschau nennt art und quelle —,
//     oder mit --gesamtsicherung-extern (der Deploy hat sie anderswo gezogen).
//   · Größe : die Vorschau schätzt die Skript-Sicherung (pg_column_size) ;
//     über --max-mb (Vorgabe 20) verweigert --ja : in kleinere Gruppen teilen.
//   · Prod : nur mit --prod UND einer Paare-Datei (--paare), nicht --paar.
//
//  RÜCKWEG. `--rueckweg <schluessel>` (der Schlüssel steht nach dem Lauf in
//  der Ausgabe, = sicherungen.source_key) hängt jede umgehängte Zeile über
//  ihren Primärschlüssel aus der Sicherung auf das Duplikat zurück — nur,
//  wo sie noch am Ziel steht —, hebt ein --duplikat-ablegen auf, schreibt
//  ein getrenntes profiles.mitarbeiter_uuid aus der Sicherung zurück und
//  setzt sicherungen.verwendet_am. Kollidiert eine Zeile (z. B. eine neue
//  Zuweisung derselben Schicht), bricht der ganze Rückweg ab : Exit 1,
//  nichts geändert. Die Stunden folgen über dieselben Trigger.
//  Ohne --ja nur die Vorschau ; ein zweiter Rückweg ändert nichts.
//
//  SICHERHEIT.
//   · Ohne --ja nur die VORSCHAU, in einer read-only-Transaktion.
//   · Mit --ja ein einziger DO-Block, also eine Transaktion : zuerst die
//     Sicherung in public.sicherungen (art 'manuell', quelle
//     'mitarbeiter-zusammenfuehren', inhalt = ALLE FK-Zeilen BEIDER Fichen
//     und die beiden Fichen selbst, VOR der Änderung — auch was Trigger danach
//     anfassen), dann das Umhängen. Jede Zeile in eigener Subtransaktion,
//     ROW_COUNT geprüft. Wird nichts umgehängt, wird auch keine
//     Sicherung angelegt : ein zweiter Lauf ändert nichts.
//   · Die Prod-Ref endet mit Exit 2, außer mit ausdrücklichem --prod.
//   · Die Ausgabe nennt keine ids und keine Namen, nur Paar-Nummern,
//     Tabellen und Zähler ; Fehler nur als sqlstate oder API-Status. Der
//     Jeton wird nie ausgegeben.
//
//  EXIT 0 Vorschau oder Lauf fertig · 1 kein Token / Schreibfehler /
//       Stunden- oder Login-Wache (Rollback) · 2 Ref verweigert, Prod ohne --prod oder
//       ohne Paare-Datei (vor jedem Netzaufruf) · 3 Paare unlesbar oder
//       unklar, Vorbedingung für --ja fehlt (Rückfall-Entscheid,
//       Gesamtsicherung, Größe), Lesefehler — dann wird nichts geschrieben.
//
//  Bank : src/__tests__/staging/mitarbeiter-zusammenfuehren-pglite.test.js
// ============================================================
import process from "node:process";
import { readFileSync, realpathSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { resolve, relative, isAbsolute, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const PRODUKTION = "uvtruhrykxkvjutbzkup";
export const STAGING = "sbiwnyrmfroabvnbjslj";
export const QUELLE = "mitarbeiter-zusammenfuehren";
/** Spalten mit FK auf mitarbeiter, die NIE umgehängt, nur gemeldet werden. */
export const NUR_MELDEN = ["public.profiles.mitarbeiter_uuid"];
/** Spalten, die mit Absicht nicht umgehängt werden (Grund in auslassGrund). Dazu jede `public.agg_*`-Tabelle. */
export const MAX_MB = 20;
export const SICHERUNG_MAX_H = 24;
export const AUSLASSEN = ["public.ma_konten.mitarbeiter_id", "public.ma_konto_bewegungen.mitarbeiter_id"];

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const txt = (v) => String(v ?? "").trim();
const lit = (s) => `'${String(s).replace(/'/g, "''")}'`;
const qid = (s) => `"${String(s).replace(/"/g, '""')}"`;

/** Die FK-Spalten auf public.mitarbeiter, aus dem Katalog (einspaltig, ohne Partitions-Kinder). */
export const KATALOG = `select n.nspname as schema, cl.relname as tabelle, a.attname as spalte, cardinality(c.conkey) as breite
  from pg_constraint c
  join pg_class cl on cl.oid = c.conrelid
  join pg_namespace n on n.oid = cl.relnamespace
  join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
  where c.contype = 'f' and c.confrelid = 'public.mitarbeiter'::regclass and c.conparentid = 0
  order by 1, 2, 3`;

/** Paare aus Text : JSON [[a,b],…] oder Zeilen „a b“ / „a,b“ / „a:b“. */
export function paareLesen(text) {
  const t = txt(text);
  let roh;
  if (t.startsWith("[")) roh = JSON.parse(t);
  else roh = t.split(/\r?\n/).map((z) => z.replace(/#.*/, "").trim()).filter(Boolean).map((z) => z.split(/[\s,;:]+/));
  const gesehen = new Set();
  return roh.map((p, i) => {
    if (!Array.isArray(p) || p.length !== 2 || !p.every((x) => UUID.test(txt(x)))) throw new Error(`Paar ${i + 1} : zwei uuids erwartet`);
    const [a, b] = p.map((x) => txt(x).toLowerCase());
    if (a === b) throw new Error(`Paar ${i + 1} : zweimal dieselbe Fiche`);
    return [a, b];
  }).map((p, i) => {
    // Ob ein geteiltes Glied legitim ist (mehrere Duplikate → ein Ziel), weiß erst die DB.
    const k = [...p].sort().join("|");
    if (gesehen.has(k)) throw new Error(`Paar ${i + 1} : doppelt`);
    gesehen.add(k);
    return p;
  });
}

/** Zugang : Ref und Token, VOR jedem Netzaufruf. */
export function zugangPruefen(argv, env) {
  const i = argv.indexOf("--ref");
  const ref = txt(i >= 0 ? argv[i + 1] : env.SUPABASE_PROJECT_REF);
  if (![STAGING, PRODUKTION].includes(ref)) return { exit: 2, grund: "Ref nicht erlaubt (nur Staging oder Produktion) — nichts gelesen." };
  if (ref === PRODUKTION && !argv.includes("--prod")) return { exit: 2, grund: "Produktion nur mit ausdrücklichem --prod — nichts gelesen." };
  if (ref === PRODUKTION && !argv.includes("--rueckweg") && (argv.includes("--paar") || !argv.includes("--paare"))) return { exit: 2, grund: "Produktion nur mit einer Paare-Datei (--paare, außerhalb des Repos), nicht mit --paar — nichts gelesen." };
  if (!txt(env.SUPABASE_ACCESS_TOKEN)) return { exit: 1, grund: "SUPABASE_ACCESS_TOKEN fehlt — nichts gelesen." };
  return { ref, token: txt(env.SUPABASE_ACCESS_TOKEN) };
}

const spalteName = (k) => `${k.schema}.${k.tabelle}.${k.spalte}`;
const tabelleSql = (k) => `${qid(k.schema)}.${qid(k.tabelle)}`;

/** Warum eine FK-Spalte NICHT umgehängt wird (null = sie wird umgehängt). */
export function auslassGrund(k) {
  const n = spalteName(k);
  if (NUR_MELDEN.includes(n)) return "Login — nur gemeldet";
  // Abgeleitete Aggregate : die Trigger der Quelltabellen buchen selbst um
  // (zuweisung_verbuchung → agg_ma_stunden_delta). Direkt umhängen hieße doppelt buchen.
  if (k.schema === "public" && k.tabelle.startsWith("agg_")) return "abgeleitet — die Trigger buchen selbst um";
  // Das Konto zieht nur mit seinen Bewegungen um, und die sind unveränderlich.
  if (AUSLASSEN.includes(n)) return "Konto und unveränderliche Bewegungen bleiben zusammen am Duplikat";
  return null;
}

/** Die Fehlermeldung ohne Inhalt : nur sqlstate oder API-Status (Texte können ids tragen). */
export const kurz = (e) => (e && e.code ? `sqlstate ${e.code}` : /^API \d+$/.test(String(e && e.message)) ? e.message : "ohne Details");

/** Die Identitäts-Kopien OHNE FK (Text-Spalten und uuid-Spalten ohne FK), aus dem Katalog. */
export const KOPIEN_KATALOG = `select n.nspname as schema, cl.relname as tabelle, a.attname as spalte
  from pg_attribute a
  join pg_class cl on cl.oid = a.attrelid and cl.relkind in ('r', 'p')
  join pg_namespace n on n.oid = cl.relnamespace and n.nspname = 'public'
  where a.attnum > 0 and not a.attisdropped
    and ((a.atttypid = 'text'::regtype and a.attname in ('mitarbeiter_id', 'mitarbeiter_ref', 'namens_schluessel'))
      or (a.atttypid = 'uuid'::regtype and a.attname like '%mitarbeiter%'
          and not exists (select 1 from pg_constraint c where c.conrelid = a.attrelid and c.contype = 'f' and a.attnum = any(c.conkey))))
  order by 1, 2, 3`;

/** Der Schreib-Block : eine Transaktion, Sicherung zuerst, dann Zeile für Zeile umhängen. */
export function schreibBlock(paare, spalten, alleSpalten, sourceKey, { ablegen = false } = {}) {
  const p = JSON.stringify(paare.map(([dup, aktiv]) => ({ dup, aktiv })));
  const sj = (l) => JSON.stringify(l.map((k) => ({ name: spalteName(k), t: tabelleSql(k), c: k.spalte })));
  return `do $zf$
declare
  paare jsonb := ${lit(p)}::jsonb;
  spalten jsonb := ${lit(sj(spalten))}::jsonb;
  alle jsonb := ${lit(sj(alleSpalten))}::jsonb;
  beide uuid[] := array(select (x->>k)::uuid from jsonb_array_elements(${lit(p)}::jsonb) x, unnest(array['dup', 'aktiv']) k);
  sp jsonb; pa jsonb; r record; z jsonb; snap jsonb := '{}'::jsonb; konf jsonb := '[]'::jsonb;
  pro jsonb := '{}'::jsonb; idx int; rc int; n_um int := 0; n_ko int := 0; n_ab int := 0;
  dups uuid[] := array(select (x->>'dup')::uuid from jsonb_array_elements(${lit(p)}::jsonb) x);
  hat_agg boolean := to_regclass('public.agg_ma_stunden') is not null;
  agg_vor jsonb; agg_nach jsonb; login_vor jsonb; login_nach jsonb;
begin
  -- Login-Wache (Befund 1 K3-PRÜFER-B) : kein Profil beider Fichen darf sich ändern.
  select coalesce(jsonb_agg(jsonb_build_array(p.id, p.mitarbeiter_uuid, p.mitarbeiter_id) order by p.id), '[]'::jsonb) into login_vor
    from public.profiles p where p.mitarbeiter_uuid = any(beide) or p.mitarbeiter_id = any(beide::text[]);
  -- Stunden-Wache (Auflage K4-PRÜFER-Y) : die Summe beider Fichen bleibt gleich.
  if hat_agg then
    execute 'select jsonb_build_object(''min'', coalesce(sum(netto_min), 0), ''anz'', coalesce(sum(bestaetigt), 0)) from public.agg_ma_stunden where mitarbeiter_id = any($1)' into agg_vor using beide;
  end if;
  begin
    -- Die Sicherung trägt ALLE Zeilen beider Fichen (auch die, die Trigger danach
    -- verändern : Aggregate, Konto, Zuordnungen) und die beiden Fichen selbst.
    for sp in select * from jsonb_array_elements(alle) loop
      execute format('select coalesce(jsonb_agg(to_jsonb(x)), ''[]''::jsonb) from %s x where %I = any($1)', sp->>'t', sp->>'c') into z using beide;
      if jsonb_array_length(z) > 0 then snap := snap || jsonb_build_object(sp->>'name', z); end if;
    end loop;
    insert into public.sicherungen (art, kv_key, welt, wer, quelle, schluessel, grund, inhalt, source_key)
    values ('manuell', 'backup:${QUELLE}', 'real', ${lit(QUELLE)}, ${lit(QUELLE)}, (select count(*) from jsonb_object_keys(snap)),
      'Doppelte Mitarbeiter-Fichen auf die aktive Fiche zusammengeführt : alle Zeilen beider Fichen vor dem Umhängen.',
      jsonb_build_object('werkzeug', ${lit(QUELLE)}, 'paare', paare, 'zeilen', snap,
        'fichen', (select coalesce(jsonb_agg(to_jsonb(m)), '[]'::jsonb) from public.mitarbeiter m where m.id = any(beide))),
      ${lit(sourceKey)});
    idx := 0;
    for pa in select * from jsonb_array_elements(paare) loop
      idx := idx + 1;
      for sp in select * from jsonb_array_elements(spalten) loop
        for r in execute format('select ctid from %s where %I = $1', sp->>'t', sp->>'c') using (pa->>'dup')::uuid loop
          begin
            execute format('update %s set %I = $1 where ctid = $2 and %I = $3', sp->>'t', sp->>'c', sp->>'c') using (pa->>'aktiv')::uuid, r.ctid, (pa->>'dup')::uuid;
            get diagnostics rc = row_count;
            if rc = 1 then
              n_um := n_um + 1;
              pro := jsonb_set(pro, array[sp->>'name'], to_jsonb(coalesce((pro->>(sp->>'name'))::int, 0) + 1));
            else
              n_ko := n_ko + 1;
              konf := konf || jsonb_build_object('paar', idx, 'spalte', sp->>'name', 'sqlstate', 'uebersprungen');
            end if;
          exception when others then
            n_ko := n_ko + 1;
            konf := konf || jsonb_build_object('paar', idx, 'spalte', sp->>'name', 'sqlstate', sqlstate);
          end;
        end loop;
      end loop;
    end loop;
    ${ablegen ? `-- Rückfall-Entscheid : das Duplikat ablegen (deleted_at), damit der KV-Spiegel es nicht mehr findet.
    update public.mitarbeiter set deleted_at = now() where id = any(dups) and deleted_at is null;
    get diagnostics n_ab = row_count;` : "-- ohne --duplikat-ablegen : die Fichen bleiben, wie sie sind."}
    if n_um + n_ab = 0 then raise exception using errcode = 'ZM001', message = 'nichts umgehängt'; end if;
    select coalesce(jsonb_agg(jsonb_build_array(p.id, p.mitarbeiter_uuid, p.mitarbeiter_id) order by p.id), '[]'::jsonb) into login_nach
      from public.profiles p where p.mitarbeiter_uuid = any(beide) or p.mitarbeiter_id = any(beide::text[])
        or p.id in (select (x->>0)::uuid from jsonb_array_elements(login_vor) x);
    if login_nach is distinct from login_vor then
      raise exception using errcode = 'ZM004', message = 'Login-Wache : ein Profil der beiden Fichen hat sich verändert — alles zurückgerollt';
    end if;
    if hat_agg then
      execute 'select jsonb_build_object(''min'', coalesce(sum(netto_min), 0), ''anz'', coalesce(sum(bestaetigt), 0)) from public.agg_ma_stunden where mitarbeiter_id = any($1)' into agg_nach using beide;
      if agg_nach is distinct from agg_vor then
        raise exception using errcode = 'ZM002', message = 'Stunden-Wache : die agg_ma_stunden-Summe beider Fichen hat sich verändert — alles zurückgerollt';
      end if;
    end if;
    update public.sicherungen
      set inhalt = inhalt || jsonb_build_object('ergebnis', jsonb_build_object('umgehaengt', n_um, 'konflikte', n_ko, 'abgelegt', n_ab,
        'spalten', pro, 'konflikt_liste', konf, 'agg_vor', agg_vor, 'agg_nach', agg_nach))
      where source_key = ${lit(sourceKey)};
  -- Genau ZM001 : ein Code auf …000 stünde für die ganze Klasse und schluckte die Stunden-Wache.
  exception when sqlstate 'ZM001' then null;
  end;
end $zf$;`;
}

/** Der Rückweg-Block : aus der Skript-Sicherung zurück, eine Transaktion. */
export function rueckwegBlock(schluessel) {
  return `do $rw$
declare
  s record; pa jsonb; k text; zeile jsonb; sch text; tab text; col text; pk text[]; bed text;
  rc int; n_zu int := 0; n_ohne_pk int := 0; n_fi int := 0; n_lo int := 0;
begin
  select id, inhalt, verwendet_am into s from public.sicherungen
    where quelle = ${lit(QUELLE)} and source_key = ${lit(schluessel)} for update;
  if not found then raise exception using errcode = 'ZM003', message = 'Sicherung nicht gefunden'; end if;
  for pa in select * from jsonb_array_elements(s.inhalt->'paare') loop
    for k in select jsonb_object_keys(coalesce(s.inhalt->'ergebnis'->'spalten', '{}'::jsonb)) loop
      sch := split_part(k, '.', 1); tab := split_part(k, '.', 2); col := split_part(k, '.', 3);
      pk := array(select a.attname::text from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any(i.indkey)
        where i.indrelid = format('%I.%I', sch, tab)::regclass and i.indisprimary order by a.attnum);
      if cardinality(pk) = 0 then n_ohne_pk := n_ohne_pk + 1; continue; end if;
      for zeile in select value from jsonb_array_elements(coalesce(s.inhalt->'zeilen'->k, '[]'::jsonb)) where value->>col = pa->>'dup' loop
        -- Steht die Spalte selbst im Primärschlüssel, trägt die Zeile jetzt das Ziel.
        select string_agg(case when x = col then format('%I::text = %L', x, pa->>'aktiv') else format('%I::text = %L', x, zeile->>x) end, ' and ')
          into bed from unnest(pk) x;
        execute format('update %I.%I set %I = $1 where %I = $2 and %s', sch, tab, col, col, bed) using (pa->>'dup')::uuid, (pa->>'aktiv')::uuid;
        get diagnostics rc = row_count;
        n_zu := n_zu + rc;
      end loop;
    end loop;
  end loop;
  -- Ein --duplikat-ablegen zurücknehmen : nur, wo die Fiche vorher nicht abgelegt war.
  update public.mitarbeiter m set deleted_at = null
    where m.deleted_at is not null and exists (select 1 from jsonb_array_elements(s.inhalt->'fichen') f
      where (f->>'id')::uuid = m.id and f->>'deleted_at' is null)
      and m.id in (select (x->>'dup')::uuid from jsonb_array_elements(s.inhalt->'paare') x);
  get diagnostics n_fi = row_count;
  -- Ein getrenntes Login (profiles.mitarbeiter_uuid null) aus der Sicherung zurückschreiben —
  -- nur Logins, die auf ein DUPLIKAT zeigten ; ein Login des Ziels bleibt, wie es heute ist.
  update public.profiles p set mitarbeiter_uuid = (z->>'mitarbeiter_uuid')::uuid
    from jsonb_array_elements(coalesce(s.inhalt->'zeilen'->'public.profiles.mitarbeiter_uuid', '[]'::jsonb)) z
    where p.id = (z->>'id')::uuid and p.mitarbeiter_uuid is null
      and z->>'mitarbeiter_uuid' in (select x->>'dup' from jsonb_array_elements(s.inhalt->'paare') x);
  get diagnostics n_lo = row_count;
  update public.sicherungen set verwendet_am = coalesce(verwendet_am, now()),
    inhalt = inhalt || jsonb_build_object('rueckweg', coalesce(inhalt->'rueckweg', '[]'::jsonb)
      || jsonb_build_array(jsonb_build_object('am', now(), 'zurueck', n_zu, 'fichen', n_fi, 'login', n_lo, 'ohne_pk', n_ohne_pk)))
    where id = s.id;
end $rw$;`;
}

/** Der Rückweg, ohne process : Vorschau (was die Sicherung trägt) oder mit `ja` zurück. */
export async function rueckweg({ lesen, schreiben, schluessel, ja = false, log = console.log, fehler = console.error }) {
  const k = txt(schluessel);
  if (!/^[\w:.|-]{10,200}$/.test(k)) { fehler("Rückweg : Schlüssel unlesbar — nichts gelesen."); return { exit: 3 }; }
  let s;
  try { s = await lesen(`select inhalt->'ergebnis' as ergebnis, jsonb_array_length(inhalt->'paare') as paare, verwendet_am is not null as verwendet
      from public.sicherungen where quelle = ${lit(QUELLE)} and source_key = ${lit(k)}`); }
  catch (e) { fehler("Lesefehler — nichts geschrieben :", kurz(e)); return { exit: 3 }; }
  if (!s.length) { fehler("Rückweg : keine Sicherung dieses Werkzeugs mit diesem Schlüssel — nichts geschrieben."); return { exit: 3 }; }
  const erg = typeof s[0].ergebnis === "string" ? JSON.parse(s[0].ergebnis) : s[0].ergebnis || {};
  log(`RÜCKWEG-VORSCHAU · ${s[0].paare} Paar(e) · umgehängt waren ${erg.umgehaengt ?? 0} Zeile(n), abgelegt ${erg.abgelegt ?? 0}${s[0].verwendet ? " · schon einmal zurückgegangen" : ""}`);
  for (const [sp, n] of Object.entries(erg.spalten || {}).sort()) log(`   ${sp} : ${n}`);
  if (!ja) { log("Nur Vorschau — zurück erst mit --ja."); return { exit: 0, geschrieben: false }; }
  try { await schreiben(rueckwegBlock(k)); }
  catch (e) { fehler("Schreibfehler — die Transaktion ist zurückgerollt :", kurz(e)); return { exit: 1, geschrieben: false }; }
  const r = await lesen(`select inhalt->'rueckweg'->-1 as letzt from public.sicherungen where quelle = ${lit(QUELLE)} and source_key = ${lit(k)}`);
  const l = r[0] && (typeof r[0].letzt === "string" ? JSON.parse(r[0].letzt) : r[0].letzt);
  log(`ZURÜCK · ${l?.zurueck ?? 0} Zeile(n) zurück aufs Duplikat · ${l?.fichen ?? 0} Fiche(n) wieder aufgenommen · ${l?.login ?? 0} Login(s) wieder verknüpft${l?.ohne_pk ? ` · ${l.ohne_pk} Spalte(n) ohne Primärschlüssel NICHT zurück` : ""}`);
  return { exit: 0, geschrieben: true, zurueck: l?.zurueck ?? 0, fichen: l?.fichen ?? 0, login: l?.login ?? 0 };
}

/** Zählt je Duplikat die Identitäts-Kopien ohne FK (id, source_key, namens_schluessel) und app_state. */
function kopienAbfrage(kopien, dups) {
  const arr = `array[${dups.map(lit).join(",")}]::uuid[]`;
  const werte = `(select m.id, array_remove(array[m.id::text, m.source_key${KOPIE_NAMENSFN}], null) as w from public.mitarbeiter m where m.id = any(${arr}))`;
  const teile = kopien.map((k) => `select ${lit(spalteName(k))} as spalte, d.id::text as dup, count(x.*)::int as n
    from ${werte} d left join ${tabelleSql(k)} x on x.${qid(k.spalte)}::text = any(d.w) group by d.id`);
  teile.push(`select 'public.app_state (value)' as spalte, d.id::text as dup, count(x.*)::int as n
    from ${werte} d left join public.app_state x on exists (select 1 from unnest(d.w) v where length(v) >= 6 and strpos(x.value::text, v) > 0) group by d.id`);
  return teile.join("\nunion all\n");
}
const KOPIE_NAMENSFN = ", case when to_regprocedure('public.namens_schluessel(text)') is not null then public.namens_schluessel(m.name) end";

/**
 * Der Ablauf, ohne process. `lesen(q)` liefert Zeilen (read-only),
 * `schreiben(q)` führt den Block aus. Gibt { exit, geschrieben, paare, ergebnis } zurück.
 */
export async function zusammenfuehren({ lesen, schreiben, paare, ja = false, ablegen = false, rueckfallHinnehmen = false,
  maxMb = MAX_MB, sicherungMaxH = SICHERUNG_MAX_H, gesamtsicherungExtern = false, log = console.log, fehler = console.error }) {
  const ids = [...new Set(paare.flat())];
  let fichen, katalog, kopien;
  try {
    katalog = await lesen(KATALOG);
    kopien = await lesen(KOPIEN_KATALOG);
    fichen = await lesen(`select m.id::text as id, (m.aktiv and m.deleted_at is null) as lebt, (m.deleted_at is not null) as abgelegt,
      ${KOPIE_NAMENSFN.slice(2)} as nk,
      (select count(*) from public.profiles p where p.mitarbeiter_uuid = m.id or p.mitarbeiter_id = m.id::text
         or (m.source_key is not null and p.mitarbeiter_id = m.source_key))::int as login,
      (select count(*) from public.profiles p join auth.users au on au.id = p.id where p.mitarbeiter_uuid = m.id or p.mitarbeiter_id = m.id::text
         or (m.source_key is not null and p.mitarbeiter_id = m.source_key))::int as login_auth
      from public.mitarbeiter m where m.id = any(array[${ids.map(lit).join(",")}]::uuid[])`);
  } catch (e) {
    fehler("Lesefehler — nichts geschrieben :", kurz(e));
    return { exit: 3, geschrieben: false, paare: [] };
  }
  const breit = katalog.filter((k) => Number(k.breite) !== 1);
  const einspaltig = katalog.filter((k) => Number(k.breite) === 1);
  const spalten = einspaltig.filter((k) => !auslassGrund(k));
  const ausgelassen = einspaltig.filter((k) => auslassGrund(k));
  const fiche = new Map(fichen.map((f) => [f.id, f]));

  // Ziel je Paar : genau eine lebende Fiche.
  const plan = [];
  let unklar = 0;
  paare.forEach(([a, b], i) => {
    const fa = fiche.get(a), fb = fiche.get(b);
    if (!fa || !fb) { unklar++; log(`Paar #${i + 1} : UNKLAR — ${!fa && !fb ? "beide Fichen" : "eine Fiche"} nicht gefunden.`); return; }
    if (fa.lebt === fb.lebt) { unklar++; log(`Paar #${i + 1} : UNKLAR — ${fa.lebt ? "beide" : "keine"} aktiv.`); return; }
    const [dup, aktiv] = fa.lebt ? [b, a] : [a, b];
    plan.push({ nr: i + 1, dup, aktiv, ziel: fa.lebt ? 1 : 2 });
  });
  for (const p of plan) {
    if (plan.some((q) => q.dup === p.aktiv)) { unklar++; log(`Paar #${p.nr} : UNKLAR — das Ziel ist anderswo Duplikat.`); }
    if (plan.some((q) => q !== p && q.dup === p.dup)) { unklar++; log(`Paar #${p.nr} : UNKLAR — das Duplikat steht in mehreren Paaren.`); }
  }

  // Vorschau : je Paar die Zeilen am Duplikat — umzuhängen, ausgelassen, Kopien ohne FK.
  const dups = plan.map((p) => p.dup);
  const zaehlen = (l) => (dups.length && l.length
    ? lesen(l.map((k) => `select ${lit(spalteName(k))} as spalte, ${qid(k.spalte)}::text as dup, count(*)::int as n from ${tabelleSql(k)} where ${qid(k.spalte)} = any(array[${dups.map(lit).join(",")}]::uuid[]) group by 2`).join("\nunion all\n"))
    : []);
  let zaehl, zaehlAus, zaehlKopien, aggZeilen, groesse, alter;
  try {
    zaehl = await zaehlen(spalten);
    zaehlAus = await zaehlen(ausgelassen);
    zaehlKopien = dups.length ? await lesen(kopienAbfrage(kopien, dups)) : [];
    const alleIds = plan.flatMap((p) => [p.dup, p.aktiv]);
    const arr = `array[${alleIds.map(lit).join(",")}]::uuid[]`;
    aggZeilen = alleIds.length && einspaltig.some((k) => spalteName(k) === "public.agg_ma_stunden.mitarbeiter_id")
      ? await lesen(`select mitarbeiter_id::text as id, coalesce(sum(netto_min), 0)::int as min, coalesce(sum(bestaetigt), 0)::int as anz from public.agg_ma_stunden where mitarbeiter_id = any(${arr}) group by 1`)
      : [];
    groesse = alleIds.length && einspaltig.length
      ? await lesen(einspaltig.map((k) => `select coalesce(sum(pg_column_size(x.*)), 0)::bigint as b from ${tabelleSql(k)} x where ${qid(k.spalte)} = any(${arr})`).join("\nunion all\n"))
      : [];
    // Befund 2 K3-PRÜFER-B : nur eine echte Sicherung zählt — welt 'real', mit Inhalt oder Datei.
    alter = await lesen(`select extract(epoch from now() - erstellt_am) / 3600 as h, art::text as art, coalesce(quelle, '-') as quelle
      from public.sicherungen s
      where coalesce(s.quelle, '') <> ${lit(QUELLE)} and s.welt = 'real'
        and (s.datei_id is not null or (jsonb_typeof(s.inhalt) = 'object' and s.inhalt <> '{}'::jsonb) or (jsonb_typeof(s.inhalt) = 'array' and jsonb_array_length(s.inhalt) > 0)
          -- der Tabellen-Weg der App (backup.js tabellenFotografieren) : inhalt {} und die Tabellen in sicherung_tabellen
          or (to_regclass('public.sicherung_tabellen') is not null and exists (select 1 from public.sicherung_tabellen t where t.sicherung_id = s.id)))
      order by erstellt_am desc limit 1`);
  } catch (e) {
    fehler("Lesefehler — nichts geschrieben :", kurz(e));
    return { exit: 3, geschrieben: false, paare: [] };
  }
  const jeDup = (rows, dup) => {
    const o = {};
    for (const z of rows) if (z.dup === dup && Number(z.n)) o[z.spalte] = Number(z.n);
    return o;
  };
  const bericht = plan.map((p) => {
    const sp = jeDup(zaehl, p.dup);
    const fd = fiche.get(p.dup), fa = fiche.get(p.aktiv);
    const agg = (id) => { const z = aggZeilen.find((x) => x.id === id); return { min: Number(z?.min || 0), anz: Number(z?.anz || 0) }; };
    return { nr: p.nr, ziel: p.ziel, zeilen: Object.values(sp).reduce((s, x) => s + x, 0), spalten: sp,
      rueckfall: fd.abgelegt ? null : { namensgleich: Boolean(fd.nk && fd.nk === fa.nk) },
      stunden: { duplikat: agg(p.dup), aktiv: agg(p.aktiv) },
      ausgelassen: jeDup(zaehlAus, p.dup), kopien: jeDup(zaehlKopien, p.dup),
      login: { duplikat: fd.login, duplikat_auth: fd.login_auth, aktiv: fa.login, aktiv_auth: fa.login_auth } };
  });

  log(`VORSCHAU · ${spalten.length} FK-Spalten aus dem Katalog umzuhängen, ${ausgelassen.length} ausgelassen · ${paare.length} Paar(e)`);
  for (const b of bericht) {
    log(`Paar #${b.nr} : Ziel = Glied ${b.ziel} (aktiv) · ${b.zeilen} Zeile(n) am Duplikat umzuhängen`);
    for (const [k, v] of Object.entries(b.spalten).sort()) log(`   ${k} : ${v}`);
    for (const [k, v] of Object.entries(b.ausgelassen).sort()) {
      const g = auslassGrund(ausgelassen.find((x) => spalteName(x) === k));
      log(`   AUSGELASSEN ${k} : ${v} (${g})`);
    }
    for (const [k, v] of Object.entries(b.kopien).sort()) log(`   KOPIE ohne FK ${k} : ${v} — nicht angeglichen`);
    log(`   STUNDEN agg_ma_stunden vorher : Duplikat ${b.stunden.duplikat.min} min / ${b.stunden.duplikat.anz} · aktiv ${b.stunden.aktiv.min} min / ${b.stunden.aktiv.anz} · Summe ${b.stunden.duplikat.min + b.stunden.aktiv.min} min`);
    if (b.rueckfall && b.login.duplikat) log(`   ABLEGEN NICHT MÖGLICH : das Duplikat hat ein Login — deleted_at würde es trennen (trg_96_profil_link). Erst das Login klären, oder --rueckfall-hinnehmen.`);
    if (b.rueckfall) log(`   RÜCKFALL : das Duplikat ist nicht abgelegt — der KV-Spiegel kann umgehängte Bestätigungen zurückhängen (Namensschlüssel ${b.rueckfall.namensgleich ? "GLEICH, Treffer zufällig" : "verschieden, Treffer über den Namen im KV"}).`);
    if (b.login.duplikat) log(`   LOGIN am Duplikat : ${b.login.duplikat} Profil(e), ${b.login.duplikat_auth} mit auth-Konto — NUR GEMELDET, nicht verändert${b.login.aktiv ? ` ; die aktive Fiche hat selbst ${b.login.aktiv} Profil(e)` : ""}.`);
  }
  if (breit.length) log(`HINWEIS : ${breit.length} mehrspaltige(r) FK auf mitarbeiter — nicht umgehängt.`);
  const mb = groesse.reduce((s, z) => s + Number(z.b || 0), 0) / 1048576;
  const sicherungH = alter[0] && alter[0].h != null ? Number(alter[0].h) : null;
  log(`SICHERUNG des Skripts geschätzt : ${mb.toFixed(2)} MB (Grenze ${maxMb} MB) · jüngste fremde Sicherung : ${sicherungH == null ? "keine (welt real, mit Inhalt)" : `vor ${sicherungH.toFixed(1)} h (art ${alter[0].art}, quelle ${alter[0].quelle})`}`);
  const vorbed = { unklar, mb, sicherungH };
  if (unklar) { fehler(`${unklar} Paar(e) UNKLAR — nichts geschrieben.`); return { exit: 3, geschrieben: false, paare: bericht, vorbed }; }

  const offenAblegen = ablegen ? bericht.filter((b) => b.rueckfall).length : 0;
  const summe = bericht.reduce((s, b) => s + b.zeilen, 0) + offenAblegen;
  if (!ja) { log(`Nur Vorschau (${summe} Änderung(en)) — geschrieben wird erst mit --ja.`); return { exit: 0, geschrieben: false, paare: bericht, vorbed }; }
  if (!summe) { log("Nichts zu tun — nichts geschrieben."); return { exit: 0, geschrieben: false, paare: bericht, vorbed }; }
  // Vorbedingungen für --ja (Auflagen K4-PRÜFER-Y, Hinweis H1 K3-PRÜFER-B).
  const fehlt = [];
  if (bericht.some((b) => b.rueckfall) && !ablegen && !rueckfallHinnehmen) fehlt.push("RÜCKFALL-Entscheid fehlt : --duplikat-ablegen oder --rueckfall-hinnehmen");
  if (ablegen && rueckfallHinnehmen) fehlt.push("--duplikat-ablegen und --rueckfall-hinnehmen schließen sich aus");
  for (const b of bericht) if (ablegen && b.rueckfall && b.login.duplikat) fehlt.push(`Paar #${b.nr} : --duplikat-ablegen verweigert — das Duplikat hat ein Login, deleted_at würde es trennen`);
  if (mb > maxMb) fehlt.push(`die Sicherung wäre ${mb.toFixed(2)} MB > ${maxMb} MB : in kleinere Gruppen teilen`);
  if (!gesamtsicherungExtern && (sicherungH == null || sicherungH > sicherungMaxH)) fehlt.push(`keine Gesamtsicherung jünger als ${sicherungMaxH} h in public.sicherungen : zuerst sichern, oder --gesamtsicherung-extern`);
  if (fehlt.length) { for (const f of fehlt) fehler(`VORBEDINGUNG : ${f}`); fehler("Nichts geschrieben."); return { exit: 3, geschrieben: false, paare: bericht, vorbed }; }

  const sourceKey = `${QUELLE}|${new Date().toISOString()}|${randomUUID()}`;
  try { await schreiben(schreibBlock(plan.map((p) => [p.dup, p.aktiv]), spalten, einspaltig, sourceKey, { ablegen })); }
  catch (e) { fehler("Schreibfehler — die Transaktion ist zurückgerollt :", kurz(e)); return { exit: 1, geschrieben: false, paare: bericht }; }
  let s;
  try { s = await lesen(`select inhalt->'ergebnis' as ergebnis from public.sicherungen where source_key = ${lit(sourceKey)}`); }
  catch (e) { fehler("Geschrieben, aber das Ergebnis ist unlesbar :", kurz(e)); return { exit: 1, geschrieben: true, paare: bericht }; }
  if (!s.length) { log(`Nichts umgehängt (${summe} Zeile(n) bleiben als Konflikt am Duplikat) — keine Sicherung, nichts geändert.`); return { exit: 0, geschrieben: false, paare: bericht }; }
  const erg = typeof s[0].ergebnis === "string" ? JSON.parse(s[0].ergebnis) : s[0].ergebnis;
  log(`GESCHRIEBEN · Sicherung in public.sicherungen (quelle ${QUELLE}) · umgehängt ${erg.umgehaengt} · Konflikte ${erg.konflikte} · abgelegt ${erg.abgelegt}`);
  log(`   RÜCKWEG-SCHLÜSSEL : ${sourceKey}`);
  for (const k of erg.konflikt_liste || []) log(`   KONFLIKT Paar #${k.paar} ${k.spalte} (${k.sqlstate}) — Zeile bleibt am Duplikat`);
  if (erg.agg_vor) log(`   STUNDEN-WACHE agg_ma_stunden beider Fichen : vorher ${erg.agg_vor.min} min / ${erg.agg_vor.anz} · nachher ${erg.agg_nach.min} min / ${erg.agg_nach.anz} — gleich`);
  // Nachher je Paar : was am Duplikat bleibt (Altbestand ohne verbuchte Zuweisung bleibt dort).
  try {
    const nach = await lesen(`select mitarbeiter_id::text as id, coalesce(sum(netto_min), 0)::int as min from public.agg_ma_stunden where mitarbeiter_id = any(array[${plan.flatMap((p) => [p.dup, p.aktiv]).map(lit).join(",")}]::uuid[]) group by 1`);
    for (const p of plan) {
      const m = (id) => Number(nach.find((x) => x.id === id)?.min || 0);
      log(`   Paar #${p.nr} STUNDEN nachher : Duplikat ${m(p.dup)} min · aktiv ${m(p.aktiv)} min`);
    }
  } catch { /* nur Bericht */ }
  return { exit: 0, geschrieben: true, paare: bericht, vorbed, schluessel: sourceKey, ergebnis: { umgehaengt: erg.umgehaengt, konflikte: erg.konflikte, abgelegt: erg.abgelegt, spalten: erg.spalten, agg_vor: erg.agg_vor, agg_nach: erg.agg_nach } };
}

async function api(ref, token, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(300_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`API ${r.status}`);
  return JSON.parse(t);
}

/** Paare aus den Argumenten ; eine Datei muss außerhalb des Repos liegen. */
export function paareAusArgs(argv) {
  const einzeln = argv.flatMap((a, i) => (a === "--paar" ? [argv[i + 1]] : []));
  const di = argv.indexOf("--paare");
  let text = einzeln.map((p) => txt(p).replace(":", " ")).join("\n");
  if (di >= 0) {
    const pfad = realpathSync(resolve(txt(argv[di + 1])));
    const rel = relative(realpathSync(REPO), pfad);
    if (!rel.startsWith("..") && !isAbsolute(rel)) throw new Error("die Paare-Datei liegt im Repo — sie gehört nach außerhalb");
    text += "\n" + readFileSync(pfad, "utf8");
  }
  const p = paareLesen(text.trim().startsWith("[") ? text.trim() : text);
  if (!p.length) throw new Error("keine Paare");
  return p;
}

async function main() {
  const argv = process.argv.slice(2);
  const z = zugangPruefen(argv, process.env);
  if (z.exit) { console.error(z.grund); process.exit(z.exit); }
  const lesenApi = (q) => api(z.ref, z.token, `begin transaction read only;\n${q};\nrollback;`);
  if (argv.includes("--rueckweg")) {
    console.log("Umgebung:", z.ref === STAGING ? "Staging" : "PRODUKTION", "· RÜCKWEG ·", argv.includes("--ja") ? "SCHREIBEN (--ja)" : "nur Vorschau");
    const r = await rueckweg({ lesen: lesenApi, schreiben: (q) => api(z.ref, z.token, q), schluessel: argv[argv.indexOf("--rueckweg") + 1], ja: argv.includes("--ja") });
    process.exit(r.exit);
  }
  let paare;
  try { paare = paareAusArgs(argv); }
  catch (e) { console.error("Paare unlesbar — nichts gelesen :", e instanceof SyntaxError ? "kein gültiges JSON" : e && e.code ? `Datei : ${e.code}` : String((e && e.message) || e).slice(0, 120)); process.exit(3); }
  console.log("Umgebung:", z.ref === STAGING ? "Staging" : "PRODUKTION", "·", argv.includes("--ja") ? "SCHREIBEN (--ja)" : "nur Vorschau");
  const r = await zusammenfuehren({
    lesen: lesenApi,
    schreiben: (q) => api(z.ref, z.token, q),
    paare,
    ja: argv.includes("--ja"),
    ablegen: argv.includes("--duplikat-ablegen"),
    rueckfallHinnehmen: argv.includes("--rueckfall-hinnehmen"),
    gesamtsicherungExtern: argv.includes("--gesamtsicherung-extern"),
    maxMb: argv.includes("--max-mb") ? Number(argv[argv.indexOf("--max-mb") + 1]) || MAX_MB : MAX_MB,
  });
  process.exit(r.exit);
}

if (import.meta.url === `file://${process.argv[1]}` || (process.argv[1] && import.meta.url === `file://${resolve(process.argv[1])}`)) {
  main().catch((e) => { console.error("Fehler :", kurz(e)); process.exit(3); });
}
