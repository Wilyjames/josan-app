import sys
M={
"R1_3947_catch_muet":("src/legacy/App.jsx",'.catch(()=>sagen(tt("nicht gesendet"),"err"));}}>{tt("Prüfen & senden")}','.catch(()=>{});}}>{tt("Prüfen & senden")}'),
"R2_3947_import_dynamique":("src/legacy/App.jsx",'{const m=ausstandDatei;m.pruefenUndSenden(x.key).then(','{import("../lib/ausstandDatei.js").then(m=>m.pruefenUndSenden(x.key)).then('),
"R3_anmelden_sans_annonce":("src/__tests__/w4/_pglite-rest.js",'for (const cb of G.authHoerer) cb("SIGNED_IN", id ? { user: { id } } : null);',''),
"R4_3947_sans_err":("src/legacy/App.jsx",'sagen(r.meldung,r.ok?undefined:"err");','sagen(r.meldung);'),
}
if sys.argv[1]=="list": print(" ".join(M)); sys.exit()
f,a,b=M[sys.argv[1]]; s=open(f,encoding="utf8").read(); assert s.count(a)==1,(sys.argv[1],s.count(a)); open(f,"w",encoding="utf8").write(s.replace(a,b))
