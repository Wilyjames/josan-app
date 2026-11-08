-- =============================================================================
-- R3.5.2 · 28.10.2026 — NOTBREMSE : state:dokumente NE PERD JAMAIS UNE FICHE
-- PAR UNE ÉCRITURE ENTIÈRE.  (EXT-19 « Schrumpf-Wache » — UNE garde, UN fichier)
-- =============================================================================
-- Vorfall Prod 28.10.2026 10:49:49Z : une session (3.4, administrator) a
-- réécrit state:dokumente ENTIÈRE avec 451 fiches au lieu de 578 ; le miroir
-- ausgangsdokumente a suivi (127 lignes effacées). Le Inhaber n'a rien
-- supprimé. La garde des Teilrechte (trg_16) ne protège pas : pour
-- master/administrator, retirer une fiche est permis. Cause (EXT-18, #27) :
-- liste de l'onglet périmée + version fraîche, écrite entière (file / repli).
--
-- LA RÈGLE. Toute écriture d'un client (claims role authenticated/anon) qui
-- laisse tomber un id présent dans l'ancienne liste — PATCH entier, repli sur
-- collision, file hors ligne, porte app_state_*_schreiben, réécriture de la
-- garde MA — est REFUSÉE pour TOUTES les rôles (SQLSTATE P0001, message
-- « dokumente_schrumpfen_verboten … », hint « Neu laden »). DELETE de la ligne
-- de même. Le refus annule l'instruction : le miroir (trg_95, APRÈS) n'est
-- jamais appelé.
--   · dokument_setzen (une fiche, liste bâtie côté serveur) : raccourci, la
--     ligne écrite est l'ancienne où UNE fiche est remplacée ou ajoutée en
--     fin — même test d'octets que trg_16 (20261030030300), rien n'est déplié ;
--   · tout autre chemin : différence des ids (ancienne − nouvelle), ids seuls
--     (json_to_recordset) — la forme lue au premier caractère, pas par
--     json_typeof(x::json) qui déplierait chaque liste une fois de plus ;
--   · rôle de service / migrations / bancs sans claims : non concernés ;
--   · sortie explicite : `josan.dokumente_schrumpfen_erlaubt = 'ja'` (local),
--     posé SEULEMENT par la geste de suppression `dokumente_entfernen`
--     (20261030250100), jamais depuis le client.
-- ORDRE sur app_state : trg_15 (garde MA, recoud la liste) → trg_16 (parts)
-- → trg_17/18 → trg_19 (ICI, BEFORE) → … AFTER : trg_95 (miroir kvs),
-- trg_96, trg_97 (EXT-17 dokumente_kopf_stand, 3.5.1). trg_16/95/97 intouchés.
-- COÛT (banc ext19/dokumente-schrumpf-wache-pglite, 1 200 fiches ≈ 7 ko) :
-- dokument_setzen ≈ 0 ms ; PATCH entier ≈ +65–80 ms (deux listes dépliées).
-- Rejouable. ROLLBACK : drop trigger trg_19_app_state_dokumente_notbremse on
-- public.app_state; drop function public.app_state_dokumente_notbremse();
-- =============================================================================

create or replace function public.app_state_dokumente_notbremse()
returns trigger
language plpgsql
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_rolle   text;
  v_neu     text;
  v_hat_alt text;
  v_t_alt   text;
  v_t_neu   text;
  v_liste   boolean;
  v_fehlt   int;
  v_ohne    int;
  v_bsp     text;
begin
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then
    return new;
  end if;
  v_rolle := coalesce(nullif(current_setting('request.jwt.claims', true), '')::json ->> 'role', '');
  if v_rolle not in ('authenticated', 'anon') then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if coalesce(current_setting('josan.dokumente_schrumpfen_erlaubt', true), '') = 'ja' and tg_op = 'UPDATE' then
    return new;
  end if;
  -- pas une liste : rien à protéger
  if left(ltrim(left(coalesce(old.value, ''), 64)), 1) <> '[' then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if tg_op = 'UPDATE' then
    v_neu := new.value;
    -- dokument_setzen : l'ancienne ligne, UNE fiche remplacée ou ajoutée en fin
    v_hat_alt := nullif(current_setting('josan.dokument_teil_hat_alt', true), '');
    v_t_alt := current_setting('josan.dokument_teil_alt', true);
    v_t_neu := current_setting('josan.dokument_teil_daten', true);
    if nullif(current_setting('josan.dokument_teil', true), '') is not null and v_hat_alt in ('t', 'f')
       and octet_length(new.value) = octet_length(old.value) + octet_length(v_t_neu)
           - (case when v_hat_alt = 't' then octet_length(v_t_alt)
                   when octet_length(old.value) < 16 and btrim(old.value) = '[]' then 0 else -1 end) then
      return new;
    end if;
  end if;
  v_liste := left(ltrim(left(coalesce(v_neu, ''), 64)), 1) = '[';
  begin
    with a as materialized (select nullif(r.id, '') i from json_to_recordset(old.value::json) r(id text)),
         n as materialized (select nullif(r.id, '') i from json_to_recordset(case when v_liste then v_neu else '[]' end::json) r(id text)),
         w as (select a.i from a where a.i is not null except select n.i from n where n.i is not null)
    select (select count(*) from w), (select min(i) from w),
           greatest(0, (select count(*) from a where a.i is null) - (select count(*) from n where n.i is null))
      into v_fehlt, v_bsp, v_ohne;
  exception when others then
    -- un élément qui n'est pas un objet (ou un JSON illisible) : élément par élément
    begin
      with a as materialized (select nullif(case when json_typeof(e) = 'object' then e ->> 'id' end, '') i
                                from json_array_elements(old.value::json) e),
           n as materialized (select nullif(case when json_typeof(e) = 'object' then e ->> 'id' end, '') i
                                from json_array_elements(case when v_liste then v_neu else '[]' end::json) e),
           w as (select a.i from a where a.i is not null except select n.i from n where n.i is not null)
      select (select count(*) from w), (select min(i) from w),
             greatest(0, (select count(*) from a where a.i is null) - (select count(*) from n where n.i is null))
        into v_fehlt, v_bsp, v_ohne;
    exception when others then
      begin
        perform old.value::json;
      exception when others then
        return case when tg_op = 'DELETE' then old else new end;   -- ancienne illisible : rien à protéger
      end;
      raise exception 'dokumente_schrumpfen_verboten: die neue Liste von % ist nicht lesbar (Notbremse 28.10.2026)', old.key
        using errcode = 'P0001', hint = 'Neu laden; nichts wurde geschrieben.';
    end;
  end;
  if tg_op = 'UPDATE' and not v_liste and (v_fehlt > 0 or v_ohne > 0) then
    raise exception 'dokumente_schrumpfen_verboten: state:dokumente ist keine Liste mehr (Notbremse 28.10.2026)'
      using errcode = 'P0001', hint = 'Neu laden; nichts wurde geschrieben.';
  end if;
  if v_fehlt > 0 or v_ohne > 0 then
    raise exception 'dokumente_schrumpfen_verboten: % Fiche(s) fehlen in der neuen Liste (z. B. %) (Notbremse 28.10.2026)',
        v_fehlt + v_ohne, coalesce(v_bsp, 'ohne id')
      using errcode = 'P0001', hint = 'Neu laden; nichts wurde geschrieben. Löschen nur über die Lösch-Geste (dokumente_entfernen).';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end
$function$;

drop trigger if exists trg_19_app_state_dokumente_notbremse on public.app_state;
create trigger trg_19_app_state_dokumente_notbremse
  before update or delete on public.app_state
  for each row
  when (old.key in ('state:dokumente', 'demo:state:dokumente'))
  execute function public.app_state_dokumente_notbremse();

-- A01 : une fonction trigger n'est jamais exécutable par les rôles du client.
revoke execute on function public.app_state_dokumente_notbremse() from public, anon, authenticated;
