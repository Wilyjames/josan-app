-- 24.12.2026 (MA-3) — LE MITARBEITER REPREND SA PROPRE ANNONCE « MATERIAL NICHT ERHALTEN ».
-- Mesuré au banc (360) : Wily promet « Die Meldung zum Material zurückziehen », le serveur refusait (42501 « nichtErhalten: fremder Eintrag wird
-- nicht verändert ») : la règle de 20261111429310 n'acceptait qu'une annonce NEUVE (nur_neu).
-- Ici : une annonce faite par lui (gemeldetVon = son nom) passe à « zurückgezogen », avec son motif, l'heure et son nom. Tout autre champ reste
-- tel quel, une annonce reprise ne se rouvre pas, aucune ne s'efface, celle d'un autre ne bouge pas.
-- « Le bureau a déjà agi » (l'article a été remis) : l'app le relit et le dit (materialRepository.nichtErhaltenZuruecknehmen, nurOffen).
-- Clé : material.ma_nicht_erhalten, la même (aus : rien, comme avant). Rejouable. Retour : remettre « ein » de 20261111429310.
do $do$
declare
  v_pfad text[] := '{teile,nichtErhalten,ein}';
  v_vorher jsonb := '{"form":"liste","nur_neu":true,"kein_weg":true,"eigen":"name:gemeldetVon||name:person"}';
  v_ein jsonb := '{"form":"liste","kein_weg":true,"neu":"name:gemeldetVon||name:person","eigen":"name:gemeldetVon",
    "eigen_regel":{"form":"objekt","rest":{"form":"gleich"},"teile":{
      "zurueckgezogen":{"form":"wert_in","werte":[true]},"zurueckGrund":{"form":"frei"},"zurueckAm":{"form":"frei"},"zurueckVon":{"form":"frei"}}}}';
  v_regel jsonb;
begin
  if to_regclass('public.app_state_ma_schreibregel') is null then raise notice 'app_state_ma_schreibregel fehlt : nichts'; return; end if;
  select s.regel into v_regel from public.app_state_ma_schreibregel s where s.muster = 'state:material';
  if v_regel #> v_pfad = v_ein then return; end if;
  if v_regel #> v_pfad is distinct from v_vorher then raise notice 'state:material : andere Regel als gemessen (%) : nichts', v_regel #> v_pfad; return; end if;
  update public.app_state_ma_schreibregel set regel = jsonb_set(regel, v_pfad, v_ein) where muster = 'state:material';
end
$do$;
