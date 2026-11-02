-- ============================================================
--  LE PRÉFIXE DE LA DÉMONSTRATION NE CONTOURNE PLUS LE VERROU DE LA PAIE
--  NI CELUI DU DOSSIER DU PERSONNEL.
--
--  CE QUI ÉTAIT OUVERT, mesuré le 12.09.2026 sur la base de test :
--    select app_state_lesbar('demo:state:lohnsaetze');    -> true
--    select app_state_lesbar('demo:state:personalakte');  -> true
--  Autrement dit : lisible par TOUT compte connecté, sans aucun droit.
--
--  POURQUOI CELA N'ÉTAIT PAS THÉORIQUE. Le verrou de la paie est un motif de
--  texte : `p_key like 'state:lohn%'`, plus cinq noms cités. Le verrou du
--  personnel fonctionne pareil. Or le monde de démonstration écrit les MÊMES
--  données sous un nom préfixé : `demo:state:lohnsaetze`. Ce nom-là ne
--  ressemble plus au motif, donc il tombe dans le `else true` final des deux
--  fonctions de garde, c'est-à-dire « lisible par tout le monde ».
--
--  ET LA DÉMONSTRATION RECOPIE LE RÉEL. `globalDemoAktivieren`
--  (src/modules/demo/global.js) parcourt BACKUP_KEYS et écrit `demo:` + clef
--  pour CHACUNE, la paie et le dossier du personnel compris, puis y ajoute
--  les conversations, les pièces jointes et les portraits. Il suffisait donc
--  qu'un master ouvre la démonstration pour que les salaires, les fiches de
--  personnel et les adresses privées de toute la maison deviennent lisibles
--  par n'importe quel compte connecté, sans le moindre message d'erreur : un
--  refus de lecture se présente comme une liste vide, jamais comme une panne.
--
--  CE QUE CETTE MIGRATION CHANGE. Le nom de clef est NORMALISÉ avant d'être
--  jugé : le préfixe de démonstration est retiré, et la règle s'applique au
--  nom réel. Rien d'autre ne bouge — aucun droit n'est ouvert, aucun n'est
--  fermé au-delà de ce trou. La démonstration continue de fonctionner
--  exactement comme avant pour qui a le droit de lire ces données.
--
--  LA LEÇON, pour les migrations à venir : un verrou qui reconnaît une donnée
--  par le TEXTE de son nom se contourne en renommant la donnée. Tant que la
--  paie se garde par un motif et non par une table à elle, tout nouveau
--  préfixe rouvre la porte. C'est un argument de plus pour le n°211, « chaque
--  processus a sa propre table » : une table se garde par son nom, qui ne se
--  préfixe pas.
-- ============================================================

-- ---------------------------------------------------------------------------
--  Le nom réel derrière un nom de démonstration.
-- ---------------------------------------------------------------------------
create or replace function public.app_state_grundschluessel(p_key text)
returns text
language sql
immutable
as $$
  select case when p_key like 'demo:%' then substring(p_key from 6) else p_key end;
$$;

comment on function public.app_state_grundschluessel(text) is
  'Retire le prefixe du monde de demonstration (demo:) pour que les verrous jugent le nom REEL de la donnee. Sans cela, demo:state:lohnsaetze echappait au verrou de la paie.';

-- ---------------------------------------------------------------------------
--  Les deux reconnaissances jugent desormais le nom reel.
-- ---------------------------------------------------------------------------
create or replace function public.app_state_ist_lohn(p_key text)
returns boolean
language sql
immutable
as $$
  select public.app_state_grundschluessel(p_key) like 'state:lohn%'
      or public.app_state_grundschluessel(p_key) in
           ('state:nachweis', 'state:buero', 'state:buerokonfig',
            'state:bueroabschluss', 'state:lohnklaerung');
$$;

create or replace function public.app_state_ist_personal(p_key text)
returns boolean
language sql
immutable
as $$
  select public.app_state_grundschluessel(p_key) = 'state:personalakte';
$$;

-- ---------------------------------------------------------------------------
--  Les deux gardes : l'egalite stricte sur les taux horaires doit elle aussi
--  juger le nom reel, sinon demo:state:lohnsaetze retomberait du verrou
--  « lohnsatz.select » sur le verrou plus large « lohn.select ».
-- ---------------------------------------------------------------------------
create or replace function public.app_state_lesbar(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select case when public.app_state_grundschluessel(p_key) = 'state:lohnsaetze'
                   then public.authorize('lohnsatz.select')
              when public.app_state_ist_lohn(p_key)     then public.authorize('lohn.select')
              when public.app_state_ist_personal(p_key) then public.authorize('personal.select')
              else true end;
$$;

create or replace function public.app_state_schreibbar(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select case when public.app_state_grundschluessel(p_key) = 'state:verwaltung'
                   then public.authorize('verwaltung.write')
              when public.app_state_ist_lohn(p_key)   then public.authorize('lohn.write')
              else public.app_state_lesbar(p_key) end;
$$;
