-- =============================================================================
-- W4 · RECHTE-EINHEIT (27.10.2026) — LA BAUSTELLENKONTROLLE A SON DOMAINE.
-- =============================================================================
-- Inhaber (via coordination, 27.10.2026) : « QM behält Baustellenkontrollen,
-- QM bekommt NICHT durchfuehrung ». Mesuré : `schreiben.akte` est tenu par les
-- 15 profils — y rattacher la porte l'aurait ouverte à tous. Donc un domaine
-- propre `baustellenkontrolle` = les porteurs d'aujourd'hui de durchfuehrung
-- (administrator, GF, einsatzleiter, teamleiter, lohn) + qualitaetsmanagement.
-- Code : kontrolleRepository (src/modules/durchfuehrung/kontrolle.js) garde
-- torWache("baustellenkontrolle") ; roles.js SCHREIB_BEREICHE le déclare.
-- Serveur : state:elkontrolle passe de durchfuehrung à baustellenkontrolle.
-- Idempotente (la saat de 030000 porte déjà le droit quand elle est rejouée).
-- ROLLBACK :
--   delete from public.app_state_schreibmatrix where grundschluessel = 'state:elkontrolle';
--   insert into public.app_state_schreibmatrix values ('state:elkontrolle', 'durchfuehrung');
--   delete from public.app_state_bereich_standard where bereich = 'baustellenkontrolle';
--   delete from public.role_permissions where permission = 'schreiben.baustellenkontrolle';
--   delete from public.rechte_katalog where recht = 'schreiben.baustellenkontrolle';
-- =============================================================================

insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
  ('schreiben.baustellenkontrolle', 'schreiben', 'Allgemein', 'Baustellenkontrolle', 'Darf im Bereich „Baustellenkontrolle“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'einsatzleiter', 'teamleiter', 'lohn', 'qm']::text[], array['master', 'chefin']::text[])
on conflict (recht) do nothing;

insert into public.role_permissions (rolle, permission) values
  ('administrator',          'schreiben.baustellenkontrolle'),
  ('geschaeftsfuehrung',     'schreiben.baustellenkontrolle'),
  ('einsatzleiter',          'schreiben.baustellenkontrolle'),
  ('teamleiter',             'schreiben.baustellenkontrolle'),
  ('lohn',                   'schreiben.baustellenkontrolle'),
  ('qualitaetsmanagement',   'schreiben.baustellenkontrolle')
on conflict do nothing;

insert into public.app_state_bereich_standard (bereich, drole) values
  ('baustellenkontrolle', 'master'),
  ('baustellenkontrolle', 'chefin'),
  ('baustellenkontrolle', 'einsatzleiter'),
  ('baustellenkontrolle', 'teamleiter'),
  ('baustellenkontrolle', 'lohn'),
  ('baustellenkontrolle', 'qm')
on conflict do nothing;

delete from public.app_state_schreibmatrix
 where grundschluessel = 'state:elkontrolle' and bereich = 'durchfuehrung';
insert into public.app_state_schreibmatrix (grundschluessel, bereich)
values ('state:elkontrolle', 'baustellenkontrolle')
on conflict do nothing;
