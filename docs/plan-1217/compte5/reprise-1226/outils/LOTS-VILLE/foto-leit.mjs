// Images du Leitstand pour le Chef, dans l'app montée (monde inventé) : clé éteinte puis allumée ; ouverture, une carte, la carte de la ville rapprochée.
process.env.TZ="Europe/Berlin"; const arg=(n,d)=>{const i=process.argv.indexOf("--"+n);return i<0?d:process.argv[i+1]}, Z="/home/user/zugm/scripts/";
const { bankStarten } = await import(Z+"planspiel-abnahme-1222/bank.mjs"), { stadtFinden } = await import(Z+"planspiel-direkt-abnahme-1223/stadt.mjs"), { weltFaelle } = await import(Z+"planspiel-abnahme-1222/welt-faelle.mjs");
const AN=["planspiel:fassung_1223","planspiel:fassung_alle_profile_1223","zwilling:loest_alles_1224"], L="zwilling:leitstand_1226";
const bank=await bankStarten({karte:arg("karte"),dist:arg("dist"),bauen:false,welt:weltFaelle({}),an:AN,ohne:[L]}),warte=(ms)=>new Promise(r=>setTimeout(r,ms));
for(const an of [true,false]){ await bank.kartePosen([...AN,...(an?[L]:[])],an?[]:[L]);
 for(const drole of an?["chefin","fuhrpark"]:["chefin"]) for(const breite of [1440,390,360]){ const s=await bank.sitzung({drole,breite,planspiel:false,skala:2}),p=s.page,n=(x)=>p.screenshot({path:`${arg("aus")}/${an?"neu":"heute"}-${drole}-${breite}-${x}.png`});
  await p.setViewportSize({width:breite,height:breite<700?(breite===360?740:844):900}); await s.geh("/mein_zwilling"); const K=':is([data-anker="zentrale.zwilling.mein_zwilling.stadt"], [data-geste="planspiel-reiter-planspiel"]):visible'; await p.waitForSelector(K,{timeout:90000}); await s.ruhig(8000); await p.click(K);
  let f=await stadtFinden(p,240000); for(let i=0;i<120;i++){try{f=await stadtFinden(p,30000);if(await f.evaluate(()=>!REST.wird&&(typeof MOTV==="undefined"||MOTV.fertig)))break}catch{}await warte(1000)} await warte(5000);
  await n("1-auf"); console.log(an?"neu":"heute",drole,breite,JSON.stringify(await f.evaluate(()=>({leit:document.documentElement.classList.contains("leit"),kopf:(document.querySelector(".ls-t h2")||{}).innerText||"",drei:(document.querySelector(".ls-drei")||{}).innerText||"",breit:document.documentElement.scrollWidth-innerWidth}))));
  if(an){ await f.evaluate(()=>act("motor:0")).catch((e)=>console.log(e.message.slice(0,120))); await warte(3500); await n("2-motor"); }
  const laut=s.konsole.filter((x)=>x.startsWith("pageerror")); if(laut.length)console.log("FEHLER",laut.join(" | ").slice(0,300)); await s.zu(); } }
await bank.zu(); process.exit(0);
