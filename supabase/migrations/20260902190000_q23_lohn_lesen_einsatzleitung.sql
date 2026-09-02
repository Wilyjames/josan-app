-- =============================================================================
--  Q23 — LA SERRURE DE LA PAIE FERMAIT AUSSI LA PORTE DE CELUI QUI NE FAIT QUE
--  SUIVRE. Décision de Wilfrid, 02.09.2026 : « l'Einsatzleitung garde le suivi,
--  en lecture ».
--
--  CE QUI L'A FAIT NAÎTRE : le n°370 avait sorti les taux horaires de
--  `app:stammdaten`, que nulle serrure ne couvrait, pour `state:lohnsaetze`,
--  que la serrure du 13.08 couvre. Les n°388 et n°389 l'ont rendue étanche.
--  Depuis, seul un rôle portant `lohn.select` lit les clés de paie, et la
--  migration du 13.08 en nomme trois : lohn, geschaeftsfuehrung, administrator.
--  `einsatzleiter` n'y est pas — alors que DISPO_ALLOW lui donne `lohnauto` et
--  que le Bloc 15 (mission 48) du Wortlaut dit mot pour mot : « Le suivi doit
--  être accessible au : Lohnmanager ; Einsatzleiter ; Geschäftsführer ; Admin. »
--  Le code de l'écran le sait déjà (`nurSuivi = drole === "einsatzleiter"`,
--  LohnBereich.jsx l.1156) : il ne lui montre que le suivi Büro/Baustelle, sans
--  saisie ni validation. La base, elle, lui fermait la porte.
--
--  CE QUE CETTE MIGRATION FAIT, ET LA DIFFICULTÉ QU'ELLE RÉSOUT : donner
--  `lohn.select` à l'Einsatzleitung ne suffisait pas — cela lui aurait donné
--  l'ÉCRITURE en même temps. Jusqu'à hier une seule permission gouvernait les
--  deux : `app_state_lesbar` jugeait la lecture ET, faute de mieux, l'écriture.
--  Depuis la part restante du n°403, l'écriture a son propre prédicat
--  (`app_state_schreibbar`). On s'en sert ici pour la première fois comme d'une
--  vraie charnière : la paie gagne `lohn.write`, distincte de `lohn.select`.
--
--  RÉSULTAT, EN UNE PHRASE : l'Einsatzleitung LIT la paie et ne l'écrit pas.
--  Les trois rôles qui l'écrivaient hier l'écrivent encore, aucun autre.
--
--  CE QU'ELLE NE FAIT PAS : elle ne découpe pas les clés de paie en deux
--  étages (le « suivi » d'un côté, les salaires de l'autre). Wilfrid a tranché
--  que l'Einsatzleitung garde le suivi, et le suivi montre des euros —
--  Verdienst, Lohnkosten. Lui donner la lecture, c'est lui donner ces
--  montants ; c'est le sens de sa décision, pas un effet de bord.
--
--  `einsatzplaner` n'est PAS servi ici : aucun profil ne le porte en
--  production (mesuré le 02.09), et le Bloc 15 nomme l'Einsatzleiter.
--
--  Idempotente : ON CONFLICT, CREATE OR REPLACE.
-- =============================================================================

-- 1) L'Einsatzleitung entre dans la serrure — en LECTURE.
insert into public.role_permissions (rolle, permission) values
  ('einsatzleiter', 'lohn.select')
on conflict do nothing;

-- 2) L'ÉCRITURE de la paie devient une permission à elle : exactement les trois
--    rôles qui l'écrivaient hier, quand lire et écrire ne faisaient qu'un.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'lohn.write'),
  ('geschaeftsfuehrung', 'lohn.write'),
  ('lohn',               'lohn.write')
on conflict do nothing;

-- 3) Le prédicat d'écriture apprend la paie. Hors state:verwaltung et hors
--    clés de paie, il rend toujours EXACTEMENT ce que rend la lecture.
create or replace function public.app_state_schreibbar(p_key text)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select case when p_key = 'state:verwaltung'         then public.authorize('verwaltung.write')
              when public.app_state_ist_lohn(p_key)   then public.authorize('lohn.write')
              else public.app_state_lesbar(p_key) end;
$$;
grant execute on function public.app_state_schreibbar(text) to authenticated;
