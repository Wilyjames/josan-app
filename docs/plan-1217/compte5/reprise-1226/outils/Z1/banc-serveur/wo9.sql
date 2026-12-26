select id from profiles where drole='chefin' limit 1 \gset
select set_config('request.jwt.claims',json_build_object('sub',:'id','role','authenticated')::text,false) \g /dev/null
set role authenticated;
\timing on
select octet_length(oeffnung_buendel_lesen('[{"f":"wochen","von":"2026-04-27","bis":"2028-02-18"}]')::text);
select octet_length(oeffnung_buendel_lesen('[{"f":"wochen","von":"2026-04-27","bis":"2028-02-18"}]')::text);
select octet_length(oeffnung_buendel_lesen('[{"f":"wochen","gleich_ohne":true,"von":"2026-04-27","bis":"2028-02-18"}]')::text);
select octet_length(oeffnung_buendel_lesen('[{"f":"wochen","gleich_ohne":true,"von":"2026-04-27","bis":"2028-02-18"}]')::text);
select octet_length(oeffnung_buendel_lesen('[{"f":"wochen","gleich_ohne":true,"von":"2026-04-27","bis":"2028-02-18"}]')::text);
