-- ============================================================
--  26.11.2026 · Tagesbericht KOMPAKT : UN « Geplant » pour tout le jour (clé tagesbericht:kompakt).
--
--  DEMANDE DE LA PROPRIÉTAIRE (26.11) : plus de Zielbezug, de Hindernis ni de Geplant par Aufgabe à la saisie ;
--  une seule case « Geplante Tätigkeiten » à la fin du Tagesbericht, pour la journée.
--
--  POURQUOI UNE COLONNE (choix (a), le plus étroit qui soit propre) : une Eintrag exige une tâche (thema_id, droit
--  du jour) ; y ranger le Geplant du jour le rattacherait à une tâche arbitraire — compté comme saisi pour elle
--  (Stand, Cockpit), lu par Lernen comme un texte de SA fonction, proposé par Vorschlag comme le sien. Une colonne
--  nullable de tagesbericht_tage le garde à sa place : le jour.
--
--  CE QUE FAIT CETTE MIGRATION (rien d'autre) :
--   ① tagesbericht_tage.geplant text NULL (≤ 20000 signes, comme les champs d'une Aufgabe) ; aucune ligne écrite ;
--   ② public.tagesbericht_kompakt_an() : read_from["tagesbericht:kompakt"] = "an" (service_role seulement) ;
--   ③ tagesbericht_tag_json : ajoute « geplant » SEULEMENT si la colonne n'est pas nulle → tant que personne ne l'a
--     écrite, le JSON de tagesbericht_lesen / tagesbericht_auskunft / tag_schreiben est celui d'hier, au bit près ;
--   ④ tagesbericht_tag_schreiben : lit p_tag.geplant SEULEMENT si la clé est dans p_tag (le client d'hier ne l'envoie
--     jamais : absent, la colonne reste) ; un texte NEUF exige tagesbericht_kompakt_an() (sinon 42501, rien écrit) ; un jour
--     futur n'en accepte pas (22023, comme les textes) ; rejeu identique, korrekturen (le FAIT, jamais le contenu) ;
--   ⑤ tagesbericht_text_schwaerzen : feld « geplant » SANS tâche = le Geplant du jour (Art. 17), seulement s'il existe ;
--     sinon le refus d'hier (« Schwärzen: Feld ungültig », 22023).
--   ⑥ « saisi » (réserve R2 du verdict k97p) : un jour qui n'a QUE le Geplant du jour est saisi partout —
--     tagesbericht_tag_erfasst (donc soll_tage, Stand, rappels), v_war_erfasst / v_nach de tag_schreiben (④), et
--     tagesbericht_team.n_geplant (+1 si le jour en a un : Cockpit, Kalender, logic.tagErfasst de la forme Team).
--  Clé AUS (absente) et colonne vide : chaque appel rend ce qu'il rendait hier. Les jours passés ne sont JAMAIS réécrits
--  (leurs geplant / zielbezug / ziel_id / hindernis_art par Aufgabe restent, lus comme avant).
--  Inchangés, et pourquoi : tagesbericht_lesen et tagesbericht_auskunft lisent le jour par tag_json (③) ; la purge
--  efface des lignes entières de tagesbericht_tage (la colonne part avec) ; tagesbericht_vorschlag_lesen (letzter_tag)
--  ne compte que les Aufgaben (le client le complète, VorschlagPanel) ;
--  Übergabe, Vertretung, Ablauf, Josan, Ziele, Lernen ne lisent pas le Geplant au serveur.
--  Droits : revoke public/anon, grant authenticated/service_role pour les deux écrivains et team (inchangés) ; tag_json,
--  tag_erfasst et kompakt_an : service_role seulement. SECURITY DEFINER, search_path ''. Aucun DELETE. Paie : aucun lien.
--  Inverse : supabase/rollback/20261126100000_tagesbericht_kompakt_inverse.sql (les corps d'avant, à l'octet).
--  Bancs : src/modules/tagesbericht/__tests__/kompakt-pglite.test.js
-- ============================================================

-- ⓪ la garde : FIX6 (20261125120000, les deux écrivains en PT409) doit être posée
do $garde$
begin
  if to_regprocedure('public.tagesbericht_text_schwaerzen(uuid, date, uuid, text, integer)') is null
     or position('PT409' in (select p.prosrc from pg_proc p where p.oid = to_regprocedure('public.tagesbericht_tag_schreiben(date, jsonb, integer)'))) = 0 then
    raise exception '20261126100000 exige 20261125120000 (tagesbericht_tag_schreiben en PT409)' using errcode = 'P0001';
  end if;
end;
$garde$;

-- ① ---------------------------------------------------------------------------
alter table public.tagesbericht_tage
  add column if not exists geplant text check (geplant is null or length(geplant) <= 20000);
comment on column public.tagesbericht_tage.geplant is
  'Tagesbericht Kompakt : Geplante Tätigkeiten für den ganzen Tag (Schlüssel tagesbericht:kompakt). NULL = keiner (alle Tage vor Kompakt).';

-- ② ---------------------------------------------------------------------------
create or replace function public.tagesbericht_kompakt_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'tagesbericht:kompakt' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.tagesbericht_kompakt_an() is
  'Tagesbericht Kompakt : read_from["tagesbericht:kompakt"] = "an" (zusätzlich zu tagesbericht:modul, das tagesbericht_konto prüft). Absent = AUS.';
revoke all on function public.tagesbericht_kompakt_an() from public, anon, authenticated;
grant execute on function public.tagesbericht_kompakt_an() to service_role;

-- ③ ---------------------------------------------------------------------------
create or replace function public.tagesbericht_tag_json(p_tag_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
           'datum', g.datum, 'status', g.status,
           'von', to_char(g.von, 'HH24:MI'), 'bis', to_char(g.bis, 'HH24:MI'),
           'version', g.version, 'nachgetragen', g.nachgetragen, 'geaendert_am', g.geaendert_am,
           'eintraege', coalesce((select jsonb_agg(jsonb_build_object('thema_id', e.thema_id,
                           'erledigt', e.erledigt, 'geplant', e.geplant, 'zielbezug', e.zielbezug)
                           order by e.thema_id)
                         from public.tagesbericht_eintraege e where e.tag_id = g.id), '[]'::jsonb))
         -- Kompakt (20261126100000) : le Geplant du jour, SEULEMENT s'il existe — sinon le jour d'hier, mêmes clés
         || case when g.geplant is not null then jsonb_build_object('geplant', g.geplant) else '{}'::jsonb end
    from public.tagesbericht_tage g where g.id = p_tag_id;
$$;
revoke execute on function public.tagesbericht_tag_json(uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_tag_json(uuid) to service_role;

-- ④ ---------------------------------------------------------------------------
create or replace function public.tagesbericht_tag_schreiben(p_datum date, p_tag jsonb, p_version int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  v_heute date;
  v_status text;
  v_von time;
  v_bis time;
  alt public.tagesbericht_tage;
  v_tag_id uuid;
  v_korr jsonb := '[]'::jsonb;
  v_e jsonb;
  v_thema uuid;
  v_alt_e jsonb;
  v_neu jsonb;
  v_liste jsonb := '[]'::jsonb;
  f text;
  v_ids uuid[] := '{}';
  v_gleich boolean;
  v_war_erfasst boolean;
  v_nach boolean;
  v_mit_geplant boolean := false;
  v_geplant text;
begin
  perform public.tagesbericht_konto();
  v_heute := public.tagesbericht_heute();
  if p_datum is null or p_datum < date '2026-01-01' or p_datum > v_heute + 90 then
    raise exception 'Datum ungültig — bis heute, oder höchstens 90 Tage im Voraus (Urlaub, Frei)' using errcode = '22023';
  end if;
  if p_tag is null or jsonb_typeof(p_tag) <> 'object' then
    raise exception 'Eingabe ungültig — kein Tag' using errcode = '22023';
  end if;
  v_status := nullif(btrim(coalesce(p_tag ->> 'status', '')), '');
  if v_status is not null and v_status not in ('buero', 'einsatz', 'aussendienst', 'bereitschaft', 'schulung',
      'homeoffice', 'urlaub', 'krank', 'frei', 'feiertag') then
    raise exception 'Status: bitte aus der Liste wählen' using errcode = '22023';
  end if;
  v_von := public.tagesbericht_zeit(p_tag ->> 'von', 'Von');
  v_bis := public.tagesbericht_zeit(p_tag ->> 'bis', 'Bis');
  if (v_von is null) <> (v_bis is null) then
    raise exception 'Von und Bis gehören zusammen' using errcode = '22023';
  end if;
  if v_bis is not null and v_bis <= v_von then
    raise exception 'Bis muss nach Von liegen' using errcode = '22023';
  end if;
  if p_tag ? 'eintraege' and (jsonb_typeof(p_tag -> 'eintraege') <> 'array' or jsonb_array_length(p_tag -> 'eintraege') > 60) then
    raise exception 'Einträge: höchstens 60 Aufgaben' using errcode = '22023';
  end if;
  -- Kompakt (20261126100000) : le Geplant DU JOUR, seulement s'il est dans p_tag (absent : la valeur du jour reste,
  -- le client d'hier ne l'envoie jamais). Un texte NEUF n'est accepté que sous tagesbericht:kompakt (plus bas, une fois
  -- le jour lu) ; null (vider) ou le texte inchangé toujours.
  if p_tag ? 'geplant' then
    v_mit_geplant := true;
    if jsonb_typeof(p_tag -> 'geplant') not in ('string', 'null') then
      raise exception 'geplant: Text erwartet' using errcode = '22023';
    end if;
    if length(coalesce(p_tag ->> 'geplant', '')) > 20000 then
      raise exception 'geplant: höchstens 20000 Zeichen' using errcode = '22023';
    end if;
    v_geplant := nullif(btrim(coalesce(p_tag ->> 'geplant', '')), '');
  end if;
  -- T-1 (relecture TB.2) : un jour FUTUR n'est qu'une absence posée d'avance — urlaub ou frei (jamais krank),
  -- sans heures ni texte, au plus 90 jours devant (Berlin). Ainsi vertretung_aktiv s'allume le jour utile.
  -- Aucune lecture du module Urlaub / Abwesenheit : c'est la personne qui le pose dans SON rapport.
  if p_datum > v_heute and (v_status is null or v_status not in ('urlaub', 'frei') or v_von is not null
      or v_geplant is not null
      or exists (select 1 from jsonb_array_elements(coalesce(p_tag -> 'eintraege', '[]'::jsonb)) e
                  where nullif(btrim(coalesce(e.value ->> 'erledigt', '')), '') is not null
                     or nullif(btrim(coalesce(e.value ->> 'geplant', '')), '') is not null
                     or nullif(btrim(coalesce(e.value ->> 'zielbezug', '')), '') is not null)) then
    raise exception 'Im Voraus nur Urlaub oder Frei, ohne Uhrzeit und ohne Text' using errcode = '22023';
  end if;

  select * into alt from public.tagesbericht_tage g
   where g.profil_id = ich and g.datum = p_datum and g.archiviert_am is null
   for update;
  if v_geplant is not null and v_geplant is distinct from alt.geplant and not public.tagesbericht_kompakt_an() then
    raise exception 'Geplant des Tages ist ausgeschaltet' using errcode = '42501';
  end if;

  -- 1er passage : forme et droit de chaque entrée, sans rien écrire.
  for v_e in select * from jsonb_array_elements(coalesce(p_tag -> 'eintraege', '[]'::jsonb)) loop
    if jsonb_typeof(v_e) <> 'object' then
      raise exception 'Eintrag ungültig' using errcode = '22023';
    end if;
    begin
      v_thema := (v_e ->> 'thema_id')::uuid;
    exception when others then
      raise exception 'Eintrag ungültig — keine Aufgabe' using errcode = '22023';
    end;
    if v_thema is null or v_thema = any (v_ids) then
      raise exception 'Eintrag ungültig — Aufgabe fehlt oder doppelt' using errcode = '22023';
    end if;
    v_ids := v_ids || v_thema;
    foreach f in array array['erledigt', 'geplant', 'zielbezug'] loop
      if jsonb_typeof(v_e -> f) not in ('string', 'null') then
        raise exception '%: Text erwartet', f using errcode = '22023';
      end if;
      if length(coalesce(v_e ->> f, '')) > 20000 then
        raise exception '%: höchstens 20000 Zeichen', f using errcode = '22023';
      end if;
    end loop;
    v_alt_e := null;
    if alt.id is not null then
      select jsonb_build_object('id', e.id, 'erledigt', e.erledigt, 'geplant', e.geplant, 'zielbezug', e.zielbezug)
        into v_alt_e
        from public.tagesbericht_eintraege e where e.tag_id = alt.id and e.thema_id = v_thema for update;
    end if;
    v_neu := jsonb_build_object(
      'erledigt', nullif(btrim(coalesce(v_e ->> 'erledigt', '')), ''),
      'geplant', nullif(btrim(coalesce(v_e ->> 'geplant', '')), ''),
      'zielbezug', nullif(btrim(coalesce(v_e ->> 'zielbezug', '')), ''));
    -- une tâche qui a déjà son entrée ce jour-là reste corrigeable (le passé reste visible) ;
    -- sinon, seulement une tâche d'une de SES fonctions en vigueur ce jour-là. B1 (banc visuel TB.2) :
    -- une entrée VIDE (3 champs null) pour une tâche non permise n'est pas une faute — ignorée, rien écrit ;
    -- seule une entrée avec contenu donne 42501.
    if v_alt_e is null and not exists (select 1 from public.tagesbericht_themen_am(ich, p_datum) a where a.thema_id = v_thema) then
      if v_neu ->> 'erledigt' is null and v_neu ->> 'geplant' is null and v_neu ->> 'zielbezug' is null then
        continue;
      end if;
      raise exception 'Diese Aufgabe gehört an diesem Tag nicht zu deinen Funktionen' using errcode = '42501';
    end if;
    v_liste := v_liste || jsonb_build_array(jsonb_build_object('thema_id', v_thema, 'alt', v_alt_e, 'neu', v_neu));
  end loop;

  -- Rejeu identique (même contenu que le jour tel qu'il est) : rien ne bouge, le jour est rendu.
  if alt.id is not null then
    v_gleich := alt.status is not distinct from v_status and alt.von is not distinct from v_von
      and alt.bis is not distinct from v_bis
      and (not v_mit_geplant or alt.geplant is not distinct from v_geplant)
      and not exists (select 1 from jsonb_array_elements(v_liste) x
                       where (x.value -> 'neu' ->> 'erledigt') is distinct from (x.value -> 'alt' ->> 'erledigt')
                          or (x.value -> 'neu' ->> 'geplant') is distinct from (x.value -> 'alt' ->> 'geplant')
                          or (x.value -> 'neu' ->> 'zielbezug') is distinct from (x.value -> 'alt' ->> 'zielbezug'));
    if v_gleich then
      return public.tagesbericht_tag_json(alt.id);
    end if;
  end if;

  if alt.id is null then
    if coalesce(p_version, 0) <> 0 then
      raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
    end if;
    v_war_erfasst := false;
    begin
      insert into public.tagesbericht_tage (profil_id, datum, status, von, bis)
      values (ich, p_datum, v_status, v_von, v_bis)
      returning id into v_tag_id;
    exception when unique_violation then
      -- deux appareils écrivent le même jour neuf au même instant : le second recharge
      raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
    end;
  else
    if p_version is distinct from alt.version then
      raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
    end if;
    v_tag_id := alt.id;
    v_war_erfasst := alt.status in ('urlaub', 'krank', 'frei')
      or exists (select 1 from public.tagesbericht_eintraege e where e.tag_id = alt.id
                  and (e.erledigt is not null or e.geplant is not null or e.zielbezug is not null))
      or alt.geplant is not null;   -- Kompakt : le Geplant du jour seul rend le jour saisi
    if alt.status is distinct from v_status then
      v_korr := v_korr || jsonb_build_object('feld', 'status', 'vorher', alt.status, 'am', now());
    end if;
    if alt.von is distinct from v_von or alt.bis is distinct from v_bis then
      v_korr := v_korr || jsonb_build_object('feld', 'zeit', 'vorher',
        jsonb_build_object('von', to_char(alt.von, 'HH24:MI'), 'bis', to_char(alt.bis, 'HH24:MI')), 'am', now());
    end if;
  end if;

  -- 2e passage : écrire. Un texte remplacé ou effacé laisse dans korrekturen SEULEMENT qu'il a changé
  -- ({ feld, thema_id, am, art:'text_geaendert' }), JAMAIS son contenu (DSGVO Art. 17 : ce que la personne
  -- efface disparaît). L'ancienne valeur n'est gardée que pour status et von/bis.
  for v_e in select * from jsonb_array_elements(v_liste) loop
    v_thema := (v_e ->> 'thema_id')::uuid;
    v_alt_e := v_e -> 'alt';
    v_neu := v_e -> 'neu';
    if v_alt_e is null or jsonb_typeof(v_alt_e) = 'null' then
      if v_neu ->> 'erledigt' is not null or v_neu ->> 'geplant' is not null or v_neu ->> 'zielbezug' is not null then
        insert into public.tagesbericht_eintraege (tag_id, thema_id, erledigt, geplant, zielbezug)
        values (v_tag_id, v_thema, v_neu ->> 'erledigt', v_neu ->> 'geplant', v_neu ->> 'zielbezug');
      end if;
    elsif (v_alt_e ->> 'erledigt') is distinct from (v_neu ->> 'erledigt')
       or (v_alt_e ->> 'geplant') is distinct from (v_neu ->> 'geplant')
       or (v_alt_e ->> 'zielbezug') is distinct from (v_neu ->> 'zielbezug') then
      foreach f in array array['erledigt', 'geplant', 'zielbezug'] loop
        if (v_alt_e ->> f) is not null and (v_alt_e ->> f) is distinct from (v_neu ->> f) then
          v_korr := v_korr || jsonb_build_object('feld', f, 'thema_id', v_thema, 'am', now(), 'art', 'text_geaendert');
        end if;
      end loop;
      update public.tagesbericht_eintraege e set erledigt = v_neu ->> 'erledigt', geplant = v_neu ->> 'geplant',
        zielbezug = v_neu ->> 'zielbezug', geaendert_am = now()
       where e.id = (v_alt_e ->> 'id')::uuid;
    end if;
  end loop;

  -- Kompakt : le Geplant du jour remplacé ou effacé ne laisse que le fait, jamais son contenu (comme une Aufgabe).
  if v_mit_geplant and alt.id is not null and alt.geplant is not null and alt.geplant is distinct from v_geplant then
    v_korr := v_korr || jsonb_build_object('feld', 'geplant', 'am', now(), 'art', 'text_geaendert');
  end if;

  -- nachgetragen : le jour DEVIENT saisi, plus de 7 jours après sa date
  v_nach := p_datum < v_heute - 7 and not v_war_erfasst
    and (v_status in ('urlaub', 'krank', 'frei')
         or exists (select 1 from public.tagesbericht_eintraege e where e.tag_id = v_tag_id
                     and (e.erledigt is not null or e.geplant is not null or e.zielbezug is not null))
         or (case when v_mit_geplant then v_geplant else alt.geplant end) is not null);   -- Kompakt

  update public.tagesbericht_tage g set status = v_status, von = v_von, bis = v_bis,
    version = case when alt.id is null then g.version else g.version + 1 end,
    nachgetragen = g.nachgetragen or v_nach,
    korrekturen = g.korrekturen || v_korr, geaendert_am = now(),
    geplant = case when v_mit_geplant then v_geplant else g.geplant end
   where g.id = v_tag_id;
  return public.tagesbericht_tag_json(v_tag_id);
end;
$$;
revoke execute on function public.tagesbericht_tag_schreiben(date, jsonb, int) from public, anon;
grant execute on function public.tagesbericht_tag_schreiben(date, jsonb, int) to authenticated, service_role;

-- ⑤ ---------------------------------------------------------------------------
create or replace function public.tagesbericht_text_schwaerzen(p_profil uuid, p_datum date, p_thema_id uuid,
  p_feld text, p_version int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  k text := public.tagesbericht_datenschutz_konto();
  wer uuid := coalesce(p_profil, auth.uid());
  g public.tagesbericht_tage;
  n int;
begin
  if wer <> ich and k <> 'leitung' then
    raise exception 'Keine Berechtigung — nur den eigenen Tagesbericht' using errcode = '42501';
  end if;
  -- Kompakt (20261126100000) : « geplant » SANS tâche = le Geplant DU JOUR, seulement s'il existe ; sinon le refus d'hier.
  if p_feld = 'geplant' and p_thema_id is null then
    if not exists (select 1 from public.tagesbericht_tage x
                    where x.profil_id = wer and x.datum = p_datum and x.archiviert_am is null and x.geplant is not null) then
      raise exception 'Schwärzen: Feld ungültig' using errcode = '22023';
    end if;
  elsif p_feld is null or p_feld not in ('erledigt', 'geplant', 'zielbezug', 'verlauf')
     or (p_feld = 'verlauf') <> (p_thema_id is null) then
    raise exception 'Schwärzen: Feld ungültig' using errcode = '22023';
  end if;
  select * into g from public.tagesbericht_tage x
   where x.profil_id = wer and x.datum = p_datum and x.archiviert_am is null
   for update;
  if not found then
    raise exception 'Kein Eintrag an diesem Tag' using errcode = '22023';
  end if;
  if p_version is distinct from g.version then
    raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
  end if;
  if p_feld = 'geplant' and p_thema_id is null then
    update public.tagesbericht_tage x set geplant = null where x.id = g.id;
  elsif p_feld = 'verlauf' then
    if not exists (select 1 from jsonb_array_elements(g.korrekturen) e
                    where e.value ? 'vorher' and e.value -> 'vorher' <> 'null'::jsonb) then
      raise exception 'Nichts zu schwärzen' using errcode = '22023';
    end if;
    update public.tagesbericht_tage x
       set korrekturen = (select coalesce(jsonb_agg(case when t.e ? 'vorher'
                                    then (t.e - 'vorher') || jsonb_build_object('vorher', null) else t.e end
                                  order by t.o), '[]'::jsonb)
                            from jsonb_array_elements(x.korrekturen) with ordinality t(e, o))
     where x.id = g.id;
  else
    update public.tagesbericht_eintraege e set
      erledigt  = case when p_feld = 'erledigt'  then null else e.erledigt  end,
      geplant   = case when p_feld = 'geplant'   then null else e.geplant   end,
      zielbezug = case when p_feld = 'zielbezug' then null else e.zielbezug end,
      geaendert_am = now()
     where e.tag_id = g.id and e.thema_id = p_thema_id
       and ((p_feld = 'erledigt' and e.erledigt is not null)
            or (p_feld = 'geplant' and e.geplant is not null)
            or (p_feld = 'zielbezug' and e.zielbezug is not null));
    get diagnostics n = row_count;
    if n = 0 then
      raise exception 'Nichts zu schwärzen' using errcode = '22023';
    end if;
  end if;
  update public.tagesbericht_tage x set version = x.version + 1, geaendert_am = now(),
    korrekturen = x.korrekturen || jsonb_build_array(jsonb_build_object('art', 'geschwaerzt', 'feld', p_feld,
      'thema_id', p_thema_id, 'am', now(),
      'durch', case when wer = ich then 'selbst' else 'leitung' end))   -- un RÔLE, jamais un uuid
   where x.id = g.id;
  return public.tagesbericht_tag_json(g.id);
end;
$$;
revoke execute on function public.tagesbericht_text_schwaerzen(uuid, date, uuid, text, int) from public, anon;
grant execute on function public.tagesbericht_text_schwaerzen(uuid, date, uuid, text, int) to authenticated, service_role;

-- ⑥ ---------------------------------------------------------------------------
create or replace function public.tagesbericht_tag_erfasst(p_tag_id uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return exists (select 1 from public.tagesbericht_tage g
                  where g.id = p_tag_id
                    and (g.status in ('urlaub', 'krank', 'frei')
                         or exists (select 1 from public.tagesbericht_eintraege e where e.tag_id = g.id
                                     and (nullif(btrim(coalesce(e.erledigt, '')), '') is not null
                                       or nullif(btrim(coalesce(e.geplant, '')), '') is not null
                                       or nullif(btrim(coalesce(e.zielbezug, '')), '') is not null))
                         -- Kompakt (20261126100000) : le Geplant du jour seul suffit aussi
                         or nullif(btrim(coalesce(g.geplant, '')), '') is not null));
end;
$$;
revoke all on function public.tagesbericht_tag_erfasst(uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_tag_erfasst(uuid) to service_role;

create or replace function public.tagesbericht_team(p_von date, p_bis date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if public.tagesbericht_konto() <> 'leitung' then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 400 then
    raise exception 'Zeitraum ungültig (höchstens 400 Tage)' using errcode = '22023';
  end if;
  return jsonb_build_object(
    'standard', (select e.wert from public.tagesbericht_einstellungen e where e.schluessel = 'standardzeit'),
    'personen', coalesce((
      select jsonb_agg(jsonb_build_object(
               'profil_id', w.profil_id,
               'email', (select p.email from public.profiles p where p.id = w.profil_id),
               'person', (select jsonb_build_object('std_von', to_char(x.std_von, 'HH24:MI'), 'std_bis', to_char(x.std_bis, 'HH24:MI'), 'farbe', x.farbe)
                            from public.tagesbericht_personen x where x.profil_id = w.profil_id),
               'funktionen', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', z.funktion_id, 'art', z.art,
                                 'gueltig_ab', z.gueltig_ab, 'gueltig_bis', z.gueltig_bis) order by z.funktion_id)
                                from public.tagesbericht_zuordnungen z
                               where z.profil_id = w.profil_id and z.archiviert_am is null
                                 and z.gueltig_ab <= p_bis and (z.gueltig_bis is null or z.gueltig_bis >= p_von)), '[]'::jsonb),
               'tage', coalesce((select jsonb_agg(jsonb_build_object(
                           'datum', g.datum, 'status', g.status,
                           'von', to_char(g.von, 'HH24:MI'), 'bis', to_char(g.bis, 'HH24:MI'), 'nachgetragen', g.nachgetragen,
                           'n_erledigt', (select count(*) from public.tagesbericht_eintraege e where e.tag_id = g.id and e.erledigt is not null),
                           -- Kompakt (20261126100000) : le Geplant du jour compte comme un Geplant (vide : le compte d'hier)
                           'n_geplant', (select count(*) from public.tagesbericht_eintraege e where e.tag_id = g.id and e.geplant is not null)
                                        + case when g.geplant is not null then 1 else 0 end,
                           'n_ziel', (select count(*) from public.tagesbericht_eintraege e where e.tag_id = g.id and e.zielbezug is not null))
                           order by g.datum)
                          from public.tagesbericht_tage g
                         where g.profil_id = w.profil_id and g.archiviert_am is null and g.datum between p_von and p_bis), '[]'::jsonb))
             order by w.profil_id)
        from (select z.profil_id from public.tagesbericht_zuordnungen z
               where z.archiviert_am is null and z.gueltig_ab <= p_bis and (z.gueltig_bis is null or z.gueltig_bis >= p_von)
              union
              select g.profil_id from public.tagesbericht_tage g
               where g.archiviert_am is null and g.datum between p_von and p_bis) w), '[]'::jsonb)
  );
end;
$$;
revoke execute on function public.tagesbericht_team(date, date) from public, anon;
grant execute on function public.tagesbericht_team(date, date) to authenticated, service_role;
