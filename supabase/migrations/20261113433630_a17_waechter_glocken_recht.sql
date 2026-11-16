-- =============================================================================
-- 20261113433630 · A17 (A.mig, 14.11.2026, train 42) — les cloches des veilleurs SERVEUR ne vont
-- qu'aux comptes Dispo qui ont le droit du domaine. SOUS AUS.
--   uk-*              → schreiben.unterkunft
--   ks-beleg-mahnung  → kraftstoff.bearbeiten
-- Réécriture de l'idée de 20261031121000 (branche fix/k3-waechter-server, jamais posée, « remplacée »
-- par E7) sur le serveur d'AUJOURD'HUI : les veilleurs ne sont plus seulement dans le navigateur.
-- =============================================================================
-- CONSTAT :
--   · deux veilleurs serveur écrivent ces cloches, appelés par waechter_uhr_ticken() quand leur
--     famille est « uebernommen » : public.ks_beleg_mahnungen_fuehren() (20261108250500) et
--     public.uk_bedarf_fuehren() (20261108250800). Les deux bouclent sur
--     glocke_empfaenger(m.o_an) : pour une adresse dispo:<profil>, ce sont TOUS les comptes actifs
--     de ce profil (+ master), SANS regarder role_permissions. Un profil à qui l'écran des droits
--     a retiré schreiben.unterkunft (ou kraftstoff.bearbeiten) reçoit quand même la cloche.
--   · destinataires d'aujourd'hui : uk-bedarf → dispo:unterkunft, dispo:einsatzleiter ;
--     ks-beleg-mahnung → ma:<maId> (le salarié concerné) et, à 14 jours, dispo:kraftstoff (:kf).
--   · l'ancienne 121000 liait l'ÉCRIVAIN (trigger sur notifications, authorize de l'appelant) ;
--     elle n'est PAS reprise : le navigateur ne démarre ces veilleurs qu'avec le droit depuis
--     W1-k, et un trigger sur notifications toucherait toutes les cloches de tous les chemins.
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucune fonction neuve ; aucun droit) :
--   deux GREFFES, une par veilleur, sur la ligne de boucle des destinataires
--   (« for e in select * from public.glocke_empfaenger(m.o_an) loop », unique dans chaque corps) :
--   sous AN, un destinataire d'une adresse dispo:* n'est gardé que si
--   public.hat_recht_fuer(compte, <droit du domaine>) ; les adresses ma:* ne sont PAS filtrées
--   (le salarié reçoit sa propre relance de Beleg : il n'a pas, et n'a pas à avoir, le droit Kraftstoff).
--   Effet de bord voulu : sous AN, la cloche déjà posée chez un compte sans le droit est RETIRÉE
--   (zurueckgezogen_am) par l'étape de retrait existante du veilleur — jamais de DELETE.
--   Garde : motif compté ; ≠ 1 → exception ; fonction absente → NOTICE et rien ;
--   marqueur « 433630 A17 » → rejouer ne greffe pas deux fois.
-- INTERRUPTEUR : read_from["waechter:glocken_recht"] = "an" (public.app_config, key = 'read_from').
--   AUS (clé absente, aujourd'hui) : la condition ajoutée est vraie pour tout destinataire →
--   mêmes destinataires, mêmes lignes, comme avant. De plus, les deux veilleurs sont INERTES tant que
--   waechter_uhr.aktiv = false ou que leur famille n'est pas uebernommen (prod : les deux).
-- ALLUMAGE (train 43, après la passation des familles) :
--   update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"waechter:glocken_recht":"an"}'::jsonb where key = 'read_from';
-- ROLLBACK : immédiat : update public.app_config set value = value - 'waechter:glocken_recht' where key = 'read_from';
--   complet : rejouer les corps de 20261108250500 (ks_beleg_mahnungen_fuehren) et
--   20261108250800 (uk_bedarf_fuehren) — create or replace, les droits restent.
-- Banc : src/__tests__/t42-sql/a17-waechter-glocken-recht-pglite.test.js.
-- =============================================================================
do $do$
declare
  v_alt text := $a$    for e in select * from public.glocke_empfaenger(m.o_an) loop$a$;
  v_fn  text;
  v_recht text;
  v_oid regprocedure;
  v_def text;
  v_neu text;
  v_n int;
begin
  foreach v_fn in array array['public.ks_beleg_mahnungen_fuehren()', 'public.uk_bedarf_fuehren()'] loop
    v_recht := case v_fn when 'public.ks_beleg_mahnungen_fuehren()' then 'kraftstoff.bearbeiten' else 'schreiben.unterkunft' end;
    v_oid := to_regprocedure(v_fn);
    if v_oid is null then raise notice '433630 : % absente — rien', v_fn; continue; end if;
    v_def := pg_get_functiondef(v_oid);
    if position('433630 A17' in v_def) > 0 then continue; end if;
    v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
    if v_n <> 1 then
      raise exception '433630 : motif d''ancrage trouvé % fois dans % (attendu : 1)', v_n, v_fn using errcode = 'P0001';
    end if;
    v_neu := format($n$    -- 433630 A17 (14.11.2026) : sous read_from["waechter:glocken_recht"] = "an", une adresse dispo:* ne va qu'aux comptes qui ont %1$s
    for e in select g.k from public.glocke_empfaenger(m.o_an) g(k)
              where not (m.o_an like 'dispo:%%'
                         and coalesce((select c.value ->> 'waechter:glocken_recht' = 'an' from public.app_config c where c.key = 'read_from'), false))
                 or public.hat_recht_fuer(g.k, %2$L) loop$n$, v_recht, v_recht);
    execute replace(v_def, v_alt, v_neu);
  end loop;
end
$do$;
do $do$
begin
  if to_regprocedure('public.ks_beleg_mahnungen_fuehren()') is not null then
    revoke all on function public.ks_beleg_mahnungen_fuehren() from public, anon, authenticated, service_role;
  end if;
  if to_regprocedure('public.uk_bedarf_fuehren()') is not null then
    revoke all on function public.uk_bedarf_fuehren() from public, anon, authenticated, service_role;
  end if;
end
$do$;
