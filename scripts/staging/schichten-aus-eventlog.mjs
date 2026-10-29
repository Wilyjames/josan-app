// =============================================================================
// scripts/staging/schichten-aus-eventlog.mjs — K4-SCHICHTEN-WIEDERHER (29.10.2026,
// Koordinator #43 6509565934 Punkt 2, Entscheid des Inhabers 6509611437)
// =============================================================================
// Dreht auf STAGING zurück, was backfill Phase 1 (RPC backfill_woche_ersetzen,
// Migration 20261030400000) in der Spanne geschrieben hat, aus event_log allein.
//
//   node scripts/staging/schichten-aus-eventlog.mjs --ref <staging>            Vorschau (Standard)
//   node scripts/staging/schichten-aus-eventlog.mjs --ref <staging> --ja       Einspielen
//        [--von 2026-10-29T22:10:30Z] [--bis 2026-10-29T22:10:50Z] [--json]
//   Spanne HALBOFFEN : von ≤ am < bis. Der Standard-bis 22:10:50Z schließt eine
//   Transaktion ein, die um 22:10:49,xxx begann. Die Vorschau druckt min(am) und
//   max(am) der gefundenen Ereignisse : damit die Spanne prüfen.
//
// · event_log (Migration 20260717000003) : audit_zeile() schreibt je Zeile
//   typ = '<tabelle>.<insert|update|delete>', ref_id = id, akteur = auth.uid(),
//   payload = die Zeile (insert/delete) oder {alt, neu} (update). am = now(),
//   also der Beginn der Transaktion. Die RPC lief als service_role : akteur null.
//   tabelle = tg_table_name (Z. 172–176) : gelesen wird nur, wo typ und tabelle
//   übereinstimmen (eine untergeschobene Zeile mit fremder tabelle zählt nicht).
// · Je Zeile (tabelle, ref_id) zählt das ERSTE Ereignis der Spanne für den
//   Zustand davor (delete → Zeile, update → alt, insert → keine Zeile) und das
//   LETZTE für den Zustand danach. Ein Lauf stellt »davor« her, nur wenn die
//   Zeile heute noch »danach« ist (sonst Konflikt : gemeldet, übersprungen).
// · Gelesen : schichten, die Kaskaden-Kinder (zuweisungen, schicht_zeilen,
//   schicht_bestaetigungen, leistungsnachweise, … und deren Kaskaden) mit
//   insert/update/delete ; die set-null-Tabellen nur mit update. Tabellen ohne
//   Audit-Trigger führt event_log nicht : sie stehen als Lücke im Bericht.
// · Vorschau (ohne --ja) : nur lesende Anweisungen (Wache nurLesend), Zählung je
//   Woche, Tabelle und Aktion, Konflikte. Schreibt nichts.
// · --ja : ① Sicherung des Ist-Stands der betroffenen Zeilen in public.sicherungen
//   (art vor_wiederherstellung, inhalt.zeilen je Tabelle ; KEINE sicherung_tabellen-
//   Zeile, damit wiederherstellung_tabellen() diese Teil-Sicherung nie als ganze
//   Tabelle zurückspielt) ; ② EIN DO-Block = eine Transaktion, jede Zeile mit
//   eigener Wache und eigenem Unterblock ; ③ Bilanz in die Sicherung, Nachher-Zählung.
// · Idempotent : eine Zeile, die schon dem Zustand davor entspricht, ist »schon« ;
//   gibt es nichts zu tun, wird weder gesichert noch geschrieben.
// · Exit : 0 gut · 1 Fehler · 2 Ref/Argumente verweigert (vor jedem Zugriff) · 3 Konflikte.
// · BEDIENUNG, zu wissen :
//   – Exit 1 nach einem Netzabbruch während --ja beweist NICHT, dass nichts
//     eingespielt wurde (die Transaktion kann serverseitig durchgelaufen sein).
//     Danach eine neue Vorschau ; ein erneuter Lauf ist gefahrlos (idempotent,
//     jede Zeile mit Wache).
//   – Bleibt eine von der RPC eingefügte Zuweisung im Konflikt stehen, während
//     ihre Schicht zurückgesetzt wird (Version zählt hoch, dann zurück), meldet
//     zuweisung_benachrichtigen dem MA zweimal »Schicht geändert, bitte neu
//     bestätigen«.
// · Nur die Staging-Ref. Prod und jede andere Ref : Exit 2, bevor gelesen wird.
//   Das Token (SUPABASE_ACCESS_TOKEN) kommt aus der Umgebung und wird nie ausgegeben.
// =============================================================================
import process from "node:process";
import { pathToFileURL } from "node:url";
import { STAGING, PRODUKTION, nurLesend } from "../domaenen/verlauf-messung.mjs";

export const STANDARD = Object.freeze({ von: "2026-10-29T22:10:30Z", bis: "2026-10-29T22:10:50Z" });   // bis exklusiv
export const EXIT = Object.freeze({ OK: 0, FEHLER: 1, VERWEIGERT: 2, KONFLIKT: 3 });
export const QUELLE = "skript:staging/schichten-aus-eventlog";

export const KERN = "schichten";
// Einfüge-Reihenfolge der Kinder : schicht_zeilen.zuweisung_id → zuweisungen,
// schicht_bestaetigungen → schicht_zeilen und zuweisungen ; dann die Kaskaden
// zweiter Stufe (an zuweisungen und leistungsnachweise).
export const KINDER = Object.freeze(["zuweisungen", "schicht_zeilen", "schicht_bestaetigungen", "leistungsnachweise",
  "ln_schichten", "checkins", "psa_quittungen", "whatsapp_rueckmeldungen_17_07",
  "ln_ablehnungen", "ln_entscheidungen", "ln_baustellen", "ln_dateien"]);
// on delete set null : nur update-Ereignisse.
export const SET_NULL = Object.freeze(["material_bewegungen", "stellungnahmen", "sonstige_antraege",
  "durchfuehrung_befunde", "einsatz_kontrollen", "ist_zeiten", "anwesenheit_befunde", "anwesenheit_selbstmeldungen",
  "ln_klaerungen", "zeitbefunde", "whatsapp_rueckmeldungen", "planungs_faelle", "ln_zeitraum_freigaben"]);
// Spalten, die Trigger beim Zurückschreiben selbst setzen (setze_updated_at,
// zuweisung_basis, zuweisung_verbuchung, generiert) : beim Vergleich mit dem
// Zustand davor nicht maßgeblich.
export const IGNORIERT = Object.freeze(["updated_at", "verbucht_tag", "verbucht_min", "aktuelle_schicht_version", "ist_gruen"]);
// Eindeutige Schlüssel neben id (Spalte:Typ) : ein Wiedereinfügen darf keinen
// fremden belegen. Typisiert verglichen, damit der Index trägt.
export const EINDEUTIG = Object.freeze({
  schichten: [["source_key:text"], ["woche_id:uuid", "block_index:int", "wochentag:int"]],
  schicht_zeilen: [["source_key:text"], ["schicht_id:uuid", "zeilen_index:int"]],
  zuweisungen: [["schicht_id:uuid", "mitarbeiter_id:uuid"]],
});
const AKTIONEN = ["wiederherstellen", "zuruecksetzen", "entfernen", "schon", "konflikt"];

const ZEIT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,6})?(Z|[+-]\d{2}:\d{2})$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NAME = /^[a-z_][a-z0-9_]*$/;
const lit = (s) => `'${String(s).replace(/'/g, "''")}'`;
const liste = (xs) => `array[${xs.map(lit).join(", ")}]::text[]`;

/** Argumente prüfen. Ref zuerst : alles außer Staging ist verweigert. */
export function argumente(argv) {
  const a = { ref: null, von: STANDARD.von, bis: STANDARD.bis, ja: false, json: false };
  for (let i = 0; i < argv.length; i += 1) {
    const x = argv[i];
    if (x === "--ja") a.ja = true;
    else if (x === "--json") a.json = true;
    else if (x === "--ref" || x === "--von" || x === "--bis") { a[x.slice(2)] = argv[i + 1] ?? null; i += 1; }
    else return { ...a, fehler: `unbekanntes Argument : ${x}` };
  }
  if (a.ref === PRODUKTION) return { ...a, fehler: "Prod-Ref verweigert : dieses Skript ist nur für Staging" };
  if (a.ref !== STAGING) return { ...a, fehler: "--ref <staging> fehlt oder ist unbekannt (Erlaubnisliste : nur Staging)" };
  if (!ZEIT.test(String(a.von)) || !ZEIT.test(String(a.bis))) return { ...a, fehler: "--von/--bis : ISO-Zeit mit Zone, z. B. 2026-10-29T22:10:30Z" };
  return a;
}

// ---------------------------------------------------------------------------
// SQL
// ---------------------------------------------------------------------------

/** Welche Tabellen es gibt, welche event_log führt (audit_zeile), welche schicht_id tragen. */
export function katalogSql() {
  const alle = [KERN, ...KINDER, ...SET_NULL];
  return `select c.relname::text as tabelle,
      exists (select 1 from pg_trigger t join pg_proc f on f.oid = t.tgfoid
               where t.tgrelid = c.oid and not t.tgisinternal and f.proname = 'audit_zeile') as audit,
      exists (select 1 from information_schema.columns k
               where k.table_schema = 'public' and k.table_name = c.relname and k.column_name = 'schicht_id') as hat_schicht_id
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition
     and c.relname = any(${liste(alle)})
   order by 1`;
}

/** Aus dem Katalog : die gelesenen Tabellen und die Lücken. */
export function tabellenAus(katalog) {
  const k = Object.fromEntries((katalog || []).map((r) => [r.tabelle, r]));
  const da = (t) => k[t] && k[t].audit;
  return {
    kern: da(KERN) ? [KERN] : [],
    kinder: KINDER.filter(da),
    setNull: SET_NULL.filter(da),
    mitSchichtId: [...KINDER, ...SET_NULL].filter((t) => da(t) && k[t].hat_schicht_id),
    luecken: [KERN, ...KINDER, ...SET_NULL].filter((t) => k[t] && !k[t].audit),
    fehlen: [KERN, ...KINDER, ...SET_NULL].filter((t) => !k[t]),
  };
}

/** Der Filter der gelesenen Ereignisse : halboffene Spanne, akteur null, typ passend zu tabelle. */
export function evFilter({ von, bis }, tab) {
  if (!ZEIT.test(von) || !ZEIT.test(bis)) throw new Error("Zeit");
  const typen = [
    ...[...tab.kern, ...tab.kinder].flatMap((t) => [`${t}.insert`, `${t}.update`, `${t}.delete`]),
    ...tab.setNull.map((t) => `${t}.update`),
  ];
  return `e.am >= ${lit(von)}::timestamptz and e.am < ${lit(bis)}::timestamptz
       and e.akteur is null and e.ref_id is not null
       and e.typ = any(${liste(typen)})
       and e.tabelle = split_part(e.typ, '.', 1)`;
}

/** Die CTE-Kette bis `plan` : je Zeile vorher, nachher, ist, aktion, grund, woche, rang. */
export function planCte({ von, bis }, tab) {
  const alle = [...tab.kern, ...tab.kinder, ...tab.setNull];
  for (const t of alle) if (!NAME.test(t)) throw new Error(`Tabellenname ${t}`);
  if (!ZEIT.test(von) || !ZEIT.test(bis)) throw new Error("Zeit");
  const ign = `${liste(IGNORIERT)}`;
  const ist = alle.map((t) => `select ${lit(t)}::text as tabelle, t.id as ref_id, to_jsonb(t) as zeile from public.${t} t
      where t.id in (select k.ref_id from k where k.tabelle = ${lit(t)})`).join("\n    union all ");
  const belegt = Object.entries(EINDEUTIG).filter(([t]) => alle.includes(t)).flatMap(([t, schluessel]) => schluessel.map((sp) =>
    `(p0.tabelle = ${lit(t)} and exists (select 1 from public.${t} u where u.id <> p0.ref_id
        and ${sp.map((x) => { const [c, typ] = x.split(":"); return `u.${c} = (p0.vorher ->> ${lit(c)})::${typ}`; }).join(" and ")}
        and u.id not in (select q.ref_id from p0 q where q.tabelle = ${lit(t)} and q.aktion0 = 'entfernen')))`));
  const kinderRang = tab.kinder.length ? `array_position(${liste(tab.kinder)}, p.tabelle)` : "0";
  return `with ev as (
    select e.id, e.tabelle, e.ref_id, split_part(e.typ, '.', 2) as op, e.payload
      from public.event_log e
     where ${evFilter({ von, bis }, tab)}
  ), k as materialized (
    select ev.tabelle, ev.ref_id,
           (array_agg(case ev.op when 'delete' then ev.payload when 'update' then ev.payload -> 'alt' end order by ev.id))[1] as vorher,
           (array_agg(case ev.op when 'insert' then ev.payload when 'update' then ev.payload -> 'neu' end order by ev.id desc))[1] as nachher
      from ev group by ev.tabelle, ev.ref_id
  ), ist as materialized (
    ${ist}
  ), p0 as materialized (
    select k.tabelle, k.ref_id, k.vorher, k.nachher, i.zeile as ist,
           case when (i.zeile - ${ign}) is not distinct from (k.vorher - ${ign}) then 'schon'
                when i.zeile is not distinct from k.nachher then
                  case when k.vorher is null then 'entfernen' when k.nachher is null then 'wiederherstellen' else 'zuruecksetzen' end
                else 'konflikt' end as aktion0
      from k left join ist i on i.tabelle = k.tabelle and i.ref_id = k.ref_id
  ), p1 as (
    select p0.*,
           case when p0.aktion0 = 'konflikt' then 'Zeile seit dem Lauf geändert'
                when p0.aktion0 = 'wiederherstellen' and (${belegt.length ? belegt.join("\n                  or ") : "false"}) then 'Schlüssel neu belegt'
           end as grund1,
           (coalesce(p0.vorher ->> 'schicht_id', p0.nachher ->> 'schicht_id', p0.ist ->> 'schicht_id'))::uuid as sid,
           (p0.vorher ->> 'schicht_id')::uuid as sid_vorher
      from p0
  ), p2 as (
    select p1.*, case when p1.grund1 is not null then 'konflikt' else p1.aktion0 end as aktion1 from p1
  ), sch as materialized (
    select p2.ref_id, p2.aktion1, coalesce(p2.vorher ->> 'source_key', p2.nachher ->> 'source_key') as source_key
      from p2 where p2.tabelle = 'schichten'
  ), p3 as (
    select p2.*,
           case when p2.grund1 is not null then p2.grund1
                when p2.tabelle <> 'schichten' and p2.aktion1 in ('entfernen', 'wiederherstellen', 'zuruecksetzen')
                     and ps.aktion1 = 'konflikt' then 'Schicht im Konflikt'
                when p2.tabelle <> 'schichten' and p2.aktion1 in ('wiederherstellen', 'zuruecksetzen') and p2.sid_vorher is not null
                     and pv.aktion1 is distinct from 'wiederherstellen'
                     and (pv.aktion1 = 'entfernen' or not exists (select 1 from public.schichten s where s.id = p2.sid_vorher))
                  then 'Schicht fehlt'
           end as grund,
           ps.source_key as sid_source_key
      from p2
      left join sch ps on ps.ref_id = p2.sid
      left join sch pv on pv.ref_id = p2.sid_vorher
  ), plan as (
    select p.tabelle, p.ref_id, p.vorher, p.nachher, p.ist, p.grund,
           case when p.grund is not null then 'konflikt' else p.aktion1 end as aktion,
           coalesce(substring(coalesce(
             case when p.tabelle = 'schichten' then coalesce(p.vorher ->> 'source_key', p.nachher ->> 'source_key', p.ist ->> 'source_key') end,
             p.sid_source_key,
             (select s.source_key from public.schichten s where s.id = p.sid)
           ) from '^plan:([^:]+):'), 'ohne') as woche,
           case when p.grund is not null then 0
                when p.aktion1 = 'entfernen' and p.tabelle <> 'schichten' then 10
                when p.aktion1 = 'entfernen' then 20
                when p.aktion1 = 'zuruecksetzen' and p.tabelle = 'schichten' then 30
                when p.aktion1 = 'wiederherstellen' and p.tabelle = 'schichten' then 40
                when p.aktion1 = 'wiederherstellen' then 50 + coalesce(${kinderRang}, 0)
                when p.aktion1 = 'zuruecksetzen' then 90
                else 99 end as rang
      from p3 p
  )`;
}

export const ereignisseSql = ({ von, bis }, tab) => `select e.typ, (e.akteur is not null) as fremd, count(*)::int as n
    from public.event_log e
   where e.am >= ${lit(von)}::timestamptz and e.am < ${lit(bis)}::timestamptz
     and e.tabelle = any(${liste([...tab.kern, ...tab.kinder, ...tab.setNull])})
     and (e.tabelle = split_part(e.typ, '.', 1) or e.typ = 'schicht.version_erhoeht')
   group by 1, 2 order by 1, 2`;
const UTC = `'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'`;
export const spanneSql = (a, tab) => `select count(*)::int as n,
      to_char(min(e.am) at time zone 'UTC', ${UTC}) as min_am, to_char(max(e.am) at time zone 'UTC', ${UTC}) as max_am
    from public.event_log e where ${evFilter(a, tab)}`;
export const planZaehlungSql = (a, tab) => `${planCte(a, tab)}
  select plan.woche, plan.tabelle, plan.aktion, count(*)::int as n from plan group by 1, 2, 3 order by 1, 2, 3`;
export const konflikteSql = (a, tab) => `${planCte(a, tab)}
  select plan.tabelle, plan.ref_id, plan.woche, plan.grund from plan where plan.aktion = 'konflikt' order by 1, 2`;

/** Sicherung des Ist-Stands : die Zeilen jeder geplanten Zeile, dazu alle heutigen Kinder der betroffenen Schichten. */
export function sicherungSql(a, tab, stempel) {
  const kinder = tab.mitSchichtId.map((t) => `select ${lit(t)}::text, to_jsonb(t) from public.${t} t
        where t.schicht_id in (select s.ref_id from plan s where s.tabelle = 'schichten')`);
  const inhalt = `jsonb_build_object('skript', 'scripts/staging/schichten-aus-eventlog.mjs',
           'spanne', jsonb_build_object('von', ${lit(a.von)}, 'bis', ${lit(a.bis)}),
           'zeilen', coalesce((select jsonb_object_agg(je.tabelle, je.zeilen) from je), '{}'::jsonb),
           'anzahl', coalesce((select jsonb_object_agg(je.tabelle, je.n) from je), '{}'::jsonb))`;
  return `${planCte(a, tab)}, betroffen (tabelle, zeile) as (
    select plan.tabelle, plan.ist from plan where plan.ist is not null
    ${kinder.map((s) => `union ${s}`).join("\n    ")}
  ), je as (
    select b.tabelle, jsonb_agg(b.zeile order by b.zeile ->> 'id') as zeilen, count(*)::int as n from betroffen b group by b.tabelle
  ), inh as (select ${inhalt} as inhalt)
  insert into public.sicherungen (art, welt, wer, quelle, grund, gewicht_bytes, inhalt, source_key)
  select 'vor_wiederherstellung', 'real', 'Skript schichten-aus-eventlog', ${lit(QUELLE)},
         ${lit(`Rücknahme backfill Phase 1, event_log ${a.von} bis ${a.bis}`)},
         octet_length(inh.inhalt::text), inh.inhalt, ${lit(`${QUELLE}|${a.von}|${a.bis}|${stempel}`)}
    from inh
  returning id`;
}

/** Das Einspielen : EIN DO-Block (eine Transaktion), jede Zeile mit Wache im eigenen Unterblock. */
export function einspielenSql(a, tab, sicherungId) {
  if (!UUID.test(sicherungId)) throw new Error("Sicherungs-Id");
  return `do $einspielen$
declare
  r record; n int; spalten text; schl text;
  bil jsonb := '{}'::jsonb; konf jsonb := '[]'::jsonb; spalten_je jsonb := '{}'::jsonb;
begin
  for r in
    ${planCte(a, tab)}
    select plan.* from plan where plan.aktion in ('entfernen', 'wiederherstellen', 'zuruecksetzen', 'konflikt')
     order by plan.rang, plan.tabelle, plan.ref_id
  loop
    if r.aktion = 'konflikt' then
      konf := konf || jsonb_build_object('tabelle', r.tabelle, 'ref_id', r.ref_id, 'woche', r.woche, 'grund', r.grund);
      continue;
    end if;
    begin
      n := 0;
      if r.aktion = 'entfernen' then
        execute format('delete from public.%I t where t.id = $1 and to_jsonb(t) = $2', r.tabelle) using r.ref_id, r.nachher;
        get diagnostics n = row_count;
      else
        spalten := spalten_je ->> r.tabelle;
        if spalten is null then
          select string_agg(quote_ident(c.column_name), ', ' order by c.ordinal_position) into spalten
            from information_schema.columns c
           where c.table_schema = 'public' and c.table_name = r.tabelle and c.is_generated = 'NEVER';
          spalten_je := spalten_je || jsonb_build_object(r.tabelle, spalten);
        end if;
        if r.aktion = 'wiederherstellen' then
          execute format('insert into public.%I (%s) select %s from jsonb_populate_record(null::public.%I, $1)',
                         r.tabelle, spalten, spalten, r.tabelle) using r.vorher;
          get diagnostics n = row_count;
        else
          execute format('update public.%I t set (%s) = (select %s from jsonb_populate_record(null::public.%I, $1)) where t.id = $2 and to_jsonb(t) = $3',
                         r.tabelle, spalten, spalten, r.tabelle) using r.vorher, r.ref_id, r.nachher;
          get diagnostics n = row_count;
          -- trg_10_version zählt beim Zurücksetzen von datum/von/bis/baustelle_id
          -- weiter ; die Version davor wird in einem zweiten Schritt gesetzt.
          if n = 1 and r.tabelle = 'schichten' then
            update public.schichten s set version = (r.vorher ->> 'version')::int
             where s.id = r.ref_id and s.version is distinct from (r.vorher ->> 'version')::int;
          end if;
        end if;
      end if;
      if n = 1 then
        schl := r.tabelle || '.' || r.aktion;
        bil := jsonb_set(bil, array[schl], to_jsonb(coalesce((bil ->> schl)::int, 0) + 1));
      else
        konf := konf || jsonb_build_object('tabelle', r.tabelle, 'ref_id', r.ref_id, 'woche', r.woche, 'grund', 'beim Einspielen nicht mehr im Zustand danach');
      end if;
    exception when others then
      konf := konf || jsonb_build_object('tabelle', r.tabelle, 'ref_id', r.ref_id, 'woche', r.woche,
                                         'grund', 'beim Einspielen abgewiesen : ' || sqlstate || ' ' || left(sqlerrm, 200));
    end;
  end loop;
  update public.sicherungen
     set inhalt = inhalt || jsonb_build_object('bilanz', jsonb_build_object('gezaehlt', bil, 'konflikte', konf, 'am', now()))
   where id = ${lit(sicherungId)}::uuid;
end
$einspielen$`;
}

// ---------------------------------------------------------------------------
// Ablauf
// ---------------------------------------------------------------------------

async function vorschauLesen(lesen, a, tab) {
  return {
    ereignisse: await lesen(nurLesend(ereignisseSql(a, tab))),
    spanne: (await lesen(nurLesend(spanneSql(a, tab))))[0] || null,
    plan: await lesen(nurLesend(planZaehlungSql(a, tab))),
    konflikte: await lesen(nurLesend(konflikteSql(a, tab))),
  };
}

const offen = (plan) => plan.filter((p) => ["wiederherstellen", "zuruecksetzen", "entfernen"].includes(p.aktion)).reduce((s, p) => s + p.n, 0);

export function bericht(titel, v, tab) {
  const z = [`## ${titel}`];
  if (tab) {
    z.push(`Tabellen gelesen : ${[...tab.kern, ...tab.kinder, ...tab.setNull].join(", ") || "keine"}`);
    if (tab.luecken.length) z.push(`Lücke (kein Audit-Trigger, event_log führt sie nicht) : ${tab.luecken.join(", ")}`);
    if (tab.fehlen.length) z.push(`nicht vorhanden : ${tab.fehlen.join(", ")}`);
  }
  if (v.spanne) {
    z.push("", `Gelesene Ereignisse (akteur null, typ = tabelle) : ${v.spanne.n}, min(am) ${v.spanne.min_am || "–"}, max(am) ${v.spanne.max_am || "–"}`);
  }
  if (v.ereignisse) {
    z.push("", "### event_log in der Spanne (von ≤ am < bis)", "typ | fremd (akteur gesetzt, nicht angefasst) | anzahl");
    for (const e of v.ereignisse) z.push(`${e.typ} | ${e.fremd ? "ja" : "nein"} | ${e.n}`);
  }
  z.push("", "### je Woche und Tabelle", `woche | tabelle | ${AKTIONEN.join(" | ")}`);
  const zeilen = new Map();
  for (const p of v.plan) {
    const k = `${p.woche} | ${p.tabelle}`;
    if (!zeilen.has(k)) zeilen.set(k, Object.fromEntries(AKTIONEN.map((x) => [x, 0])));
    zeilen.get(k)[p.aktion] += p.n;
  }
  for (const [k, w] of zeilen) z.push(`${k} | ${AKTIONEN.map((x) => w[x]).join(" | ")}`);
  const summe = Object.fromEntries(AKTIONEN.map((x) => [x, v.plan.filter((p) => p.aktion === x).reduce((s, p) => s + p.n, 0)]));
  z.push(`Σ | alle | ${AKTIONEN.map((x) => summe[x]).join(" | ")}`);
  if (v.konflikte && v.konflikte.length) {
    z.push("", `### Konflikte (${v.konflikte.length}) : werden NICHT überschrieben`, "tabelle | ref_id | woche | grund");
    for (const k of v.konflikte.slice(0, 200)) z.push(`${k.tabelle} | ${k.ref_id} | ${k.woche} | ${k.grund}`);
    if (v.konflikte.length > 200) z.push(`… und ${v.konflikte.length - 200} weitere`);
  }
  return z.join("\n");
}

/**
 * Der ganze Lauf. `lesen(sql)` und `schreiben(sql)` führen SQL aus (Management-API
 * oder PGlite in der Bank) und geben die Zeilen zurück. Rückgabe : { code, … }.
 */
export async function ausfuehren({ argv, lesen, schreiben, log = console.log }) {
  const a = argumente(argv || []);
  if (a.fehler) { log(`schichten-aus-eventlog : ${a.fehler}`); return { code: EXIT.VERWEIGERT }; }
  const tab = tabellenAus(await lesen(nurLesend(katalogSql())));
  if (!tab.kern.length) { log("schichten-aus-eventlog : schichten ohne Audit-Trigger, event_log führt sie nicht"); return { code: EXIT.FEHLER }; }

  const vorschau = await vorschauLesen(lesen, a, tab);
  const ausgabe = { ref: "staging", spanne: { von: a.von, bis: a.bis }, ja: a.ja, tabellen: tab, vorschau };
  if (!a.json) log(bericht(`Vorschau ${a.von} bis ${a.bis}${a.ja ? "" : " (schreibt nichts)"}`, vorschau, tab));
  const konfliktCode = vorschau.konflikte.length ? EXIT.KONFLIKT : EXIT.OK;

  if (!a.ja || offen(vorschau.plan) === 0) {
    if (a.ja && !a.json) log("\nNichts zu tun : jede Zeile ist schon im Zustand davor oder im Konflikt. Keine Sicherung, keine Schreibung.");
    if (a.json) log(JSON.stringify({ ...ausgabe, bilanz: null }, null, 2));
    return { code: konfliktCode, vorschau, bilanz: null };
  }

  const stempel = new Date().toISOString();
  const [sicherung] = await schreiben(sicherungSql(a, tab, stempel));
  if (!sicherung || !sicherung.id) { log("schichten-aus-eventlog : Sicherung nicht angelegt, nichts eingespielt"); return { code: EXIT.FEHLER, vorschau }; }
  if (!a.json) log(`\nSicherung des Ist-Stands : public.sicherungen ${sicherung.id} (art vor_wiederherstellung)`);
  await schreiben(einspielenSql(a, tab, sicherung.id));
  const [b] = await lesen(nurLesend(`select s.inhalt -> 'bilanz' as bilanz from public.sicherungen s where s.id = ${lit(sicherung.id)}::uuid`));
  const bilanz = b && b.bilanz;
  const nachher = await vorschauLesen(lesen, a, tab);
  if (a.json) log(JSON.stringify({ ...ausgabe, sicherung: sicherung.id, bilanz, nachher }, null, 2));
  else {
    log("\n## Bilanz des Einspielens");
    for (const [k, n] of Object.entries((bilanz && bilanz.gezaehlt) || {})) log(`${k} | ${n}`);
    log(`Konflikte beim Einspielen : ${((bilanz && bilanz.konflikte) || []).length}`);
    log("\n" + bericht("Nachher-Zählung", { plan: nachher.plan, konflikte: nachher.konflikte }));
  }
  const code = !bilanz ? EXIT.FEHLER
    : bilanz.konflikte.length ? EXIT.KONFLIKT
      : offen(nachher.plan) ? EXIT.FEHLER : EXIT.OK;
  return { code, vorschau, sicherung: sicherung.id, bilanz, nachher };
}

async function api(ref, sql, lesend) {
  const query = lesend ? `begin transaction read only; ${nurLesend(sql)}; rollback;` : sql;
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(lesend ? { query, read_only: true } : { query }),
    signal: AbortSignal.timeout(600_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${r.status} ${t.slice(0, 300)}`);
  return JSON.parse(t);
}

async function main() {
  const argv = process.argv.slice(2);
  const a = argumente(argv);
  if (a.fehler) { console.error(`schichten-aus-eventlog : ${a.fehler}`); process.exit(EXIT.VERWEIGERT); }
  if (!process.env.SUPABASE_ACCESS_TOKEN) { console.error("SUPABASE_ACCESS_TOKEN fehlt"); process.exit(EXIT.VERWEIGERT); }
  const r = await ausfuehren({
    argv,
    lesen: (sql) => api(a.ref, sql, true),
    schreiben: (sql) => api(a.ref, sql, false),
    log: (s) => console.log(s),
  });
  process.exit(r.code);
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error(String((e && e.message) || e).replaceAll(process.env.SUPABASE_ACCESS_TOKEN || "\u0000", "***")); process.exit(EXIT.FEHLER); });
}
