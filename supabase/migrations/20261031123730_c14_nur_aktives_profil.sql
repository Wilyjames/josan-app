-- =============================================================================
-- K3-LOS-R3 · C14 (Inhaber, QCM 30.10.2026) — BEI EINEM KONTO MIT MEHREREN
-- PROFILEN ENTSCHEIDET DAS AKTIVE PROFIL. HINTER EINEM SCHALTER, STANDARD AUS.
-- =============================================================================
-- Réponse de l'Inhaber (a) : « Le profil actif (⚠ retrait des droits des autres
-- profils pendant ce temps) ». Le retrait est donc VOULU : pendant qu'un profil
-- est actif, les droits des autres profils du même compte ne comptent plus.
--
-- POURQUOI UN SCHALTER, ET POURQUOI STANDARD AUS. Cette règle touche CHAQUE
-- contrôle de droits au serveur : `aktuelle_rollen()` délègue à `rollen_von`
-- (20261028030000, ligne 104 ss.), et toutes les policies qui lisent les rôles
-- v2 passent par là. Un changement de cette taille ne peut pas arriver en même
-- temps que le fichier. ENTSCHIEDEN par le Leitstand pour LOS-R3 (#43,
-- 6532411779, point 3) : « Die Regel berührt jede Rechteprüfung. Deshalb kommt
-- sie hinter einen Schalter, Standard AUS. Umlegen darf ihn nur Deploy. »
-- Ce fichier ne pose donc AUCUNE ligne dans `app_config` : la clé absente vaut
-- « aus ». Tant que personne ne la pose, le comportement est MOT POUR MOT celui
-- d'aujourd'hui — le banc le mesure (①–④). C'est le même procédé que
-- `kollision_spur` (20261031090000, ligne 108) : `coalesce` vers la valeur
-- fermée, et la clé posée à la main par le Deploy.
--
--   SCHALTER   app_config.key = 'rechte_nur_aktives_profil'
--   AUS        la clé n'existe pas (l'état après ce fichier), ou n'importe
--              quelle autre valeur — y compris une valeur inattendue
--   AN         value = true (ou « an », « on », « 1 »)
--              ← seul le Deploy la pose, avec OK de l'Inhaber
--
-- La valeur est lue en TEXTE, jamais convertie en booléen : un `::boolean` sur
-- une valeur inattendue ferait tomber CHAQUE contrôle de droits avec une
-- exception, et un schalter ne doit jamais pouvoir casser la porte qu'il garde.
-- Tout ce qui n'est pas un mot d'ouverture connu vaut donc AUS (banc ④).
--
-- LE TROU, MESURÉ. `rollen_von` fait aujourd'hui l'UNION de `profiles.rolle` et
-- des rôles tirés de `array[drole] || droles`. Un compte qui porte
-- drole = 'lohn', droles = {lohn, teamleiter} est donc Lohn ET Teamleiter au
-- serveur, EN MÊME TEMPS, quel que soit l'écran ouvert. C'est le constat de
-- C14 : « Personne avec plusieurs profils ».
--
-- CE QUE FAIT LA RÈGLE QUAND LE SCHALTER EST AN : le compte n'a plus que le
-- rôle du profil ACTIF (`drole`). Les autres profils (`droles`) ne comptent
-- plus tant que celui-là est actif — c'est le ⚠ retrait que l'Inhaber nomme.
--
-- CE QUI NE CHANGE PAS, SCHALTER AN OU AUS :
--  · `p_uid` nul → NULL (l'appelant décide du repli) ;
--  · pas de ligne `profiles` → NULL (idem) ;
--  · `aktiv = false` → '{}' : un compte fermé n'a rien, et ça passe AVANT le
--    schalter ;
--  · `role = 'mitarbeiter'` → array['mitarbeiter'] : le court-circuit du
--    salarié passe AVANT le schalter lui aussi. R35 (20261029180800) en dépend.
--
-- ET SI LA CORRESPONDANCE NE SAIT PAS RÉPONDRE. `rolle_aus_drole` rend NULL
-- pour un `drole` inconnu ou nul (20261001120100, ligne 61 : `else null`). Dans
-- ce cas la règle retombe sur `profiles.rolle` — qui, depuis C13
-- (20261031123710), suit justement le profil actif. On ne rend JAMAIS '{}' à un
-- compte actif à cause d'une correspondance manquante : fermer tous les accès
-- par accident serait pire que le défaut qu'on répare. C'est la même prudence
-- qu'en C13, et le banc la tient (⑦).
--
-- UNE SEULE FONCTION EST RETOUCHÉE. `aktuelle_rollen()` n'a PAS sa propre copie
-- de l'union : elle délègue à `rollen_von(auth.uid())` (20261028030000, ligne
-- 104). Le schalter couvre donc les deux chemins d'un seul geste. Vérifié :
-- `rollen_von` n'est défini qu'une fois dans tout `supabase/migrations`
-- (20261028030000) — aucun autre lot ne réécrit ce corps.
--
-- CE QUI N'EST PAS ICI : poser la clé, sur Staging ou en Prod. Ce n'est pas mon
-- geste (« Schalter » est interdit au lot) et l'ENTSCHEIDUNG le réserve au
-- Deploy, avec un OK de l'Inhaber dans la séance de Deploy.
--
-- LES DROITS D'EXÉCUTION NE SONT PAS RETOUCHÉS. `create or replace` garde
-- l'ACL de la fonction : `rollen_von` reste retirée à public, anon et
-- authenticated, et exécutable par service_role seul (20261028030000, lignes
-- 101-102 ; C15 l'a aussi retirée à anon côté schéma). Rien n'est réécrit ici
-- pour ne pas risquer d'élargir ou de resserrer un droit par inadvertance ; le
-- banc le mesure (⑧).
--
-- Rejouable : `create or replace`.
--
-- Banc : src/__tests__/rechte/c14-nur-aktives-profil-pglite.test.js ①–⑪.
--
-- ROLLBACK (rend le corps d'avant, celui de 20261028030000 lignes 66-100) :
--   delete from public.app_config where key = 'rechte_nur_aktives_profil';
--   -- puis rejouer le corps de 20261028030000 (l'UNION sans schalter).
-- =============================================================================

create or replace function public.rollen_von(p_uid uuid)
returns text[]
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_role      text;
  v_rolle     text;
  v_drole     text;
  v_droles    text[];
  v_aktiv     boolean;
  v_out       text[];
  v_nur_aktiv boolean;
begin
  if p_uid is null then return null; end if;
  select p.role, p.rolle::text, p.drole, coalesce(p.droles, '{}'), coalesce(p.aktiv, true)
    into v_role, v_rolle, v_drole, v_droles, v_aktiv
    from public.profiles p where p.id = p_uid;
  if not found then return null; end if;
  if not v_aktiv then return '{}'; end if;
  if v_role = 'mitarbeiter' then return array['mitarbeiter']; end if;

  -- C14 (Inhaber, 30.10.2026) — le schalter. Clé absente = AUS = le
  -- comportement d'avant, mot pour mot. Seul le Deploy la pose.
  -- Lecture en TEXTE, jamais `::boolean` : une valeur inattendue (« an », une
  -- faute de frappe) ferait sinon tomber CHAQUE contrôle de droits avec une
  -- exception. Ici, tout ce qui n'est pas un mot d'ouverture connu vaut AUS.
  v_nur_aktiv := coalesce(
    (select value #>> '{}' from public.app_config
      where key = 'rechte_nur_aktives_profil'), 'false') in ('true', 'an', 'on', '1');

  if v_nur_aktiv then
    -- SCHALTER AN : seul le profil ACTIF compte. Les autres profils du compte
    -- (`droles`) sont retirés tant que celui-ci est actif (⚠ retrait voulu).
    -- Correspondance inconnue (null) → repli sur `profiles.rolle`, jamais '{}'.
    return coalesce(
      array_remove(
        array[coalesce(public.rolle_aus_drole(v_role, v_drole)::text, v_rolle)],
        null),
      '{}');
  end if;

  -- SCHALTER AUS : l'UNION d'aujourd'hui, inchangée (20261028030000).
  select coalesce(array_agg(distinct r order by r), '{}') into v_out
    from (
      select v_rolle as r
      union
      select public.rolle_aus_drole(v_role, d)::text
        from unnest(array[v_drole] || v_droles) as t(d)
    ) x
   where r is not null;
  return v_out;
end;
$$;

comment on function public.rollen_von(uuid) is
  'W4 : les rôles v2 d''un compte. NULL = pas de ligne profiles (l''appelant décide du repli). '
  'C14 (Inhaber, QCM 30.10.2026) : derrière le schalter app_config.rechte_nur_aktives_profil, '
  'seul le profil ACTIF (drole) compte — les autres profils du compte sont retirés pendant ce '
  'temps. Clé absente ou false = AUS = l''UNION d''avant, mot pour mot. Seul le Deploy pose la clé. '
  'aktiv = false et role = mitarbeiter passent avant le schalter ; une correspondance inconnue '
  'retombe sur profiles.rolle et ne rend jamais ''{}'' à un compte actif.';
