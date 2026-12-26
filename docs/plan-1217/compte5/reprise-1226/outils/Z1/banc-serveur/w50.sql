insert into public.notifications (typ, titel, an, quelle_id) select 'probe_l', 'Probe', 'profil:lohn', gen_random_uuid()::text from generate_series(1,50);
