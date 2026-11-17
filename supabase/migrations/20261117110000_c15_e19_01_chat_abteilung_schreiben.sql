-- =============================================================================
-- 20261117110000 (17.11.2026, DIAG, décision de M6) — e19b : la garde serveur du
-- chat d'Abteilung, en ÉCRITURE ; en lecture, seulement les trois boîtes privées.
--
-- DÉCISION (M6, 17.11) : « l'ordre du propriétaire du 17.11 prime sur K1E-03 pour
-- la lecture : e19 RESTE éteint. Lot neuf e19b : garde d'ÉCRITURE seulement —
-- lecture : les 7 Abteilungen ouvertes lisibles par tous les rôles Dispo ;
-- lohn / verwaltung / geschäftsführung gardées en lecture par leur Abteilung ;
-- écriture (message, réaction, Umfrage, Termin, archiver / rouvrir, lu) :
-- seulement l'Abteilung (et sonder.chat_alle_abteilungen). NE PAS toucher c15_e19. »
--
-- PORTE C15 NEUVE « e19_01 » (le format de app_state_c15_schalter n'accepte pas
-- « e19b »), scharf = false par défaut :
--   update public.app_state_c15_schalter set scharf = true where tuer = 'e19_01';
-- AUS : la fonction de jugement rend null en première instruction ; la lecture
-- et le déclencheur se taisent : mot pour mot comme aujourd'hui.
--
-- EIN, sur chat:konv:a_<abteilung>_* (et demo:), hors session MA :
--  · LECTURE : a_lohn_*, a_verwaltung_*, a_chefin_* : seulement l'Abteilung
--    (c15_e19_abteilung_rollen, LUE, jamais modifiée) ou
--    sonder.chat_alle_abteilungen ; les 7 autres : rien ne change (null).
--    Enveloppe de app_state_lese_urteil (modèle 20261106150400) : ne peut que
--    FERMER (false), jamais ouvrir.
--  · ÉCRITURE : tout INSERT / UPDATE de la ligne (message, réaction, Umfrage,
--    Termin, archiver / rouvrir, quittance « lu » : tous écrivent la ligne)
--    exige l'Abteilung ou sonder.chat_alle_abteilungen, sinon 42501
--    « Keine Berechtigung — in diesem Abteilungs-Chat schreibt nur die Abteilung ».
--    Libres : session MA (sa règle S1 juge), service_role, écriture sans claims,
--    josan.intern = 'on' (DEFINER internes).
--  · Comptes à plusieurs profils : aktuelle_rollen() (C14 éteint : tous les
--    profils du compte) — le serveur est plus large que l'écran, jamais plus étroit.
--
-- NON COUVERT : le chat en tables (konversationen / nachrichten), comme e19.
-- NON TOUCHÉ : c15_e19_urteil, c15_e19_abteilung_rollen, la porte e19.
-- REJOUABLE : create or replace ; insert … on conflict do nothing ; drop trigger
-- if exists ; l'enveloppe ne s'ajoute qu'une fois.
-- FICHE : docs/schalter/c15-e19-01-chat-abteilung-schreiben.md
-- BANC : src/__tests__/e19b-serveur-1117/e19-01-schreiben-pglite.test.js
-- ROLLBACK : porte AUS (immédiat) ; complet :
--   drop trigger if exists trg_17_app_state_e19_01_schreiben on public.app_state;
--   select public.dokumente_probe_wachen_angleichen();
--   rejouer app_state_lese_urteil sans la branche c15_e19_01_urteil (sa version
--   d'avant, lue dans pg_proc avant de jouer cette migration) ;
--   drop function if exists public.app_state_e19_01_schreib_garde(), public.c15_e19_01_urteil(text, boolean);
-- =============================================================================

insert into public.app_state_c15_schalter (tuer, scharf, notiz) values
  ('e19_01', false, 'C15 E19_01 (e19b, 17.11.2026) : chat:konv:a_<abteilung>_* — ECRIRE seulement pour l''Abteilung '
          '(c15_e19_abteilung_rollen) ou sonder.chat_alle_abteilungen ; LIRE a_lohn / a_verwaltung / a_chefin idem ; '
          'les 7 autres Abteilungen restent lisibles par tous. e19 reste eteint. Fiche docs/schalter/c15-e19-01-chat-abteilung-schreiben.md.')
on conflict (tuer) do nothing;

-- Le jugement : null = « ne dit rien » (porte AUS, autre clé, session MA,
-- Abteilung inconnue, lecture d'une boîte ouverte) ; sinon true / false.
create or replace function public.c15_e19_01_urteil(p_key text, p_schreiben boolean)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_gk  text;
  v_abt text;
begin
  if not public.c15_tuer_zu('e19_01') then return null; end if;
  v_gk := public.app_state_grundschluessel(p_key);
  if v_gk is null or v_gk not like 'chat:konv:a\_%' then
    return null;
  end if;
  if public.app_state_ma_sitzung() then
    return null;
  end if;
  select z.abteilung into v_abt
    from (select distinct r.abteilung from public.c15_e19_abteilung_rollen r) z
   where left(v_gk, length('chat:konv:a_' || z.abteilung || '_')) = 'chat:konv:a_' || z.abteilung || '_'
   order by length(z.abteilung) desc
   limit 1;
  if v_abt is null then
    return null;
  end if;
  if not coalesce(p_schreiben, false) and v_abt not in ('lohn', 'verwaltung', 'chefin') then
    return null;   -- les 7 boîtes ouvertes : la lecture ne change pas (ordre du 17.11)
  end if;
  return public.authorize('sonder.chat_alle_abteilungen')
      or exists (select 1 from public.c15_e19_abteilung_rollen r
                  where r.abteilung = v_abt and r.rolle = any (public.aktuelle_rollen()));
end;
$$;
revoke all on function public.c15_e19_01_urteil(text, boolean) from public, anon, authenticated;
grant execute on function public.c15_e19_01_urteil(text, boolean) to service_role;

-- LECTURE : la fonction en place, avec UNE branche de tête qui ne peut que fermer.
do $do$
declare
  v_alt text := (select prosrc from pg_proc where oid = to_regprocedure('public.app_state_lese_urteil(text)'));
begin
  if v_alt is null then
    raise notice '20261117110000 : app_state_lese_urteil absente de ce monde, lecture inchangée';
    return;
  end if;
  if position('c15_e19_01_urteil' in v_alt) > 0 then return; end if;   -- rejouable
  execute format($fn$
create or replace function public.app_state_lese_urteil(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $body$
  select case when public.c15_e19_01_urteil(p_key, false) is false then false
  else (%s
  ) end;
$body$
$fn$, regexp_replace(v_alt, ';\s*$', ''));
end
$do$;

-- ÉCRITURE : le déclencheur.
create or replace function public.app_state_e19_01_schreib_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text;
begin
  if not public.c15_tuer_zu('e19_01') then return new; end if;   -- AUS : comme aujourd'hui
  v_claims := coalesce(current_setting('request.jwt.claims', true), '');
  begin
    if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  exception when others then return new;   -- claims illisibles : les autres gardes en jugent
  end;
  if coalesce(current_setting('josan.intern', true), '') = 'on' then return new; end if;
  if public.c15_e19_01_urteil(new.key, true) is false then
    raise exception 'Keine Berechtigung — in diesem Abteilungs-Chat schreibt nur die Abteilung'
      using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function public.app_state_e19_01_schreib_garde() from public, anon, authenticated;

drop trigger if exists trg_17_app_state_e19_01_schreiben on public.app_state;
create trigger trg_17_app_state_e19_01_schreiben
  before insert or update on public.app_state
  for each row when (new.key like 'chat:konv:a\_%' or new.key like 'demo:chat:konv:a\_%')
  execute function public.app_state_e19_01_schreib_garde();

-- Sonde : chaque gardien BEFORE INSERT/UPDATE de app_state a son jumeau sur
-- dokumente_wache_probe (modèle 20261111429840).
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
