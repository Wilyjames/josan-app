-- =============================================================================
--  10.11.2026 · SANS COLLISION 1 — LE MITARBEITER NE TOMBE PLUS QUAND UN AUTRE A ÉCRIT UNE AUTRE LIGNE.
-- =============================================================================
--  BEFUND (Inventaire du 10.11, section 1 points 13-15). Tout compte qui lit une clé « en part »
--  (app_state_eigen_lesen : les ~48 clés de app_state_eigen_spec, tous les Mitarbeiter) écrit par
--  app_state_eigen_schreiben (dernière définition : 20261029180600, aucune plus récente). Cette
--  porte fond SA part dans la valeur entière, mais REFUSE dès que la version de la CLÉ a bougé :
--      if p_version is not null and v_row.version is distinct from p_version then raise 'Kollision'
--  — même si l'autre écriture concernait la ligne d'un collègue ou un geste de la Disposition.
--  Deux Mitarbeiter qui saisissent leurs heures à la fin du poste se refusent l'un l'autre ;
--  chaque écriture par lignes de la Dispo fait tomber la saisie du Mitarbeiter en cours.
--
--  DER GRIFF — UNE PORTE NEUVE À CÔTÉ DE L'ANCIENNE, DERRIÈRE UN INTERRUPTEUR (défaut AUS).
--  app_state_eigen_schreiben_zeile(p_key, p_wert, p_version, p_basis) : comme l'ancienne, plus
--  p_basis = le TEXTE de la part que le compte avait lue (ce que app_state_eigen_lesen lui a rendu
--  à la version p_version, et d'où l'écran a construit p_wert).
--    · interrupteur AUS, p_basis ou p_version absents, clé sans part, ligne absente, version
--      INCHANGÉE → l'ancienne porte, appelée telle quelle (même réponse, mêmes refus) ;
--    · version bougée → la ligne est verrouillée (for update), le serveur relit la part du compte
--      MAINTENANT (app_state_eigen_lesen, la fonction même qui sert la lecture) et la compare, en
--      jsonb, à p_basis :
--        – ÉGALE : rien de ce que ce compte voit n'a changé ; un client qui relirait maintenant
--          recevrait exactement p_basis et pourrait envoyer exactement p_wert avec la version
--          courante. Le serveur fait donc cet appel-là : l'ANCIENNE porte, avec la version
--          COURANTE. Elle fond la part dans la valeur COURANTE (jamais dans l'ancienne) : ce que
--          les autres ont écrit entre-temps reste. Réponse de l'ancienne porte + « zeile »: true ;
--        – DIFFÉRENTE (son autre téléphone, la Dispo sur SA ligne, une projection qui dépend
--          d'une autre clé qui a bougé) : refus, comme aujourd'hui — PT409 « Kollision: <clé> »,
--          avec hint = 'eigen_teil' (le client sait que la porte est armée). Rien n'est écrit.
--
--  CE QUI NE CHANGE PAS — PAR CONSTRUCTION. La porte neuve ne contient AUCUNE règle de droit, de
--  forme, de mois clos, d'audit : elle ne décide que de la VERSION passée à l'ancienne porte, qui
--  fait tout le reste exactement comme avant (gardes 42501, « valeur illisible », fusion
--  app_state_ma_einblenden / app_state_eigen_mischen, projection par champ r32, UPDATE de
--  app_state → trg_15/16/17, verrous de mois, listes gardées, miroirs kvs_* et *_kv_eintraege,
--  trg_97_u1_kv_zeilen_blob et la marque kv_zeilen_fremd, montée de version + 1). AUCUN DROIT
--  RETIRÉ NI AJOUTÉ : un compte n'écrit par elle que ce que l'ancienne porte lui laisse écrire, et
--  n'apprend rien qu'il ne lise déjà (la comparaison porte sur SA part, qu'il lit par
--  app_state_eigen_lesen). L'ancienne porte n'est pas touchée : les PWA en cache l'appellent.
--
--  VERROU. « select … for update » sur la ligne app_state de la clé, pris AVANT la lecture de la
--  part et gardé jusqu'à la fin de la transaction ; l'ancienne porte reprend le même verrou dans
--  la même transaction. Deux Mitarbeiter simultanés sur la même clé passent l'un après l'autre :
--  le second attend, relit sa part sur la valeur validée du premier, et s'y fond.
--
--  INTERRUPTEUR (lu à chaque appel, motif schreib_zeile_an, 20261031161100) :
--      app_config.read_from["eigen_zeile"] = "ein"                    toutes les clés à part
--      app_config.read_from["eigen_zeile.<grundschluessel>"] = "ein"  une clé (nom de la ligne de
--                                            app_state_eigen_spec : « state:ist », « plan:week:* »)
--      … = "aus" pour une clé l'exclut quand le général est « ein ». Absent = AUS.
--  Cette migration ne pose RIEN dans app_config : AUS. À AUS la porte neuve = l'ancienne.
--
--  CLIENT (src/lib/kvEigen.js) : il écrit par l'ancienne porte ; au refus PT409 seulement, s'il
--  tient la part lue à cette version, il rappelle par celle-ci. Porte absente (PGRST202/42883) ou
--  AUS : le refus d'aujourd'hui, nouvel essai 10 minutes plus tard.
--
--  Rejouable (CREATE OR REPLACE). Aucune table, aucune donnée, aucun déclencheur.
--  Banc : src/__tests__/sans-collision/sc1-ma-eigene-zeile-pglite.test.js.
--  Manifeste : supabase/baseline/manifest-abweichungen.json « ausstehend » 20261110120000.
--  ROLLBACK (immédiat, sans déploiement) : retirer l'interrupteur —
--      update public.app_config set value = value - 'eigen_zeile' where key = 'read_from';
--    (et les « eigen_zeile.<clé> » posés) ; au besoin
--      drop function if exists public.app_state_eigen_schreiben_zeile(text, text, bigint, text);
--      drop function if exists public.app_state_eigen_zeile_an(text);
--    (le client retombe seul sur l'ancienne porte).
-- =============================================================================

-- ① L'INTERRUPTEUR -------------------------------------------------------------
create or replace function public.app_state_eigen_zeile_an(p_key text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((
    select coalesce(c.value ->> ('eigen_zeile.' || (
                      select s.grundschluessel from public.app_state_eigen_spec s
                       where s.grundschluessel = g.gk
                          or (right(s.grundschluessel, 1) = '*'
                              and left(g.gk, length(s.grundschluessel) - 1) = left(s.grundschluessel, length(s.grundschluessel) - 1))
                       order by (s.grundschluessel = g.gk) desc, length(s.grundschluessel) desc
                       limit 1)),
                    c.value ->> 'eigen_zeile') = 'ein'
      from public.app_config c, (select public.app_state_grundschluessel(p_key) as gk) g
     where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), false);
$$;
comment on function public.app_state_eigen_zeile_an(text) is
  'SANS COLLISION 1 (10.11.2026) : Schalter der Teil-Schreibung « nur die eigene Zeile ». app_config.read_from["eigen_zeile.<grundschluessel der Spec>"] geht vor read_from["eigen_zeile"] ; « ein » = an. Absent = AUS.';
revoke all on function public.app_state_eigen_zeile_an(text) from public, anon, authenticated;
grant execute on function public.app_state_eigen_zeile_an(text) to service_role;

-- ② LA PORTE NEUVE -------------------------------------------------------------
create or replace function public.app_state_eigen_schreiben_zeile(p_key text, p_wert text, p_version bigint, p_basis text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_ver   bigint;
  v_basis jsonb;
  v_teil  jsonb;
  v_jetzt jsonb;
begin
  -- AUS, rien à comparer, pas de session, clé sans part : l'ancienne porte, telle quelle.
  if p_version is null or p_basis is null or auth.uid() is null
     or not public.app_state_hat_eigen(p_key) or not public.app_state_eigen_zeile_an(p_key) then
    return public.app_state_eigen_schreiben(p_key, p_wert, p_version);
  end if;
  -- Le verrou de la clé, AVANT de lire la part : un écrivain simultané attend ici.
  select a.version into v_ver from public.app_state a where a.key = p_key for update;
  if not found or v_ver is not distinct from p_version then
    return public.app_state_eigen_schreiben(p_key, p_wert, p_version);
  end if;
  -- La version de la CLÉ a bougé. La part de CE compte a-t-elle bougé ?
  begin v_basis := p_basis::jsonb; exception when others then v_basis := null; end;
  if v_basis is not null then
    v_teil := public.app_state_eigen_lesen(p_key);
    if v_teil is not null and (v_teil ->> 'version')::bigint is not distinct from v_ver then
      begin v_jetzt := (v_teil ->> 'value')::jsonb; exception when others then v_jetzt := null; end;
      if v_jetzt is not null and v_jetzt = v_basis then
        -- Sa part est celle qu'il a lue : l'écriture qu'il ferait après une relecture, sur la
        -- valeur COURANTE. Droits, forme, fusion, déclencheurs : l'ancienne porte, inchangée.
        return public.app_state_eigen_schreiben(p_key, p_wert, v_ver) || jsonb_build_object('zeile', true);
      end if;
    end if;
  end if;
  -- Sa part a changé (ou n'est pas comparable) : le refus d'aujourd'hui — l'ancienne porte lève
  -- d'abord ses refus de droit (42501), sinon PT409 ; celui-ci est rendu NOMMÉ (hint).
  begin
    return public.app_state_eigen_schreiben(p_key, p_wert, p_version);
  exception when sqlstate 'PT409' then
    raise exception 'Kollision: %', p_key using errcode = 'PT409', hint = 'eigen_teil';
  end;
end;
$$;
comment on function public.app_state_eigen_schreiben_zeile(text, text, bigint, text) is
  'SANS COLLISION 1 (10.11.2026) : app_state_eigen_schreiben, die bei bewegter Schlüssel-Version nur ablehnt, wenn der TEIL des Kontos (app_state_eigen_lesen) nicht mehr p_basis ist. Sonst ruft sie die alte Tür mit der AKTUELLEN Version — Rechte, Form, Mischen und Auslöser bleiben die der alten Tür. Schalter app_state_eigen_zeile_an ; AUS = die alte Tür.';
revoke all on function public.app_state_eigen_schreiben_zeile(text, text, bigint, text) from public, anon;
grant execute on function public.app_state_eigen_schreiben_zeile(text, text, bigint, text) to authenticated, service_role;
