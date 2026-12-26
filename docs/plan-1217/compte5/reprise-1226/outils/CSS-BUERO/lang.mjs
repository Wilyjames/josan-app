const [,,R,dist,karte,out,...rollen]=process.argv;process.chdir(R);process.env.TZ="Europe/Berlin";
const {bankStarten}=await import(R+"/scripts/planspiel-abnahme-1222/bank.mjs"),{weltFaelle}=await import(R+"/scripts/planspiel-abnahme-1222/welt-faelle.mjs");
const bank=await bankStarten({karte,dist,bauen:false,welt:weltFaelle({})});
for(const r of rollen){const s=await bank.sitzung({drole:r,breite:390,planspiel:false}),p=s.page;await p.setViewportSize({width:390,height:900});await s.geh("/lage");await p.waitForTimeout(12000);const h=await p.evaluate(()=>document.querySelector(".content").scrollHeight);
await p.setViewportSize({width:390,height:9000});await p.waitForTimeout(3000);for(let i=0;i*9000<h;i++){await p.evaluate(y=>window.scrollTo(0,y),i*9000);await p.waitForTimeout(1200);console.log(r,i,h,await p.evaluate(()=>scrollY));await p.screenshot({path:`${out}/vor-${r}-${i}.jpg`,type:"jpeg",quality:75,animations:"disabled",timeout:25000}).catch(e=>console.log(String(e).slice(0,80)))}
await s.zu()}await bank.zu();process.exit(0);
