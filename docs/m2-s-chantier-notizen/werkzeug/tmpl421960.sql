-- =============================================================================
-- M2.s-chantier 11.11.2026 — S-CHANTIER-26 (dat-05, Rest Mitarbeiter :
-- app_state_ma_datei ; Entscheidung M2.chef-serveur 13:12Z). Folgt 20261111421940.
-- =============================================================================
-- BEFUND : app_state_ma_datei (aus app_state_ma_lese_datei, für jede Datei des Mitarbeiters)
--  entschlüsselt state:ln, state:qualis und state:antraege als jsonb, für JEDEN Schlüssel.
--  Banc (pglite, 60 Schlüssel file:) : ~269 ms.
-- WAS (gleiche Urteile, kein Schalter) :
--  · der Auslöser trg_99_app_state_datei_vorkommen deckt nun auch state:ln und state:qualis
--    (und demo:) : drop / create mit derselben Funktion, WHEN um diese Schlüssel erweitert ;
--    die zwei Blobs werden eingelesen.
--  · app_state_ma_datei : derselbe Körper, die drei Entschlüsselungen hinter
--    coalesce(app_state_datei_kommt_vor_wert(quelle, id), true) ; sonst v_j := null (= heute :
--    keine Übereinstimmung). kommt_vor_wert gibt false nur bei gültigem JSON ohne \u / \/ :
--    die heutige Ausnahme (ungültiger Blob → ganzer Block übersprungen) bleibt unverändert.
-- KOSTEN : jedes Schreiben von state:ln / state:qualis baut deren Stückliste neu (Banc misst).
-- c-eventlog ⑤ : Zahl der Auslöser unverändert (derselbe ersetzt).
-- RECHTE : unverändert. SPERRE : kurz (drop/create trigger). REJOUABLE : ja.
-- ROLLBACK : Auslöser mit der WHEN-Liste von 20261111421920 ; app_state_ma_datei aus der
--  Migration davor ; die Zeilen state:ln / state:qualis der Stücktafel sind harmlos.
-- Bank : src/__tests__/m2-s-chantier/datei-ma-datei-vorkommen-pglite.test.js
-- =============================================================================

drop trigger if exists trg_99_app_state_datei_vorkommen on public.app_state;
create trigger trg_99_app_state_datei_vorkommen
  after insert or update on public.app_state
  for each row
  when (new.key in ('state:lohn', 'state:dokumentationen', 'state:antraege', 'state:personalakte',
                    'state:ln', 'state:qualis',
                    'demo:state:lohn', 'demo:state:dokumentationen', 'demo:state:antraege', 'demo:state:personalakte',
                    'demo:state:ln', 'demo:state:qualis'))
  execute function public.app_state_datei_segmente_trg();

select public.app_state_datei_vorkommen_bauen(k)
  from unnest(array['state:ln', 'state:qualis', 'demo:state:ln', 'demo:state:qualis']) k;

@@MADATEI@@
