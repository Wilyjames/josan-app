const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); 
 for (const [vw,vh] of [[390,844],[768,1024],[844,390]]) { const p=await (await b.newContext({viewport:{width:vw,height:vh},hasTouch:true})).newPage(); await p.goto('http://localhost:5351/?demo=ma&mid=dorian-hellmann',{waitUntil:'networkidle',timeout:120000}); await p.waitForTimeout(2500);
  const info=await p.evaluate(()=>{ const tb=document.querySelector('.mx-tabbar').getBoundingClientRect(); const jd=document.querySelector('.jd-knopf'); const j=jd&&jd.getBoundingClientRect(); const mat=document.querySelector('.mx-tabbar [data-anker="ma-tab-material"]').getBoundingClientRect();
   const scr=[document.scrollingElement,...document.querySelectorAll('*')].filter(e=>{const cs=getComputedStyle(e); return e===document.scrollingElement? e.scrollHeight>e.clientHeight : (/auto|scroll/.test(cs.overflowY)&&e.scrollHeight>e.clientHeight+20);}).map(e=>(e.className||e.tagName).toString().slice(0,25)+' '+e.clientHeight+'/'+e.scrollHeight);
   return {tb:[Math.round(tb.top),Math.round(tb.bottom)], jd:j&&[Math.round(j.left),Math.round(j.top),Math.round(j.right),Math.round(j.bottom)], jdPos:jd&&getComputedStyle(jd).position, mat:[Math.round(mat.left),Math.round(mat.top),Math.round(mat.right),Math.round(mat.bottom)], scr}; });
  console.log(vw+'x'+vh, JSON.stringify(info));
  // vrai fond : défiler à la molette jusqu'en bas, puis le dernier élément visible du contenu
  await p.mouse.move(vw/2, vh/2); for(let i=0;i<60;i++){ await p.mouse.wheel(0,800); } await p.waitForTimeout(800);
  const fin=await p.evaluate(()=>{ const tb=document.querySelector('.mx-tabbar').getBoundingClientRect().top; const mc=document.querySelector('.macontent'); const vis=[...mc.querySelectorAll('button,a,p,h2,h3,li,div')].filter(e=>{const r=e.getBoundingClientRect(); return r.height>0&&r.bottom<=innerHeight+2&&r.top>=0&&getComputedStyle(e).position!=='fixed'&&e.children.length===0;}); const bas=Math.max(...vis.map(e=>e.getBoundingClientRect().bottom)); const mcR=mc.getBoundingClientRect(); return {tbTop:Math.round(tb), dernierVisible:Math.round(bas), mcBottom:Math.round(mcR.bottom), padB:getComputedStyle(document.querySelector('.maapp')).paddingBottom}; });
  console.log('   fin', JSON.stringify(fin)); await p.screenshot({path:`${process.argv[2]}/b2-${vw}-fin.png`});
  // FAB chat
  await p.locator('.mx-tabbar [data-anker="ma-tab-chat"]').tap(); await p.waitForTimeout(1500); const fab=await p.evaluate(()=>{ const f=document.querySelector('.chat-fab'); if(!f) return 'pas de FAB'; const a=f.getBoundingClientRect(); const tb=document.querySelector('.mx-tabbar').getBoundingClientRect(); return 'FAB '+[a.top,a.bottom].map(Math.round)+' barre '+Math.round(tb.top)+(a.bottom>tb.top+1?' CHEVAUCHE':' ok'); }); console.log('   ', fab);
  if(vw===768) await p.screenshot({path:`${process.argv[2]}/b2-768-chat.png`});
  await p.close(); }
 await b.close(); })();
