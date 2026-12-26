// node dos.mjs R dist karte out breite hoehe theme pas…   pas = "geh:/x" | "klick:sel" | "text:Wort" | "bild:n" | "roll:f" | "warte:ms" | "liste" | "stadt" (la suite dans la ville) | "app" | "js:expr"
const [,,R,dist,karte,out,b,h,theme,...pas]=process.argv;process.chdir(R);process.env.TZ="Europe/Berlin";
const {bankStarten}=await import(R+"/scripts/planspiel-abnahme-1222/bank.mjs"),{weltFaelle}=await import(R+"/scripts/planspiel-abnahme-1222/welt-faelle.mjs"),{stadtFinden}=await import(R+"/scripts/planspiel-direkt-abnahme-1223/stadt.mjs");
const bank=await bankStarten({karte,dist,bauen:false,welt:weltFaelle({})});
const s=await bank.sitzung({drole:process.env.ROLLE||"chefin",breite:+b,planspiel:false,dunkel:theme==="dunkel"}),p=s.page;await p.setViewportSize({width:+b,height:+h});p.on("pageerror",e=>console.log("ERREUR",String(e).slice(0,200)));
if(process.env.LOG)p.on("console",m=>console.log("KONSOLE",m.type(),m.text().slice(0,400)));let f=p;const w=ms=>p.waitForTimeout(ms);
const dunkel=async()=>{if(theme==="dunkel")await p.evaluate(()=>{document.documentElement.dataset.theme="dark"});await p.addStyleTag({content:".fristglocke,.toast,.mitteilung-blase{visibility:hidden!important}"})};
for(const x of pas){const i=x.indexOf(":"),a=i<0?x:x.slice(0,i),v=i<0?"":x.slice(i+1);try{
 if(a==="geh"){f=p;await s.geh(v);await w(5500);await dunkel()}
 if(a==="klick"){await f.locator(v).filter({visible:true}).first().click({timeout:8000});await w(2500)}
 if(a==="text"){await f.locator("button,a,[role=tab],summary").filter({hasText:v,visible:true}).first().click({timeout:8000});await w(2500)}
 if(a==="warte")await w(+v);
 if(a==="bild")await p.screenshot({path:`${out}-${v}-${b}-${theme}.jpg`,type:"jpeg",quality:84});
 if(a==="roll"){await f.evaluate(q=>{const c=[document.scrollingElement,...document.querySelectorAll("*")].filter(e=>e&&e.scrollHeight>e.clientHeight+40&&e.clientHeight>200&&/(auto|scroll)/.test(getComputedStyle(e).overflowY)||e===document.scrollingElement&&e.scrollHeight>e.clientHeight+40);const e=c.sort((x,y)=>y.clientWidth*y.clientHeight-x.clientWidth*x.clientHeight)[0];if(e)e.scrollTop=q*(e.scrollHeight-e.clientHeight)},+v);await w(1200)}
 if(a==="liste")console.log(JSON.stringify(await f.evaluate(()=>[...document.querySelectorAll("button,a,[role=tab],summary")].filter(e=>e.checkVisibility()&&!e.closest(".side,.mainbar")).map(e=>(e.dataset.anker||e.dataset.geste||e.dataset.do||e.className||"")+" «"+(e.innerText||e.ariaLabel||"").replace(/\s+/g," ").slice(0,60)+"»").slice(0,140)),null,0));
 if(a==="tipp"){const[q,...r]=v.split("|");await f.locator(q).filter({visible:true}).first().fill(r.join("|"));await p.keyboard.press("Enter");await w(6000)}
 if(a==="stadt"){f=await stadtFinden(p,240000);await w(9000)}
 if(a==="js")console.log(JSON.stringify(await f.evaluate(v),null,1));
}catch(e){console.log("PAS",x,String(e).slice(0,220));f===p||(f=await stadtFinden(p,9000).catch(()=>f))}}
await s.zu();await bank.zu();process.exit(0);
