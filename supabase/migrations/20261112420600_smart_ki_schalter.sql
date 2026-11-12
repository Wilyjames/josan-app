-- =============================================================================
-- 20261112420600 · SMART · LE BOUTON « ASSISTENT KI » (train 36, lot smart-ki-schalter).
-- Numéro confirmé par A.mig (pose avant 420700). Plan validé par M2 (12.11 17:43Z).
-- =============================================================================
-- CONSTAT : l'IA du Josan-Assistent (ki.js) s'éteint par read_from["smart.kein_modell"]
--  (« ein » = aucun appel). Seul A peut la poser, par une ligne SQL. La direction veut
--  la changer elle-même, depuis l'écran du Josan-Assistent.
--
-- CE QUE FAIT CETTE MIGRATION (additive, rien n'est retiré à personne) :
--  ⓪ DROIT NEUF sonder.josan_ki (art sonder, groupe Smart), standard [master, chefin]
--    (= administrator, geschaeftsfuehrung), master inamovible. Semis au PREMIER passage
--    seulement (modèle 20261108210000) ; ON CONFLICT DO NOTHING partout.
--  ① public.smart_ki_setzen(p_an boolean) → jsonb (la carte read_from après) :
--    - l'interrupteur NEUF read_from["smart.ki_knopf"] doit valoir « ein », sinon 42501
--      (AUS, défaut : aucune écriture, exactement comme aujourd'hui) ;
--    - compte connecté, profil actif, hat_recht_fuer(auth.uid(), 'sonder.josan_ki'), sinon 42501 ;
--    - p_an = true  → retire la clé smart.kein_modell (IA allumée, comme la prod d'aujourd'hui) ;
--      p_an = false → pose smart.kein_modell = « ein » (aucun appel au modèle) ;
--      UNE instruction sur la ligne verrouillée, les autres clés gardées, geaendert_von/am posés ;
--    - log_event('smart.ki_schalter', 'app_config', null, {vorher, nachher, von}) dans la
--      MÊME transaction.
--    REVOKE ALL FROM public, anon ; GRANT EXECUTE TO authenticated.
--  Aucun déclencheur, aucune table neuve, aucune donnée existante touchée, jamais DELETE.
--  Sous AUS (smart.ki_knopf absent), rien ne change par rapport à la prod : la RPC refuse
--  et l'écran ne montre aucun bouton.
--
-- ROLLBACK :
--   drop function if exists public.smart_ki_setzen(boolean);
--   delete from public.role_permissions where permission = 'sonder.josan_ki';
--   delete from public.rechte_katalog where recht = 'sonder.josan_ki';
-- Fiche : docs/schalter/smart-ki-knopf.md
-- Banc : src/__tests__/smart-srv/smart-ki-setzen-pglite.test.js
-- =============================================================================

-- ⓪ le droit réglable (modèle 20261108210000 sonder.aufgabe_geben)
do $do$
declare
  v_erster boolean := true;
begin
  if to_regclass('public.rechte_katalog') is not null then
    v_erster := not exists (select 1 from public.rechte_katalog where recht = 'sonder.josan_ki');
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('sonder.josan_ki', 'sonder', 'Smart', 'Assistent KI ein-/ausschalten',
       'Schaltet im Josan-Assistenten die KI (Umformulierung durch das Sprachmodell) für alle ein oder aus. Wirkt nur, wenn der Schalter „smart.ki_knopf“ an ist.',
       array['master', 'chefin']::text[], array['master']::text[])
    on conflict (recht) do nothing;
  end if;
  if v_erster then
    insert into public.role_permissions (rolle, permission) values
      ('administrator',      'sonder.josan_ki'),
      ('geschaeftsfuehrung', 'sonder.josan_ki')
    on conflict do nothing;
  end if;
end
$do$;

-- ① la porte d'écriture
create or replace function public.smart_ki_setzen(p_an boolean)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  ich      uuid := auth.uid();
  v_alt    jsonb;
  v_neu    jsonb;
begin
  select c.value into v_alt from public.app_config c where c.key = 'read_from' for update;
  if v_alt is null or jsonb_typeof(v_alt) <> 'object' or coalesce(v_alt ->> 'smart.ki_knopf', '') <> 'ein' then
    raise exception 'smart.ki_knopf ist aus' using errcode = '42501';
  end if;
  if ich is null
     or not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, true))
     or not coalesce(public.hat_recht_fuer(ich, 'sonder.josan_ki'), false) then
    raise exception 'Keine Berechtigung — Assistent KI (sonder.josan_ki)' using errcode = '42501';
  end if;
  if p_an is null then
    raise exception 'smart_ki_setzen : an oder aus fehlt' using errcode = '22023';
  end if;
  update public.app_config c
     set value = case when p_an then c.value - 'smart.kein_modell'
                      else c.value || jsonb_build_object('smart.kein_modell', 'ein') end,
         geaendert_von = ich,
         geaendert_am = now()
   where c.key = 'read_from'
  returning c.value into v_neu;
  perform public.log_event('smart.ki_schalter', 'app_config', null,
    jsonb_build_object('vorher', v_alt -> 'smart.kein_modell', 'nachher', v_neu -> 'smart.kein_modell', 'von', ich));
  return v_neu;
end $$;
revoke all on function public.smart_ki_setzen(boolean) from public, anon;
grant execute on function public.smart_ki_setzen(boolean) to authenticated;

comment on function public.smart_ki_setzen(boolean) is
  'SMART (12.11.2026, train 36) : le bouton « Assistent KI » — pose ou retire read_from[smart.kein_modell], seulement si read_from[smart.ki_knopf] = ein et avec sonder.josan_ki ; journalisé (smart.ki_schalter).';
