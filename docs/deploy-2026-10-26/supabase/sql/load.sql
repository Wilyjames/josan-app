select round(total_exec_time::numeric/1000,1) total_s, calls, round(mean_exec_time::numeric,2) mean_ms, round((100*total_exec_time/sum(total_exec_time) over ())::numeric,1) pct, pg_get_userbyid(userid)::text usr, queryid::text qid, encode(convert_to(left(query,120),'UTF8'),'base64') q64
from extensions.pg_stat_statements order by total_exec_time desc limit 12;
