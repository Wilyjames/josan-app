-- =============================================================================
-- 20261213730800 · Z1 F5b (13.12.2026) — TABLEAU C, LIGNE 104 : LES UNTERWEISUNGEN DU TEAM-CHAT MESURÉES POUR LE BUREAU.
-- « Ein Aushang (oder eine Unterweisung) nicht gelesen → rote Bedingung im Büro VOR der Schicht. »
-- =============================================================================
-- CONSTAT (avant ce fichier) : une Unterweisung envoyée « mit Lesebestätigung » dans une groupe de type
--  'unterweisung' (20261108203200_team_gruppen.sql) ne se lit que par la personne elle-même
--  (team_gruppen_meine, team_gruppen_meine_nachweise : auth.uid()) ou, nom par nom, par le Verwalter / l'auteur
--  d'UNE nachricht. Le bureau n'en avait aucune lecture : l'écran de la Bestätigung disait
--  « Unterweisungen im Team-Chat: nicht gemessen — keine Lesung für das Büro ».
--
-- LE GESTE : UNE fonction de lecture, rien d'autre (aucune table, aucune ligne de droit, aucun DELETE).
--  public.team_unterweisung_offen_buero() → setof (mitarbeiter_id text, offen integer)
--  · GARDE : le droit schreiben.plan, par la fonction des RPC du bureau (hat_recht('schreiben.plan'), comme
--    ma_status_lesen 20261108208100 et ma_fg_antwort 20261108250100) ; sinon 42501. Jamais anon.
--  · « offen » = la MÊME règle que team_gruppen_meine (20261108260950, colonne 'offen') : une nachricht
--    bestaetigung = true, non retirée (zurueckgezogen is null), d'un autre que le membre, dans une groupe
--    typ = 'unterweisung', dont le membre ACTUEL (team_gruppen_mitglieder, ausgetreten_am is null) n'a aucune
--    ligne dans team_gruppen_bestaetigungen.
--  · Le membre est un profil ; le Mitarbeiter est profiles.mitarbeiter_id (la correspondance existante, celle
--    de ma_fg_antwort / team_anforderung : profil → id Stammdaten). Un membre sans mitarbeiter_id (Dispo,
--    compte sans fiche) n'est pas rendu. Plusieurs profils d'une même fiche : leurs comptes s'additionnent.
--  · Seules les lignes offen > 0 sont rendues.
--  · Rien d'autre ne sort : ni texte, ni nom de groupe, ni qui a confirmé quoi, ni date.
-- INVERSE : supabase/rollback/20261213730800_team_unterweisung_offen_buero_inverse.sql (retire la fonction ;
--  aucune donnée touchée). Banc : src/modules/zwillingRegler/__tests__/unterweisung-offen-buero-1213.test.js.
-- REJOUABLE (create or replace).
-- =============================================================================

create or replace function public.team_unterweisung_offen_buero()
returns table (mitarbeiter_id text, offen integer)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not coalesce(public.hat_recht('schreiben.plan'), false) then
    raise exception 'keine Berechtigung' using errcode = '42501';
  end if;
  return query
    select x.ma, count(*)::integer
      from (
        select btrim(p.mitarbeiter_id) as ma
          from public.team_gruppen g
          join public.team_gruppen_mitglieder m on m.gruppe = g.id and m.ausgetreten_am is null
          join public.profiles p on p.id = m.profil
          join public.team_gruppen_nachrichten n on n.gruppe = g.id
         where g.typ = 'unterweisung'
           and n.bestaetigung
           and n.zurueckgezogen is null
           and n.von is distinct from m.profil
           and nullif(btrim(p.mitarbeiter_id), '') is not null
           and not exists (select 1 from public.team_gruppen_bestaetigungen b
                            where b.nachricht = n.id and b.profil = m.profil)
      ) x
     group by x.ma
     order by x.ma;
end;
$$;
revoke execute on function public.team_unterweisung_offen_buero() from public, anon;
grant execute on function public.team_unterweisung_offen_buero() to authenticated, service_role;
comment on function public.team_unterweisung_offen_buero() is
  'Z1 F5b (20261213730800) : je Mitarbeiter-ID (profiles.mitarbeiter_id) die Zahl offener Lesebestätigungen in Unterweisungs-Gruppen des Team-Chats. Nur schreiben.plan. Kein Text, kein Gruppenname, keine Bestätigungen einzeln.';
