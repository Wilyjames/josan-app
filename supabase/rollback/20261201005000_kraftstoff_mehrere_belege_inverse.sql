-- =============================================================================
-- INVERSE de 20261201005000_kraftstoff_mehrere_belege.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["kraftstoff:mehrere_belege_1201"] = "an" : éteindre D'ABORD (le client cesse alors
-- de poser des Teilbelege ; ceux déjà posés restent dans state:fuelreq, lisibles, et se clôturent par la Prüfung).
-- Retire le trigger (et son jumeau sur dokumente_wache_probe), ses deux fonctions neuves et les 4 chemins ajoutés à einsatzleitung_ohne (la note reste).
-- Aucune fonction existante n'a été redéfinie (rien à rendre) ; aucune donnée touchée.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'kraftstoff:mehrere_belege_1201' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261201005000 refusé : kraftstoff:mehrere_belege_1201 ist an' using errcode = '55000';
  end if;
end
$inv$;

drop trigger if exists trg_13_fuelreq_beleg_teile on public.app_state;
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();   -- la sonde perd son jumeau avec lui
  end if;
end
$probe$;
drop function if exists public.kraftstoff_beleg_teile_pruefen();
drop function if exists public.kraftstoff_mehrere_belege_an();

update public.app_state_eigen_spec s
   set spec = jsonb_set(s.spec, '{einsatzleitung_ohne,0,pfade}', coalesce((
         select jsonb_agg(p order by n) from jsonb_array_elements(s.spec #> '{einsatzleitung_ohne,0,pfade}') with ordinality x(p, n)
          where p not in ('["belege","*","teile","*","betrag"]'::jsonb, '["belege","*","teile","*","betragGeprueft"]'::jsonb,
                          '["belege","*","teile","*","ocrBetrag"]'::jsonb, '["belege","*","teile","*","ocrTickets","*","betrag"]'::jsonb)), '[]'::jsonb))
 where s.grundschluessel = 'state:fuelreq'
   and jsonb_typeof(s.spec #> '{einsatzleitung_ohne,0,pfade}') = 'array';
