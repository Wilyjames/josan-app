-- =============================================================================
-- 20261115100200 · HOTFIX lies-zeile (15.11.2026) — state:material : DIE SPUR-ZEILEN
-- DER 6 AUS DER SPEZIFIKATION GENOMMENEN TEILE WERDEN ALS ENTFERNT MARKIERT.
-- (Auftrag M4 htk8 / M6 d6cq ; Kit-Ausgabe Prod M6 zlh2 07:25Z ; Nummer travail/NUMEROS.md)
-- =============================================================================
-- BEFUND (Prod, nur lesend, Kit kit-material-paritaet-1115.sql) :
--   kv_zeilen_lese_paritaet('material') : schluessel 1, abweichend 1.
--   state:material v452, Form v452, 97 Zeilen : die Zusammensetzung (kvl_zusammensetzen)
--   ist GLEICH dem Wert, nur der Abdruck der Zeilen ist nicht der der Form (form->>'h').
-- URSACHE : 20261031560200 hat die Spezifikation von 10 auf 4 Teile eingeengt
--   (audit, vorschlagEntscheidungen, qrEinzelKategorien, geloeschteStammdaten) und
--   « vorhandene Zeilen der 6 entfernten Teile bleiben als Spur stehen ». Der Nachzieh-
--   Auslöser (kv_zeilen_blob_nachziehen) setzt NULL nur in den Teilen der Spezifikation :
--   die Spur-Zeilen (inventar, bewegungen, rueckgaben, verbrauch, nichtErhalten,
--   baustellenQr) bleiben für immer lebend. Die Form zählt sie nicht (sie wird aus dem
--   Wert nach der Spezifikation gebaut), der Abdruck der Zeilen zählt sie : abweichend.
--   kv_zeilen_form_rueckfuellen('material') allein ändert daran NICHTS (Bank ②).
--
-- WAS (eine Domäne, ein Schlüssel ; REJOUABLE) :
--   ① public.kv_zeilen_spur : Kopie jeder Spur-Zeile VOR dem Markieren (für den RÜCKWEG),
--      RLS an, kein GRANT an Clients (wie kv_zeilen) ; tabellen_klassen « system ».
--   ② kv_zeilen : für schluessel 'state:material', domaene 'material' und JEDEN Teil, der
--      NICHT in der Spezifikation von kv_zeilen_domaenen 'material' steht, daten = NULL
--      (« entfernt », dieselbe Bedeutung wie im Nachzieh-Auslöser), version + 1.
--      KEIN DELETE. app_state, kv_zeilen_form, die 4 Teile der Spezifikation : unberührt.
--   ③ Garde : danach kv_zeilen_lese_paritaet('material') mit abweichend = 0, unlesbar = 0,
--      form_fehlt = 0 — sonst raise : die GANZE Migration fällt zurück (nichts geschrieben).
--   Kein Schalter : lies_zeile.material = ein setzt der Betrieb (M6) danach.
--   Rechte : keine Policy, kein GRANT geändert. Kein Leseweg liest die Spur-Zeilen
--   (560200 : « kein Leseweg liest kv_zeilen » für diese Teile ; die Tür lehnt sie mit
--   22023 ab) : für die App ändert sich nichts.
--
-- RÜCKWEG (ohne Verlust) :
--   update public.kv_zeilen k set daten = s.daten, version = k.version + 1, geaendert_am = now()
--     from public.kv_zeilen_spur s
--    where s.aufgehoben_am is null and s.los = '20261115100200'
--      and k.schluessel = s.schluessel and k.teil = s.teil and k.eintrag_id = s.eintrag_id and k.daten is null;
--   update public.kv_zeilen_spur set aufgehoben_am = now() where los = '20261115100200' and aufgehoben_am is null;
--   (vorher read_from « lies_zeile.material » entfernen : sonst liest die Tür wieder den Blob — sicher.)
-- Bank : src/__tests__/a-mig-1115/material-spur-pglite.test.js
-- =============================================================================

-- ① --------------------------------------------------------------------------
create table if not exists public.kv_zeilen_spur (
  los           text not null,
  schluessel    text not null,
  teil          text not null,
  eintrag_id    text not null,
  domaene       text not null,
  daten         jsonb,
  version       bigint not null,
  geaendert_am  timestamptz,
  kopiert_am    timestamptz not null default now(),
  aufgehoben_am timestamptz,
  primary key (los, schluessel, teil, eintrag_id)
);
comment on table public.kv_zeilen_spur is
  'HOTFIX lies-zeile 15.11.2026 : Kopie der Spur-Zeilen von kv_zeilen (Teile ausserhalb der Spezifikation), bevor sie als entfernt markiert wurden ; nur fuer den Rueckweg.';
alter table public.kv_zeilen_spur enable row level security;
revoke all on table public.kv_zeilen_spur from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('kv_zeilen_spur', 'system',
  'HOTFIX lies-zeile 15.11.2026 : Kopie der Spur-Zeilen von kv_zeilen (Teile ausserhalb der Spezifikation einer KERN-Domaene) vor dem Markieren als entfernt ; nur Rueckweg, kein Leseweg.',
  null)
on conflict (tabelle) do nothing;

-- ②③ -------------------------------------------------------------------------
do $do$
declare
  v_spec  jsonb;
  v_teile text[];
  v_kopie int := 0;
  v_mark  int := 0;
  v_par   jsonb;
begin
  select d.spec into v_spec from public.kv_zeilen_domaenen d where d.domaene = 'material';
  if v_spec is null then
    raise notice 'lies-zeile material : Domaene material nicht angemeldet — nichts zu tun';
    return;
  end if;
  v_teile := array(select coalesce(s ->> 'teil', '') from jsonb_array_elements(v_spec) s);

  insert into public.kv_zeilen_spur (los, schluessel, teil, eintrag_id, domaene, daten, version, geaendert_am)
  select '20261115100200', k.schluessel, k.teil, k.eintrag_id, k.domaene, k.daten, k.version, k.geaendert_am
    from public.kv_zeilen k
   where k.schluessel = 'state:material' and k.domaene = 'material'
     and k.daten is not null and not (k.teil = any (v_teile))
  on conflict (los, schluessel, teil, eintrag_id) do update
    set domaene = excluded.domaene, daten = excluded.daten, version = excluded.version,
        geaendert_am = excluded.geaendert_am, kopiert_am = now(), aufgehoben_am = null
    where kv_zeilen_spur.aufgehoben_am is not null;   -- nach einem RÜCKWEG : neu kopieren
  get diagnostics v_kopie = row_count;

  update public.kv_zeilen k
     set daten = null, version = k.version + 1, geaendert_am = now()
   where k.schluessel = 'state:material' and k.domaene = 'material'
     and k.daten is not null and not (k.teil = any (v_teile))
     and exists (select 1 from public.kv_zeilen_spur s
                  where s.los = '20261115100200' and s.aufgehoben_am is null
                    and s.schluessel = k.schluessel and s.teil = k.teil and s.eintrag_id = k.eintrag_id);
  get diagnostics v_mark = row_count;

  v_par := public.kv_zeilen_lese_paritaet('material');
  if exists (select 1 from public.app_state a where a.key = 'state:material' and a.value is not null)
     and exists (select 1 from public.kv_zeilen_form f where f.schluessel = 'state:material')
     and (coalesce((v_par ->> 'abweichend')::int, 1) <> 0 or coalesce((v_par ->> 'unlesbar')::int, 1) <> 0
          or coalesce((v_par ->> 'form_fehlt')::int, 1) <> 0) then
    raise exception 'lies-zeile material : Paritaet nach dem Markieren nicht 0 : % (kopiert %, markiert %) — nichts geschrieben',
      v_par, v_kopie, v_mark using errcode = 'P0001';
  end if;
  raise notice 'lies-zeile material : % Spur-Zeile(n) kopiert, % als entfernt markiert ; Paritaet %', v_kopie, v_mark, v_par;
end;
$do$;
