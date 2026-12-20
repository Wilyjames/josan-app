-- =============================================================================
-- 20261128430000 · TAGESBERICHT — HOTFIX TB-28 (C) : le RAPPEL AUTOMATIQUE au Mitarbeiter de remplir son Tagesbericht.
-- ORDRE DE LA PROPRIÉTAIRE (28.11.2026) : « il doit également avoir un système qui rappelle au mitarbeiter de remplir le
-- tagesbericht ». Clé NEUVE, ÉTEINTE : read_from["tagesbericht:auto_erinnerung_1128"] = "an" (EN PLUS de
-- tagesbericht:modul). Absente (ou toute autre valeur) = AUS À L'OCTET : le job tourne, ne lit que la clé, n'écrit rien ;
-- le déclencheur ne lit que la clé.
-- =============================================================================
-- CE QUE CE FICHIER POSE (rejouable, create or replace ; AUCUNE table, AUCUNE colonne, AUCUNE donnée existante touchée,
-- AUCUN DELETE, AUCUN droit neuf pour authenticated/anon : tout est service_role) :
--  ① tagesbericht_auto_erinnerung_an_1128() : la clé (et le module).
--  ② tagesbericht_auto_tag_faellig_1128(profil, tag) : le jour est-il DÛ — EXACTEMENT les conditions de
--     tagesbericht_soll_tage (20261127110000) pour UN jour, sans la borne « jusqu'à hier » (pour le passage de 16:00) :
--     la personne écrit (tagesbericht_schreibt : jamais la GF), lundi–vendredi, pas un férié RP, une affectation non
--     archivée en vigueur (fonction archivée : close au jour de Berlin de l'archivage), pas de statut « feiertag ».
--  ③ tagesbericht_auto_offen_1128(profil, heute, mit_heute) → date[] : les jours dus et NON SAISIS
--     (tagesbericht_tag_erfasst : un texte, ou urlaub/krank/frei/schulung ; un statut seul ne suffit pas) :
--       · les jours ouvrés PRÉCÉDENTS, 10 au plus, tels que tagesbericht_soll_tage les rend (= le calcul du Stand) ;
--       · + aujourd'hui, seulement si mit_heute (le passage de 16:00) et si le jour est dû (②) et non saisi.
--  ④ tagesbericht_auto_glocke_1128(profil, heute, mit_heute, senden) : UNE cloche par personne, quelle_id STABLE
--     'tagesbericht:auto-erinnerung' (unicité (empfaenger_id, quelle_id) de notifications : jamais en double) :
--       · rien d'ouvert, ou plus un compte bureau actif qui écrit → la cloche vivante est RETIRÉE (zurueckgezogen_am,
--         josan.intern : la voie de tagesbericht_uebergabe_glocken), jamais un DELETE ;
--       · senden (le job) : posée ou mise à jour par notification_upsert ; vivante, non lue et identique → rien ; lue
--         ou retirée et identique → le texte est daté (« · erneut TT.MM. HH:MI »), sinon la garde anti-résurrection
--         (glocke:keine_auferstehung_1064) la laisserait éteinte ;
--       · sans senden (le déclencheur ⑥) : jamais posée ni rallumée — seulement retirée, ou son texte mis à jour sans
--         pousser, quand la personne a rempli un jour.
--     Titre « Tagesbericht ausfüllen » ; texte : les DATES seulement (« Noch offen: 26.11., 27.11. — … »), jamais un texte
--     du rapport, jamais un statut (aucune donnée de santé : le mot « krank » n'est jamais écrit) ; cible
--     {"view":"tagesbericht"} = Mein Tagesbericht.
--  ⑤ tagesbericht_auto_erinnerung_1128(p_lauf, p_heute) → jsonb : le job. Clé AUS → { lauf: 'aus' }, rien lu d'autre,
--     rien écrit. Un jour non ouvré (week-end, férié RP) → rien. p_lauf null : l'heure de Berlin décide —
--     16:00–16:29 = 'nachmittag' (aujourd'hui compris), 08:30–08:59 = 'morgen' (les jours précédents seulement), sinon
--     rien (le job est planifié aux deux heures UTC possibles, été et hiver). Pour chaque compte bureau ACTIF qui écrit
--     (profiles.role = 'disposition', aktiv, tagesbericht_schreibt — jamais la GF) avec une affectation non archivée,
--     et pour chaque destinataire d'une cloche auto encore vivante (pour la retirer) : ④ avec senden.
--  ⑥ déclencheurs AFTER sur tagesbericht_eintraege (erledigt, geplant, zielbezug) et tagesbericht_tage (status,
--     geplant) : clé AN et cloche auto VIVANTE seulement → ④ sans senden (« la cloche se retire dès que plus rien
--     n'est ouvert »). Toute erreur y est avalée : l'écriture du rapport ne tombe JAMAIS à cause du rappel.
--  ⑦ pg_cron (s'il existe, forme de notify-auto-taeglich) : 'tagesbericht-auto-erinnerung-nachmittag' '0 14,15 * * 1-5'
--     et 'tagesbericht-auto-erinnerung-morgen' '30 6,7 * * 1-5' → select public.tagesbericht_auto_erinnerung_1128().
--     Posés AUS : sans la clé, chaque passage rend { lauf: 'aus' }.
-- RÉUTILISATION : tagesbericht_erinnerungen (le rappel MANUEL du Stand) n'est PAS réutilisée : son kanal n'admet pas
--   'auto', von_profil est obligatoire, et une ligne du jour y bloque le rappel manuel (« Heute schon erinnert ») et
--   change le Stand (heute_erinnert, letzte_erinnerung) — une décision, pas un correctif. La cloche est l'objet stable.
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du Stundenzettel.
-- Inverse : supabase/rollback/20261128430000_tagesbericht_auto_erinnerung_inverse.sql
-- Banc : src/modules/tagesbericht/__tests__/hotfix28-auto-erinnerung-pglite.test.js
-- =============================================================================

-- ⓪ PAS de garde qui lève : les bancs dont le monde rejoue le module en plusieurs temps passent ce fichier avant ses
--    prérequis. Les corps sont en plpgsql (rien n'est résolu à la création) ; les déclencheurs ne se posent que si les
--    tables existent (⑥). En production (staging = prod = rejeu), tous les prérequis sont là : 20261124230000
--    (soll_tage), 20261127100000 (tag_erfasst Schulung), 20261127110000 (tagesbericht_schreibt).

-- ① ---------------------------------------------------------------------------
create or replace function public.tagesbericht_auto_erinnerung_an_1128()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return coalesce((select c.value ->> 'tagesbericht:auto_erinnerung_1128' = 'an'
                     from public.app_config c where c.key = 'read_from'), false)
         and public.tagesbericht_an();
end;
$$;
comment on function public.tagesbericht_auto_erinnerung_an_1128() is
  'Tagesbericht Hotfix TB-28 : read_from["tagesbericht:auto_erinnerung_1128"] = "an" (zusätzlich zu tagesbericht:modul). Absent = AUS.';
revoke all on function public.tagesbericht_auto_erinnerung_an_1128() from public, anon, authenticated;
grant execute on function public.tagesbericht_auto_erinnerung_an_1128() to service_role;

-- ② ---------------------------------------------------------------------------
create or replace function public.tagesbericht_auto_tag_faellig_1128(p_profil uuid, p_tag date)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  -- les conditions de tagesbericht_soll_tage (20261127110000), pour un jour, sans la borne « jusqu'à hier »
  return p_profil is not null and p_tag is not null
     and public.tagesbericht_schreibt(p_profil)
     and extract(isodow from p_tag) < 6
     and not (p_tag = any (coalesce(public.tagesbericht_feiertage_rp(extract(year from p_tag)::int), '{}'::date[])))
     and exists (select 1 from public.tagesbericht_zuordnungen z
                   join public.tagesbericht_funktionen f on f.id = z.funktion_id
                  where z.profil_id = p_profil and z.archiviert_am is null
                    and z.gueltig_ab <= p_tag and (z.gueltig_bis is null or z.gueltig_bis >= p_tag)
                    and (f.archiviert_am is null or (f.archiviert_am at time zone 'Europe/Berlin')::date >= p_tag))
     and not exists (select 1 from public.tagesbericht_tage g
                      where g.profil_id = p_profil and g.datum = p_tag and g.archiviert_am is null and g.status = 'feiertag');
end;
$$;
revoke all on function public.tagesbericht_auto_tag_faellig_1128(uuid, date) from public, anon, authenticated;
grant execute on function public.tagesbericht_auto_tag_faellig_1128(uuid, date) to service_role;

-- ③ ---------------------------------------------------------------------------
create or replace function public.tagesbericht_auto_offen_1128(p_profil uuid, p_heute date, p_mit_heute boolean)
returns date[]
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_frueher date[];
  v_offen date[];
begin
  if p_profil is null or p_heute is null then return '{}'::date[]; end if;
  -- les 10 jours ouvrés (lundi–vendredi, sans férié RP) qui précèdent aujourd'hui
  select coalesce(array_agg(x.d order by x.d), '{}'::date[]) into v_frueher
    from (select p_heute - i as d from generate_series(1, 30) i
           where extract(isodow from p_heute - i) < 6
             and not ((p_heute - i) = any (coalesce(public.tagesbericht_feiertage_rp(extract(year from p_heute - i)::int), '{}'::date[])))
           order by 1 desc limit 10) x;
  -- dû et non saisi, jusqu'à hier : le calcul du Stand (tagesbericht_soll_tage)
  select coalesce(array_agg(t.datum order by t.datum), '{}'::date[]) into v_offen
    from public.tagesbericht_soll_tage(p_profil, v_frueher[1], p_heute - 1) t
   where not t.erfasst and t.datum = any (v_frueher);
  -- le passage de 16:00 : aujourd'hui, s'il est dû et encore non saisi
  if coalesce(p_mit_heute, false) and public.tagesbericht_auto_tag_faellig_1128(p_profil, p_heute)
     and not coalesce((select public.tagesbericht_tag_erfasst(g.id) from public.tagesbericht_tage g
                        where g.profil_id = p_profil and g.datum = p_heute and g.archiviert_am is null), false) then
    v_offen := v_offen || p_heute;
  end if;
  return v_offen;
end;
$$;
revoke all on function public.tagesbericht_auto_offen_1128(uuid, date, boolean) from public, anon, authenticated;
grant execute on function public.tagesbericht_auto_offen_1128(uuid, date, boolean) to service_role;

-- ④ ---------------------------------------------------------------------------
create or replace function public.tagesbericht_auto_glocke_1128(p_profil uuid, p_heute date, p_mit_heute boolean, p_senden boolean)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_quelle constant text := 'tagesbericht:auto-erinnerung';
  v_titel constant text := 'Tagesbericht ausfüllen';
  v_ziel constant jsonb := '{"view": "tagesbericht"}'::jsonb;
  v_tage date[] := '{}'::date[];
  v_text text;
  alt public.notifications;
begin
  if p_profil is null then return 'nichts'; end if;
  select * into alt from public.notifications n where n.empfaenger_id = p_profil and n.quelle_id = v_quelle;
  -- seulement un compte bureau ACTIF qui écrit (jamais la GF, jamais un compte inactif)
  if exists (select 1 from public.profiles p where p.id = p_profil and p.role = 'disposition' and coalesce(p.aktiv, true))
     and public.tagesbericht_schreibt(p_profil) then
    v_tage := public.tagesbericht_auto_offen_1128(p_profil, p_heute, p_mit_heute);
  end if;
  if cardinality(v_tage) = 0 then
    if alt.id is not null and alt.zurueckgezogen_am is null then
      perform set_config('josan.intern', 'on', true);
      update public.notifications n set zurueckgezogen_am = now() where n.id = alt.id and n.zurueckgezogen_am is null;
      perform set_config('josan.intern', '', true);
      return 'zurueckgezogen';
    end if;
    return 'nichts';
  end if;
  -- les DATES seulement : jamais un texte du rapport, jamais un statut
  v_text := 'Noch offen: ' || (select string_agg(to_char(d, 'DD.MM.'), ', ' order by d) from unnest(v_tage) d)
         || ' — bitte in „Mein Tagesbericht“ ausfüllen. Ein Status allein gilt nicht als abgegeben.';
  if not coalesce(p_senden, false) then
    -- le déclencheur : ni posée ni rallumée ; une cloche vivante suit les jours encore ouverts, sans pousser
    if alt.id is not null and alt.zurueckgezogen_am is null and alt.text is distinct from v_text
       and not starts_with(coalesce(alt.text, ''), v_text || ' · erneut ') then
      perform set_config('josan.intern', 'on', true);
      update public.notifications n set text = v_text where n.id = alt.id;
      perform set_config('josan.intern', '', true);
      return 'nachgezogen';
    end if;
    return 'nichts';
  end if;
  if alt.id is not null and (alt.text = v_text or starts_with(coalesce(alt.text, ''), v_text || ' · erneut ')) and alt.titel = v_titel then
    if alt.zurueckgezogen_am is null and alt.gelesen_am is null then
      return 'unveraendert';   -- vivante, non lue, identique : rien
    end if;
    v_text := v_text || ' · erneut ' || to_char(now() at time zone 'Europe/Berlin', 'DD.MM. HH24:MI');
  end if;
  if to_regprocedure('public.notification_upsert(uuid,text,public.notification_prioritaet,text,text,jsonb,text,uuid,boolean)') is null then
    return 'fehlt';
  end if;
  perform public.notification_upsert(p_profil, 'tagesbericht_erinnerung', 'wichtig'::public.notification_prioritaet,
                                     v_titel, v_text, v_ziel, v_quelle, null, false);
  return 'gesendet';
end;
$$;
revoke all on function public.tagesbericht_auto_glocke_1128(uuid, date, boolean, boolean) from public, anon, authenticated;
grant execute on function public.tagesbericht_auto_glocke_1128(uuid, date, boolean, boolean) to service_role;

-- ⑤ ---------------------------------------------------------------------------
create or replace function public.tagesbericht_auto_erinnerung_1128(p_lauf text default null, p_heute date default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_jetzt timestamp := now() at time zone 'Europe/Berlin';
  v_heute date;
  v_lauf text := p_lauf;
  v_n jsonb := '{}'::jsonb;
  v_r text;
  s record;
begin
  if not public.tagesbericht_auto_erinnerung_an_1128() then
    return jsonb_build_object('lauf', 'aus');
  end if;
  v_heute := coalesce(p_heute, public.tagesbericht_heute());
  if v_lauf is null then
    v_lauf := case when extract(hour from v_jetzt) = 16 and extract(minute from v_jetzt) < 30 then 'nachmittag'
                   when extract(hour from v_jetzt) = 8 and extract(minute from v_jetzt) >= 30 then 'morgen'
                   else 'nicht_dran' end;
  end if;
  if v_lauf not in ('nachmittag', 'morgen') then
    return jsonb_build_object('lauf', v_lauf, 'tag', v_heute);
  end if;
  if extract(isodow from v_heute) >= 6
     or v_heute = any (coalesce(public.tagesbericht_feiertage_rp(extract(year from v_heute)::int), '{}'::date[])) then
    return jsonb_build_object('lauf', 'kein_werktag', 'tag', v_heute);
  end if;
  for s in
    select p.id from public.profiles p
     where p.role = 'disposition' and coalesce(p.aktiv, true) and public.tagesbericht_schreibt(p.id)
       and exists (select 1 from public.tagesbericht_zuordnungen z where z.profil_id = p.id and z.archiviert_am is null)
    union
    select n.empfaenger_id from public.notifications n
     where n.quelle_id = 'tagesbericht:auto-erinnerung' and n.zurueckgezogen_am is null and n.empfaenger_id is not null
  loop
    v_r := public.tagesbericht_auto_glocke_1128(s.id, v_heute, v_lauf = 'nachmittag', true);
    v_n := v_n || jsonb_build_object(v_r, coalesce((v_n ->> v_r)::int, 0) + 1);
  end loop;
  return jsonb_build_object('lauf', v_lauf, 'tag', v_heute) || v_n;
end;
$$;
comment on function public.tagesbericht_auto_erinnerung_1128(text, date) is
  'Tagesbericht Hotfix TB-28 : automatische Erinnerung (eine Glocke je Büro-Person, nur Daten). Werktags 16:00 Berlin (heute) und 08:30 (vorige Werktage, höchstens 10). Ohne read_from["tagesbericht:auto_erinnerung_1128"] = "an": nichts. Nur service_role.';
revoke all on function public.tagesbericht_auto_erinnerung_1128(text, date) from public, anon, authenticated;
grant execute on function public.tagesbericht_auto_erinnerung_1128(text, date) to service_role;

-- ⑥ ---------------------------------------------------------------------------
create or replace function public.tagesbericht_auto_erinnerung_nachziehen_1128()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_profil uuid;
  v_jetzt timestamp;
begin
  if not public.tagesbericht_auto_erinnerung_an_1128() then return null; end if;
  begin
    if tg_table_name = 'tagesbericht_eintraege' then
      select g.profil_id into v_profil from public.tagesbericht_tage g where g.id = new.tag_id;
    else
      v_profil := new.profil_id;
    end if;
    if v_profil is not null and exists (select 1 from public.notifications n where n.empfaenger_id = v_profil
                                          and n.quelle_id = 'tagesbericht:auto-erinnerung' and n.zurueckgezogen_am is null) then
      v_jetzt := now() at time zone 'Europe/Berlin';
      perform public.tagesbericht_auto_glocke_1128(v_profil, public.tagesbericht_heute(), extract(hour from v_jetzt) >= 16, false);
    end if;
  exception when others then
    null;   -- le rappel ne fait JAMAIS tomber l'écriture du rapport
  end;
  return null;
end;
$$;
revoke all on function public.tagesbericht_auto_erinnerung_nachziehen_1128() from public, anon, authenticated;

do $$
begin
  if to_regclass('public.tagesbericht_eintraege') is not null then
    drop trigger if exists tagesbericht_eintraege_auto_erinnerung_1128 on public.tagesbericht_eintraege;
    create trigger tagesbericht_eintraege_auto_erinnerung_1128
      after insert or update of erledigt, geplant, zielbezug on public.tagesbericht_eintraege
      for each row execute function public.tagesbericht_auto_erinnerung_nachziehen_1128();
  end if;
  -- « update of geplant » : la colonne naît avec Kompakt (20261126100000) ; sans elle, le statut seul
  if to_regclass('public.tagesbericht_tage') is not null then
    drop trigger if exists tagesbericht_tage_auto_erinnerung_1128 on public.tagesbericht_tage;
    if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'tagesbericht_tage' and column_name = 'geplant') then
      create trigger tagesbericht_tage_auto_erinnerung_1128
        after insert or update of status, geplant on public.tagesbericht_tage
        for each row execute function public.tagesbericht_auto_erinnerung_nachziehen_1128();
    else
      create trigger tagesbericht_tage_auto_erinnerung_1128
        after insert or update of status on public.tagesbericht_tage
        for each row execute function public.tagesbericht_auto_erinnerung_nachziehen_1128();
    end if;
  end if;
end $$;

-- ⑦ ---------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('tagesbericht-auto-erinnerung-nachmittag', '0 14,15 * * 1-5',
      $job$ select public.tagesbericht_auto_erinnerung_1128() $job$);
    perform cron.schedule('tagesbericht-auto-erinnerung-morgen', '30 6,7 * * 1-5',
      $job$ select public.tagesbericht_auto_erinnerung_1128() $job$);
  else
    raise notice 'pg_cron absent — jobs "tagesbericht-auto-erinnerung-*" à activer au staging/prod.';
  end if;
end $$;
