-- =============================================================================
-- M1.ba-04 · 12.11.2026 — FIX FAUTE-ARBEITSUNFALL-01 (audit métier, ordre du propriétaire 20:47Z) :
-- LA PHOTO D'UNE BLESSURE NE SE LIT QUE PAR LE VERBANDBUCH ET PAR SON AUTEUR.
-- Derrière read_from["arbeitsunfall:foto_nur_verbandbuch"], AUS par défaut.
-- =============================================================================
-- CONSTAT (banc src/__tests__/audit-ba04-1112/faute-arbeitsunfall-01-foto.rouge.test.js) :
--  la photo de « Arbeitsunfall melden » (t01, 20261112418460) est un file:unfall-<uuid>
--  du magasin commun. Elle n'est référencée par AUCUNE valeur app_state (seulement par
--  arbeitsunfaelle.foto_datei), donc aucun juge des fichiers ne la reconnaît : les 15
--  profils Dispo la lisent. Attendu : lesen.verbandbuch (418460 ②) et l'auteur.
-- QUOI :
--  ① arbeitsunfall_foto_urteil(p_key) : NULL si l'interrupteur est AUS, si la table
--     manque ou si la clé n'est la photo d'aucune déclaration ; sinon
--     (auteur = auth.uid()) OU hat_recht_fuer(auth.uid(), 'lesen.verbandbuch').
--  ② GREFFE dans app_state_datei_gesundheit (le juge des fichiers de santé, que
--     coalesce(app_state_datei_urteil, app_state_datei_gesundheit) consulte) : en tête,
--     après le test « file:% », un verdict non NULL de ① est rendu tel quel. Le corps
--     EN VIGUEUR est relu (pg_get_functiondef) et seule cette ligne est ajoutée : les
--     greffes de 20261111421980 et les corrections du lot L restent. Ancre absente →
--     NOTICE, rien n'est touché.
-- DROITS : sous AUS, RIEN ne change (① rend NULL, le juge continue comme avant ; banc
--  témoin). Sous AN, un fichier est retiré aux 11 profils Dispo sans lesen.verbandbuch :
--  la photo d'une blessure. Aucun droit ajouté.
-- PROBE : aucun trigger nouveau sur app_state.
-- VERROU : create function, bref. Aucune donnée touchée. REJOUABLE : oui (la greffe se
--  reconnaît et ne se pose pas deux fois).
-- FICHE : docs/schalter/arbeitsunfall-foto-nur-verbandbuch.md
-- ROLLBACK ganz : retirer la ligne « arbeitsunfall_foto_urteil » du corps de
--  app_state_datei_gesundheit (pg_get_functiondef, replace, execute), puis
--   drop function if exists public.arbeitsunfall_foto_urteil(text);
-- =============================================================================

create or replace function public.arbeitsunfall_foto_urteil(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_profil uuid;
begin
  if not coalesce((select c.value ->> 'arbeitsunfall:foto_nur_verbandbuch' = 'an'
                     from public.app_config c where c.key = 'read_from'), false) then
    return null;                                    -- AUS : comme avant
  end if;
  if to_regclass('public.arbeitsunfaelle') is null then return null; end if;
  if public.app_state_grundschluessel(p_key) not like 'file:%' then return null; end if;
  select a.profil into v_profil from public.arbeitsunfaelle a
   where a.foto_datei = substring(public.app_state_grundschluessel(p_key) from 6)
   limit 1;
  if not found then return null; end if;            -- pas une photo d'accident
  return coalesce(auth.uid() is not null
                  and (v_profil = auth.uid() or public.hat_recht_fuer(auth.uid(), 'lesen.verbandbuch')), false);
end;
$$;
revoke all on function public.arbeitsunfall_foto_urteil(text) from public, anon, authenticated;
comment on function public.arbeitsunfall_foto_urteil(text) is
  'FAUTE-ARBEITSUNFALL-01 (12.11.2026) : sous read_from["arbeitsunfall:foto_nur_verbandbuch"] = an, la photo d''une déclaration (arbeitsunfaelle.foto_datei) se lit par son auteur et par lesen.verbandbuch seulement. AUS ou autre fichier : NULL.';

do $greffe$
declare
  v_def  text;
  v_anker text := E'if public.app_state_grundschluessel(p_key) not like ''file:%'' then return null; end if;';
  v_neu  text;
begin
  if to_regprocedure('public.app_state_datei_gesundheit(text)') is null then
    raise notice 'FIX-AU-01 : app_state_datei_gesundheit absente, rien greffé';
    return;
  end if;
  v_def := pg_get_functiondef('public.app_state_datei_gesundheit(text)'::regprocedure);
  if position('arbeitsunfall_foto_urteil' in v_def) > 0 then return; end if;     -- déjà greffée
  if position(v_anker in v_def) = 0 then
    raise notice 'FIX-AU-01 : ancre absente dans app_state_datei_gesundheit, rien greffé';
    return;
  end if;
  v_neu := replace(v_def, v_anker, v_anker
    || E'\n  if public.arbeitsunfall_foto_urteil(p_key) is not null then return public.arbeitsunfall_foto_urteil(p_key); end if;   -- FIX-AU-01 (12.11.2026)');
  execute v_neu;
end
$greffe$;
