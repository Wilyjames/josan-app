const F={zeit:[(d)=>d[0],"kasten-uhrzeit"],treff:[(d)=>d[8],"kasten-treffpunkt"],an:[(d)=>d[9],"kasten-ansprechpartner"]};
G.F=F; G.server=async(f)=>F[f][0](G.BH(await G.tab()).d[3]); G.kvw=async(f)=>F[f][0](G.BH(await G.woche()).d[3]);
G.feld=(s,f)=>s.page.locator(`[data-anker="${F[f][1]}"] input, input[data-anker="${F[f][1]}"]`).filter({visible:true}).first();
G.lies=(s,f)=>G.feld(s,f).inputValue({timeout:1500}).catch(()=>"(Feld weg)");
G.tippe=async(s,f,t)=>{const e=G.feld(s,f);await e.evaluate(x=>x.scrollIntoView({block:"center"}));await s.page.waitForTimeout(250);await e.click();await s.page.keyboard.press("Control+A");await s.page.keyboard.type(t,{delay:15});await s.page.keyboard.press("Tab");};
/** wartet, bis alle Bedingungen gelten : [name, async()=>wert, ziel] ; rend le temps de chacune (ms) ou la valeur vue à la fin */
G.warte=async(bed,ms=60000)=>{const t=Date.now(),aus={};while(Date.now()-t<ms){for(const [n,f,z] of bed){if(aus[n])continue;const w=await f().catch(e=>"?"+e.message.slice(0,60));if(w===z)aus[n]=(Date.now()-t)+" ms";}if(bed.every(([n])=>aus[n]))break;await new Promise(r=>setTimeout(r,120));}for(const [n,f] of bed)if(!aus[n])aus[n]="NICHT nach "+ms/1000+" s, zuletzt: "+await f().catch(()=>"?");return aus;};
G.stand=async()=>{const o={};for(const f of ["zeit","treff","an"])o[f]=[await G.lies(a,f),await G.lies(b,f),await G.server(f),await G.kvw(f)].join(" | ");return o;};
G.meldung=(s)=>s.page.evaluate(()=>[...document.querySelectorAll('[role=status],[role=alert],[class*=toast],[class*=offline],[class*=banner]')].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.innerText.replace(/\s+/g," ").trim().slice(0,460)).filter(Boolean));
G.offline=(s)=>s.page.evaluate(()=>(document.body.innerText.match(/[^\n]*(offline|Offline|keine Verbindung|Keine Verbindung|kein Netz|Kein Netz|nicht gespeichert|Nicht gespeichert|wird gespeichert|Gespeichert|Verbindung)[^\n]*/g)||[]).slice(0,8).map(x=>x.slice(0,160)));
log("Stand (A|B|Tabellen|KV)",await G.stand());
