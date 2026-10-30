#!/usr/bin/env node
// ============================================================
//  K3-DUPLIKATE-WERKZEUG · 30.10.2026 — DOPPELTE MITARBEITER-FICHEN
//  AUF DIE AKTIVE FICHE ZUSAMMENFÜHREN (Koordinator #20 6516087528, Punkt 2)
//
//    SUPABASE_ACCESS_TOKEN=… node scripts/staging/mitarbeiter-zusammenfuehren.mjs \
//      --ref <ref> (--paar <uuid>:<uuid> … | --paare <datei>) [--ja] [--prod]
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
//  EXIT 0 Vorschau oder Lauf fertig · 1 kein Token / Schreibfehler ·
//       2 Ref verweigert (vor jedem Netzaufruf) · 3 Paare unlesbar oder
//       unklar, Lesefehler — dann wird nichts geschrieben.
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
export function schreibBlock(paare, spalten, alleSpalten, sourceKey) {
  const p = JSON.stringify(paare.map(([dup, aktiv]) => ({ dup, aktiv })));
  const sj = (l) => JSON.stringify(l.map((k) => ({ name: spalteName(k), t: tabelleSql(k), c: k.spalte })));
  return `do $zf$
declare
  paare jsonb := ${lit(p)}::jsonb;
  spalten jsonb := ${lit(sj(spalten))}::jsonb;
  alle jsonb := ${lit(sj(alleSpalten))}::jsonb;
  beide uuid[] := array(select (x->>k)::uuid from jsonb_array_elements(${lit(p)}::jsonb) x, unnest(array['dup', 'aktiv']) k);
  sp jsonb; pa jsonb; r record; z jsonb; snap jsonb := '{}'::jsonb; konf jsonb := '[]'::jsonb;
  pro jsonb := '{}'::jsonb; idx int; rc int; n_um int := 0; n_ko int := 0;
begin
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
    if n_um = 0 then raise exception using errcode = 'ZF000', message = 'nichts umgehängt'; end if;
    update public.sicherungen
      set inhalt = inhalt || jsonb_build_object('ergebnis', jsonb_build_object('umgehaengt', n_um, 'konflikte', n_ko, 'spalten', pro, 'konflikt_liste', konf))
      where source_key = ${lit(sourceKey)};
  exception when sqlstate 'ZF000' then null;
  end;
end $zf$;`;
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
export async function zusammenfuehren({ lesen, schreiben, paare, ja = false, log = console.log, fehler = console.error }) {
  const ids = [...new Set(paare.flat())];
  let fichen, katalog, kopien;
  try {
    katalog = await lesen(KATALOG);
    kopien = await lesen(KOPIEN_KATALOG);
    fichen = await lesen(`select m.id::text as id, (m.aktiv and m.deleted_at is null) as lebt,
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
  let zaehl, zaehlAus, zaehlKopien;
  try {
    zaehl = await zaehlen(spalten);
    zaehlAus = await zaehlen(ausgelassen);
    zaehlKopien = dups.length ? await lesen(kopienAbfrage(kopien, dups)) : [];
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
    return { nr: p.nr, ziel: p.ziel, zeilen: Object.values(sp).reduce((s, x) => s + x, 0), spalten: sp,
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
    if (b.login.duplikat) log(`   LOGIN am Duplikat : ${b.login.duplikat} Profil(e), ${b.login.duplikat_auth} mit auth-Konto — NUR GEMELDET, nicht verändert${b.login.aktiv ? ` ; die aktive Fiche hat selbst ${b.login.aktiv} Profil(e)` : ""}.`);
  }
  if (breit.length) log(`HINWEIS : ${breit.length} mehrspaltige(r) FK auf mitarbeiter — nicht umgehängt.`);
  if (unklar) { fehler(`${unklar} Paar(e) UNKLAR — nichts geschrieben.`); return { exit: 3, geschrieben: false, paare: bericht }; }

  const summe = bericht.reduce((s, b) => s + b.zeilen, 0);
  if (!ja) { log(`Nur Vorschau (${summe} Zeile(n)) — geschrieben wird erst mit --ja.`); return { exit: 0, geschrieben: false, paare: bericht }; }
  if (!summe) { log("Nichts zu tun — nichts geschrieben."); return { exit: 0, geschrieben: false, paare: bericht }; }

  const sourceKey = `${QUELLE}|${new Date().toISOString()}|${randomUUID()}`;
  try { await schreiben(schreibBlock(plan.map((p) => [p.dup, p.aktiv]), spalten, einspaltig, sourceKey)); }
  catch (e) { fehler("Schreibfehler — die Transaktion ist zurückgerollt :", kurz(e)); return { exit: 1, geschrieben: false, paare: bericht }; }
  let s;
  try { s = await lesen(`select inhalt->'ergebnis' as ergebnis from public.sicherungen where source_key = ${lit(sourceKey)}`); }
  catch (e) { fehler("Geschrieben, aber das Ergebnis ist unlesbar :", kurz(e)); return { exit: 1, geschrieben: true, paare: bericht }; }
  if (!s.length) { log(`Nichts umgehängt (${summe} Zeile(n) bleiben als Konflikt am Duplikat) — keine Sicherung, nichts geändert.`); return { exit: 0, geschrieben: false, paare: bericht }; }
  const erg = typeof s[0].ergebnis === "string" ? JSON.parse(s[0].ergebnis) : s[0].ergebnis;
  log(`GESCHRIEBEN · Sicherung in public.sicherungen (quelle ${QUELLE}) · umgehängt ${erg.umgehaengt} · Konflikte ${erg.konflikte}`);
  for (const k of erg.konflikt_liste || []) log(`   KONFLIKT Paar #${k.paar} ${k.spalte} (${k.sqlstate}) — Zeile bleibt am Duplikat`);
  return { exit: 0, geschrieben: true, paare: bericht, ergebnis: { umgehaengt: erg.umgehaengt, konflikte: erg.konflikte, spalten: erg.spalten } };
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
  let paare;
  try { paare = paareAusArgs(argv); }
  catch (e) { console.error("Paare unlesbar — nichts gelesen :", e instanceof SyntaxError ? "kein gültiges JSON" : e && e.code ? `Datei : ${e.code}` : String((e && e.message) || e).slice(0, 120)); process.exit(3); }
  console.log("Umgebung:", z.ref === STAGING ? "Staging" : "PRODUKTION", "·", argv.includes("--ja") ? "SCHREIBEN (--ja)" : "nur Vorschau");
  const r = await zusammenfuehren({
    lesen: (q) => api(z.ref, z.token, `begin transaction read only;\n${q};\nrollback;`),
    schreiben: (q) => api(z.ref, z.token, q),
    paare,
    ja: argv.includes("--ja"),
  });
  process.exit(r.exit);
}

if (import.meta.url === `file://${process.argv[1]}` || (process.argv[1] && import.meta.url === `file://${resolve(process.argv[1])}`)) {
  main().catch((e) => { console.error("Fehler :", kurz(e)); process.exit(3); });
}
