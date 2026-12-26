select id from profiles where drole='chefin' limit 1 \gset
select set_config('request.jwt.claims',json_build_object('sub',:'id','role','authenticated')::text,false) \g /dev/null
\timing on
select md5(n3_traeger_ohne_recht()::text); select md5(n3_traeger_ohne_recht()::text); select md5((zwilling_katalog_stand()-'gelesen_am')::text); select md5((zwilling_katalog_stand()-'gelesen_am')::text);
