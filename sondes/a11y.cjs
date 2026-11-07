const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
 await p.goto('http://localhost:5194/?dev=ma&mid=dorian-hellmann&welt=ma',{waitUntil:'networkidle'});await p.waitForTimeout(2000);
 await p.evaluate(()=>{const c=[...document.querySelectorAll('button,a,[role=tab]')].filter(e=>e.innerText&&e.innerText.trim().split('\n').pop().trim()==='Plan'&&e.getBoundingClientRect().width>0);c[c.length-1].click();});await p.waitForTimeout(1200);
 await p.locator('.ma-week button').filter({hasText:'›'}).first().click();await p.waitForTimeout(1200);
 const snap=await p.locator('.macontent').ariaSnapshot();
 console.log('region Deine Woche:',/region "Deine Woche"/.test(snap));
 console.log('nom du jour lu:',(snap.match(/Montag[^\n]*/i)||['ABSENT'])[0]);
 const tag=await p.evaluate(()=>{const e=document.querySelector('.mday-name');return e&&{txt:e.textContent.trim().slice(0,30),fs:getComputedStyle(e).fontSize}});console.log('mday-name',JSON.stringify(tag));
 const cta=p.locator('.mwk-cta');console.log('cta role:',/button "Wochenplan bestätigen"/.test(snap));
 // focus order: tab through and record order of aktion vs first card button
 const ord=await p.evaluate(()=>{const f=[...document.querySelectorAll('.macontent button, .macontent a[href]')];const i=f.findIndex(e=>e.classList.contains('mwk-cta'));const j=f.findIndex(e=>e.closest('.mpl-haupt'));const k=f.findIndex(e=>e.closest('.mwk-tage'));return {cta:i,premierListe:j,premierJour:k}});console.log('ordre DOM (focus)',JSON.stringify(ord));
 await cta.click();await p.waitForTimeout(800);console.log('après clic cta:',await p.evaluate(()=>document.querySelector('.mwk-zeichen')?.className));
 await b.close();})();
