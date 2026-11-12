\set ON_ERROR_STOP 0
begin;
update app_config set value = value || '{"lohn.monatsabschluss_garde":"ein"}' where key='read_from';
select set_config('request.jwt.claims','{"role":"authenticated","sub":"00000000-0000-0000-0000-000000000001"}',true);
savepoint a;
select 'fermer', monatsabschluss_oeffnen_pruefen('UPDATE','state:monatsabschluss','{"2026-10":{"status":"offen"}}','state:monatsabschluss','{"2026-10":{"status":"geschlossen","geschlossenVon":"x","verlauf":[{"a":1}]}}');
select 'trace', count(*) from event_log where typ like 'monatsabschluss.%';
savepoint b;
select 'rouvrir sans motif', monatsabschluss_oeffnen_pruefen('UPDATE','state:monatsabschluss','{"2026-10":{"status":"geschlossen","verlauf":[{"a":1}]}}','state:monatsabschluss','{"2026-10":{"status":"offen","verlauf":[{"a":1}]}}');
rollback to b;
select 'rouvrir avec motif', monatsabschluss_oeffnen_pruefen('UPDATE','state:monatsabschluss','{"2026-10":{"status":"geschlossen","verlauf":[{"a":1}]}}','state:monatsabschluss','{"2026-10":{"status":"offen","wiedergeoeffnetGrund":"g","verlauf":[{"a":1},{"a":2}]}}');
savepoint c;
select 'delete', monatsabschluss_oeffnen_pruefen('DELETE','state:monatsabschluss','{}',null,null);
rollback to c;
select 'trace', count(*) from event_log where typ like 'monatsabschluss.%';
update app_config set value = value - 'lohn.monatsabschluss_garde' where key='read_from';
select 'AUS delete', monatsabschluss_oeffnen_pruefen('DELETE','state:monatsabschluss','{}',null,null);
rollback;
