select p.proname, pg_get_function_identity_arguments(p.oid) args, p.prorettype::regtype rt, p.provolatile v
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.prosecdef and has_function_privilege('authenticated', p.oid,'EXECUTE')
 and p.prorettype <> 'trigger'::regtype
 and p.prosrc !~* '(authorize\(|hat_recht\(|auth\.uid\(\)|eigene_|app_state_lesbar|app_state_schreibbar|ist_dispo|aktuelle_rolle|ist_admin|ist_teilnehmer|_darf|darf_|sonder\.|recht\(|current_user|session_user|42501)'
order by 1;
