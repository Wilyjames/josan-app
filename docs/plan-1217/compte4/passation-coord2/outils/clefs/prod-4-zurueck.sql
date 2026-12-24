update public.app_config set value = value || '{"verwaltung:ad4_urlaub_anteilig":"an"}'::jsonb where key='read_from' returning value->>'verwaltung:ad4_urlaub_anteilig' as wert
