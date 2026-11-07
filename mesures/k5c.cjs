const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); 
 for (const w of [360,412]) { const ctx=await b.newContext({viewport:{width:w,height:844},hasTouch:true,deviceScaleFactor:2}); const p=await ctx.newPage();
 await p.goto('http://localhost:5311/?demo=ma&mid=dorian-hellmann',{waitUntil:'networkidle',timeout:90000}); await p.waitForTimeout(2000);
 await p.locator('.tabbar button[data-anker="ma-tab-chat"]').tap(); await p.waitForTimeout(1200);
 await p.locator('[data-anker="team.ma.sakra-kanal"]').tap(); await p.waitForTimeout(1000);
 const kh=await p.evaluate(()=>{ const k=document.querySelector('.mtk-fenster .kanal-head'); const cs=getComputedStyle(k); const r=k.getBoundingClientRect(); const hn=document.querySelector('.mtk-fenster .mtk-hinweis').getBoundingClientRect(); return {pos:cs.position, top:cs.top, z:cs.zIndex, kh:[r.top,r.bottom].map(Math.round), hinweis:[hn.top,hn.bottom].map(Math.round), html:k.outerHTML.slice(0,200)}; });
 console.log(w, JSON.stringify(kh));
 const before=await p.evaluate(()=>document.querySelectorAll('.mtk-fenster *').length);
 const r=await p.locator('.mtk-fenster .kanal-head .linkbtn').first().boundingBox(); await p.touchscreen.tap(r.x+r.width/2, r.y+r.height/2); await p.waitForTimeout(700);
 const after=await p.evaluate(()=>document.querySelectorAll('.mtk-fenster *').length);
 console.log(w,'vrai tap au centre : DOM', before,'→',after, after!==before?'OUVERT':'RIEN');
 await p.screenshot({path:`${process.argv[2]}/k5-sakra-tap-${w}.png`, clip:{x:0,y:60,width:w,height:260}}); await ctx.close(); }
 await b.close(); })();
