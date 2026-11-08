select tgname, tgfoid::regproc, pg_get_triggerdef(t.oid) from pg_trigger t where tgrelid='public.profiles'::regclass and not tgisinternal;
