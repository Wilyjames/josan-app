S=/tmp/claude-0/s/982755148180/scratchpad; P=$1; A=$2; N=$3; R=${4:-10}
for i in $(seq $R); do
 bash $S/prod/sql.sh $P "select public.kv_dateien_lauf_starten('$A','https://$P.supabase.co/functions/v1/dateien-auslagern',$N)" | cut -c1-300
 for j in $(seq 20); do sleep 3; o=$(bash $S/prod/sql.sh $P "select aktion, ergebnis from public.kv_dateien_lauf order by erstellt_am desc limit 1"); echo "$o" | grep -q '"ergebnis":null' || break; done
 echo "$o" | sed -E 's/(file|foto):[^",}]*/<datei>/g' | cut -c1-500
 echo "$o" | grep -Eq '"dateien": ?0' && break
done
