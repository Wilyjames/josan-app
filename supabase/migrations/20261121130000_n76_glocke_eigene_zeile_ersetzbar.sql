-- =============================================================================
-- n°76 · NUIT 21.11.2026 (M8.projektierung, lot m8/nuit-glocke-eigene-zeile-1121) — E1 ② : LA LIGNE QUE LE
-- DESTINATAIRE S'EST ÉMISE À LUI-MÊME NE BLOQUE PLUS L'AVIS D'UN AUTRE.
-- NUMÉRO PROVISOIRE : à confirmer par M6 avant la pose. ÉCRITE ET JOUÉE AU PGLITE SEULEMENT ; JAMAIS POSÉE ICI.
-- =============================================================================
-- CONSTAT (M8.material, banc travail/M8/NUIT-1121/material/bancs-rouges/, rejoué ROUGE 1/1 par Projektierung) :
--  « Material übernommen » a UN id par (position × personne). Quand le Mitarbeiter prend LUI-MÊME une position par
--  QR, la cloche part de SON compte vers lui-même : la ligne lui appartient (absender_id = empfaenger_id). Une
--  sortie du Lager vers lui sur la même position réémet le même id depuis un AUTRE compte, et glocke_senden
--  (20261107170000, QCM E1 ② « pas d'écrasement entre expéditeurs ») la laisse : la cloche du Lager n'arrive
--  jamais. LATENT en prod (0 cas, mesure hqn0 B).
--
-- CE QUE CE FICHIER POSE : une GREFFE de glocke_senden(jsonb) (pg_get_functiondef + replace, motif exact une fois,
--  comme AUS-06 20261111429500) : dans la garde E1 ②, une condition de plus —
--    la ligne appartient à son DESTINATAIRE (v_besitzer = v_emp) ET la clé est « an » → elle se laisse remplacer.
--  Tout le reste d'E1 ② est intact : une ligne émise par un AUTRE que le destinataire reste protégée, clé allumée
--  comme éteinte (banc inverse).
--
-- INTERRUPTEUR : app_config.read_from["glocke:eigene_zeile_ersetzbar_1121"] = "an" (la seule valeur qui allume).
--  AUS (absente, "", "aus", "ein", true, "AN") = E1 ② mot pour mot comme aujourd'hui.
--  Fiche : docs/schalter/glocke-eigene-zeile-ersetzbar-1121.md
-- Banc : src/__tests__/m8-nuit-1121/glocke-eigene-zeile-pglite.test.js (rouge sans la greffe, témoins, inverse).
-- ROLLBACK : la clé retirée suffit (update public.app_config set value = value - 'glocke:eigene_zeile_ersetzbar_1121'
--  where key = 'read_from') ; corps complet : create or replace … avec replace(pg_get_functiondef, <v_neu>, <v_alt>).
-- =============================================================================
do $do$
declare
  v_def  text := (select pg_get_functiondef(to_regprocedure('public.glocke_senden(jsonb)')));
  v_alt  text := 'if v_besitzer is not null and v_besitzer <> v_uid';
  v_neu  text := 'if v_besitzer is not null and v_besitzer <> v_uid /* 20261121130000 n76 */'
              || ' and not (v_besitzer = v_emp and coalesce((select c.value ->> ''glocke:eigene_zeile_ersetzbar_1121'' = ''an'''
              || ' from public.app_config c where c.key = ''read_from''), false))';
  v_n    int;
begin
  if v_def is null then
    raise notice 'n76 : glocke_senden fehlt in dieser Welt, unveraendert';
    return;
  end if;
  if position('/* 20261121130000 n76 */' in v_def) > 0 then return; end if;   -- rejouable
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n = 0 then
    raise notice 'n76 : glocke_senden unveraendert (diese Welt traegt nicht die Fassung E1 20261031123600)';
    return;
  end if;
  if v_n <> 1 then
    raise exception 'n76 : motif de glocke_senden trouvé % fois (attendu 1)', v_n;
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
revoke execute on function public.glocke_senden(jsonb) from public, anon;
grant execute on function public.glocke_senden(jsonb) to authenticated, service_role;
