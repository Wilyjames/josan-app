import sys,json
S="__S__/"
name,drole,breite,liste=sys.argv[1:5]   # drole: fahrer | teamleiter
saetze=[z.split("|")[-1] for z in open(liste).read().split("\n") if z.strip()]
src=open(S+("pbma.out.js" if drole=="fahrer" else "pbtl.out.js")).read().split("\n",1)[1]
wer={"breite":int(breite),"hoehe":844 if int(breite)<800 else 900}
wer["wer" if drole=="fahrer" else "drole"]=drole
bild=json.loads(sys.argv[5]) if len(sys.argv)>5 else []
open(S+name+".js","w").write("const WER=%s,BUERO=%s,OUT=%s,BILD=%s,SATZ=%s;\n"%(json.dumps(wer),"false" if drole=="fahrer" else "true",json.dumps(name),json.dumps(bild),json.dumps(saetze,ensure_ascii=False))+src)

# Abdruck der Basis : jede Tabelle, Zeilenzahl und Prüfsumme
ABDR = "const abdr=async()=>{const t=await h.sql(\"select table_name n from information_schema.tables where table_schema='public' and table_type='BASE TABLE'\",[]);const o={};for(const {n} of t){try{if(n==='app_state'){for(const r of await h.sql('select key k,md5(value::text) m from public.app_state',[]))o['kv:'+r.k]=r.m;}else{const r=(await h.sql('select count(*)::int c,md5(coalesce(string_agg(x::text,chr(10) order by x::text),chr(32))) m from public.\"'+n+'\" x',[]))[0];o[n]=r.c+':'+r.m.slice(0,6);}}catch(e){}}return o;};const unter=(a,b)=>Object.keys({...a,...b}).filter(k=>a[k]!==b[k]).map(k=>k+' '+String(a[k]||'-').slice(0,9)+'→'+String(b[k]||'-').slice(0,9)).join(' ; ').slice(0,700);\n"
p=S+name+".js"; x=open(p).read(); i=x.index("\n")+1; x=x[:i]+ABDR+x[i:]
x=x.replace("await j.click();","const A0=await abdr();await j.click();",1).replace('const r=await knopf(','const A1=await abdr();fs.appendFileSync(aus,"   BASIS "+unter(A0,A1)+"\\n");const r=await knopf(',1)
x=x.replace('"   ZURÜCK "+f.slice(-260)+"\\n"','"   ZURÜCK "+f.slice(-260)+"\\n   BASIS2 "+unter(A1,await abdr())+"\\n"',1)
open(p,"w").write(x)
