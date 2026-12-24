const V=globalThis.VOLL;
const neu=async(o)=>{const b=await bank.sitzung({planspiel:false,...o});b.f=[];b.tip=0;b.page.on("pageerror",e=>b.f.push(String(e).slice(0,200)));await b.ruhig(6000,1000);return b;};
const txt=(b,sel="body",n=2500)=>b.page.evaluate(([s,n])=>[...document.querySelectorAll(s)].filter(x=>x.offsetHeight).map(x=>x.innerText.replace(/\n+/g," | ")).join(" ## ").slice(0,n),[sel,n]);
const kn=(b,sel="button,a,input,select,textarea")=>b.page.evaluate(s=>[...document.querySelectorAll(s)].filter(x=>x.offsetHeight&&x.getBoundingClientRect().bottom>0).map(x=>(x.tagName[0]+":"+(x.innerText||x.getAttribute("aria-label")||x.value||x.placeholder||"").replace(/\n+/g," ").slice(0,46)+(x.disabled?"(aus)":""))),sel);
const tippe=async(b,l,w=1500)=>{await l.scrollIntoViewIfNeeded().catch(()=>{});await l.click({timeout:8000});b.tip++;await b.page.waitForTimeout(300);await b.ruhig(w+4000,w);};
const les=async(k)=>{const r=(await bank.db.query("select value from public.app_state where key=$1",[k])).rows[0]?.value;return typeof r==="string"?JSON.parse(r):r;};
const T0="2026-12-24T"; const um=(hm)=>new Date(T0+hm+":00+01:00");
