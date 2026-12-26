import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
export const APP='https://josan-app-staging.josan-cockpit.workers.dev';
export async function auf(konto,W=1440,H=900){const px=process.env.HTTPS_PROXY;const b=await chromium.launch(px?{proxy:{server:px}}:{});
 const c=await b.newContext({viewport:{width:W,height:H},ignoreHTTPSErrors:true,locale:'de-DE',timezoneId:'Europe/Berlin'}),p=await c.newPage();
 const ws=[];p.on('websocket',w=>{const o={url:w.url().replace(/\?.*/,''),n:0,themen:new Set()};ws.push(o);w.on('framereceived',f=>{o.n++;const m=/realtime:([a-z_]+)/.exec(String(f.payload));if(m)o.themen.add(m[1]);if(/verlauf/.test(String(f.payload)))(o.v||=[]).push([Date.now(),String(f.payload).slice(0,160)])})});
 const fehler=[];p.on('pageerror',e=>fehler.push(String(e.message).slice(0,160)));
 await p.goto(APP,{waitUntil:'domcontentloaded',timeout:90000});await p.waitForSelector('form input[type=email]',{timeout:60000});
await p.getByText('Disposition',{exact:true}).first().click();await p.waitForTimeout(300);
 await p.fill('form input[type=email]',konto+'@josan-test.invalid');
 try{await p.fill('form input[type=password]',process.env.JOSAN_V10_KAMPAGNE_PASSWORT)}catch{throw new Error('Feld')}
 await p.click('form button[type=submit]');
 try{await p.waitForSelector('form input[type=password]',{state:'detached',timeout:40000})}catch{const t=(await p.innerText('form')).slice(0,200);await b.close();throw new Error('Anmeldung bleibt stehen: '+t)}
 return{b,c,p,ws,fehler}}
