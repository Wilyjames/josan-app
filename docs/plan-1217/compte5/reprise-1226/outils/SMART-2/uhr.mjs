const { bankStarten } = await import("/home/user/zs2/scripts/planspiel-abnahme-1222/bank.mjs"), { weltFaelle } = await import("/home/user/zs2/scripts/planspiel-abnahme-1222/welt-faelle.mjs"); import fs from "node:fs";
const S="/tmp/claude-0/s/255725519948/scratchpad";
const bank = await bankStarten({ karte: S+"/cles-coord2.tsv", dist: S+"/bank-tmp/dist", bauen: false, welt: weltFaelle({}), an: ["josan:zwilling_eins_1223","josan:wily_plattform_1224","team:wily_buero_1225","team:wily_alles_1226",...fs.readFileSync(S+"/team/an.txt","utf8").trim().split(","),"planung:plan_ungeprueft_1226"] });
{ const v = await bank.sitzung({ drole:"chefin", breite:1440, planspiel:false, skala:1 }); await v.ruhig(20000); await v.geh("/lage"); await v.ruhig(20000,3000); await v.geh("/mein_zwilling"); await v.ruhig(40000,6000); await v.zu(); }
for (const breite of [390,1440]) { const s = await bank.sitzung({ drole:"unterkunft", breite, planspiel:false, skala:1 }), p = s.page;
  await s.geh("/showroom"); await s.ruhig(12000,1200); await p.locator("[data-anker='team.zeile.wily']").first().click(); await p.waitForSelector("[data-anker='team.wily'] [data-anker='assistent.eingabe']",{timeout:20000}); await s.ruhig(15000,2500);
  await p.locator("[data-anker='team.wily.reiter-heute']").click(); await s.ruhig(9000,1500);
  for (const t of ["hell","dunkel"]) { await p.evaluate((x)=>{ if(x==="dunkel") document.documentElement.dataset.theme="dark"; else delete document.documentElement.dataset.theme; },t);
    await p.locator(".zn-gruppe").first().evaluate((e)=>e.scrollIntoView({block:"start"}),null,{timeout:4000}).catch(()=>console.log("keine Themen")); await p.waitForTimeout(300); await p.screenshot({path:`${S}/uhr-thema-${breite}-${t}.png`});
    const u=p.locator(".jah-neu input[type=time]").first(); await u.evaluate((e)=>e.scrollIntoView({block:"center"})); await u.focus(); await p.waitForTimeout(300); await p.screenshot({path:`${S}/uhr-feld-${breite}-${t}.png`});
    if(t==="dunkel") console.log(breite, await u.evaluate((e)=>{const o=[];for(let v=e,i=0;v&&i<5;v=v.parentElement,i++){const c=getComputedStyle(v),b=v.getBoundingClientRect();o.push([v.tagName+"."+v.className,c.overflow,c.outline,c.boxShadow.slice(0,60),c.backgroundColor,c.color,Math.round(b.width)+"x"+Math.round(b.height)].join(" | "));}return o.join("\n");})); }
  await s.zu(); }
await bank.zu(); process.exit(0);
