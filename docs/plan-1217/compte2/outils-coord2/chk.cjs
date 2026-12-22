const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); const errs=[];
 p.on('pageerror', e => errs.push(e.message.slice(0,150))); p.on('console', m => { if (m.type()==='error') errs.push('console: '+m.text().slice(0,150)); });
 await p.goto('https://josan-cockpit.de/', { waitUntil: 'networkidle', timeout: 60000 }); await p.waitForTimeout(3000);
 console.log('titre:', await p.title()); console.log('texte:', (await p.innerText('body')).slice(0,200).replace(/\n/g,' | '));
 console.log('erreurs:', errs.length); errs.slice(0,5).forEach(e=>console.log(' ', e)); await p.screenshot({path:'prod-1610.png'}); await b.close(); })();
