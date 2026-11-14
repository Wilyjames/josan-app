# renum.sh SRC_COMMIT OLDFILE NEWNUM ITEM  — copie renumérotée (en-tête seul ajouté), manifeste rekeyé, bancs suivent
set -e
S=/tmp/claude-0/-home-user-josan-app/90b1b747-d1be-53e5-b2f7-7416336a0dfa/scratchpad
C=$1; OLD=$2; NEW=$3; ITEM=$4
OV=${OLD%%_*}; REST=${OLD#*_}; NF=supabase/migrations/${NEW}_${REST}
H=$(git show $C:supabase/migrations/$OLD | md5sum | cut -c1-8)
{ printf '%s\n' "-- ${NEW} · ${ITEM} · RENUMÉROTÉE par A.mig (14.11.2026, train 41, décision M4) : ex-${OV} (source @${C}, corps md5 ${H})." "-- Corps TEL QUEL ci-dessous, seul cet en-tête est ajouté. Le numéro ancien n'a jamais été posé."; git show $C:supabase/migrations/$OLD; } > $NF
python3 - "$C" "$OV" "$NEW" <<'PY'
import json,subprocess,sys
c,ov,nv=sys.argv[1:4]; p='supabase/baseline/manifest-abweichungen.json'
src=json.loads(subprocess.check_output(['git','show',f'{c}:{p}']))
d=json.load(open(p))
for sec in ('ausstehend',):
  if ov in src.get(sec,{}): d[sec][nv]=src[sec][ov]; print('manifeste',nv,len(src[sec][ov]))
open(p,'w').write(json.dumps(d,ensure_ascii=False,indent=2)+"\n")
PY
echo "$NF $H"
