-- =============================================================================
-- M1.ba-16 · 12.11.2026 — H-MAT-VERLUST, VOLET MA : LE SALARIÉ DÉCLARE LUI-MÊME
-- UNE PERTE DEPUIS SON APP (réponse du propriétaire, 10:44Z, via A et M1).
-- Numéro attribué par M1 (réserve 418530+, NUMEROS.md). Relecture : A.mig.
-- =============================================================================
-- MESURÉ CÔTÉ CLIENT (src/modules/material/repository.js, verlustKv.verlustMaMelden) :
-- une entrée NEUVE ajoutée en fin de state:material.verlustMeldungenMa
-- { id, artikelId, artikel, menge, baustelle, grund, feststellungsDatum, fotoId,
--   fotoName, gemeldetVon = le nom de l'écran du MA, gemeldetAm, clientRequestId },
-- plus une ligne d'audit (wer = gemeldetVon : la règle audit de 20261108100100
-- la juge déjà). Le Bestand ne bouge pas : c'est une DÉCLARATION. La décision du
-- bureau va dans verlustMeldungenMaEntscheid, que le MA n'écrit jamais : ce tiroir
-- reste sous « rest: gleich », et ce fichier n'y touche pas.
--
-- CE QUE CE FICHIER POSE (rejouable), et rien d'autre : dans
-- app_state_ma_schreibregel state:material, la partie teile.verlustMeldungenMa,
-- en forme « schalter » (posée par 20261111429305) :
--   aus = { form: gleich } — EXACTEMENT ce qui juge aujourd'hui (rest: gleich) ;
--   ein = { form: liste, nur_neu, kein_weg, eigen: "name:gemeldetVon" } — une
--         déclaration NEUVE à son nom ; il n'en change ni n'en retire aucune.
-- La ligne n'est changée que si la partie est absente (état mesuré).
--
-- INTERRUPTEUR : app_config.read_from["material.ma_verlust_melden"] = "ein"
--   (la forme « schalter » ne lit que « ein », d'où cette clé, à côté de la clé
--   client de H-MAT material:verlust_nachtraeglich = "an"). Absent / autre
--   valeur = AUS = refus d'aujourd'hui. Fiche : docs/schalter/material-ma-verlust-melden.md.
--   bascule : update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"material.ma_verlust_melden":"ein"}'::jsonb where key = 'read_from';
--   retour  : update public.app_config set value = value - 'material.ma_verlust_melden' where key = 'read_from';
-- Le même risque accepté qu'A7 (429310) : « eigen » par le NOM laisse un homonyme
-- déclarer au nom de l'autre ; le bureau voit le nom et tranche.
-- ROLLBACK de la partie :
--   update app_state_ma_schreibregel set regel = regel #- '{teile,verlustMeldungenMa}'
--   where muster = 'state:material';
-- =============================================================================

do $do$
declare
  v_regel jsonb;
  v_teil jsonb := '{"form":"schalter","schalter":"material.ma_verlust_melden",
    "ein":{"form":"liste","nur_neu":true,"kein_weg":true,"eigen":"name:gemeldetVon"},
    "aus":{"form":"gleich"}}'::jsonb;
  v_pruef text;
begin
  if to_regclass('public.app_state_ma_schreibregel') is null then
    raise notice '418530 : app_state_ma_schreibregel absente dans cette base — rien';
    return;
  end if;
  -- ÉTAT MESURÉ (la prod) : la forme « schalter » (20261111429305) ET la partie nichtErhalten
  -- d'A7 en forme « schalter » (20261111429310). Hors de cet état, ce fichier est INERTE (notice) :
  -- sans la forme, la partie serait « unbekannte Regel » ; sans A7, rien n'est mesuré.
  select pg_get_functiondef(to_regprocedure('public.app_state_ma_pruefen(jsonb, jsonb, jsonb, text, text, jsonb)')) into v_pruef;
  if v_pruef is null or position('20261111429300 C1' in v_pruef) = 0 then
    raise notice '418530 : la forme « schalter » (20261111429305) manque dans app_state_ma_pruefen — rien';
    return;
  end if;
  select s.regel into v_regel from public.app_state_ma_schreibregel s where s.muster = 'state:material';
  if v_regel is null then
    raise notice '418530 : state:material sans règle MA dans cette base — rien';
  elsif v_regel #>> '{teile,nichtErhalten,form}' is distinct from 'schalter' then
    raise notice '418530 : state:material sans la partie A7 nichtErhalten (20261111429310) — état non mesuré, rien';
  elsif v_regel #> '{teile,verlustMeldungenMa}' = v_teil then
    null;   -- déjà posé
  elsif v_regel #> '{teile,verlustMeldungenMa}' is not null or v_regel -> 'rest' is distinct from '{"form":"gleich"}'::jsonb then
    raise notice '418530 : state:material porte une autre règle que celle mesurée (verlustMeldungenMa %, rest %) — rien',
      v_regel #> '{teile,verlustMeldungenMa}', v_regel -> 'rest';
  else
    update public.app_state_ma_schreibregel
       set regel = jsonb_set(regel, '{teile,verlustMeldungenMa}', v_teil),
           notiz = coalesce(notiz, '') || ' — 418530 H-MAT volet MA 12.11.2026 (verlustMeldungenMa : schalter material.ma_verlust_melden)'
     where muster = 'state:material';
  end if;
end
$do$;
