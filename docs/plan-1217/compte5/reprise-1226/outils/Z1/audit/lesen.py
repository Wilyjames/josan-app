import os,sys,json,re,subprocess
umg,sql=sys.argv[1],sys.stdin.read()
ref=re.search(r"//([a-z0-9]{20})\.",os.environ["VITE_SUPABASE_URL_"+umg])[1]
r=subprocess.run(["curl","-sS","-X","POST",f"https://api.supabase.com/v1/projects/{ref}/database/query","-H","Content-Type: application/json","-H","@-","--data-binary",json.dumps({"query":sql,"read_only":True})],input="Authorization: Bearer "+os.environ["SUPABASE_ACCESS_TOKEN"],capture_output=True,text=True)
print(r.stdout[:9000000],r.stderr[:300])
