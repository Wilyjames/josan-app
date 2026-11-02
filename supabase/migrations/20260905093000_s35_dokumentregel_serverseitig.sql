-- =============================================================================
--  S35, LE RÉSIDU (05.09.2026) — LE RÉGIME DOCUMENTAIRE, FERMÉ CÔTÉ SERVEUR.
--
--  CE QUI EST MESURÉ, mot pour mot au rendu du 04.09 (35.fix.json, `offen` ①) :
--  « app:stammdaten n'est pas fermé par RLS : la porte du régime garde le geste
--  de l'écran et toute requête qui l'appelle, mais un rôle qui déposerait le
--  BLOB entier par REST écrirait encore dokumentRegel. Fermer la clé demande
--  une migration (modèle n403 / state:personalakte) — hors de ce chantier,
--  nommée ici. »
--
--  L'APPLICATION A FAIT SA MOITIÉ ce matin : `stammdatenSchreiben`
--  (src/lib/lohnsaetze.js, garde-fou ⑥) refuse désormais le blob dont le champ
--  `dokumentRegel` CHANGE quand l'appelant n'a pas le droit, et la liste vit à
--  UN seul endroit (`DOKUMENTREGEL_ROLLEN`, src/lib/roles.js), lue par la porte
--  de l'écran comme par celle du blob. Ceci en est l'autre moitié : n°403,
--  « la porte écran n'est pas la porte réseau ».
--
--  POURQUOI PAS `app_state_schreibbar`, ET POURQUOI UN TRIGGER.
--  Le prédicat d'écriture juge une CLÉ, jamais un CHAMP : il ne peut répondre
--  que « ce rôle écrit-il app:stammdaten ? ». Or fermer la clé entière
--  casserait des circuits réels et légitimes — la cascade d'une Baustelle, la
--  restauration d'une sauvegarde, l'édition d'un salarié, la première
--  sauvegarde nettoyante du rôle `lohn` : ce serait « une panne à la place
--  d'une faille » (n°403, §3), exactement ce que la maison refuse. La
--  frontière est DANS le blob, pas autour : seul le champ `dokumentRegel` est
--  gardé, et seulement quand il CHANGE. Cela demande de comparer l'ANCIENNE et
--  la NOUVELLE valeur — une policy ne le peut pas (`using` voit l'ancienne
--  ligne, `with check` la nouvelle, jamais les deux ensemble). Un trigger
--  `before insert or update` le peut, et c'est le seul endroit où on le peut.
--
--  LA LISTE EST LA MÊME QUE CELLE DE L'APPLICATION, ET ELLE NE BOUGE PAS D'UN
--  NOM : master · chefin · teamleiter · verwaltung — soit, côté serveur,
--  `administrator`, `geschaeftsfuehrung`, `teamleiter`, `verwaltung` (la
--  traduction profil → rôle serveur du 03.09, 20260903031700). L'Einsatzleitung
--  reste dehors : c'est le refus que le scénario S35 attend d'elle. Personne ne
--  gagne ni ne perd un droit aujourd'hui ; ce qui change, c'est que le droit
--  devient OPPOSABLE ailleurs qu'à l'écran.
--
--  CE QU'ELLE NE FAIT PAS : elle ne ferme pas la LECTURE de `app:stammdaten`
--  (tout le monde lit les Stammdaten pour planifier — la paie, elle, vit
--  derrière sa propre serrure depuis n°370), et elle ne touche à aucune policy
--  existante. Le `service_role` passe : les migrations, les semis et les
--  fonctions serveur ne sont pas des clients.
--
--  IDEMPOTENTE : `insert … on conflict do nothing`, `create or replace
--  function`, `drop trigger if exists` puis `create trigger`. Mesurée en
--  DOUBLE APPLICATION au banc PGlite
--  (src/__tests__/agenten-phase2-verwaltung-s35-dokumentregel-rls.test.js) — jamais
--  appliquée : l'application à la base d'exploitation est un geste de Wilfrid.
-- =============================================================================

-- 1) La permission, pour les quatre profils que l'application nomme déjà.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'dokumentregel.write'),
  ('geschaeftsfuehrung', 'dokumentregel.write'),
  ('teamleiter',         'dokumentregel.write'),
  ('verwaltung',         'dokumentregel.write')
on conflict do nothing;

-- 2) Le CHAMP gardé, nommé une fois — pour que le trigger ci-dessous et tout
--    lecteur futur parlent du même champ.
create or replace function public.stammdaten_regel(p_value text)
returns text
language sql immutable
as $$
  -- Un blob illisible (ancienne forme, texte tronqué) ne doit pas faire
  -- tomber une écriture légitime : on rend NULL, donc « pas de régime », et
  -- la comparaison du trigger reste vraie ou fausse, jamais une erreur.
  select case
    when p_value is null then null
    when p_value !~ '^\s*[{[]' then null
    else nullif(btrim(coalesce((p_value::jsonb ->> 'dokumentRegel'), '')), '')
  end;
$$;
grant execute on function public.stammdaten_regel(text) to authenticated;

-- 3) LA PORTE RÉSEAU du régime documentaire.
--    Elle ne juge QUE `app:stammdaten`, et QUE le changement du champ. Tout le
--    reste du blob passe comme avant, pour tout le monde comme avant.
create or replace function public.app_state_dokumentregel_wache()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_alt text;
  v_neu text;
begin
  if new.key <> 'app:stammdaten' then return new; end if;
  -- Les migrations, les semis et les fonctions serveur ne sont pas des clients.
  if coalesce(current_setting('request.jwt.claims', true), '') = '' then return new; end if;
  v_neu := public.stammdaten_regel(new.value);
  --  L'ANCIENNE VALEUR NE SE LIT PAS DANS `old` SEULEMENT — mesuré au banc
  --  PGlite, et c'est le piège de cette porte : l'application écrit par UPSERT
  --  (`insert … on conflict (key) do update`, c'est ce que fait PostgREST), et
  --  un upsert fait d'abord tourner le trigger en `INSERT`, AVANT de découvrir
  --  le conflit. `old` y est vide : toute écriture d'un client sans droit
  --  aurait été refusée, même quand le régime ne bouge pas d'un caractère —
  --  « une panne à la place d'une faille », précisément ce qu'on refuse. On
  --  relit donc la ligne existante sur ce chemin-là.
  v_alt := case when tg_op = 'UPDATE' then public.stammdaten_regel(old.value)
                else public.stammdaten_regel(
                       (select s.value from public.app_state s where s.key = new.key)) end;
  if v_neu is not distinct from v_alt then return new; end if;
  if public.authorize('dokumentregel.write') then return new; end if;
  -- Le MÊME refus que la porte de l'écran, mot pour mot : un seul droit, une
  -- seule phrase. Le code 42501 est celui d'un droit manquant (insufficient
  -- privilege) — le client le lit comme un refus, pas comme une panne.
  raise exception 'Keine Berechtigung — die Verwaltung entscheidet über die Sperrregel'
    using errcode = '42501';
end $$;

drop trigger if exists trg_10_dokumentregel_wache on public.app_state;
create trigger trg_10_dokumentregel_wache
  before insert or update on public.app_state
  for each row execute function public.app_state_dokumentregel_wache();
