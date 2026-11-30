-- INVERSE de 20261130161100 — audit L6 vague 2. Jamais joué d'office. Les navigateurs reprennent les deux
-- familles au prochain lecture de l'horloge (5 min au plus). Aucune cloche supprimée.
update public.waechter_uhr set uebernommen = '{}'::text[] where id = 1;
