-- =============================================================================
--  n°403, LA PART RESTANTE (K-1355, R07|n403-suite ; décision déléguée par
--  Wilfrid le 02.09.2026 : « choisis ce que tu recommandes »).
--
--  CE QUE K-0166 AVAIT MESURÉ, ET QUI RESTAIT OUVERT : un rôle kraftstoff,
--  avec son propre JWT, ÉCRIVAIT state:verwaltung par REST (POST → 201),
--  alors que son menu ne lui montre aucun écran de ce territoire. n°403 a
--  fermé la LECTURE de la part sensible (state:personalakte). L'ÉCRITURE de
--  state:verwaltung restait ouverte à tout authentifié : les trois policies
--  d'app_state jugeaient l'écriture avec le prédicat de LECTURE
--  (app_state_lesbar), qui rend `true` pour toute clé non-paie, non-personnel.
--
--  POURQUOI ELLE ÉTAIT RESTÉE OUVERTE : fermer au jugé casse un circuit réel.
--  L'inventaire a donc été fait avant, à la source, jamais supposé.
--
--  QUI ÉCRIT state:verwaltung, MESURÉ DANS LE CODE SERVI (02.09) :
--    · les écrans du territoire Verwaltung — dokumente, medizinisch,
--      schulungen, urlaubverw, kosten, psakleidung, plus `stamm` pour
--      l'archivage d'un Mitarbeiter (n°430) : DISPO_ALLOW ne les donne qu'à
--      master, chefin, verwaltung ;
--    · l'écran ANTRÄGE (src/legacy/App.jsx, setStatus l.5273) — approuver ou
--      retirer un congé écrit ici : urlaubVerbuchen, urlaubStornieren,
--      einsatzFreigabeAnfordern. Ses boutons ne portent AUCUNE garde de rôle ;
--      la vue `antr` est ouverte à master, chefin, teamleiter, einsatzleiter,
--      verwaltung, lohn ;
--    · l'écran ABWESENHEITEN — einsatzFreigabeEntscheiden, gardé lui par
--      `darfEntscheiden = ["einsatzleiter","master","chefin"]`.
--  Les autres modules qui touchent ce repository (Lohn, Statistik,
--  Datencenter) n'appellent que `uebersicht()` : ils LISENT, jamais plus.
--
--  LA RÈGLE POSÉE, ET SA LIMITE : on ferme l'écriture à qui n'a aucun de ces
--  écrans, et à personne d'autre. Changer QUI a le droit d'approuver un congé
--  serait une règle de fond — elle appartient à Wilfrid, pas à cette
--  migration. teamleiter et lohn gardent donc l'écriture parce qu'ils peuvent
--  approuver aujourd'hui, pas parce que c'est souhaitable.
--
--  CE QU'ELLE FERME, NOMMÉMENT : kraftstoff, fuhrpark, statistiker,
--  materialwirtschaft, ln_manager, projektmanager, unterkunft,
--  fahrgemeinschaft, mitarbeiter — neuf rôles sur seize, dont celui de la
--  mesure de K-0166.
--
--  CE QU'ELLE NE TOUCHE PAS : la LECTURE de state:verwaltung (le Einsatzplan,
--  la Paie, la vue du Mitarbeiter, le Teamleiter et le GF-Cockpit lisent tous
--  maDokumente pour planifier) ; et l'écriture de toute autre clé, qui garde
--  exactement le prédicat d'aujourd'hui. La serrure de la paie (Q23) reste
--  telle quelle : elle attend une décision de Wilfrid, pas cette migration.
--
--  Idempotente : ON CONFLICT, CREATE OR REPLACE, ALTER POLICY.
-- =============================================================================

-- 1) La permission d'ÉCRIRE le territoire Verwaltung.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'verwaltung.write'),
  ('geschaeftsfuehrung', 'verwaltung.write'),
  ('verwaltung',         'verwaltung.write'),
  ('einsatzleiter',      'verwaltung.write'),
  ('einsatzplaner',      'verwaltung.write'),
  ('teamleiter',         'verwaltung.write'),
  ('lohn',               'verwaltung.write')
on conflict do nothing;

-- 2) Le prédicat d'ÉCRITURE. Il n'existait pas : l'écriture était jugée par le
--    prédicat de lecture. Hors state:verwaltung, il rend EXACTEMENT ce que
--    rendait app_state_lesbar — rien d'autre ne change de comportement.
create or replace function public.app_state_schreibbar(p_key text)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select case when p_key = 'state:verwaltung' then public.authorize('verwaltung.write')
              else public.app_state_lesbar(p_key) end;
$$;
grant execute on function public.app_state_schreibbar(text) to authenticated;

-- 3) Les deux portes d'écriture jugent désormais par le prédicat d'écriture.
--    ALTER POLICY (jamais DROP + CREATE) : la liste des rôles de la policy et
--    son ordre restent ceux d'aujourd'hui, on ne remplace que l'expression.
do $$
begin
  if exists (select 1 from pg_policies
              where schemaname = 'public' and tablename = 'app_state' and policyname = 'app_state_aendern') then
    execute 'alter policy app_state_aendern on public.app_state
               using (public.app_state_schreibbar(key))
               with check (public.app_state_schreibbar(key))';
  end if;
  if exists (select 1 from pg_policies
              where schemaname = 'public' and tablename = 'app_state' and policyname = 'app_state_einfuegen') then
    execute 'alter policy app_state_einfuegen on public.app_state
               with check (public.app_state_schreibbar(key))';
  end if;
end $$;
