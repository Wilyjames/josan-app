-- A.mig · diagnostic teilrecht pour 432100/432110 · LECTURE SEULE. Staging puis prod, AVANT la pose.
-- 1) empreinte par part de state:dokumente
select 'PART' as d, bereich, left(md5(regel::text), 8) as md5_regel
  from public.app_state_teilrecht where grundschluessel = 'state:dokumente' order by bereich;
-- 2) 432100 : agira-t-elle ? (entscheidungen = {"form":"anhaengen"} → posée ; = cible → déjà ; autre → NOTICE, laissée)
select 'C432100' as d, bereich,
       case when regel #> '{fremd,teile,entscheidungen}' = '{"form":"schalter","schalter":"dokumente:umlauf_natur","ein":{"form":"anhaengen","eigen":["in:art=korrektur_angefordert","in:anfrageArt=feld,kunde,papier"]},"aus":{"form":"anhaengen"}}'::jsonb then 'deja'
            when regel #> '{fremd,teile,entscheidungen}' = '{"form":"anhaengen"}'::jsonb then 'POSEE'
            else 'LAISSEE:' || coalesce(left((regel #> '{fremd,teile,entscheidungen}')::text, 60), 'null') end as verdict
  from public.app_state_teilrecht
 where grundschluessel = 'state:dokumente' and bereich in ('empfang','dokument-senden','dokument_archivieren','qm_freigabe') order by bereich;
-- 3) 432110 : moteur « schalter » présent ? parts dateien / dateien_umlauf égales au modèle ? part ln déjà là ?
select 'C432110_moteur' as d, position('20261111429300 C1' in coalesce(pg_get_functiondef(
         to_regprocedure('public.app_state_ma_pruefen(jsonb, jsonb, jsonb, text, text, jsonb)')), '')) > 0 as ok;
select 'C432110' as d, bereich,
       case when bereich = 'dateien' and regel = jsonb_build_object('form','liste','id','id','neu','immer','kein_weg',true,
                 'weg','in:zustand=Entwurf,zu ergänzen,gesendet,zurück erhalten,abgelehnt||ohne:zustand',
                 'fremd_wenn','in:zustand=Entwurf,zu ergänzen,gesendet,zurück erhalten,abgelehnt||ohne:zustand',
                 'fremd','{"form":"frei"}'::jsonb) then 'POSEE'
            when bereich = 'dateien_umlauf' and regel = jsonb_build_object('form','liste','id','id','kein_neu',true,'kein_weg',true,'fremd',
                 '{"form":"objekt","rest":{"form":"gleich"},"teile":{"umlauf":{"form":"anhaengen"},"entscheidungen":{"form":"anhaengen"},"unterschriften":{"form":"anhaengen"},"verlauf":{"form":"anhaengen"},"ausgabe":{"form":"frei"},"verteilt":{"form":"frei"},"sammelverantwortlicher":{"form":"frei"},"rueckgabe":{"form":"frei"},"rueckmeldung":{"form":"frei"},"geaendertAm":{"form":"frei"}}}'::jsonb) then 'POSEE'
            when regel ->> 'schalter' = 'ln:ordre_entscheid_ln' then 'deja'
            when bereich = 'ln' then 'LN_EXISTE_DEJA'
            else 'LAISSEE' end as verdict
  from public.app_state_teilrecht
 where grundschluessel = 'state:dokumente' and bereich in ('dateien','dateien_umlauf','ln') order by bereich;

