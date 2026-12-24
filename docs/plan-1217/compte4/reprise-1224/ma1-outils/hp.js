const o={};const TABS=[["heute","Heute"],["plan","Plan"]];
const lies=(p)=>p.evaluate(()=>{const w=document.body;const r=[];for(const e of w.querySelectorAll("*")){if(!e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))continue;if([...e.children].some(c=>c.checkVisibility()&&getComputedStyle(c).display!=="inline"))continue;const t=(e.innerText||e.getAttribute("aria-label")||"").replace(/\s+/g," ").trim();if(!t||t.length>240)continue;const b=e.getBoundingClientRect();if(b.width<2||b.height<2)continue;r.push([t,Math.round(b.top+scrollY),e.closest("button,a,[role=button],summary")?1:0])}return r});
for(const [wer,uhr] of FAELLE){let s;try{s=await neu("hp-"+wer,wer,BREITE,uhrAuf(uhr))}catch(e){o[wer]={f:String(e).slice(0,120)};continue}const p=s.page;p.setDefaultTimeout(6000);await s.ruhig(8000,900);
for(const [k,l] of TABS){try{const t=p.locator("nav button, .tabbar button, [role=tab], [data-anker^='ma.nav'], button").filter({hasText:new RegExp("^\\s*"+l+"\\s*\\d*\\s*$")}).filter({visible:true}).last();await t.click();await p.waitForTimeout(2200);await s.ruhig(4000,500)}catch(e){o[wer+uhr+k+"!"]=String(e).slice(0,90)}
await p.screenshot({path:"/tmp/claude-0/s/785260397429/scratchpad/g/hp-VAR-"+wer+uhr.replace(":","")+"-"+k+"-BREITE.png",fullPage:true});o[wer+" "+uhr+" "+k]=await lies(p)}
await s.zu&&s.zu();}
return JSON.stringify(o);
