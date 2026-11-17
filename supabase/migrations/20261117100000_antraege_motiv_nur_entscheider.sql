-- =============================================================================
-- 20261117100000 (17.11.2026, DIAG, décision de M6) — LE MOTIF D'UN ANTRAG
-- (Urlaub, Gespräch, Sonstige) RESTE à son auteur et à qui le DÉCIDE.
--
-- CONSTAT (hotfix komm:alle_sehen, RENDU 5g6v) : state:antraege arrive au
-- navigateur avec le motif de chaque demande pour tout profil qui porte
-- antraege.daten_lesen. Sous « eigene » (prod), les 8 profils sans « antr »
-- ont déjà la liste courte (431180). Restent, avec les droits de production
-- (supabase/baseline/rollenrechte-produktion.json) :
--   · Urlaub (décideur : sonder.antrag_urlaub = administrator,
--     geschaeftsfuehrung, lohn, teamleiter, verwaltung) : einsatzleiter,
--     qualitaetsmanagement, ln_manager lisent le motif d'un autre ;
--   · Gespräch, Sonstige (décideur : sonder.antrag_sonstige = administrator,
--     geschaeftsfuehrung, teamleiter) : einsatzleiter, lohn, verwaltung,
--     qualitaetsmanagement, ln_manager lisent le motif d'un autre.
--   (Hors « eigene » : aussi les 8 profils sans « antr ».)
--
-- CORRECTION, derrière l'interrupteur NEUF
-- read_from["antraege:motiv_nur_entscheider"] = 'an' (AUS par défaut) :
-- trois règles « ohne » de plus dans la spec de state:antraege, sur le modèle
-- EXACT de la règle Krank (040770 + « durch » de 020700) :
--   une demande d'un AUTRE (« *fremd » : maId de ma fiche, sinon mon nom) de
--   typ urlaub (sans sonder.antrag_urlaub), gespraech ou sonstige (sans
--   sonder.antrag_sonstige) perd detail, grund, kommentar, begruendung, text,
--   thema, notiz, fileId, fname, dateien, rueckfrage, antwort.
--   Restent : qui, quand, typ, statut (Plan, Bilanz, absences inchangés).
--   « durch » : à l'écriture, sous projection armée (prod : feld_scharf),
--   un champ caché ENVOYÉ est gardé et jugé par trg_17 (la Zeiterfassung qui
--   inscrit une absence avec un grund passe comme avant) ; ABSENT, il reprend
--   la valeur du serveur : rien ne se perd.
--
-- L'INTERRUPTEUR AGIT PARTOUT PAREIL (lecture ET écriture) : le droit des
-- règles est un JETON, antraege.motiv_urlaub ou antraege.motiv_sonstige (pas
-- une permission). app_state_lese_recht le confie à antraege_motiv_recht :
-- VRAI tant que l'interrupteur n'est pas 'an' (règle sautée partout, mot pour
-- mot comme avant) ; sinon authorize(sonder.antrag_urlaub | _sonstige).
-- La spec ne nomme aucun sonder.* : seule la fonction gardée les nomme (mesure
-- c15-e21 : contrôlés par le serveur seulement interrupteur « an »).
-- Pour toute autre chaîne, app_state_lese_recht répond comme 040010.
--
-- NON TOUCHÉ : role_permissions, la matrice de lecture, les autres règles de
-- la spec, l'écriture des décideurs, le monde MA (liste courte depuis 040770).
-- Aucune donnée, aucun DELETE.
-- REJOUABLE : create or replace ; les règles marquées « motiv1117 » sont
-- retirées puis reposées.
-- FICHE : docs/schalter/antraege-motiv-nur-entscheider.md
-- BANC : src/__tests__/antraege-motiv-1117/motiv-nur-entscheider-pglite.test.js
-- ROLLBACK : interrupteur AUS (immédiat) ; complet :
--   update public.app_state_eigen_spec set spec = jsonb_set(spec, '{ohne}',
--     coalesce((select jsonb_agg(r order by n) from jsonb_array_elements(spec -> 'ohne')
--               with ordinality t(r, n) where not (r ? 'motiv1117')), '[]'))
--    where grundschluessel = 'state:antraege';
--   puis rejouer app_state_lese_recht de 20261027040010 tel quel ;
--   drop function if exists public.antraege_motiv_recht(text);
-- =============================================================================

-- Le droit du décideur, derrière l'interrupteur (première instruction = la garde read_from de la
-- forme T12 : la mesure c15-e21 le compte seulement avec l'interrupteur « an »). Pas un point
-- d'entrée : appelée par app_state_lese_recht (security definer) seulement.
create or replace function public.antraege_motiv_recht(p_typ text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if not coalesce((select c.value ->> 'antraege:motiv_nur_entscheider' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return true;   -- AUS : la règle est sautée, partout (lecture et écriture)
  end if;
  return case p_typ when 'urlaub' then public.authorize('sonder.antrag_urlaub')
                    when 'sonstige' then public.authorize('sonder.antrag_sonstige')
                    else false end;
end;
$$;
revoke all on function public.antraege_motiv_recht(text) from public, anon, authenticated;

-- 040010 mot pour mot, plus les deux jetons antraege.motiv_urlaub / antraege.motiv_sonstige.
create or replace function public.app_state_lese_recht(p_permission text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select exists (
    select 1 from unnest(string_to_array(coalesce(p_permission, ''), '|')) as t(p)
     where btrim(t.p) <> ''
       and case when btrim(t.p) in ('antraege.motiv_urlaub', 'antraege.motiv_sonstige')
                then public.antraege_motiv_recht(substr(btrim(t.p), 16))   -- 17.11.2026 (20261117100000)
                else public.authorize(btrim(t.p)) end);
$$;
revoke all on function public.app_state_lese_recht(text) from public, anon;
grant execute on function public.app_state_lese_recht(text) to authenticated, service_role;
comment on function public.app_state_lese_recht(text) is
  'W4 27.10.2026 : le droit d''une ligne de app_state_lesematrix. « a|b » = une des permissions nommées suffit (jamais de liste de rôles). 17.11.2026 : les jetons antraege.motiv_urlaub / antraege.motiv_sonstige = antraege_motiv_recht (vrai tant que read_from["antraege:motiv_nur_entscheider"] n''est pas ''an'' ; 20261117100000).';

update public.app_state_eigen_spec
   set spec = jsonb_set(spec, '{ohne}',
         coalesce((select jsonb_agg(r order by n) from jsonb_array_elements(spec -> 'ohne') with ordinality t(r, n)
                    where not (r ? 'motiv1117')), '[]'::jsonb)
         || (select jsonb_agg(jsonb_build_object(
                  'motiv1117', true,
                  'recht', x.recht,
                  'eigen', '{"felder": ["maId"], "namen": ["name"]}'::jsonb,
                  'wenn', jsonb_build_object('typ', x.typ),
                  'durch', 'state:antraege',
                  'pfade', (select jsonb_agg(jsonb_build_array('*fremd', f) order by m)
                              from unnest(array['detail', 'grund', 'kommentar', 'begruendung', 'text', 'thema', 'notiz',
                                                'fileId', 'fname', 'dateien', 'rueckfrage', 'antwort']) with ordinality u(f, m)))
                  order by x.n)
               from (values (1, 'urlaub', 'antraege.motiv_urlaub'),
                            (2, 'gespraech', 'antraege.motiv_sonstige'),
                            (3, 'sonstige', 'antraege.motiv_sonstige')) as x(n, typ, recht)))
 where grundschluessel = 'state:antraege' and jsonb_typeof(spec -> 'ohne') = 'array';
