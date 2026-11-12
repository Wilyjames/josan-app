-- =============================================================================
-- M2 · zéro Lohn serveur · FAUTE b-3 (12.11.2026) — le mois de paie d'un mois
-- ROUVERT par l'app redevient ouvert pour les gardes serveur : sous
-- l'interrupteur read_from["lohn.monat_schluessel_zuerst"] = 'ein', la clé
-- state:monatsabschluss fait foi pour tout mois où elle porte une entrée ; la
-- table de reprise monatsabschluesse ne sert plus que de REPLI.
-- (AUS par défaut : comportement de la prod inchangé.)
-- =============================================================================
-- CONSTAT (banc src/__tests__/m2-zero-lohn-srv/b-abschluss-schliessen-oeffnen-
-- pglite.test.js « FAUTE b-3 », et e-spiegel-lohn) : public.lohnmonat_geschlossen
-- (20261107152900, seule définition) rend VRAI si la table monatsabschluesse
-- (kanal baustelle) dit « geschlossen » OU si la clé le dit. Miroir
-- monatsabschluss éteint (prod : app_config.kv_spiegel absente du dépôt), la
-- table ne suit pas une réouverture faite par l'app (abschluss/repository.js
-- n'écrit que la clé) : le mois rouvert reste clos pour la garde Kraftstoff
-- (lohndroits_lohnabzug_monat_garde), la garde logement (20261111421600), et
-- toute garde qui appelle lohnmonat_geschlossen — la correction légitime du
-- mois rouvert est refusée (42501). Miroir allumé, la faute disparaît.
-- Gravité : MAJEURE seulement si la prod porte des lignes « geschlossen » dans
-- monatsabschluesse ; on ne suppose rien — la requête de comptage (LECTURE
-- SEULE) est dans la fiche docs/schalter/lohn-monat-schluessel-zuerst.md.
--
-- RÈGLE (EIN) : pour le monde réel (p_vor = '') et un mois AAAA-MM :
--   · la clé state:monatsabschluss porte une entrée pour le mois (objet avec
--     un champ status) → la clé décide seule (status = geschlossen ⇔ clos) ;
--   · sinon → comme aujourd'hui (table OU clé ; la clé ne disant rien, la
--     table décide : repli).
-- Monde demo: (p_vor = 'demo:') : la table n'y a jamais servi (jumelle jugée
-- par demo:state:monatsabschluss seule) — inchangé sous EIN comme sous AUS.
--
-- MÉCANISME (aucun trigger ajouté — le compte de c-eventlog ne bouge pas) :
--  ① lohnmonat_schluessel_spricht(monat, vor) : VRAI si l'interrupteur est EIN
--     ET que la clé du monde porte une entrée (objet, champ status) pour le
--     mois. AUS → FAUX toujours.
--  ② GREFFE de lohnmonat_geschlossen (corps posé par 20261107152900, jamais
--     regreffé) : dans la branche de la TABLE, la condition
--     « not ① » s'ajoute devant l'exists. AUS : not FAUX = VRAI, le résultat
--     est celui de la prod pour toute entrée. Motif exact, une seule occurrence
--     (sinon P0001, rien changé) ; sautée si la marque /* 20261111429944 */ est
--     déjà là ; notice si la fonction manque. Mêmes attributs, mêmes droits
--     (create or replace). Le motif est la ligne de la table : les greffes
--     voisines (429940, 429810, 429820) APPELLENT lohnmonat_geschlossen, aucune
--     ne réécrit son corps.
--
-- QUI PERD / QUI REGAGNE (EIN) : les gardes serveur cessent de tenir clos un
-- mois que la table dit « geschlossen » mais que la clé dit « offen » (mois
-- rouvert par l'app) : Lohn, GF, Admin et les Kraftstoff-Manager regagnent la
-- correction légitime de ce mois. Un mois clos par la table seule et ROUVERT
-- par la clé n'est plus protégé par la table (c'est voulu : l'app, qui ne lit
-- que la clé, le tient pour ouvert). Aucun mois absent de la clé ne change.
-- Fiche : docs/schalter/lohn-monat-schluessel-zuerst.md. Autre voie : allumer
-- le miroir monatsabschluss (app_config.kv_spiegel.monatsabschluss = 'an').
-- Rejouable. Aucune donnée touchée. SPERRE : aucune (pas de DDL sur app_state).
-- ROLLBACK : interrupteur AUS (suffit) ; en entier : greffe inverse (replace de
--   « /* 20261111429944 */ not public.lohnmonat_schluessel_spricht(p_monat,
--   p_vor) and » par rien dans pg_get_functiondef), puis
--   drop function public.lohnmonat_schluessel_spricht(text, text).
-- DONNÉES INVENTÉES dans les bancs.
-- =============================================================================

create or replace function public.lohnmonat_schluessel_spricht(p_monat text, p_vor text default '')
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'lohn.monat_schluessel_zuerst' = 'ein'
                     from public.app_config c where c.key = 'read_from'), false)
     and exists (select 1 from public.app_state a
                  where a.key = coalesce(p_vor, '') || 'state:monatsabschluss' and a.value ~ '^\s*\{'
                    and jsonb_typeof(a.value::jsonb -> p_monat) = 'object'
                    and jsonb_typeof(a.value::jsonb -> p_monat -> 'status') = 'string');
$$;
revoke all on function public.lohnmonat_schluessel_spricht(text, text) from public, anon, authenticated;
grant execute on function public.lohnmonat_schluessel_spricht(text, text) to service_role;
comment on function public.lohnmonat_schluessel_spricht(text, text) is
  '20261111429944 : read_from["lohn.monat_schluessel_zuerst"] = ''ein'' ET la clé state:monatsabschluss du monde porte une entrée (status) pour le mois — alors elle fait foi dans lohnmonat_geschlossen.';

do $do$
declare
  v_oid regprocedure := to_regprocedure('public.lohnmonat_geschlossen(text, text)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := $a$(coalesce(p_vor, '') = '' and exists (select 1 from public.monatsabschluesse ma$a$;
  v_neu text := $n$(coalesce(p_vor, '') = '' and /* 20261111429944 */ not public.lohnmonat_schluessel_spricht(p_monat, p_vor) and exists (select 1 from public.monatsabschluesse ma$n$;
begin
  if v_def is null then
    raise notice '20261111429944 : greffe sautée — lohnmonat_geschlossen absente de cette base';
    return;
  end if;
  if position('/* 20261111429944 */' in v_def) > 0 then return; end if;   -- déjà greffée
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception '20261111429944 : lohnmonat_geschlossen — le motif manque ou n''est pas unique ; rien n''est changé'
      using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
-- (create or replace garde les droits de la fonction greffée : authenticated, service_role)
