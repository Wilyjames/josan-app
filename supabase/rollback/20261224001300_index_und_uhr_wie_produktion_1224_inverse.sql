-- =============================================================================
-- INVERSE de 20261224001300_index_und_uhr_wie_produktion_1224 : les douze index reviennent, la tâche s'en va. NE PAS JOUER EN PRODUCTION.
-- =============================================================================
create index if not exists zuweisungen_schicht_idx on public.zuweisungen (schicht_id);
create index if not exists konversationen_baustelle_idx on public.konversationen (woche_tag, block_index);
create index if not exists plan_bloecke_woche_idx on public.plan_bloecke (woche_id);
create index if not exists schichten_woche_idx on public.schichten (woche_id);
create index if not exists schicht_zeilen_schicht_idx on public.schicht_zeilen (schicht_id);
create index if not exists schicht_bestaetigungen_woche_idx on public.schicht_bestaetigungen (woche_tag, namens_schluessel);
create index if not exists bestaetigung_erinnerungen_woche_idx on public.bestaetigung_erinnerungen (woche_tag, namens_schluessel);
create index if not exists sakra_kanal_lesungen_nachricht_idx on public.sakra_kanal_lesungen (nachricht_id);
create index if not exists lohn_stundensaetze_ma_idx on public.lohn_stundensaetze (mitarbeiter_ref, art);
create index if not exists wochenplan_versand_woche_idx on public.wochenplan_versand (woche_tag);
create index if not exists nachtraege_projekt_idx on public.nachtraege (projekt_id);
create index if not exists baustellen_hinweise_woche_idx on public.baustellen_hinweise (woche_tag);
do $do$
begin
  if to_regprocedure('cron.unschedule(text)') is not null and exists (select 1 from cron.job where jobname = 'zwilling-vertretung-rechte-1223') then
    perform cron.unschedule('zwilling-vertretung-rechte-1223');
  end if;
end
$do$;
