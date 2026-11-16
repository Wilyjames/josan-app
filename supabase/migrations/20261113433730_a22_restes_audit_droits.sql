-- =============================================================================
-- 20261113433730 · A22 (A.mig, 14.11.2026, train 42) — RESTES DE L'AUDIT DES DROITS : HOMONYMES (NK saisie au nom
-- sans maId ; clé conf/conf2 « <jour>_<nom> » partagée par deux homonymes). PARTIE SERVEUR SEULE. SOUS AUS.
-- =============================================================================
-- CONSTAT :
--   ① state:nichtkonformitaeten : la fiche ne porte que erfasstVon (le NOM, nichtkonformitaeten.js erfassen) ;
--     la part MA (app_state_ma_kvd_nk_sicht, 432270) rend « sienne » toute fiche dont le nom normalisé est le
--     sien : deux Mitarbeiter homonymes lisent les Meldungen l'un de l'autre.
--   ② state:conf / conf2 / wa / durchfuehrung : la clé est « <tag>_<nom> » ; la part MA (app_state_ma_wkarte_sicht,
--     251000) la rend à tout compte dont le nom normalisé est ce nom : un homonyme lit (et voit « envoyé ») la
--     Bestätigung, le Durchführungs-Stand de l'autre.
--   ③ motif 23505 inexact : le client (lib/fehlerKlartext.js) traduit TOUT 23505 en « doublon », y compris le refus
--     G38 « diese Personalakte hat bereits ein aktives Konto » (433220, hint akte_hat_konto). Le serveur dit déjà
--     le vrai motif (message + hint) : RIEN À POSER ICI, reste au client (lire le hint avant le code).
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucun déclencheur) :
--   ⓐ public.app_state_a22_name_ok(text) — fonction NEUVE, exécutable par PERSONNE. AUS → vrai. AN → vrai si au
--     plus UNE fiche mitarbeiter non supprimée porte ce nom normalisé (même mesure que app_state_ma_name_eindeutig,
--     111940, mais sous SON interrupteur).
--   ⓑ GREFFES de app_state_ma_kvd_nk_sicht(jsonb, text, text) et app_state_ma_wkarte_sicht(text, jsonb, text, text,
--     boolean) : en tête (après « p_wert is null »), un nom qui n'est pas unique ne sert plus de repli (p_name := null).
--     Effet AN : nk → seules les explications à SA maId (app_state_ma_kvd_meins) restent ; wkarte → part vide
--     (fail-closed : rien de l'homonyme). Ancre unique dans chaque corps, sinon exception ; absente → NOTICE ;
--     marqueur « 433730 A22 ».
--   Un nom UNIQUE : aucun changement, AN comme AUS.
-- RESTE AU CLIENT (avant l'allumage, sinon l'homonyme ne voit plus SES entrées nommées) :
--   ① écrire erfasstVonMaId sur la fiche NK (et la part serveur la lira ensuite par maId) ;
--   ② clés conf/conf2/wa/durchfuehrung par maId (« <tag>_<maId> ») ou un suffixe qui sépare les homonymes ;
--   ③ fehlerKlartext : 23505 + hint akte_hat_konto → le texte G38, pas « doublon ».
-- INTERRUPTEUR : app_config.read_from["ma:homonym_kein_namensrueckfall"] = "an". Clé absente (aujourd'hui) : les deux
--   corps continuent octet pour octet comme avant.
-- ALLUMAGE (train 43+) : après le client ①②, staging d'abord.
-- ROLLBACK : immédiat : update public.app_config set value = value - 'ma:homonym_kein_namensrueckfall' where key = 'read_from';
--   complet : rejouer les corps sauvés avant (pg_get_functiondef), puis drop function public.app_state_a22_name_ok(text).
-- BANC : src/__tests__/t42-sql/a22-restes-audit-droits-pglite.test.js.
-- =============================================================================

create or replace function public.app_state_a22_name_ok(p_name text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'ma:homonym_kein_namensrueckfall' from public.app_config c
                    where c.key = 'read_from'), '') <> 'an'
      or (select count(*) from public.mitarbeiter m
           where m.deleted_at is null
             and public.app_state_ma_namensschluessel(m.name) = public.app_state_ma_namensschluessel(p_name)) <= 1;
$$;
revoke all on function public.app_state_a22_name_ok(text) from public, anon, authenticated;

do $do$
declare
  v_f   text;
  v_oid regprocedure;
  v_def text;
  v_alt text := $a$  if p_wert is null then return null; end if;
$a$;
  v_neu text := $n$  if p_wert is null then return null; end if;
  -- 433730 A22 (14.11.2026) : un nom porté par deux fiches ne sert plus de repli sous read_from["ma:homonym_kein_namensrueckfall"] = "an"
  if p_name is not null and not public.app_state_a22_name_ok(p_name) then p_name := null; end if;
$n$;
  v_n int;
begin
  foreach v_f in array array['public.app_state_ma_kvd_nk_sicht(jsonb,text,text)',
                             'public.app_state_ma_wkarte_sicht(text,jsonb,text,text,boolean)'] loop
    v_oid := to_regprocedure(v_f);
    if v_oid is null then raise notice '433730 : % absente — rien', v_f; continue; end if;
    v_def := pg_get_functiondef(v_oid);
    if position('433730 A22' in v_def) > 0 then continue; end if;
    v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
    if v_n <> 1 then raise exception '433730 : motif d''ancrage trouvé % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
    execute replace(v_def, v_alt, v_neu);
    execute format('revoke all on function %s from public, anon, authenticated', v_oid);
  end loop;
end
$do$;
