const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const G=[[320,568],[360,740],[375,812],[390,844],[414,896],[430,932],[568,320],[844,390],[600,960],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080]]; let rot=0;
 for (const [vw,vh] of G) { const p=await (await b.newContext({viewport:{width:vw,height:vh},hasTouch:vw<1024})).newPage();
  await p.goto('http://localhost:5321/?dev=dispo',{waitUntil:'domcontentloaded',timeout:120000}); await p.waitForSelector('.pw-tile, .side-grp-items',{timeout:120000}); if(await p.$('.pw-tile')) await p.$eval('.pw-tile',e=>e.click());
  await p.waitForSelector('[data-view="showroom"]',{state:'attached',timeout:60000}); await p.$eval('[data-view="showroom"]',e=>e.click()); await p.waitForSelector('[data-anker="zentrale.kommunikation.team"]',{timeout:30000});
  const m=await p.evaluate(()=>{ const nav=document.querySelector('[data-anker="zentrale.kommunikation.team"]'); const band=document.querySelector('[data-anker="zentrale.kommunikation"]'); const nr=nav.getBoundingClientRect(), br=band.getBoundingClientRect();
    const tabs=[...nav.querySelectorAll('button')].map(e=>{ const r=e.getBoundingClientRect(); const lh=parseFloat(getComputedStyle(e).lineHeight)||20; const rg=document.createRange(); rg.selectNodeContents(e); const lines=new Set([...rg.getClientRects()].map(x=>Math.round(x.top))).size; return {t:e.textContent.trim(), w:Math.round(r.width), lines}; });
    return {navW:Math.round(nr.width), bandW:Math.round(br.width), navLeft:Math.round(nr.left-br.left), tabs, dir:getComputedStyle(band).flexDirection, disp:getComputedStyle(band).display}; });
  const cut=m.tabs.filter(t=>t.lines>1 && !/\s/.test(t.t)); if(cut.length) rot++;
  console.log(vw+'x'+vh, 'nav', m.navW+'/'+m.bandW, m.tabs.map(t=>t.t+':'+t.w+'px,'+t.lines+'l').join(' '), cut.length?'✗ MOT COUPÉ':'✓');
  if([390,430,600,768].includes(vw)) await p.locator('[data-anker="zentrale.kommunikation"]').screenshot({path:`${process.argv[2]}/komm-band-${vw}.png`});
  await p.close(); }
 console.log('ROT',rot); await b.close(); })();
