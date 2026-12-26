const s=await neu("m","schicht",360),p=s.page; await p.clock.setFixedTime(new Date("2026-12-23T17:00:00+01:00")); await p.reload(); await p.waitForTimeout(5000);
await s.geh("/ma/heute"); await p.waitForTimeout(4000);
const z=()=>p.evaluate(()=>document.body.innerText.replace(/\n+/g," | ")); let t=await z(); log("HEUTE",t.slice(0,1500)); 
const b=p.getByText("Mein digitaler Zwilling").filter({visible:true}); await b.first().click(); await p.waitForTimeout(3500); t=await z(); log("ZWILLING",(t.match(/.{0,120}(SiPo|Nachweis|läuft).{0,120}/g)||["-"]).join(" ## ").slice(0,1500)); await p.screenshot({path:"/tmp/claude-0/s/053264261257/scratchpad/of-eins/zw.png",fullPage:true});
await s.geh("/ma/profil"); await p.waitForTimeout(3500); t=await z(); log("PROFIL",(t.match(/.{0,120}SiPo.{0,160}/g)||["-"]).join(" ## ").slice(0,900));
