select 'fenster' was, left(public.zwilling_fenster_lauf(now())::text, 260) erg
union all select 'stau', left(public.zwilling_stau_ticken(now())::text, 260)
union all select 'abgleich', left(public.abwesenheit_abgleich_ticken(now())::text, 260)
union all select 'vertretung', left(public.zwilling_vertretung_ticken(now())::text, 260)
