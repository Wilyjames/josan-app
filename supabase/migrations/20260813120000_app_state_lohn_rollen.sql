-- =============================================================================
-- 20260813120000_app_state_lohn_rollen.sql
-- TEST 2 (13.08.2026) — LA PAIE CESSE D'ÊTRE LISIBLE PAR TOUTE SESSION.
-- =============================================================================
--
--  CE QUI A ÉTÉ MESURÉ, sous vrais claims JWT (scripts/db-test.mjs, section X) :
--
--      anon                        lit 0 clé          ✓ le plancher tenait
--      materialwirtschaft connecté lit state:lohn      ✗
--      kraftstoff         connecté lit state:lohn      ✗
--      fuhrpark           connecté lit state:lohn      ✗
--      mitarbeiter        connecté lit state:lohn      ✗
--
--  La policy était `for select to authenticated using (true)` : n'importe quelle
--  session connectée lisait la paie de toute l'entreprise en une requête REST.
--  Les cloisons existaient à l'écran — et elles y fonctionnent, c'est mesuré —
--  mais l'écran n'est pas une frontière.
--
-- =============================================================================
--  LA DÉCISION, ET SUR QUOI ELLE SE FONDE
-- =============================================================================
--
--  Qui peut lire les salaires : `lohn`, `geschaeftsfuehrung`, `administrator`.
--
--  · `lohn` — c'est son métier.
--  · `geschaeftsfuehrung` — sa fiche de poste dans l'app dit « voller Zugriff
--    (wie Master) », et le Wortlaut §1 lui donne « tout les chiffres qui
--    comptent dans tout les abteilungs ».
--  · `administrator` — accès total par construction.
--
--  ET QUI NE PEUT PAS, alors qu'on aurait pu le croire :
--
--  · `teamleiter` — le Wortlaut le charge de coordonner, d'assigner et
--    d'überwachen le travail ; la surveillance qu'il exerce sur l'argent porte
--    sur les MONTANTS DE CARBURANT (§1 : « überwacht par le geschäftfürung, le
--    chef d equipe et le statistiquer »), pas sur les salaires. Rien dans les
--    exigences ne lui donne la paie individuelle.
--  · `statistiker` — il lui faut le coût du travail PAR CHANTIER, pas la fiche
--    de paie de chacun. Il l'a déjà : `rentabilitaet.select` et
--    `agg_kosten_baustelle.lohn` lui servent des agrégats, jamais des noms.
--
--  Si cette répartition ne convient pas, c'est CETTE liste qu'il faut changer —
--  elle est ici, en clair, et nulle part ailleurs.
--
-- =============================================================================
--  CE QUE CETTE MIGRATION NE FERME PAS, ET POURQUOI — dit franchement
-- =============================================================================
--
--  `state:verwaltung` porte à la fois les dossiers du personnel (maDokumente,
--  medizinischZugriffe) ET le modèle d'Urlaubsantrag que CHAQUE Mitarbeiter
--  doit pouvoir télécharger (App.jsx, `urlaubVorlage`). Le fermer couperait le
--  circuit des congés pour tout le monde.
--
--  Ce n'est pas un oubli : c'est la limite que la migration 20260807000000
--  annonçait — « le KV app_state n'a pas la granularité ». Sortir le modèle
--  d'Urlaub de ce blob est un petit chantier de modèle de données ; tant qu'il
--  n'est pas fait, fermer cette clé casserait un workflow réel. On ne troque
--  pas une faille contre une panne.
--
--  RESTE DONC OUVERT, et il faut le savoir : `state:verwaltung`, `state:qualis`,
--  `state:psaq`, `state:antraege` (Krank), et le plan.
--
-- =============================================================================

-- 1) La permission de paie n'existait pas — les 51 permissions de
--    `role_permissions` n'en portaient aucune. On la crée.
insert into public.role_permissions (rolle, permission) values
  ('lohn',               'lohn.select'),
  ('geschaeftsfuehrung', 'lohn.select'),
  ('administrator',      'lohn.select')
on conflict do nothing;

-- 2) Quelles clés du KV sont de la paie. Tout ce qui n'est PAS nommé ici reste
--    lisible comme avant : on ferme ce qu'on sait nommer, plutôt que de fermer
--    par défaut et de découvrir les dégâts en production.
create or replace function public.app_state_ist_lohn(p_key text)
returns boolean
language sql immutable
as $$
  select p_key like 'state:lohn%'
      or p_key in ('state:nachweis', 'state:buero', 'state:buerokonfig',
                   'state:bueroabschluss', 'state:lohnklaerung');
$$;

create or replace function public.app_state_lesbar(p_key text)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select case when public.app_state_ist_lohn(p_key)
              then public.authorize('lohn.select')
              else true end;
$$;
grant execute on function public.app_state_ist_lohn(text) to authenticated;
grant execute on function public.app_state_lesbar(text)  to authenticated;

-- 3) Lecture : la policy consulte la clé.
--    Un profil non autorisé ne reçoit PAS d'erreur — il reçoit zéro ligne, donc
--    la valeur de repli du client (`[]`). Aucun écran ne casse ; ceux qui
--    affichent la paie ne sont de toute façon pas dans son menu.
drop policy if exists app_state_lesen on public.app_state;
create policy app_state_lesen
  on public.app_state for select
  to authenticated
  using (public.app_state_lesbar(key));

-- 4) L'écriture suit la même règle. Protéger la lecture en laissant écrire
--    serait pire que de ne rien faire : on pourrait écraser une paie sans
--    jamais l'avoir lue.
drop policy if exists app_state_aendern on public.app_state;
create policy app_state_aendern
  on public.app_state for update
  to authenticated
  using (public.app_state_lesbar(key))
  with check (public.app_state_lesbar(key));

drop policy if exists app_state_einfuegen on public.app_state;
create policy app_state_einfuegen
  on public.app_state for insert
  to authenticated
  with check (public.app_state_lesbar(key));

-- Pas de policy DELETE : inchangé, personne n'efface app_state depuis le client.
