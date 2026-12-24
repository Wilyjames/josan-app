const W=ms=>new Promise(r=>setTimeout(r,ms));
for(const p of ["/ma/heute","/ma/plan","/ma/profil"]){const t=await h.neu({uhr:new Date("2026-12-24T09:15:00Z"),breite:360});const q=t.page;await t.geh(p);await W(3500);
const kopf=await q.evaluate(()=>[...document.querySelectorAll(".maapp button,.maapp [role=button],.maapp a")].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden"&&e.getBoundingClientRect().y<140).map(e=>(e.getAttribute("aria-label")||e.innerText).replace(/\s+/g," ").trim()+"@"+Math.round(e.getBoundingClientRect().x)+","+Math.round(e.getBoundingClientRect().y)).join(" | "));log(p,"KOPF",kopf);
const a=await q.evaluate(()=>{const e=[...document.querySelectorAll(".maapp *")].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().y<110&&e.children.length===0&&/^E[SN]$/.test((e.textContent||"").trim())).pop();if(!e)return "kein Avatar";(e.closest("button,[role=button]")||e).click();return e.outerHTML.slice(0,200)});await W(1500);
log(" MENU",await q.evaluate(()=>[...document.querySelectorAll(".mx-sheet.on,.mx-menu,[role=menu],[role=dialog]")].filter(e=>e.getClientRects().length).map(e=>e.innerText.replace(/\s+/g," ")).join(" ## ").slice(0,900)),a);
if(p==="/ma/plan"){await q.screenshot({path:"/tmp/menu-"+Date.now()+".png"});}
if(p==="/ma/profil"){log(" SEC",await q.evaluate(()=>[...document.querySelectorAll("[data-anker*=tutorial]")].map(e=>e.dataset.anker+":"+e.innerText.replace(/\s+/g," ").slice(0,120)+":"+(e.getClientRects().length?"sichtbar":"zu")).join(" | ")));}
await t.ctx.close();}
