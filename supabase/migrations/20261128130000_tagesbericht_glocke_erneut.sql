-- =============================================================================
-- 20261128130000 · TAGESBERICHT — B (Dialog) : une cloche RETIRÉE ou LUE qui revient À L'IDENTIQUE sonne de nouveau.
-- Audit du module (28.11.2026, lot D). Correctif minimal de public.tagesbericht_dialog_glocke (20261125220000).
-- =============================================================================
-- CONSTAT (reproduit au pglite, monde aux droits de production, clé glocke:keine_auferstehung_1064 = "an" comme en
-- production et en staging) :
--  La garde anti-résurrection de notification_upsert (20261124030000) ne rallume une ligne RETIRÉE que si son contenu
--  change ; une ligne LUE non plus (on conflict … where contenu distinct). Or les cloches du dialogue gardent une
--  quelle_id STABLE par fait et un contenu qui peut revenir au même (un COMPTE) :
--    · tb:gf:<jour>:konto:<gf>  « Braucht GF » : un point posé, retiré ou clos (cloche retirée, plus rien d'ouvert),
--      puis un NOUVEAU point le même jour → « 1 Punkt für die GF » à l'identique → la cloche reste retirée : AUCUNE
--      GF n'est avertie ;
--    · tb:rm:<profil>:<jour>    Rückmeldung : la GF retire son message (cloche retirée), en écrit un autre le même
--      jour → « 1 Nachricht der Geschäftsführung » à l'identique → la personne n'est pas avertie ;
--    · tb:aw:<profil>:<jour>    Antwort : de même chez la GF.
--  La règle écrite de B (20261125220000 ⑤, banc dialog ⑤) : « un message après lecture sonne de nouveau » ; une
--  cloche est « retirée dès que le fait est réglé » — un fait NOUVEAU doit sonner.
--
-- CORRECTIF (rien d'autre) : tagesbericht_dialog_glocke = le corps de 20261125220000, plus UNE règle : quand la ligne
--  (destinataire, quelle_id) existe déjà, LUE ou RETIRÉE, et que le contenu demandé lui est IDENTIQUE (typ, priorité,
--  titre, texte, cible), le texte reçoit la date du fait — « · erneut JJ.MM. HH:MI » (heure de Berlin), le modèle déjà
--  posé par 20261125320000 (Übergabe : « erneut gemeldet … ») — pour que notification_upsert la rallume. Jamais un
--  texte du rapport, jamais un statut. Une cloche vivante non lue, ou un contenu qui change déjà : rien de changé
--  (même chemin qu'avant, au bit près). Signature, volatilité, security definer, search_path '' et droits
--  (service_role seul) : identiques.
--  GARDE : sans B (tagesbericht_dialog_glocke absente — bancs dont le monde ne joue pas 20261125220000), ce fichier
--  ne pose RIEN (aucune fonction ne naît avant B).
--  Aucune table, aucune colonne, aucune donnée existante touchée, aucun DELETE, aucun droit neuf ou retiré.
--  Paie : aucun lien (ni Lohn, ni Urlaub, ni Abwesenheit, ni Zeitbefund, ni Stundenzettel).
-- CORPS D'AVANT (lu le 28.11.2026, lecture seule, staging ET production = rejeu des migrations) :
--   select md5(prosrc) from pg_proc where oid = to_regprocedure('public.tagesbericht_dialog_glocke(uuid, text, text, text, text, jsonb, text, boolean)');
--   attendu 23e45c1b442e190050793ea0d8dae703 (autre valeur : NE PAS poser, relire). Corps d'après : 5c50a43a14efed193a8bfb530c3379b2.
-- Inverse : supabase/rollback/20261128130000_tagesbericht_glocke_erneut_inverse.sql (le corps de 20261125220000).
-- Banc : src/modules/tagesbericht/__tests__/glocke-erneut-pglite.test.js
-- =============================================================================

do $garde$
begin
  if to_regprocedure('public.tagesbericht_dialog_glocke(uuid, text, text, text, text, jsonb, text, boolean)') is null then
    return;   -- B absent : rien à corriger, rien n'est posé
  end if;
  execute $fn$
create or replace function public.tagesbericht_dialog_glocke(p_an uuid, p_typ text, p_prio text, p_titel text,
  p_text text, p_ziel jsonb, p_quelle text, p_still boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_still boolean;
  v_titel text := left(p_titel, 160);
  v_text text := left(coalesce(p_text, 'Im Tagesbericht öffnen.'), 200);
  v_alt record;
begin
  -- jamais une cloche neuve pour sa propre action ; la GF qui clôt un point met SA cloche du jour à jour (sans push)
  if p_an is null or (p_an = auth.uid() and not coalesce(p_still, false)) then return; end if;
  if to_regprocedure('public.notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, boolean)') is null then
    return;
  end if;
  v_still := coalesce(p_still, false) or public.tagesbericht_dialog_abwesend(p_an)
    or exists (select 1 from public.notifications n
                where n.empfaenger_id = p_an and n.quelle_id = p_quelle
                  and n.gelesen_am is null and n.zurueckgezogen_am is null);
  -- 20261128130000 : la même cloche, LUE ou RETIRÉE, demandée à l'identique → le fait neuf est daté, sinon
  -- notification_upsert la laisse telle quelle (garde anti-résurrection, ligne lue) et personne n'est averti
  select n.typ, n.prioritaet::text prio, n.titel, n.text, n.ziel, n.gelesen_am, n.zurueckgezogen_am into v_alt
    from public.notifications n where n.empfaenger_id = p_an and n.quelle_id = p_quelle;
  if found and (v_alt.gelesen_am is not null or v_alt.zurueckgezogen_am is not null)
     and v_alt.typ is not distinct from p_typ and v_alt.prio is not distinct from p_prio
     and v_alt.titel is not distinct from v_titel and v_alt.text is not distinct from v_text
     and v_alt.ziel is not distinct from p_ziel then
    v_text := left(v_text, 178) || ' · erneut ' || to_char(now() at time zone 'Europe/Berlin', 'DD.MM. HH24:MI');
  end if;
  perform public.notification_upsert(p_an, p_typ, p_prio::public.notification_prioritaet, v_titel,
    v_text, p_ziel, p_quelle, auth.uid(), v_still);
end;
$$;
$fn$;
  execute 'revoke all on function public.tagesbericht_dialog_glocke(uuid, text, text, text, text, jsonb, text, boolean) from public, anon, authenticated';
  execute 'grant execute on function public.tagesbericht_dialog_glocke(uuid, text, text, text, text, jsonb, text, boolean) to service_role';
end;
$garde$;
