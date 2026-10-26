select round(total_exec_time::numeric/1000,1)::text t, encode(convert_to(regexp_replace(query,'\s+',' ','g'),'UTF8'),'base64') q64
from extensions.pg_stat_statements where userid='authenticated'::regrole order by total_exec_time desc limit 6;
