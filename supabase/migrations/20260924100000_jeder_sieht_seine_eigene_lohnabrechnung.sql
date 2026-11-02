-- ============================================================
--  CHACUN VOIT SA PROPRE LOHNABRECHNUNG — ET RIEN DE PLUS.
--
--  24.09.2026. Frère jumeau de
--  `20260913100000_jeder_sieht_seine_eigene_unterweisung.sql`, et né de la
--  même mesure : un fait qui appartient au salarié, que le salarié ne peut
--  voir nulle part.
--
--  CE QUI ÉTAIT MESURÉ, le 24.09, campagne BE, ancre
--  `mitarbeiter-lohnabrechnung`. L'écran « MEINE LOHNABRECHNUNGEN » du
--  Mitarbeiter affiche « Noch keine Lohnabrechnungen abgelegt — die
--  Disposition stellt sie hier bereit. » alors que le bulletin EST déposé et
--  correctement lié. Lu dans le staging, par la porte SQL :
--    · `state:lohn` = [{"id":"y17px97","maId":"m01","name":"M01 Jonas Weber",
--       "monat":"2026-10","fname":"BE-LOHN4-M01-Probe-2026-10.pdf", …}]
--    · `app:stammdaten` → la fiche du joueur porte l'id « m01 ».
--  Le filtre de l'écran (`lohn.filter(l => l.maId === me.id)`) est donc juste,
--  et le dépôt écrit bien l'identifiant de la fiche. CE QUI MANQUE EST LA
--  LECTURE : la politique `app_state_lesen` renvoie à `app_state_lesbar(key)`,
--  qui exige `authorize('lohn.select')` dès que `app_state_ist_lohn(key)` est
--  vrai — et cette règle est `grundschluessel like 'state:lohn%'`. Un compte
--  `mitarbeiter` n'a pas ce droit : sa lecture ne rend AUCUNE ligne, la liste
--  arrive vide, et l'écran affirme une chose fausse.
--
--  CONSÉQUENCE, bien au-delà d'une ancre de campagne : depuis la fermeture de
--  la paie (12.09), AUCUN salarié ne peut voir sa fiche de paie dans
--  l'application, et l'écran lui dit qu'il n'y en a pas. La fonction
--  « Herunterladen » est morte pour tout le monde, en silence.
--
--  CE QU'ON NE FAIT PAS. Rouvrir `state:lohn` au rôle `mitarbeiter` : cette
--  clef porte les bulletins de TOUTE LA MAISON dans un seul document. L'ouvrir
--  donnerait à chacun la paie de tous — exactement le trou fermé le 12.09.
--  On ne renomme rien non plus pour passer sous la règle : un verrou qui se
--  contourne par un motif de texte n'est pas un verrou.
--
--  CE QU'ON FAIT, ET POURQUOI C'EST ÉTROIT. Contrairement aux Schulungen, il
--  n'existe pas de table par ligne à protéger : la paie vit dans un document
--  unique. Il faut donc une fonction `security definer` — et une fonction
--  `security definer` EST un droit (audit du 12.09 : trente d'entre elles
--  étaient appelables par tout compte connecté). Celle-ci est donc refermée
--  sur trois clous :
--    ① elle ne prend AUCUN paramètre : on ne peut pas lui demander la paie
--       d'un autre ;
--    ② elle part de `auth.uid()` par `public.eigene_mitarbeiter_id()` (la
--       fonction que les autres politiques de la maison emploient déjà) et
--       ne garde que les entrées dont le `maId` est le `source_key` de CETTE
--       fiche — le pont entre l'identifiant du document et celui des tables ;
--    ③ elle ne rend que ce qu'il faut pour lister et télécharger (id, mois,
--       nom du fichier, identifiant du fichier, horodatage) : ni le nom des
--       autres, ni un montant, ni la moindre ligne étrangère.
--  Et l'exécution est retirée à `public` et `anon`, puis donnée aux seuls
--  comptes connectés.
--
--  LE MONDE RÉEL, PAS LA DÉMO. La fonction lit la clef `state:lohn` NUE. Les
--  bulletins d'une démonstration vivent sous `demo:state:lohn` et restent
--  invisibles ici : une démonstration ne doit jamais faire croire à un salarié
--  qu'une fiche de paie l'attend.
--
--  SI ELLE N'EST PAS ENCORE POSÉE : l'application appelle la fonction, reçoit
--  une erreur, et retombe exactement sur le comportement d'aujourd'hui. Rien
--  ne casse avant la migration ; rien n'attend après.
--
--  IDEMPOTENTE : `create or replace`, puis `revoke`/`grant`, comme partout.
--
--  APPLICATION (un seul geste par monde) :
--    node scripts/v10/balayage/sql-mondes.mjs staging     "<le corps de ce fichier>"
--    node scripts/v10/balayage/sql-mondes.mjs production  "<le corps de ce fichier>"
-- ============================================================

create or replace function public.meine_lohnabrechnungen()
returns table (id text, monat text, fname text, datei_id text, ts text)
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_ma  uuid := public.eigene_mitarbeiter_id();
  v_key text;
  v_roh text;
begin
  -- ① aucun compte lié à une fiche : aucune ligne. Jamais d'erreur, jamais
  --    de repli sur « tout le monde ».
  if v_ma is null then return; end if;

  -- ② le pont : l'identifiant que le DOCUMENT emploie pour cette personne.
  select m.source_key into v_key
    from public.mitarbeiter m
   where m.id = v_ma and m.deleted_at is null;
  if v_key is null or v_key = '' then return; end if;

  select s.value into v_roh from public.app_state s where s.key = 'state:lohn';
  if v_roh is null then return; end if;

  -- ③ ses lignes, et les cinq champs du téléchargement.
  return query
    select e->>'id', e->>'monat', e->>'fname', e->>'fileId', e->>'ts'
      from jsonb_array_elements(v_roh::jsonb) as e
     where e->>'maId' = v_key;
exception
  -- Un document illisible ne doit pas faire tomber l'écran du salarié : il
  -- rend zéro ligne, et l'app dit « aucune », ce qui est alors la vérité.
  when others then return;
end;
$$;

comment on function public.meine_lohnabrechnungen() is
  'Chacun lit SES bulletins de paie, jamais ceux d''un autre : aucun paramètre, '
  'depart de auth.uid() par eigene_mitarbeiter_id(), filtre sur le source_key de SA fiche, '
  'cinq champs (id, mois, nom de fichier, identifiant de fichier, horodatage). '
  'La vue de la Lohnbuchhaltung (lohn.select sur state:lohn) reste entiere et inchangee.';

revoke all on function public.meine_lohnabrechnungen() from public;
revoke all on function public.meine_lohnabrechnungen() from anon;
grant execute on function public.meine_lohnabrechnungen() to authenticated;
