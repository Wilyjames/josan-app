-- =============================================================================
--  11.09.2026 — LE BLOCAGE PRO FUNKTION, CÔTÉ SERVEUR.
--
--  ORDRE DU CEO, mot pour mot (11.09.2026) :
--    « le Prüfungsschein doit bloquer PRO FUNKTION, et le blocage du
--      Mitarbeiter doit concerner la fonction concernée. Un Mitarbeiter peut
--      avoir plusieurs Prüfungsscheine : il peut être OK sur son
--      Prüfungsschein en tant que Sipo et ne pas être OK sur son
--      Prüfungsschein en tant que HiBa ; il doit être planifiable sur sa
--      fonction qui est OK mais bloqué sur son Prüfungsschein en tant que
--      HiBa. Tu as toutes les fonctions possibles : adapte le blocage et le
--      Prüfungsschein pro Fonction, prends cela déjà dans la base de
--      données. »
--
--  CE QUE LA BASE PORTAIT DÉJÀ, ET CE QUI LUI MANQUAIT.
--  `dokument_typen.voraussetzung_fuer_funktionen text[]` existe depuis la
--  migration P5 du 18.07, et `mitarbeiter_planbar_setzen` croisait DÉJÀ ce
--  tableau avec `mitarbeiter.funktionen` (`&&`). Le serveur n'a donc jamais
--  appliqué le n°75 (« un type à fonctions bloque TOUTES les fonctions ») :
--  sur ce point, il était en avance sur l'application.
--
--  DEUX CHOSES MANQUAIENT, et ce sont les seules que cette migration ajoute :
--
--   ① LA COLONNE `pflicht`. Le n°75 (04.08) a introduit dans l'application un
--      drapeau « exigé de TOUT LE MONDE » — le Bahnarzt, l'Aufenthaltstitel :
--      des pièces qui ne nomment aucune fonction et les ferment toutes. Aucune
--      colonne ne le portait : un tel type, sans fonctions, ne pouvait rien
--      bloquer côté serveur. Le miroir de l'application écrit désormais ce
--      champ (verwaltung/repository.js, `dokumentTypSpeichern` et
--      `dokumentTypPflichtUmschalten`).
--
--   ② LA LISTE DES FONCTIONS FERMÉES. `mitarbeiter.planbar` est un booléen :
--      il ne peut pas dire « fermé comme HiBa, ouvert comme Sipo », qui est
--      exactement ce que l'ordre demande. La colonne
--      `mitarbeiter.gesperrte_funktionen text[]` porte les fonctions fermées ;
--      `planbar` garde son sens de radar (« au moins une Voraussetzung est
--      ouverte »), celui que lit « Wer ist nicht planbar ».
--      Un Pflicht expiré ferme TOUT : `gesperrte_funktionen` reçoit alors les
--      fonctions du Mitarbeiter, et `planbar` passe à false comme avant.
--      ⚠ `planbar` NE SE DÉDUIT PAS de la longueur de cette liste : un homme
--      sans fonction au registre a une liste vide et reste pourtant bloqué par
--      son Bahnarzt périmé. Le booléen vient de `ma_voraussetzung_offen`
--      (§4bis), qui est le miroir de `gruende.length === 0`.
--
--  CE QUE CETTE MIGRATION NE FAIT PAS. Elle ne crée AUCUN Prüfungsschein :
--  le catalogue vit dans le magasin `state:verwaltung` (doctrine « app =
--  source unique », miroir des tables coupé), et c'est le semis versionné
--  v2 → v3 de `verwaltung/repository.js#standardTypenSicherstellen` qui pose
--  les treize types, une seule fois, sans recréer ce que la Verwaltung a
--  supprimé ni renommer ce qu'elle a renommé.
--
--  IDEMPOTENTE : `add column if not exists`, `create or replace function`.
--  ELLE N'EST PAS APPLIQUÉE — l'application à la base d'exploitation est un
--  geste de Wilfrid. Elle doit l'être AVANT que le miroir des tables ne soit
--  rebranché, sinon l'upsert du catalogue journalisera une colonne inconnue
--  (`tUpsert` capture et journalise, il ne jette jamais : rien ne casse).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) Le drapeau « exigé de tout le monde ».
-- ---------------------------------------------------------------------------
alter table public.dokument_typen
  add column if not exists pflicht boolean not null default false;

comment on column public.dokument_typen.pflicht is
  'Exigé de TOUT LE MONDE (n°75) : un exemplaire manquant ou expiré ferme toutes '
  'les fonctions. Sinon, voraussetzung_fuer_funktionen décide, et seulement '
  'pour les fonctions qu''il nomme (ordre du CEO, 11.09.2026).';

-- ---------------------------------------------------------------------------
-- 2) Les fonctions fermées, nommées une à une.
-- ---------------------------------------------------------------------------
alter table public.mitarbeiter
  add column if not exists gesperrte_funktionen text[] not null default '{}';

comment on column public.mitarbeiter.gesperrte_funktionen is
  'Les fonctions que les documents ferment aujourd''hui. Vide = aucune. '
  'planbar reste le radar (« au moins une fonction fermée ») ; c''est cette '
  'colonne qui dit LAQUELLE, pour que la planification laisse passer une '
  'Schicht Sipo et refuse la Schicht HiBa du même homme, le même jour.';

-- ---------------------------------------------------------------------------
-- 3) Un document SATISFAIT-IL sa Voraussetzung ?
--    Miroir exact de verwaltung/logic.js#maPlanbar : il faut un exemplaire
--    encore valable (l'historique ne punit pas, audit du 24.07) — la Prüfung
--    « geprüft » reste jugée par l'application, qui seule porte le
--    Bestandsschutz du 04.08.
-- ---------------------------------------------------------------------------
create or replace function public.dokument_typ_gedeckt(p_ma uuid, p_typ uuid)
returns boolean
language sql stable
as $$
  select exists (
    select 1
    from public.ma_dokumente d
    where d.mitarbeiter_id = p_ma
      and d.typ_id = p_typ
      and d.deleted_at is null
      and (d.ablauf_am is null or d.ablauf_am >= current_date)
  );
$$;
grant execute on function public.dokument_typ_gedeckt(uuid, uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- 3bis) LE CODE D'UNE FONCTION, DES DEUX CÔTÉS DE LA COMPARAISON.
--
--   DÉFAUT TROUVÉ EN RELISANT LA MIGRATION, ET IL AURAIT TOUT ÉTEINT EN
--   SILENCE. Les deux colonnes ne parlent pas la même langue :
--     · `mitarbeiter.funktionen` porte l'ÉCRITURE OFFICIELLE, celle que
--       `lib/funktionen.js#normFunktion` pose partout : « 375 HIB » ;
--     · `dokument_typen.voraussetzung_fuer_funktionen` porte le CODE NU,
--       « 375 » — c'est ce que le semis v3 écrit, et ce que les cases à cocher
--       de l'écran Verwaltung écrivent depuis le 11.09.
--   Or `'375 HIB' = any ('{375}')` est FAUX. Comparées telles quelles, ces
--   deux colonnes ne se rencontrent jamais : AUCUN Prüfungsschein ne fermerait
--   rien côté serveur, et personne ne verrait d'erreur. C'est la forme exacte
--   du « garde-fou qui cache le manque » : une règle juste, lue, appelée, et
--   qui compare deux choses qui ne se ressemblent plus.
--
--   La clef est donc le NOMBRE EN TÊTE, comme dans `funktionsCode()` : « 375
--   HIB », « 375 » et « 375-HIB » rendent « 375 ». Une écriture sans code garde
--   sa forme nue, en majuscules et espaces repliés, pour continuer de se
--   comparer à elle-même plutôt que de disparaître.
--
--   CE QU'ELLE NE FAIT PAS, ET POURQUOI C'EST SANS CONSÉQUENCE :
--    · la table des anciennes graphies (« HIBA » → 375, « Helfer FA » → 375)
--      reste dans l'application. Le serveur ne la connaît pas et n'en a pas
--      besoin : `normFunktion` réécrit toute fonction en écriture officielle
--      AVANT qu'elle ne parte au miroir ;
--    · elle ne vérifie pas que le code appartient aux treize du Nachweis, là où
--      `funktionsCode()` le fait. Le catalogue est volontairement laissé HORS
--      du serveur : le jour où une quatorzième fonction entrera au Nachweis,
--      le semis lui posera son Prüfungsschein sans qu'aucune migration ait à
--      suivre. Le prix est une écriture inventée à trois chiffres qui se
--      replierait sur son nombre ici et resterait entière côté application ;
--      aucune ne peut arriver là, `normFunktion` les efface à l'écriture.
-- ---------------------------------------------------------------------------
create or replace function public.funktions_code(p text)
returns text
language sql immutable
as $$
  select coalesce(
    -- « 375 HIB » et « 375-HIB » rendent « 375 » ; « 3751 » n'est pas un code
    -- et garde sa forme, exactement comme le `\b` de funktionsCode().
    substring(btrim(coalesce(p, '')) from '^([0-9]{3})(?![0-9])'),
    regexp_replace(upper(btrim(coalesce(p, ''))), '\s+', ' ', 'g'));
$$;
comment on function public.funktions_code(text) is
  'La clef de comparaison d''une fonction : le code à trois chiffres en tête '
  '(« 375 HIB » -> « 375 »), sinon l''écriture nue en majuscules. Miroir de '
  'lib/funktionen.js#funktionsCode, sans la table des anciennes graphies : '
  'normFunktion les a déjà réécrites avant l''envoi au miroir.';
grant execute on function public.funktions_code(text) to authenticated;

-- ---------------------------------------------------------------------------
-- 4) Les fonctions fermées d'un Mitarbeiter.
--    Miroir de verwaltung/logic.js#betroffeneFunktionen :
--     · un type PFLICHT non couvert ferme TOUTES les fonctions de l'homme ;
--     · un type à fonctions non couvert ferme l'intersection, et elle seule.
--    Le régime « auch_fehlend » (un type jamais déposé bloque aussi) est un
--    réglage de la maison : il vit dans app:stammdaten et reste jugé par
--    l'application. Ici, seul un exemplaire PRÉSENT et PÉRIMÉ ferme —
--    c'est-à-dire le régime `nur_abgelaufen`, le défaut de la maison.
--
--    ELLE REND LES FONCTIONS DE L'HOMME, dans SON écriture (« 375 HIB »), pas
--    les codes du type : cette colonne se lit, et « 375 » seul ne se lit pas.
--    La comparaison, elle, passe par `funktions_code` des deux côtés.
--
--    ⚠ CE QU'ELLE NE PEUT PAS DIRE, ET POURQUOI LE §5 NE S'Y FIE PAS SEUL :
--    un Pflicht non couvert chez un homme SANS aucune fonction au registre
--    ferme tout… et n'a rien à énumérer. Elle rendrait donc « {} », ce qui se
--    lit « rien n'est fermé » — l'exact contraire. C'est `ma_voraussetzung_
--    offen` ci-dessous qui porte le booléen, et le §5 le lit LUI pour `planbar`.
-- ---------------------------------------------------------------------------
create or replace function public.ma_gesperrte_funktionen(p_ma uuid)
returns text[]
language plpgsql stable
as $$
declare
  v_funktionen text[];
  v_gesperrt   text[] := '{}';
  v_typ        record;
begin
  select coalesce(m.funktionen, '{}') into v_funktionen
  from public.mitarbeiter m where m.id = p_ma;
  if v_funktionen is null then
    return '{}';
  end if;

  for v_typ in
    select t.id, t.pflicht, coalesce(t.voraussetzung_fuer_funktionen, '{}') as fuer
    from public.dokument_typen t
    where t.aktiv
      and (t.pflicht or array_length(t.voraussetzung_fuer_funktionen, 1) is not null)
  loop
    -- Un type dont un exemplaire valable existe ne ferme rien.
    continue when public.dokument_typ_gedeckt(p_ma, v_typ.id);
    -- …mais il ne ferme que s'il a DÉJÀ été déposé et qu'il est périmé :
    -- « manquant » relève du régime réglé dans l'application.
    continue when not exists (
      select 1 from public.ma_dokumente d
      where d.mitarbeiter_id = p_ma and d.typ_id = v_typ.id and d.deleted_at is null);

    if v_typ.pflicht then
      v_gesperrt := v_funktionen;      -- il les ferme toutes
      exit;
    end if;
    v_gesperrt := array(
      select distinct x from unnest(v_gesperrt || array(
        select f from unnest(v_funktionen) f
        where public.funktions_code(f) = any (
          select public.funktions_code(c) from unnest(v_typ.fuer) c)
      )) x);
  end loop;

  return coalesce(v_gesperrt, '{}');
end;
$$;
grant execute on function public.ma_gesperrte_funktionen(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- 4bis) « QUELQUE CHOSE EST-IL OUVERT AU DOSSIER ? » — LE BOOLÉEN, À PART.
--
--   Miroir exact de `maPlanbar(...).planbar === (gruende.length === 0)` : ce
--   qui décide n'est pas la LONGUEUR d'une liste de fonctions, c'est
--   l'EXISTENCE d'un motif. Les deux coïncident presque toujours, et divergent
--   sur le cas qui compte : le Bahnarzt périmé d'un homme dont le registre ne
--   porte encore aucune fonction. Le banc de l'application le mesure nommément
--   (verwaltung/__tests__/logic.test.js : « le Bahnarzt périmé ferme aussi
--   [] ») ; sans cette fonction-ci, le serveur l'aurait laissé passer.
-- ---------------------------------------------------------------------------
create or replace function public.ma_voraussetzung_offen(p_ma uuid)
returns boolean
language sql stable
as $$
  select exists (
    select 1
    from public.dokument_typen t
    where t.aktiv
      -- ① le type conditionne quelqu'un : Pflicht (tout le monde) ou une liste
      --    de fonctions qui touche CELLES de cet homme.
      and (
        t.pflicht
        or exists (
          select 1
          from unnest(coalesce(t.voraussetzung_fuer_funktionen, '{}')) c
          join unnest(coalesce((select m.funktionen from public.mitarbeiter m where m.id = p_ma), '{}')) f
            on public.funktions_code(f) = public.funktions_code(c)
        )
      )
      -- ② il a déjà été déposé (le « manquant » relève du régime de la maison)
      and exists (
        select 1 from public.ma_dokumente d
        where d.mitarbeiter_id = p_ma and d.typ_id = t.id and d.deleted_at is null)
      -- ③ et aucun exemplaire encore valable ne le couvre.
      and not public.dokument_typ_gedeckt(p_ma, t.id)
  );
$$;
comment on function public.ma_voraussetzung_offen(uuid) is
  'Au moins une Voraussetzung non couverte (Pflicht ou fonction de cet homme). '
  'C''est CE booléen qui décide de mitarbeiter.planbar, et non la longueur de '
  'gesperrte_funktionen : un Pflicht périmé ferme aussi un homme dont le '
  'registre ne porte encore aucune fonction, et cette liste-là serait vide.';
grant execute on function public.ma_voraussetzung_offen(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- 5) Le radar, réécrit : il pose la liste ET le booléen.
--    `planbar` garde EXACTEMENT le sens qu'il avait pour ses lecteurs (« cet
--    homme est-il sur la liste "Wer ist nicht planbar" ? ») ; ce qui s'ajoute,
--    c'est de dire SUR QUOI. Les cloches, le todo et le log_event ne bougent
--    pas d'un mot : ils sont déjà écrits et déjà traduits.
-- ---------------------------------------------------------------------------
create or replace function public.mitarbeiter_planbar_setzen(p_ma uuid)
returns boolean
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_alt      boolean;
  v_neu      boolean;
  v_gesperrt text[];
begin
  select planbar into v_alt from public.mitarbeiter where id = p_ma;
  if v_alt is null then
    return null;  -- MA inconnu
  end if;

  v_gesperrt := public.ma_gesperrte_funktionen(p_ma);
  -- 11.09.2026 — `planbar` SE DÉCIDE SUR LE MOTIF, PAS SUR LA LONGUEUR DE LA
  -- LISTE. Miroir de `maPlanbar(...).planbar === (gruende.length === 0)`. La
  -- liste dit SUR QUOI il est fermé ; elle est vide quand un Pflicht ferme
  -- tout chez un homme qui n'a pas encore de fonction au registre, et lire
  -- cette liste-là aurait rouvert la porte exactement là (voir §4bis).
  v_neu := not public.ma_voraussetzung_offen(p_ma);

  update public.mitarbeiter
     set gesperrte_funktionen = v_gesperrt
   where id = p_ma
     and gesperrte_funktionen is distinct from v_gesperrt;

  if v_neu is distinct from v_alt then
    update public.mitarbeiter set planbar = v_neu where id = p_ma;
    if not v_neu then
      perform public.benachrichtige_rolle('einsatzleiter', 'dokument_planbar', 'kritisch',
        'Mitarbeiter nicht planbar', 'Ein Voraussetzungs-Dokument ist abgelaufen — vor Planung erneuern.',
        'mitarbeiter', p_ma);
      perform public.benachrichtige_rolle('verwaltung', 'dokument_planbar', 'wichtig',
        'Dokument abgelaufen — Mitarbeiter gesperrt', 'Bitte Voraussetzungs-Dokument aktualisieren.',
        'mitarbeiter', p_ma);
      insert into public.todos (besitzer_rolle, titel, beschreibung, quelle, ref_tabelle, ref_id, prioritaet)
      values ('verwaltung', 'Voraussetzungs-Dokument erneuern',
              'Mitarbeiter ist gesperrt (planbar=false) bis das Dokument erneuert ist.',
              'auto_vorschlag', 'mitarbeiter', p_ma, 'kritisch');
      perform public.log_event('mitarbeiter.planbar_gesperrt', 'mitarbeiter', p_ma,
        jsonb_build_object('grund', 'voraussetzung_abgelaufen',
                           'gesperrte_funktionen', to_jsonb(v_gesperrt)));
    else
      perform public.log_event('mitarbeiter.planbar_frei', 'mitarbeiter', p_ma, '{}'::jsonb);
    end if;
  end if;

  return v_neu;
end;
$$;
-- Les droits de la fonction réécrite ne changent pas d'un nom (migration P5).
revoke execute on function public.mitarbeiter_planbar_setzen(uuid) from public;
grant execute on function public.mitarbeiter_planbar_setzen(uuid) to service_role;
