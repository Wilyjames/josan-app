const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); let rot=0;
 for (const w of [360]) for (const th of ["light"]) { const ctx=await b.newContext({viewport:{width:w,height:w<400?740:915},hasTouch:true,colorScheme:th}); const p=await ctx.newPage();
 await p.goto('http://localhost:5311/?demo=ma&mid=dorian-hellmann',{waitUntil:'networkidle',timeout:90000}); await p.waitForTimeout(2000);
 await p.locator('.tabbar button[data-anker="ma-tab-chat"]').tap(); await p.waitForTimeout(1200);
 const neu=await p.locator('[data-anker="team.gruppen.neu"]').count();
 await p.locator('[data-anker="team.ma.sakra-kanal"]').tap(); await p.waitForTimeout(1500);
 const m=await p.evaluate(()=>{ const b=document.querySelector('.mtk-fenster .kanal-head .linkbtn'); const r=b.getBoundingClientRect(); const x=r.left+r.width/2,y=r.top+r.height/2; const e=document.elementFromPoint(x,y); return {x,y,h:Math.round(r.height),hit:b.contains(e)||e===b, quer:document.documentElement.scrollWidth>innerWidth, txt:b.textContent.trim()}; });
 let ouvert=false; if(m.y>0&&m.y<(w<400?740:915)){ await p.touchscreen.tap(m.x,m.y); await p.waitForTimeout(700); ouvert=await p.evaluate(()=>/ausblenden/i.test(document.querySelector('.mtk-fenster .kanal-head .linkbtn').textContent)); }
 // Senden atteignable
 const sd=await p.evaluate(()=>{ const s=[...document.querySelectorAll('.mtk-fenster button')].find(e=>/Senden/.test(e.textContent)); if(!s) return 'absent'; s.scrollIntoView({block:'center'}); const r=s.getBoundingClientRect(); const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return (s.contains(e)?'ok':'gedeckt')+' h='+Math.round(r.height); });
 const ok=m.hit&&ouvert&&!m.quer&&neu===0&&/^ok/.test(sd); if(!ok) rot++;
 console.log(w,th,JSON.stringify({kopfTreffer:m.hit,h:m.h,tapOeffnet:ouvert,quer:m.quer,neueGruppe:neu,senden:sd}), ok?'OK':'ROT');
 if(th==='light'&&w===360) await p.screenshot({path:process.argv[2]+'/k5-sakra-apres-360.png'}); await ctx.close(); }
 console.log('ROT',rot); await b.close(); process.exit(rot?1:0); })();
