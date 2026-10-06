// Verify the saved, offline-capable HTML on phone and computer, including printed daily cards.
import puppeteer from 'puppeteer-core';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {PDFDocument} from 'pdf-lib';
import jsQR from 'jsqr';
const ROOT=resolve('output/unterweisung-start');
const QA=resolve('tmp/pdfs/unterweisung-start/web');mkdirSync(QA,{recursive:true});
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:'new'});
const page=await browser.newPage();
const data=JSON.parse(readFileSync(resolve(ROOT,'inhalt.json'),'utf8'));
const results=[];
async function load(path,width){
 await page.setViewport({width,height:900,deviceScaleFactor:1});
 await page.goto(pathToFileURL(path).href,{waitUntil:'load',timeout:60000});
 await page.evaluate(async()=>{
  const all=[...document.images];all.forEach(im=>im.loading='eager');
  await Promise.all(all.map(im=>im.complete?Promise.resolve():new Promise((ok,fail)=>{im.onload=ok;im.onerror=fail})));
  await document.fonts.ready;
 });
 const state=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,images:[...document.images].length,broken:[...document.images].filter(i=>!i.complete||!i.naturalWidth).length,steps:document.querySelectorAll('.step').length}));
 if(state.scrollWidth>width+1||state.broken)throw new Error(path+' '+JSON.stringify(state));
 return state;
}
try{
 for(const m of data.modules)for(const l of ['de','tr']){
  const name=`${l}-tag-${String(m.day).padStart(2,'0')}`;
  for(const width of [390,1440]){
   const state=await load(resolve(ROOT,'documents',name+'.html'),width);
   if(state.steps!==m.steps.length)throw new Error('Step count: '+name);
   if(state.images!==m.steps.length+1)throw new Error('Image count: '+name);
   await page.click('.quiz summary');
   if(!await page.$eval('.quiz details',e=>e.open))throw new Error('Quiz did not open');
   await page.$eval('[data-save="step-1"]',e=>{e.checked=true;e.dispatchEvent(new Event('change'))});
   await page.reload({waitUntil:'load'});
   if(!await page.$eval('[data-save="step-1"]',e=>e.checked))throw new Error('Checkbox not persisted');
   await page.$eval('[data-save="step-1"]',e=>{e.checked=false;e.dispatchEvent(new Event('change'))});
   results.push({file:name,width,...state});
   if((l==='de'&&m.day===1)||(l==='tr'&&m.day===4)){
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    await page.screenshot({path:resolve(QA,`${name}-${width}-cover.png`)});
    await page.$eval('.step',e=>e.scrollIntoView({behavior:'instant',block:'start'}));
    await page.screenshot({path:resolve(QA,`${name}-${width}-step.png`)});
   }
  }
  await load(resolve(ROOT,'tageskarten',name+'.html'),390);
  const buffer=await page.pdf({printBackground:true,preferCSSPageSize:true});
  const printed=await PDFDocument.load(buffer);
  writeFileSync(resolve(QA,name+'-card.pdf'),buffer);
  const count=printed.getPageCount();
  results.push({card:name,pages:count});
  if(count!==1)throw new Error('Daily card needs '+count+' pages: '+name);
 }
 await load(resolve(ROOT,'index.html'),1440);
 const pixels=await page.$eval('.qr',image=>{
  const canvas=document.createElement('canvas');canvas.width=300;canvas.height=300;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,300,300);ctx.drawImage(image,10,10,280,280);
  return Array.from(ctx.getImageData(0,0,300,300).data);
 });
 const qr=jsQR(new Uint8ClampedArray(pixels),300,300);
 if(qr?.data!=='https://josan-cockpit.de/')throw new Error('QR is not readable');
 await page.screenshot({path:resolve(QA,'index-desktop.png')});
 await load(resolve(ROOT,'index.html'),390);
 await page.screenshot({path:resolve(QA,'index-phone.png')});
 writeFileSync(resolve(ROOT,'web-qa.json'),JSON.stringify({results,qr:qr.data},null,2));
 console.log('All 8 lessons pass at 390 px and 1440 px. Eight daily cards fit one A4 page. QR decoded. Images, quiz and checkbox persistence pass.');
}finally{await browser.close();}
