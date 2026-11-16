-- =============================================================================
-- W4 · RECHTE-EINHEIT (27.10.2026) — « ALLE AUFGABEN » A SON DROIT DE LECTURE.
-- =============================================================================
-- Befund Rollen-Prüfung A7 (coordination, 27.10.2026) : « qm sieht Menü
-- todosall ohne Leserecht todos.uebersicht → Leserecht im Katalog anlegen und
-- für qm (und alle mit Menü) säen ». Mesuré : `todos.uebersicht` n'est PAS un
-- droit de lecture — il ouvre aussi UPDATE sur toutes les tâches et l'écriture
-- de leurs cinq tables filles (20260718400000:930-944, 20260912220000:1367).
-- Le donner à QM contredirait l'Inhaber (« QM schreibt NUR QM-Bereiche »).
-- Donc un droit de LECTURE pur, `todos.alle_lesen` : les policies SELECT de
-- todos et des tables filles l'acceptent en plus ; aucune écriture ne bouge.
-- Le couplage menu → droit (rechteModulKarte todosall, ansicht_rechte) le
-- sème déjà sur chaque porteur de ansicht.todosall (030200) ; ici, idempotent,
-- la même chose pour une base où 030200 a déjà tourné.
-- Forme A03 (20261026200600) : le rôle du propriétaire se compare à l'UNION
-- des rôles du compte (aktuelle_rollen), jamais à jwt_rolle() seul.
-- ROLLBACK : retirer « or authorize('todos.alle_lesen') » des cinq+une policies ; delete from public.role_permissions where permission = 'todos.alle_lesen';
-- =============================================================================

insert into public.ansicht_rechte (ansicht, permission) values ('todosall', 'todos.alle_lesen')
on conflict do nothing;
insert into public.role_permissions (rolle, permission)
select rp.rolle, 'todos.alle_lesen'
  from public.role_permissions rp
 where rp.permission = 'ansicht.todosall'
on conflict do nothing;

drop policy if exists todos_select on public.todos;
create policy todos_select on public.todos
  for select to authenticated
  using (
    besitzer_id = (select auth.uid())
    or besitzer_rolle::text = any ((select public.aktuelle_rollen())::text[])   -- A03 : union des rôles
    or (select public.authorize('todos.uebersicht'))
    or (select public.authorize('todos.alle_lesen'))
  );

do $$
declare t text;
begin
  foreach t in array array['todo_unteraufgaben', 'todo_mitwirkende', 'todo_dateien',
                           'todo_nachrichten', 'todo_status_verlauf'] loop
    execute format('drop policy if exists %I on public.%I', t || '_select', t);
    execute format(
      'create policy %I on public.%I for select to authenticated using (exists ('
      '  select 1 from public.todos t where t.id = %I.todo_id and ('
      '    t.besitzer_id = (select auth.uid())'
      '    or t.besitzer_rolle::text = any ((select public.aktuelle_rollen())::text[])'
      '    or (select public.authorize(''todos.uebersicht''))'
      '    or (select public.authorize(''todos.alle_lesen'')))))',
      t || '_select', t, t);
  end loop;
end $$;
