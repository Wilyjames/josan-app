-- =============================================================================
-- LAUF 4 · B.k7-r · Team MA ↔ Dispo — LA CLOCHE « UNTERWEISUNG » (08.11.2026,
-- voie hotfix ; ordre de B « cloche Unterweisung » ; INTERACTIONS AU-05 ;
-- plage PROPOSÉE 260000, B). Dépend de 20261108260200 (ausgetreten_am).
-- =============================================================================
-- QUOI : team_gruppe_senden (20261108203200) ne sonnait chez personne. Une
--  Nachricht « mit Lesebestätigung » (Verwalter d'une Unterweisungs-Gruppe, porte
--  inchangée) sonne désormais chez chaque AUTRE membre ACTIF (adhésion non
--  archivée, compte actif via team_gruppe_konto, jamais un Testkonto) :
--    typ team_unterweisung, priorité wichtig, titre « Unterweisung · <Gruppe> »,
--    texte fixe « Bitte lesen und bestätigen. » — JAMAIS le texte du message ;
--    payload {team: 'gruppe', gruppe} ; quelle_id 'tg:<id>:konto:<profil>'
--    (une seule cloche par message et par personne, rejeu idempotent).
--  Une Nachricht ordinaire ne sonne pas (choix de 203200 inchangé). Le rejeu de
--  la même id ne sonne pas une seconde fois (return avant la cloche).
--  Le reste de la fonction est recopié À L'IDENTIQUE de 20261108203200.
-- DROITS : inchangés. Aucune table, aucun DELETE, aucun trigger.
-- Rejouable (create or replace).
-- ROLLBACK : rejouer team_gruppe_senden de 20261108203200.
-- Banc : src/__tests__/team-ma-dispo-k7/gruppe-unterweisung-glocke-pglite.test.js
-- =============================================================================

create or replace function public.team_gruppe_senden(p_gruppe uuid, p_id text, p_text text, p_bestaetigung boolean default false)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.team_gruppe_ich();
  t   text := btrim(coalesce(p_text, ''));
  alt public.team_gruppen_nachrichten;
  m   record;
begin
  if not public.team_gruppe_mitglied(p_gruppe, ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if coalesce(p_bestaetigung, false) and not (
       public.team_gruppe_darf_verwalten(p_gruppe, ich)
       and exists (select 1 from public.team_gruppen g where g.id = p_gruppe and g.typ = 'unterweisung')) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if char_length(t) not between 1 and 4000 then
    raise exception 'Text fehlt oder ist zu lang' using errcode = '22023';
  end if;
  select * into alt from public.team_gruppen_nachrichten n where n.id = p_id;
  if found then
    if alt.von is distinct from ich or alt.gruppe <> p_gruppe then
      raise exception 'Keine Berechtigung' using errcode = '42501';
    end if;
    return;                                         -- dieselbe Nachricht, schon da
  end if;
  insert into public.team_gruppen_nachrichten (id, gruppe, von, text, bestaetigung)
  values (p_id, p_gruppe, ich, t, coalesce(p_bestaetigung, false));
  -- 260300 · la cloche Unterweisung : chaque autre membre actif, jamais le texte.
  if coalesce(p_bestaetigung, false) then
    for m in select x.profil from public.team_gruppen_mitglieder x
              where x.gruppe = p_gruppe and x.ausgetreten_am is null and x.profil <> ich
                and public.team_gruppe_konto(x.profil) loop
      perform public.notification_upsert(m.profil, 'team_unterweisung', 'wichtig'::public.notification_prioritaet,
        'Unterweisung · ' || (select g.name from public.team_gruppen g where g.id = p_gruppe), 'Bitte lesen und bestätigen.',
        jsonb_build_object('team', 'gruppe', 'gruppe', p_gruppe), 'tg:' || p_id || ':konto:' || m.profil::text, ich);
    end loop;
  end if;
end;
$$;
revoke execute on function public.team_gruppe_senden(uuid, text, text, boolean) from public, anon;
grant execute on function public.team_gruppe_senden(uuid, text, text, boolean) to authenticated, service_role;
