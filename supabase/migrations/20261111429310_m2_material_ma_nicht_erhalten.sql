-- =============================================================================
-- M2.chef-serveur-2 · 11.11.2026 — AUDIT-MAT A7 (MAJEURE, BLOQUANT TERRAIN) :
-- LE SALARIÉ PEUT POSER SON SIGNALEMENT « MATERIAL NICHT ERHALTEN ».
-- =============================================================================
-- CONSTAT (docs/AUDIT-1111/material.md A7) : le geste est offert au MA
-- (SakraMappe, src/legacy/App.jsx:19976 → materialRepository.nichtErhaltenMelden,
-- src/modules/material/repository.js:543), mais la règle MA de state:material n'a
-- AUCUNE partie nichtErhalten : la partie tombe dans « rest: gleich » et le
-- serveur refuse (42501 « nichtErhalten: dieser Teil wird hier nicht verändert »).
--
-- MESURÉ CÔTÉ CLIENT (repository.js:571-585) : une entrée NEUVE ajoutée en fin
-- de liste { id, schluessel, sid, weekTag, block, tag, datum, beginn, baustelle,
-- artikel, artikelId, menge, person, eigentum, firma, gemeldetAm,
-- gemeldetVon = le nom de l'écran (wer: name), zurueckgezogen: false } ; plus une
-- ligne d'audit (wer = gemeldetVon : la règle audit de 20261108100100 la juge déjà).
-- Le doublon rend l'entrée existante sans écrire (wiederholt).
--
-- CE QUE CE FICHIER POSE (rejouable) : app_state_ma_schreibregel state:material,
-- teile.nichtErhalten = forme « schalter » (posée par 20261111429300 ①) :
--   aus = { form: gleich } — EXACTEMENT ce qui jugeait jusqu'ici (rest: gleich) ;
--   ein = { form: liste, nur_neu, kein_weg, eigen: "name:gemeldetVon||name:person" }
--         — un signalement NEUF à son nom (déclarant ou personne concernée) ;
--         il ne change ni ne retire aucun signalement existant (le retrait
--         « zurückziehen » reste au Lager).
-- La ligne n'est changée que si la partie est absente (état mesuré).
--
-- POURQUOI UN INTERRUPTEUR POUR UN DROIT AJOUTÉ : la règle des agents le permet,
-- et ici il s'impose : ① la règle porte sur la clé partagée state:material
-- entière — une partie de plus élargit ce que le MA écrit dans un blob qu'il
-- partage avec le Lager ; on l'ouvre au moment choisi (staging d'abord), pas au
-- déploiement ; ② la forme « eigen » par le NOM (pas d'id dans l'entrée) laisse un
-- homonyme signaler au nom de l'autre — un risque accepté en connaissance de
-- cause, à la bascule ; ③ AUS = mot pour mot aujourd'hui, retour sans migration.
--
-- INTERRUPTEUR : app_config.read_from["material.ma_nicht_erhalten"] = "ein".
--   Absent / autre valeur = AUS = refus d'aujourd'hui. Fiche :
--   docs/schalter/material-ma-nicht-erhalten.md.
-- ROLLBACK : retirer la clé (AUS). Pour retirer la partie :
--   update app_state_ma_schreibregel set regel = regel #- '{teile,nichtErhalten}'
--   where muster = 'state:material';
-- =============================================================================

do $do$
declare
  v_regel jsonb;
  v_teil jsonb := '{"form":"schalter","schalter":"material.ma_nicht_erhalten",
    "ein":{"form":"liste","nur_neu":true,"kein_weg":true,"eigen":"name:gemeldetVon||name:person"},
    "aus":{"form":"gleich"}}'::jsonb;
  v_pruef text;
begin
  if to_regclass('public.app_state_ma_schreibregel') is null then
    raise notice '429310 : app_state_ma_schreibregel absente dans cette base — rien';
    return;
  end if;
  -- la forme « schalter » doit exister (20261111429300 ①), sinon la partie serait « unbekannte Regel »
  select pg_get_functiondef(to_regprocedure('public.app_state_ma_pruefen(jsonb, jsonb, jsonb, text, text, jsonb)')) into v_pruef;
  if v_pruef is null or position('20261111429300 C1' in v_pruef) = 0 then
    raise exception '429310 : la forme « schalter » (20261111429300) manque dans app_state_ma_pruefen' using errcode = 'P0001';
  end if;
  select s.regel into v_regel from public.app_state_ma_schreibregel s where s.muster = 'state:material';
  if v_regel is null then
    raise notice '429310 : state:material sans règle MA dans cette base — rien';
  elsif v_regel #> '{teile,nichtErhalten}' = v_teil then
    null;   -- déjà posé
  elsif v_regel #> '{teile,nichtErhalten}' is not null or v_regel -> 'rest' is distinct from '{"form":"gleich"}'::jsonb then
    raise notice '429310 : state:material porte une autre règle que celle mesurée (nichtErhalten %, rest %) — rien',
      v_regel #> '{teile,nichtErhalten}', v_regel -> 'rest';
  else
    update public.app_state_ma_schreibregel
       set regel = jsonb_set(regel, '{teile,nichtErhalten}', v_teil),
           notiz = coalesce(notiz, '') || ' — 429310 AUDIT-MAT A7 11.11.2026 (nichtErhalten : schalter material.ma_nicht_erhalten)'
     where muster = 'state:material';
  end if;
end
$do$;
