import sys,subprocess,os
W=sys.argv[1]; mid=sys.argv[2]
M={
 "V1":("src/modules/einsatzsteuerung/planSenden.js","if (!(frisch ? frisch(WA_OHNE) : (lesen ? true : frischGelesen(WA_OHNE)))) {","if (false) {"),
 "V2":("src/modules/einsatzsteuerung/planSenden.js","    const ws = waSicht(waState, b);\n","    const ws = waSicht(waState);\n"),
 "V3":("src/modules/einsatzsteuerung/planSenden.js","stammdaten || {}, waSicht(waState || {}, b)));","stammdaten || {}, waSicht(waState || {}, {})));"),
 "V4":("src/lib/bugs947/umbenennen.js","return !m || m === mid; };","return true; };"),
 "V5":("supabase/migrations/20261106150700_lauf4_wa_ohne_umbenennen.sql","        ('state:wa_ohne',        'ohne', 'bestaetigung', 'bestaetigungen_umbenannt'),   -- tour 10 (MJ1)\n",""),
 "V6":("src/lib/backup.js",'"state:eventlog_stand", "state:wa_ohne",','"state:eventlog_stand",'),
 "V7":("src/lib/bugs947/umbenennen.js","    if (mit.length) aus[k] = bleibt.join(\",\");\n",""),
}
f,a,b=M[mid]; p=os.path.join(W,f); s=open(p).read(); assert s.count(a)==1,(mid,s.count(a)); open(p,"w").write(s.replace(a,b))
try:
  r=subprocess.run("TZ=Europe/Berlin timeout 900 npx vitest run src/__tests__/ma-erreichbarkeit/ src/__tests__/interaktion.backup-portee.test.js src/__tests__/w4/ --exclude '**/lot-d4-kosten*' 2>&1 | grep -E 'Tests  '",shell=True,cwd=W,capture_output=True,text=True)
  print(mid,r.stdout.strip())
finally:
  open(p,"w").write(s)
