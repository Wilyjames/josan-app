-- ============================================================
--  LA BRANCHE « tabellen » DE LA CASCADE N'A JAMAIS PU ATTEINDRE UNE TABLE.
--  12.09.2026. Défaut posé deux heures plus tôt par ma main, trouvé par une
--  relecture adverse du code seul, corrigé avant tout usage réel.
--
--  CE QUI ÉTAIT FAUX, ET QUI L'AURAIT ÉTÉ À CHAQUE SUPPRESSION.
--  La branche passait au serveur l'identifiant de cascade, qui est un TEXTE
--  déterministe de la forme « baustelle_geloescht:koln-hbf », dans un paramètre
--  déclaré `uuid`. Le transtypage échoue AVANT que le corps de la fonction ne
--  s'exécute : ni la garde des droits ni celle du nom ne sont jamais atteintes.
--  Zéro ligne supprimée au second étage, à chaque fois, depuis la première.
--
--  ET CE N'EST PAS LE PIRE. L'échec tombait dans un `catch`, la branche était
--  marquée tombée dans un journal du magasin, une marque de divergence était
--  posée, et la cascade CONTINUAIT. Les cinq autres branches vivent dans le
--  magasin et réussissaient, donc la liste des échecs restait vide, donc le
--  journal écrivait le mot plein, « baustelle_geloescht », et l'écran affichait
--  « Kasten vollständig gelöscht ». Un homme aurait lu « complètement supprimé »
--  pendant que quarante-quatre lignes de coûts, de réservations de lits et de
--  covoiturages restaient debout dans les tables.
--
--  UNE SECONDE MORT, INDÉPENDANTE DE LA PREMIÈRE. Même si le transtypage
--  passait, l'écriture de la trace violait sa clef étrangère : la table des
--  suppressions exige un PASSAGE (`baustellen_loeschlaeufe`) dont aucune ligne
--  n'est jamais écrite par le dépôt. La fonction aurait donc été annulée en
--  entier APRÈS ses suppressions, et n'aurait rien laissé non plus.
--
--  CE QUE CETTE MIGRATION POSE : la porte qui manquait. Une cascade ouvre son
--  passage, reçoit son identifiant, et le passe à chaque suppression. La table
--  porte déjà la colonne prévue pour l'identifiant déterministe du magasin,
--  `kaskade_key` : les deux identités cohabitent au lieu de se confondre.
--
--  LA LEÇON, et elle vaut au-delà de ce cas : un appel distant transtype ses
--  arguments AVANT d'entrer dans la fonction. Une garde écrite dans le corps ne
--  protège donc pas d'un argument mal typé, et le refus qu'on reçoit n'est pas
--  celui qu'on croit lire. Le seul contrôle qui vaut est de mesurer l'EFFET.
-- ============================================================

create or replace function public.baustellen_loeschlauf_oeffnen(
  p_wer text, p_grund text, p_kaskade_key text default null, p_drole text default null)
returns uuid
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare v_id uuid;
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keinen Loeschlauf oeffnen' using errcode = '42501';
  end if;
  insert into public.baustellen_loeschlaeufe (wer, grund, drole, rolle_geprueft, kaskade_key)
  values (coalesce(nullif(btrim(p_wer), ''), 'Kaskade'),
          nullif(btrim(coalesce(p_grund, '')), ''),
          nullif(btrim(coalesce(p_drole, '')), ''),
          nullif(btrim(coalesce(p_drole, '')), '') is not null,
          nullif(btrim(coalesce(p_kaskade_key, '')), ''))
  returning id into v_id;
  return v_id;
end $$;

comment on function public.baustellen_loeschlauf_oeffnen(text, text, text, text) is
  'Ouvre le PASSAGE d une cascade et rend son identifiant. Sans lui, la trace d une suppression violait sa clef etrangere et annulait la fonction entiere apres ses suppressions.';

-- ---------------------------------------------------------------------------
--  ET LA FERMETURE, qui dit ce que le passage a fait. Un passage ouvert et
--  jamais fermé est une cascade dont personne ne sait si elle a abouti.
-- ---------------------------------------------------------------------------
create or replace function public.baustellen_loeschlauf_schliessen(
  p_lauf_id uuid, p_kaesten int default 0, p_vollstaendig boolean default true,
  p_unvollstaendig text[] default '{}')
returns void
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keinen Loeschlauf schliessen' using errcode = '42501';
  end if;
  update public.baustellen_loeschlaeufe
     set kaesten = coalesce(p_kaesten, 0),
         vollstaendig = coalesce(p_vollstaendig, true),
         unvollstaendig = coalesce(p_unvollstaendig, '{}')
   where id = p_lauf_id;
end $$;

do $$
declare f text;
begin
  foreach f in array array[
    'public.baustellen_loeschlauf_oeffnen(text, text, text, text)',
    'public.baustellen_loeschlauf_schliessen(uuid, integer, boolean, text[])'
  ] loop
    execute format('revoke all on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end $$;
