-- ============================================================
--  07.11.2026 · LAUF 4 · B.k7 — « TAUSCH AN MICH » (MA v22), DER SERVER.
--
--  Entscheid A (hbq8) : ein ACHTER Typ der Anforderung, « tausch ». Eine
--  Mitarbeiterin schlägt den Tausch IHRER Schicht EINEM namentlich gewählten
--  Kollegen vor ; der Kollege nimmt in « Für dich » an oder lehnt ab ; die
--  Annahme wird eine Anfrage an die Disposition, und NUR deren Genehmigung
--  zählt : die Disposition behält das letzte Wort über den Plan. Der Server
--  schreibt den Plan NIE (plan:week:* bleibt der Disposition und ihrem
--  Editor) — er trägt den Zustand und die Gesten, sonst nichts.
--
--  WARUM EINE EIGENE TABELLE : diese Migration liegt in der Hotfix-Spanne
--  20261108200000-201999, also VOR 20261108203000 (team_anforderung). Beim
--  Neuaufbau existiert team_anforderung hier noch nicht ; ihr CHECK bleibt
--  unberührt. Der Typ « tausch » lebt in team_tausch (typ = 'tausch'), « Für
--  dich » liest ihn über team_tausch_lesen() und fügt ihn im Client ein.
--
--  DIE SCHICHT : die Zelle des KV-Plans plan:week:<woche>, blocks[bi].p[pi][d]
--  (Schlüssel « woche_bi_d_pi », wie anwesen/psaq). Inhaber = die Regel B1
--  (app_state_ma_wochen_zellen, eigen) mit der Akte des Aufrufers
--  (app_state_ma_akte) — dieselbe Regel, die ihm seine Schichten zeigt.
--
--  ZUSTÄNDE : vorgeschlagen → angenommen | abgelehnt | zurueckgezogen ;
--             angenommen → genehmigt | verworfen | zurueckgezogen ;
--             vorgeschlagen/angenommen → hinfaellig (die Schicht gehört der
--             Vorschlagenden nicht mehr — umbesetzt oder aus dem Plan
--             verschwunden —, sie liegt nicht mehr in der Zukunft, oder ein
--             Konto ist nicht mehr aktiv). Geprüft bei jeder Geste (antworten
--             ja, entscheiden genehmigt, neuer Vorschlag auf derselben Zelle).
--             Eigener Zustand statt « verworfen » : verworfen heißt « die
--             Dispo hat nein gesagt », hinfaellig « die Grundlage ist weg ».
--  NACH « genehmigt » : der Server schreibt den Plan NICHT. Die Disposition
--  trägt den Tausch von Hand im Plan ein (ihr Editor ; die Dispo-Oberfläche
--  ist in Pause). Der MA liest « Genehmigt – wird im Plan übernommen ».
--  « Offen » = vorgeschlagen oder angenommen.
--
--  GARDEN :
--    · nur die Inhaberin der Schicht schlägt vor (aktives MA-Konto, kein
--      Testkonto, keine belegte Akte), und nur eine KÜNFTIGE Schicht (nach
--      heute, Berlin ; die von heute und vergangene nicht : 22023) ;
--    · der Kollege : aktives MA-Konto, kein Testkonto, nicht man selbst,
--      seine Fiche in app:stammdaten, Baustelle (nicht Büro), nicht
--      ausgetreten. EIN Refus für alle Gründe (« Kollege nicht wählbar »,
--      42501) : kein Orakel, ob ein Konto existiert ;
--    · kein zweiter offener Tausch auf derselben Schicht (Index) ;
--    · Quote : höchstens 5 offene Vorschläge je Person, 20 je 24 h (54000) ;
--    · antworten : nur der genannte Kollege ; zurückziehen : nur die
--      Vorschlagende, solange die Dispo nicht entschieden hat ;
--      entscheiden : aktives Dispo-Konto (kein Testkonto) MIT dem Recht
--      sonder.antrag_tausch (20261031097000).
--  RECHTE (Modell 20261106150100) : RLS ohne Policy, alles REVOKED ; nur die
--  SECURITY-DEFINER-Funktionen lesen und schreiben. Kein DELETE : jede Geste
--  setzt einen Zustand und schreibt ihre Zeile in team_tausch_verlauf.
--  Keine Glocke, kein Auslöser, keine geplante Aufgabe.
--  Wiederholbar (if not exists, create or replace, on conflict).
--  Beweis : src/__tests__/ma-tausch/tausch-pglite.test.js.
--  ROLLBACK : die sechs Funktionen team_tausch_* droppen, die Tabellen
--    team_tausch_verlauf und team_tausch droppen, ihre zwei Zeilen in
--    tabellen_klassen entfernen.
-- ============================================================

create table if not exists public.team_tausch (
  id               text primary key check (id ~ '^[A-Za-z0-9._:-]{1,80}$'),
  typ              text not null default 'tausch' check (typ = 'tausch'),
  von              uuid not null references public.profiles (id),
  von_ma           text not null,
  von_name         text null,
  an               uuid not null references public.profiles (id),
  an_ma            text not null,
  woche            text not null check (woche ~ '^[A-Za-z0-9.:-]{1,40}$'),
  bi               integer not null check (bi between 0 and 999),
  d                integer not null check (d between 0 and 13),
  pi               integer not null check (pi between 0 and 999),
  status           text not null default 'vorgeschlagen'
                     check (status in ('vorgeschlagen', 'angenommen', 'abgelehnt', 'zurueckgezogen', 'genehmigt', 'verworfen', 'hinfaellig')),
  grund            text null check (grund is null or char_length(grund) <= 500),
  antwort_grund    text null check (antwort_grund is null or char_length(antwort_grund) <= 500),
  entscheid_grund  text null check (entscheid_grund is null or char_length(entscheid_grund) <= 500),
  erstellt_am      timestamptz not null default now(),
  beantwortet_am   timestamptz null,
  entschieden_am   timestamptz null,
  entschieden_von  uuid null references public.profiles (id),
  check (von <> an)
);
create unique index if not exists team_tausch_eine_offene_je_schicht
  on public.team_tausch (woche, bi, d, pi) where status in ('vorgeschlagen', 'angenommen');
create index if not exists team_tausch_von on public.team_tausch (von, erstellt_am);
create index if not exists team_tausch_an on public.team_tausch (an);

create table if not exists public.team_tausch_verlauf (
  id        bigserial primary key,
  tausch_id text not null references public.team_tausch (id),
  profil    uuid null references public.profiles (id),
  aktion    text not null check (aktion in ('vorgeschlagen', 'angenommen', 'abgelehnt', 'zurueckgezogen', 'genehmigt', 'verworfen', 'hinfaellig')),
  am        timestamptz not null default now()
);
create index if not exists team_tausch_verlauf_tausch on public.team_tausch_verlauf (tausch_id);

alter table public.team_tausch         enable row level security;
alter table public.team_tausch_verlauf enable row level security;
revoke all on public.team_tausch, public.team_tausch_verlauf from public, anon, authenticated;
revoke all on sequence public.team_tausch_verlauf_id_seq from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('team_tausch', 'betrieb',
   'MA v22 « Tausch an mich » (07.11.2026) : ein Tausch-Vorschlag einer Schicht an einen Kollegen, seine Antwort, '
   'die Entscheidung der Disposition. Saisie du quotidien : part avec la sortie d usine.',
   null, 1),
  ('team_tausch_verlauf', 'betrieb',
   'MA v22 « Tausch an mich » (07.11.2026) : eine Zeile je Geste auf einem Tausch (nie ein Text). Part avec team_tausch.',
   null, 2)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ------------------------------------------------------------
--  Die Türen.
-- ------------------------------------------------------------
-- Ein aktives Mitarbeiter-Konto (kein Testkonto, keine von einem anderen Konto belegte Akte).
create or replace function public.team_tausch_ma_konto(p_profil uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select p_profil is not null and exists (select 1 from public.profiles p
    where p.id = p_profil and p.role = 'mitarbeiter' and coalesce(p.aktiv, false)
      and not public.ist_testkonto(p.email) and not public.app_state_profil_akte_belegt(p.id));
$$;
revoke execute on function public.team_tausch_ma_konto(uuid) from public, anon, authenticated;
grant execute on function public.team_tausch_ma_konto(uuid) to service_role;

-- Die Disposition, die über einen Tausch entscheidet : aktives Dispo-Konto, kein Testkonto,
-- und das Recht sonder.antrag_tausch (dieselbe Tür wie der Tausch-Antrag von heute).
create or replace function public.team_tausch_dispo_konto(p_profil uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select p_profil is not null and p_profil = auth.uid()
     and exists (select 1 from public.profiles p
                  where p.id = p_profil and p.role = 'disposition' and coalesce(p.aktiv, false)
                    and not public.ist_testkonto(p.email))
     and public.authorize('sonder.antrag_tausch');
$$;
revoke execute on function public.team_tausch_dispo_konto(uuid) from public, anon, authenticated;
grant execute on function public.team_tausch_dispo_konto(uuid) to service_role;

-- Trägt (p_ma, p_name) die Zelle woche_bi_d_pi ? Die Regel B1 (eigen), nichts anderes.
-- p_nur_zukunft (Standard) : nur eine Schicht NACH heute (Berlin) ; der Tag = montag der Woche + d.
-- Eine Woche ohne lesbaren montag zählt nie als Zukunft (fail-closed).
create or replace function public.team_tausch_inhaber(p_woche text, p_bi int, p_d int, p_pi int, p_ma text, p_name text,
                                                      p_nur_zukunft boolean default true)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select (p_ma is not null or p_name is not null) and exists (
    select 1 from public.app_state_ma_wochen_zellen('', array[p_woche], p_ma, p_name) z
     where z.bi = p_bi and z.d = p_d and z.pi = p_pi and z.eigen
       and (not coalesce(p_nur_zukunft, true)
            or (z.montag is not null and z.montag + z.d > (now() at time zone 'Europe/Berlin')::date)));
$$;
revoke execute on function public.team_tausch_inhaber(text, int, int, int, text, text, boolean) from public, anon, authenticated;
grant execute on function public.team_tausch_inhaber(text, int, int, int, text, text, boolean) to service_role;

-- Der wählbare Kollege zur Fiche-Id p_ma, oder null. EIN Ergebnis für jeden Grund (kein Orakel).
create or replace function public.team_tausch_kollege(p_ma text)
returns uuid
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_ma  text := nullif(btrim(coalesce(p_ma, '')), '');
  v_sd  jsonb;
  v_e   jsonb;
  v_ids uuid[];
  v_aus text;
begin
  if v_ma is null then return null; end if;
  v_ids := array(select p.id from public.profiles p
                  where nullif(btrim(coalesce(p.mitarbeiter_id, '')), '') = v_ma
                    and public.team_tausch_ma_konto(p.id));
  if cardinality(v_ids) <> 1 then return null; end if;            -- keins, oder mehrdeutig : niemand
  begin
    select s.value::jsonb into v_sd from public.app_state s where s.key = 'app:stammdaten';
  exception when others then v_sd := null;
  end;
  if jsonb_typeof(v_sd -> 'mitarbeiter') is distinct from 'array' then return null; end if;
  select e into v_e from jsonb_array_elements(v_sd -> 'mitarbeiter') e
   where jsonb_typeof(e) = 'object' and btrim(coalesce(e ->> 'id', '')) = v_ma limit 1;
  if v_e is null then return null; end if;
  if coalesce(v_e ->> 'einsatzbereich', '') = 'buero' then return null; end if;
  v_aus := substring(coalesce(v_e ->> 'austritt', '') from '^(\d{4}-\d{2}-\d{2})');
  if v_aus is not null and v_aus::date < (now() at time zone 'Europe/Berlin')::date then return null; end if;
  return v_ids[1];
end;
$$;
revoke execute on function public.team_tausch_kollege(text) from public, anon, authenticated;
grant execute on function public.team_tausch_kollege(text) to service_role;

-- Ein offener Tausch, dessen Grundlage weg ist, wird hinfällig (Zustand + Verlauf). true = hinfällig.
create or replace function public.team_tausch_pruefen_hinfaellig(p_id text)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  t public.team_tausch%rowtype;
begin
  select * into t from public.team_tausch where id = p_id for update;
  if not found or t.status not in ('vorgeschlagen', 'angenommen') then return false; end if;
  if public.team_tausch_ma_konto(t.von) and public.team_tausch_ma_konto(t.an)
     and public.team_tausch_inhaber(t.woche, t.bi, t.d, t.pi, t.von_ma, t.von_name) then
    return false;
  end if;
  update public.team_tausch set status = 'hinfaellig' where id = p_id;
  insert into public.team_tausch_verlauf (tausch_id, profil, aktion) values (p_id, null, 'hinfaellig');
  return true;
end;
$$;
revoke execute on function public.team_tausch_pruefen_hinfaellig(text) from public, anon, authenticated;
grant execute on function public.team_tausch_pruefen_hinfaellig(text) to service_role;

-- Der Name eines Beteiligten, NIE eine Adresse : WÖRTLICH public.team_anzeige_name (20261108203000, m-k1).
-- Jene entsteht erst nach dieser Migration (203000 > 200000) ; die Kopie hier ist gleich, ein Banc
-- (ma-tausch, « dieselbe Anzeige ») vergleicht beide auf denselben Eingaben.
create or replace function public.team_tausch_anzeige_name(p_name text, p_email text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when btrim(coalesce(p_name, '')) <> '' and position('@' in p_name) = 0 then regexp_replace(btrim(p_name), '\s+', ' ', 'g')
    else coalesce(nullif(btrim(initcap(regexp_replace(split_part(split_part(btrim(coalesce(nullif(p_email, ''), p_name, '')), '@', 1), '+', 1),
                                                     '[._[:space:]]+', ' ', 'g'))), ''), 'Kollege')
  end;
$$;
revoke execute on function public.team_tausch_anzeige_name(text, text) from public, anon, authenticated;
grant execute on function public.team_tausch_anzeige_name(text, text) to service_role;

-- Die Zeile, wie sie der Client liest (nie die Antwort eines Dritten : nur Beteiligte und die Dispo).
create or replace function public.team_tausch_json(t public.team_tausch)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'id', t.id, 'typ', t.typ, 'status', t.status,
    'schicht', jsonb_build_object('woche', t.woche, 'bi', t.bi, 'd', t.d, 'pi', t.pi,
                                  'schluessel', t.woche || '_' || t.bi || '_' || t.d || '_' || t.pi),
    'von', jsonb_build_object('profil', t.von, 'ma', t.von_ma, 'name', (select public.team_tausch_anzeige_name(p.name, p.email) from public.profiles p where p.id = t.von)),
    'an',  jsonb_build_object('profil', t.an,  'ma', t.an_ma,  'name', (select public.team_tausch_anzeige_name(p.name, p.email) from public.profiles p where p.id = t.an)),
    'grund', t.grund, 'antwort_grund', t.antwort_grund, 'entscheid_grund', t.entscheid_grund,
    'erstellt_am', t.erstellt_am, 'beantwortet_am', t.beantwortet_am, 'entschieden_am', t.entschieden_am);
$$;
revoke execute on function public.team_tausch_json(public.team_tausch) from public, anon, authenticated;
grant execute on function public.team_tausch_json(public.team_tausch) to service_role;

-- ------------------------------------------------------------
--  VORSCHLAGEN : die Inhaberin, an EINEN Kollegen.
-- ------------------------------------------------------------
create or replace function public.team_tausch_vorschlagen(p_id text, p_woche text, p_bi int, p_d int, p_pi int,
                                                          p_an_ma text, p_grund text default null)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  ich    uuid := auth.uid();
  v_akte record;
  v_an   uuid;
  v_alt  public.team_tausch%rowtype;
  v_neu  public.team_tausch%rowtype;
  v_grund text := nullif(btrim(coalesce(p_grund, '')), '');
begin
  if not public.team_tausch_ma_konto(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_id is null or p_id !~ '^[A-Za-z0-9._:-]{1,80}$' then raise exception 'Id ungültig' using errcode = '22023'; end if;
  select * into v_alt from public.team_tausch where id = p_id;
  if found then
    if v_alt.von <> ich then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
    return public.team_tausch_json(v_alt) || jsonb_build_object('neu', false);
  end if;
  if p_woche is null or p_woche !~ '^[A-Za-z0-9.:-]{1,40}$' or p_bi is null or p_d is null or p_pi is null
     or p_bi not between 0 and 999 or p_d not between 0 and 13 or p_pi not between 0 and 999 then
    raise exception 'Schicht ungültig' using errcode = '22023';
  end if;
  if v_grund is not null and char_length(v_grund) > 500 then raise exception 'Grund zu lang' using errcode = '22023'; end if;
  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  if not public.team_tausch_inhaber(p_woche, p_bi, p_d, p_pi, v_akte.ma_id, v_akte.ma_name, false) then
    raise exception 'Nicht deine Schicht' using errcode = '42501';
  end if;
  if not public.team_tausch_inhaber(p_woche, p_bi, p_d, p_pi, v_akte.ma_id, v_akte.ma_name) then
    raise exception 'Nur eine künftige Schicht (ab morgen)' using errcode = '22023';
  end if;
  v_an := public.team_tausch_kollege(p_an_ma);
  if v_an is null or v_an = ich or btrim(coalesce(p_an_ma, '')) = coalesce(v_akte.ma_id, '') then
    raise exception 'Kollege nicht wählbar' using errcode = '42501';
  end if;
  -- Quote (vor dem Doppel-Test : sie zählt nur die eigenen Zeilen)
  perform pg_advisory_xact_lock(hashtext('team_tausch:' || ich::text));
  if (select count(*) from public.team_tausch t where t.von = ich and t.status in ('vorgeschlagen', 'angenommen')) >= 5
     or (select count(*) from public.team_tausch t where t.von = ich and t.erstellt_am > now() - interval '24 hours') >= 20 then
    raise exception 'Zu viele Tausch-Vorschläge' using errcode = '54000';
  end if;
  if exists (select 1 from public.team_tausch t
              where t.woche = p_woche and t.bi = p_bi and t.d = p_d and t.pi = p_pi
                and t.status in ('vorgeschlagen', 'angenommen')
                and not public.team_tausch_pruefen_hinfaellig(t.id)) then
    raise exception 'Für diese Schicht läuft schon ein Tausch' using errcode = '23505';
  end if;
  insert into public.team_tausch (id, von, von_ma, von_name, an, an_ma, woche, bi, d, pi, grund)
  values (p_id, ich, coalesce(v_akte.ma_id, ''), v_akte.ma_name, v_an, btrim(p_an_ma), p_woche, p_bi, p_d, p_pi, v_grund)
  returning * into v_neu;
  insert into public.team_tausch_verlauf (tausch_id, profil, aktion) values (p_id, ich, 'vorgeschlagen');
  return public.team_tausch_json(v_neu) || jsonb_build_object('neu', true);
end;
$$;
revoke execute on function public.team_tausch_vorschlagen(text, text, int, int, int, text, text) from public, anon;
grant execute on function public.team_tausch_vorschlagen(text, text, int, int, int, text, text) to authenticated, service_role;

-- ------------------------------------------------------------
--  ANTWORTEN : nur der genannte Kollege, nur solange vorgeschlagen.
--  Ja = eine Anfrage an die Disposition (angenommen) ; der Plan bleibt.
-- ------------------------------------------------------------
create or replace function public.team_tausch_antworten(p_id text, p_ja boolean, p_grund text default null)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  ich     uuid := auth.uid();
  t       public.team_tausch%rowtype;
  v_ziel  text := case when p_ja then 'angenommen' else 'abgelehnt' end;
  v_grund text := nullif(btrim(coalesce(p_grund, '')), '');
begin
  if not public.team_tausch_ma_konto(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_ja is null then raise exception 'Antwort fehlt' using errcode = '22023'; end if;
  if v_grund is not null and char_length(v_grund) > 500 then raise exception 'Grund zu lang' using errcode = '22023'; end if;
  select * into t from public.team_tausch where id = p_id for update;
  if not found or t.an <> ich then raise exception 'Kein Tausch für dich' using errcode = '42501'; end if;
  if t.status = v_ziel then return public.team_tausch_json(t) || jsonb_build_object('neu', false); end if;
  if t.status <> 'vorgeschlagen' then raise exception 'Dieser Tausch ist nicht mehr offen' using errcode = '55000'; end if;
  if p_ja and public.team_tausch_pruefen_hinfaellig(p_id) then
    select * into t from public.team_tausch where id = p_id;
    return public.team_tausch_json(t) || jsonb_build_object('neu', false);
  end if;
  update public.team_tausch set status = v_ziel, antwort_grund = v_grund, beantwortet_am = now()
   where id = p_id returning * into t;
  insert into public.team_tausch_verlauf (tausch_id, profil, aktion) values (p_id, ich, v_ziel);
  return public.team_tausch_json(t) || jsonb_build_object('neu', true);
end;
$$;
revoke execute on function public.team_tausch_antworten(text, boolean, text) from public, anon;
grant execute on function public.team_tausch_antworten(text, boolean, text) to authenticated, service_role;

-- ------------------------------------------------------------
--  ZURÜCKZIEHEN : die Vorschlagende, solange die Dispo nicht entschieden hat.
-- ------------------------------------------------------------
create or replace function public.team_tausch_zurueckziehen(p_id text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  ich uuid := auth.uid();
  t   public.team_tausch%rowtype;
begin
  if not public.team_tausch_ma_konto(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  select * into t from public.team_tausch where id = p_id for update;
  if not found or t.von <> ich then raise exception 'Kein Tausch von dir' using errcode = '42501'; end if;
  if t.status = 'zurueckgezogen' then return public.team_tausch_json(t) || jsonb_build_object('neu', false); end if;
  if t.status not in ('vorgeschlagen', 'angenommen') then
    raise exception 'Dieser Tausch ist nicht mehr offen' using errcode = '55000';
  end if;
  update public.team_tausch set status = 'zurueckgezogen' where id = p_id returning * into t;
  insert into public.team_tausch_verlauf (tausch_id, profil, aktion) values (p_id, ich, 'zurueckgezogen');
  return public.team_tausch_json(t) || jsonb_build_object('neu', true);
end;
$$;
revoke execute on function public.team_tausch_zurueckziehen(text) from public, anon;
grant execute on function public.team_tausch_zurueckziehen(text) to authenticated, service_role;

-- ------------------------------------------------------------
--  ENTSCHEIDEN : die Disposition, nur über einen ANGENOMMENEN Tausch.
--  genehmigt ist das einzige Ja, das zählt. Der Server schreibt den Plan nicht :
--  die Disposition setzt ihn in ihrem Editor um.
-- ------------------------------------------------------------
create or replace function public.team_tausch_entscheiden(p_id text, p_genehmigt boolean, p_grund text default null)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  ich     uuid := auth.uid();
  t       public.team_tausch%rowtype;
  v_ziel  text := case when p_genehmigt then 'genehmigt' else 'verworfen' end;
  v_grund text := nullif(btrim(coalesce(p_grund, '')), '');
begin
  if not public.team_tausch_dispo_konto(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_genehmigt is null then raise exception 'Entscheidung fehlt' using errcode = '22023'; end if;
  if v_grund is not null and char_length(v_grund) > 500 then raise exception 'Grund zu lang' using errcode = '22023'; end if;
  select * into t from public.team_tausch where id = p_id for update;
  if not found then raise exception 'Unbekannter Tausch' using errcode = '22023'; end if;
  if t.status = v_ziel then return public.team_tausch_json(t) || jsonb_build_object('neu', false); end if;
  if t.status <> 'angenommen' then
    raise exception 'Nur ein vom Kollegen angenommener Tausch wird entschieden' using errcode = '55000';
  end if;
  if p_genehmigt and public.team_tausch_pruefen_hinfaellig(p_id) then
    select * into t from public.team_tausch where id = p_id;
    return public.team_tausch_json(t) || jsonb_build_object('neu', false);
  end if;
  update public.team_tausch set status = v_ziel, entscheid_grund = v_grund, entschieden_am = now(), entschieden_von = ich
   where id = p_id returning * into t;
  insert into public.team_tausch_verlauf (tausch_id, profil, aktion) values (p_id, ich, v_ziel);
  return public.team_tausch_json(t) || jsonb_build_object('neu', true);
end;
$$;
revoke execute on function public.team_tausch_entscheiden(text, boolean, text) from public, anon;
grant execute on function public.team_tausch_entscheiden(text, boolean, text) to authenticated, service_role;

-- ------------------------------------------------------------
--  LESEN : der Mitarbeiter seine Tausche (von ihm, an ihn) ; die Disposition alle — nur
--  aktives Dispo-Konto MIT sonder.antrag_tausch (dieselbe Tür wie entscheiden).
--  « fuer_dich » = an mich, vorgeschlagen (Bitte antworten).
-- ------------------------------------------------------------
create or replace function public.team_tausch_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  ich uuid := auth.uid();
begin
  if public.team_tausch_ma_konto(ich) then
    return jsonb_build_object('sicht', 'ma', 'eintraege', coalesce((
      select jsonb_agg(public.team_tausch_json(t)
                       || jsonb_build_object('rolle', case when t.von = ich then 'von' else 'an' end,
                                             'fuer_dich', t.an = ich and t.status = 'vorgeschlagen')
                       order by t.erstellt_am desc, t.id)
        from public.team_tausch t where t.von = ich or t.an = ich), '[]'::jsonb));
  end if;
  if public.team_tausch_dispo_konto(ich) then
    return jsonb_build_object('sicht', 'dispo', 'eintraege', coalesce((
      select jsonb_agg(public.team_tausch_json(t) order by t.erstellt_am desc, t.id)
        from public.team_tausch t), '[]'::jsonb));
  end if;
  raise exception 'Keine Berechtigung' using errcode = '42501';
end;
$$;
revoke execute on function public.team_tausch_lesen() from public, anon;
grant execute on function public.team_tausch_lesen() to authenticated, service_role;
