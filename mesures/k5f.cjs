const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext({viewport:{width:360,height:844},hasTouch:true})).newPage();
 await p.goto('http://localhost:5311/?demo=ma&mid=dorian-hellmann',{waitUntil:'networkidle',timeout:90000}); await p.waitForTimeout(2000);
 await p.locator('.tabbar button[data-anker="ma-tab-chat"]').tap(); await p.waitForTimeout(1200); await p.locator('[data-anker="team.ma.sakra-kanal"]').tap(); await p.waitForTimeout(1000);
 const m=()=>p.evaluate(()=>{ const q=s=>document.querySelector(s); const kh=q('.mtk-fenster .kanal-head').getBoundingClientRect(); const sec=q('.mtk-fenster .sec').getBoundingClientRect(); const sb=q('.mtk-fenster .sec-b'); const csb=getComputedStyle(sb); const b=q('.mtk-fenster .kanal-head .linkbtn').getBoundingClientRect(); const e=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2); return {kh:Math.round(kh.top), sec:Math.round(sec.top), sbTop:Math.round(sb.getBoundingClientRect().top), sbMt:csb.marginTop, sbPad:csb.paddingTop, hit:e.textContent.slice(0,20)}; });
 console.log('avec hinweis', JSON.stringify(await m()));
 await p.addStyleTag({content:'.mtk-fenster .mtk-hinweis{display:none}'}); await p.waitForTimeout(300);
 console.log('sans hinweis', JSON.stringify(await m()));
 await b.close(); })();
