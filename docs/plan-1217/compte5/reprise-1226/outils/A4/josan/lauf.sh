# profil fichier breite port
S=/tmp/claude-0/s/783197278975/scratchpad; cd $S/jo; python3 - $1 $2 $3 > l-$1-$3.js <<'P'
import json,sys
q=[x.strip() for x in open(sys.argv[2]) if x.strip()]
print('const s=await neu("%s-%s"+Date.now(),"%s",%s),p=s.page; await s.geh("/assistent"); await warte(2500); const QQ=%s;'%(sys.argv[1],sys.argv[3],sys.argv[1],sys.argv[3],json.dumps(q,ensure_ascii=False)))
print('''for(const q of QQ){ try{ const f=p.locator('[data-anker="assistent.eingabe"]').filter({visible:true}).first(); const ist=await f.evaluate(x=>/INPUT|TEXTAREA/.test(x.tagName)); const e=ist?f:f.locator("input,textarea").first(); await e.fill(q); await e.press("Enter"); let a="",r=0; for(let i=0;i<20&&r<3;i++){ await warte(300); const b=await p.evaluate((q)=>{const x=document.querySelector("main").innerText; const k=x.lastIndexOf(q); return k<0?"(Frage nicht im Verlauf)":x.slice(k+q.length);},q); if(b===a&&!/Ich lese/.test(b)) r++; else r=0; a=b; } log(">> "+q+"\\n   "+a.replace(/\\s+/g," ").replace(/^ ?(J Josan )?(\\d\\d:\\d\\d )?/,"").slice(0,470)); }catch(e){ log(">> "+q+" FEHLER "+e.message.slice(0,120)); } }''')
P
bash $S/rec/sag.sh $4 280 < l-$1-$3.js > a-$1-$3.txt
