-- INVERSE de 20261224006100_zwilling_nachpruefung_1224 : la tâche, les fonctions, les deux déclencheurs et la petite table partent. Rien d'effacé dans les faits, rien de rouvert.
-- Pour rouvrir à la main ce que le serveur a fermé (à décider par COORD, pas joué ici) :
--   update public.zwilling_fakten set offen = true, geschlossen_am = null, ende = null, daten = daten - 'abschluss' where not offen and daten ->> 'abschluss' = 'Vom Server nachgeprüft';
do $job$
begin
  if to_regclass('cron.job') is not null and to_regprocedure('cron.unschedule(text)') is not null
     and exists (select 1 from cron.job where jobname = 'zwilling-nachpruefung') then
    perform cron.unschedule('zwilling-nachpruefung');
  end if;
end
$job$;
drop trigger if exists zwilling_regel_zeuge_neu_trg on public.zwilling_melde_puls;
drop trigger if exists zwilling_regel_zeuge_alt_trg on public.zwilling_melde_puls;
drop function if exists public.zwilling_nachpruefung(timestamptz);
drop function if exists public.zwilling_nachpruefung_faelle(timestamptz);
drop function if exists public.zwilling_abwesenheit_wahr();
drop function if exists public.zwilling_traeger_wahr();
drop function if exists public.zwilling_regel_zeuge_merken();
drop function if exists public.zwilling_nachpruefung_an();
drop table if exists public.zwilling_regel_zeuge;
do $kl$   -- une sauvegarde de nuit cite peut-être déjà la ligne : elle reste alors, sans effet
begin
  if to_regclass('public.tabellen_klassen') is not null then delete from public.tabellen_klassen where tabelle in ('zwilling_regel_zeuge'); end if;
exception when foreign_key_violation then raise notice 'tabellen_klassen : eine Sicherung nennt die Zeile noch, sie bleibt';
end
$kl$;
