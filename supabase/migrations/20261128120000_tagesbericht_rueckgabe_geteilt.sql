-- =============================================================================
-- 20261128120000 · TAGESBERICHT — RÜCKGABE D'UNE FONCTION « GETEILT » À DEUX TITULAIRES ABSENTS (audit lot C, 28.11).
-- Correctif de tagesbericht_rueckgabe_schreiben (20261126230000) : rien d'autre n'est touché.
-- =============================================================================
-- LE BUG (reproduit en PGlite, banc rueckgabe-geteilt-pglite) : fonction « geteilt » tenue par A et D, absents tous
-- deux le même jour (deux fenêtres qui se recouvrent), remplacés par B. tagesbericht_rueckgabe_lesen rend à B DEUX
-- cartes « Rückgabe schreiben » (une par fenêtre). La saisie d'une NEUVE ({ funktion_id, tag }) choisissait toujours
-- la PREMIÈRE fenêtre (order by von, id) : la 1re carte écrivait chez A ; la 2e retombait sur la Rückgabe de A
-- (PT409 « Ein anderes Gerät war schneller » sans fin, ou rejeu muet du même texte) — D ne pouvait JAMAIS recevoir
-- de Rückgabe.
-- LE CORRECTIF : parmi les fenêtres possibles, d'abord celle qui n'a pas encore la Rückgabe active de l'auteur·e,
-- puis la première (von, id). Un seul titulaire absent : le même choix qu'hier (une seule fenêtre possible). Le
-- remplaçant ne reçoit toujours ni la fenêtre ni le/la titulaire (non-fuite inchangée). Corps de 230000 MOT POUR MOT
-- hors de ce `order by` ; mêmes droits (EXECUTE authenticated et service_role ; ni public ni anon).
-- GARDE : sans 20261126230000 (table tagesbericht_rueckgaben, tagesbericht_rueckgabe_tage), RIEN n'est posé (avis
-- seulement) — les mondes de banc partiels qui excluent 230000 restent tels quels.
-- PAIE : aucun lien. Aucune donnée touchée. Rejouable (create or replace).
-- ROLLBACK : rejouer le bloc tagesbericht_rueckgabe_schreiben de 20261126230000 (lignes 413–560).
-- =============================================================================
do $garde$
begin
  if to_regclass('public.tagesbericht_rueckgaben') is null
     or to_regprocedure('public.tagesbericht_rueckgabe_tage(uuid,text,uuid)') is null then
    raise notice '20261128120000 : 20261126230000 absente — rien posé';
    return;
  end if;
  execute $ddl$
create or replace function public.tagesbericht_rueckgabe_schreiben(p_rueckgabe jsonb, p_version int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  k text := public.tagesbericht_rueckgabe_konto();
  v_heute date := public.tagesbericht_heute();
  v_id uuid;
  v_tag date;
  v_funktion text;
  v_fenster uuid;
  v_text text;
  v_arch boolean;
  v_schw boolean;
  w public.tagesbericht_fenster;
  alt public.tagesbericht_rueckgaben;
begin
  if p_rueckgabe is null or jsonb_typeof(p_rueckgabe) <> 'object' then
    raise exception 'Eingabe ungültig — keine Rückgabe' using errcode = '22023';
  end if;
  begin
    v_id := nullif(p_rueckgabe ->> 'id', '')::uuid;
    v_tag := nullif(p_rueckgabe ->> 'tag', '')::date;
    v_arch := coalesce((p_rueckgabe ->> 'archiviert')::boolean, false);
    v_schw := coalesce((p_rueckgabe ->> 'schwaerzen')::boolean, false);
  exception when invalid_text_representation or invalid_datetime_format or datetime_field_overflow then
    raise exception 'Eingabe ungültig — keine Rückgabe' using errcode = '22023';
  end;
  v_funktion := nullif(p_rueckgabe ->> 'funktion_id', '');
  if p_rueckgabe ? 'text' and jsonb_typeof(p_rueckgabe -> 'text') not in ('string', 'null') then
    raise exception 'Rückgabe: Text erwartet' using errcode = '22023';
  end if;
  if v_id is not null then
    select * into alt from public.tagesbericht_rueckgaben x where x.id = v_id;
    if alt.id is null then
      raise exception 'Eingabe ungültig — keine Rückgabe' using errcode = '22023';
    end if;
    if alt.profil_id <> ich then
      raise exception 'Keine Berechtigung — nur die eigene Rückgabe' using errcode = '42501';
    end if;
    v_fenster := alt.fenster_id;   -- une Rückgabe ne change jamais de fenêtre ni de fonction
    v_funktion := alt.funktion_id;
  else
    if v_funktion is null or v_tag is null or v_arch or v_schw then
      raise exception 'Eingabe ungültig — keine Rückgabe' using errcode = '22023';
    end if;
    -- la fenêtre : celle d'un·e titulaire de la fonction dont ce jour est un jour PORTÉ par moi ; si deux (fonction
    -- « geteilt », deux titulaires absents le même jour), d'abord celle qui n'a pas encore MA Rückgabe active
    -- (20261128120000), puis la première
    select x.id into v_fenster
      from public.tagesbericht_fenster x
     where x.archiviert_am is null and x.profil_id <> ich and x.von <= v_tag and (x.bis is null or x.bis >= v_tag)
       and v_tag = any (public.tagesbericht_rueckgabe_tage(x.id, v_funktion, ich))
     order by exists (select 1 from public.tagesbericht_rueckgaben r
                       where r.fenster_id = x.id and r.funktion_id = v_funktion and r.profil_id = ich
                         and r.archiviert_am is null), x.von, x.id
     limit 1;
    if v_fenster is null then
      raise exception 'Keine Berechtigung — nur wer die Funktion vertreten hat' using errcode = '42501';
    end if;
  end if;
  -- une Rückgabe par (fenêtre, fonction, auteur·e) à la fois : deux appareils attendent l'un l'autre
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('tagesbericht_rueckgaben'),
                                           pg_catalog.hashtext(v_fenster::text || '/' || v_funktion || '/' || ich::text));
  if v_id is not null then
    select * into alt from public.tagesbericht_rueckgaben x where x.id = v_id for update;
  else
    select * into alt from public.tagesbericht_rueckgaben x
     where x.fenster_id = v_fenster and x.funktion_id = v_funktion and x.profil_id = ich and x.archiviert_am is null
       for update;
  end if;
  if alt.archiviert_am is not null then
    if (v_arch or v_schw) and (not v_schw or alt.text is null) then
      return public.tagesbericht_rueckgabe_json(alt.id);   -- rejeu
    end if;
    raise exception 'Rückgabe ist archiviert' using errcode = '22023';
  end if;
  if v_arch or v_schw then
    if p_version is distinct from alt.version then
      raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
    end if;
    update public.tagesbericht_rueckgaben x
       set text = case when v_schw then null else x.text end,
           archiviert_am = now(), version = x.version + 1, geaendert_am = now(),
           korrekturen = x.korrekturen || jsonb_build_array(jsonb_build_object(
             'art', case when v_schw then 'geschwaerzt' else 'archiviert' end, 'am', now(), 'durch', 'selbst'))
     where x.id = alt.id;
    return public.tagesbericht_rueckgabe_json(alt.id);
  end if;
  -- écrire : la fenêtre vivante, pas finie depuis plus de 7 jours
  select * into w from public.tagesbericht_fenster x where x.id = v_fenster;
  if w.archiviert_am is not null then
    raise exception 'Vertretungszeitraum ist archiviert' using errcode = '22023';
  end if;
  if w.bis is not null and w.bis < v_heute - 7 then
    raise exception 'Vertretungszeitraum endete vor mehr als 7 Tagen' using errcode = '22023';
  end if;
  -- le texte : brut, retours chariot normalisés, bords coupés ; 1…500 caractères ; aucun caractère de contrôle
  v_text := pg_catalog.btrim(replace(replace(coalesce(p_rueckgabe ->> 'text', ''), E'\r\n', E'\n'), E'\r', E'\n'), E' \n\t');
  if v_text = '' then
    raise exception 'Rückgabe: Text fehlt (zum Entfernen archivieren)' using errcode = '22023';
  end if;
  if char_length(v_text) > 500 then
    raise exception 'Rückgabe: höchstens 500 Zeichen' using errcode = '22023';
  end if;
  if translate(v_text, E'\n\t', '') ~ '[[:cntrl:]]' then
    raise exception 'Rückgabe: nur einfacher Text' using errcode = '22023';
  end if;
  -- rejeu identique : rien ne bouge
  if alt.id is not null and alt.text = v_text then
    return public.tagesbericht_rueckgabe_json(alt.id);
  end if;
  if alt.id is null then
    if coalesce(p_version, 0) <> 0 then
      raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
    end if;
    begin
      insert into public.tagesbericht_rueckgaben (fenster_id, funktion_id, profil_id, text)
      values (v_fenster, v_funktion, ich, v_text)
      returning id into v_id;
    exception when unique_violation then
      raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
    end;
    return public.tagesbericht_rueckgabe_json(v_id);
  end if;
  if p_version is distinct from alt.version then
    raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
  end if;
  update public.tagesbericht_rueckgaben x
     set text = v_text, version = x.version + 1, geaendert_am = now(),
         korrekturen = x.korrekturen || jsonb_build_array(jsonb_build_object('art', 'text_geaendert', 'am', now(),
           'durch', 'selbst'))   -- jamais l'ancien texte
   where x.id = alt.id;
  return public.tagesbericht_rueckgabe_json(alt.id);
end;
$$;
$ddl$;
  execute 'revoke execute on function public.tagesbericht_rueckgabe_schreiben(jsonb, int) from public, anon';
  execute 'grant execute on function public.tagesbericht_rueckgabe_schreiben(jsonb, int) to authenticated, service_role';
end
$garde$;
