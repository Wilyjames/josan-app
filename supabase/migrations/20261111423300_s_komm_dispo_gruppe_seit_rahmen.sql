-- =============================================================================
-- M2.s-komm · S-KOMM-31 (11.11.2026) — dispo_gruppe_seit_lesen(p_seit) : la
-- lecture PARTIELLE du groupe Dispo ne rejoue plus la lecture complète du cadre.
-- =============================================================================
-- CONSTAT (20261110110900_serveur_rapide_team_lesen_seit.sql:102) : pour une
--  lecture « depuis p_seit », la fonction appelle dispo_gruppe_lesen('infinity')
--  pour en garder le cadre (réactions, membres, groupe, stumm). Cet appel exécute
--  quand même la jointure dispo_gruppe_vermerke × dispo_gruppe_nachrichten avec un
--  filtre « > infinity » : toute la table des Vermerke est parcourue pour 0 ligne,
--  à chaque rafraîchissement du chat (mesure locale : voir le banc).
-- QUOI : même fonction, même signature, MÊME résultat. En lecture partielle, le
--  cadre est construit directement (mêmes clés et mêmes expressions que
--  dispo_gruppe_lesen, recopiées de 20261109100000). La lecture complète
--  (p_seit null) passe toujours par dispo_gruppe_lesen(null), inchangée.
--  ATTENTION pour la suite : si le cadre de dispo_gruppe_lesen change, changer
--  aussi ce bloc (le banc compare les deux lectures clé par clé et le dira).
-- DROITS : inchangés. Aucune table touchée.
-- ROLLBACK : rejouer le bloc dispo_gruppe_seit_lesen de 20261110110900.
-- Banc : src/__tests__/m2-s-komm/lot4-dispo-gruppe-seit-pglite.test.js
-- =============================================================================

CREATE OR REPLACE FUNCTION public.dispo_gruppe_seit_lesen(p_seit timestamp with time zone DEFAULT NULL::timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  ich     uuid := auth.uid();
  v_jetzt timestamptz := now();
  v_ab    timestamptz;
  r       jsonb;
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then return null; end if;
  -- la lecture d'origine : entière sans p_seit ; sinon son CADRE seul (réactions, membres, groupe, stumm —
  -- aucun message ni Vermerk n'est « après l'infini »). null pour un non-membre, comme elle.
  if p_seit is null then
    r := public.dispo_gruppe_lesen(null);
    if r is null then return null; end if;
  else
    -- S-KOMM-31 : le CADRE de dispo_gruppe_lesen (20261109100000), construit ici directement — mêmes
    -- clés, mêmes valeurs — sans rejouer sa jointure Vermerke × Nachrichten « après l'infini »
    -- (toute la table parcourue pour 0 ligne). nachrichten / vermerke sont posés plus bas.
    r := jsonb_build_object(
      'nachrichten', '[]'::jsonb,
      'vermerke', '[]'::jsonb,
      'reaktionen', coalesce((select jsonb_agg(jsonb_build_object('n', x.nachricht_id, 'p', x.profil, 'e', x.emoji))
        from public.dispo_gruppe_reaktionen x), '[]'::jsonb),
      'mitglieder', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'email', lower(btrim(p.email)), 'name', p.name, 'drole', p.drole))
        from public.profiles p where public.dispo_gruppe_mitglied(p.id)), '[]'::jsonb),
      'gruppe', (select jsonb_build_object('name', g.name, 'beschreibung', g.beschreibung, 'bild', g.bild,
                                           'darf_verwalten', public.hat_recht('sonder.betriebsregeln'))
                   from public.dispo_gruppe_profil g where g.id = 'gruppe:dispo'),
      'stumm', coalesce((select s.stumm from public.dispo_gruppe_stumm s where s.profil = ich), false));
  end if;
  -- la photo par empreinte (comme 20261110111000) — seulement si la lecture groupée des photos est posée
  if jsonb_typeof(r -> 'gruppe') = 'object'
     and exists (select 1 from pg_catalog.pg_proc p join pg_catalog.pg_namespace ns on ns.oid = p.pronamespace
                 where ns.nspname = 'public' and p.proname = 'team_bilder_lesen') then
    r := jsonb_set(r, '{gruppe}', ((r -> 'gruppe') - 'bild') || jsonb_build_object('bild_v', md5(r -> 'gruppe' ->> 'bild')));
  end if;
  if p_seit is null then
    return r || jsonb_build_object('stand', v_jetzt, 'teil', false);
  end if;
  v_ab := p_seit - interval '2 minutes';
  return r || jsonb_build_object(
    'nachrichten', coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'von', n.von, 'ts', n.ts,
        'inhalt', case when n.zurueckgezogen_am is null then n.inhalt end,
        'zurueckgezogen_am', n.zurueckgezogen_am)
        || case when n.zurueckgezogen_am is null and n.inhalt ->> 'art' = 'erinnerung'
                then jsonb_build_object('erledigt', exists (select 1 from public.dispo_gruppe_erledigt e
                                                             where e.nachricht_id = n.id and e.profil = ich))
                else '{}'::jsonb end
        order by n.ts)
      from public.dispo_gruppe_nachrichten n
     where n.ts > v_ab or n.zurueckgezogen_am > v_ab or n.bearbeitet_am > v_ab
        or n.id in (select e.nachricht_id from public.dispo_gruppe_erledigt e
                     where e.profil = ich and e.erledigt_am > v_ab)), '[]'::jsonb),
    'vermerke', coalesce((select jsonb_agg(jsonb_build_object('n', v.nachricht_id, 'p', v.profil, 'z', v.zugestellt_am, 'g', v.gelesen_am))
      from public.dispo_gruppe_vermerke v join public.dispo_gruppe_nachrichten n on n.id = v.nachricht_id
     where v.zugestellt_am > v_ab or v.gelesen_am > v_ab), '[]'::jsonb),
    'stand', v_jetzt, 'teil', true);
end $function$;
