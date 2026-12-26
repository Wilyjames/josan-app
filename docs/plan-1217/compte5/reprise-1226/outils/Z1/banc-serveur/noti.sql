set session_replication_role=replica;
insert into notifications (empfaenger_id, typ, prioritaet, titel, text, created_at, gelesen_am, zurueckgezogen_am, deadline, quelle_id, daten)
select (select array_agg(id) from profiles)[1+g%15], (array['lohn_klaerung','plan_neu','tankbeleg_fehlt','fz_tuev','abwesenheit','dokument_ablauf','zwilling_fakt','ma_meldung','ln_offen','schicht_warnung','krankmeldung','chat_nachricht'])[1+(g*7)%12],
 (array['info','wichtig','kritisch'])[1+g%3]::notification_prioritaet, 'Titel '||g, repeat('Text ',30), now()-(g%90)*interval '1 day', case when g%3=0 then now()-(g%80)*interval '1 day' end, case when g%2=0 then now()-(g%80)*interval '1 day' end, case when g%5=0 then now() end, 'q'||g, jsonb_build_object('a',repeat('x',200),'g',g) from generate_series(1,20000) g;
vacuum analyze notifications;
