import { createRequire } from 'node:module'; import path from 'node:path'; import fs from 'node:fs';
const S=process.env.S, K=S+'/seite/docs/plan-1217/planspiel-direkt-1223/seite';
const { start } = await import(K+'/direkt-pruefstand.mjs'); const { P, D3, K0 } = await import(K+'/abnahme/beweis-welt.mjs'); const { chromium } = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
const srv = await start(path.resolve(process.env.OO)), b = await chromium.launch(), ms = K0.jetzt * 6e4, B=+(process.env.B||1440);
let p, r = null; const neueSeite = async () => { if (p) await p.close(); p = await b.newPage({ viewport: { width: B, height: B<700?844:900 } });
await p.addInitScript(t0 => { const D = Date, v = t0 - D.now(); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + v); } static now() { return D.now() + v; } }; }, ms + 3000);
await p.goto(srv.url); await p.waitForFunction(() => window.POST && POST.some(m => m.art === 'bereit'));
await p.evaluate(m => schick(m), { art: 'stand', gelesen: new Date(ms).toISOString(), quelle: 'direkt', d1: P.d1, d2: P.d2, d3: JSON.stringify({ ...D3, dossier1225: true, vorab: {} }), nichtGelesen: [] });
r = null; for (let k = 0; k < 3000 && !r; k++) { for (const q of p.frames()) if (/\/stadt\.html$/.test(q.url().split('?')[0])) try { if (await q.evaluate(() => window.FERTIG === 1)) r = q; } catch (x) {} if (!r) await p.waitForTimeout(20); }
await p.waitForTimeout(2500); }; await neueSeite();


const ruhig = () => p.waitForTimeout(1800);
const feld = (q, w) => r.evaluate(([q, w]) => { const e = document.querySelector('#tafelR ' + q); e.value = w; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [q, w]);
const bild = async n => { await r.evaluate(() => { document.querySelectorAll('#tafelR details.zp-mehr[open]').forEach(d => d.querySelector('summary').click()); for (let e = document.querySelector('#tafelR .zp'); e; e = e.parentElement) e.scrollTop = 0; }); await ruhig(); await p.screenshot({ path: `${S}/rz-${n}-${B}.png` }); };

const text=(sel)=>r.evaluate(sel=>[...document.querySelectorAll(sel)].map(e=>e.innerText||e.textContent).join('\n').replace(/\n+/g,' ¦ '),sel);
const ruh=async()=>{let v='';for(let k=0;k<60;k++){await p.waitForTimeout(250);const t=await text('#tafelR');if(t===v&&!/gerechnet …|wird gelesen/.test(t)&&k>3)return;v=t;}};
const L=[];const zeig=async n=>{await ruh();const vor=await text('#tafelR');await r.evaluate(()=>document.querySelectorAll('#tafelR details:not([open])').forEach(d=>{d.open=true}));const a=await r.evaluate(()=>document.querySelector('#tafelR').textContent.replace(/\s+/g,' '));L.push([n,vor,a]);await p.screenshot({path:`${S}/vs-${process.env.TAG||'x'}-${n}-${B}.png`});};

const shot=async(n)=>{await ruh();await p.waitForTimeout(600);await p.screenshot({path:`${S}/v7-${process.env.TAG}-${n}-${B}.png`});};
await r.evaluate(()=>{act('motor:0');act('zielA:0')});for(let k=0;k<60&&!await r.evaluate(()=>!!document.querySelector('.zp[data-schritte],.zp[data-geht]'));k++)await p.waitForTimeout(500);await shot('ziel');
await r.evaluate(()=>{act('modus:0');act('motor:3')});await shot('empf');await r.evaluate(()=>{act('modus:0');act('motor:1')});await ruh();await r.evaluate(()=>{const d=document.querySelector('#tafelR .zp-mehr');d.querySelector('summary').click()});await shot('mach');
await r.evaluate(()=>act('modus:0'));await ruh();await r.evaluate(()=>{const e=document.querySelector('#tafelR .karte.vor');if(e)e.scrollIntoView({block:'center'})});await shot('fall');
await r.evaluate(()=>{act('modus:2')});await ruh();await r.evaluate(()=>{const e=document.querySelector('#tafelR .vs-noch,#tafelR .simw');if(e)e.scrollIntoView({block:'center'})});await shot('sim');console.log(await r.evaluate(()=>[document.querySelectorAll('#tafelR .vs-noch').length,document.querySelector('#tafelR').innerText.slice(0,600)].join('|')));
await r.evaluate(()=>act('nehmen'));await p.waitForTimeout(900);console.log('FENSTER',await r.evaluate(()=>document.querySelector('#fenster').innerText.slice(0,500)));await p.screenshot({path:`${S}/v7-${process.env.TAG}-ja-${B}.png`});
await b.close(); srv.zu(); process.exit(0);