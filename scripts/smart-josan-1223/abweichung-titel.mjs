import path from "node:path"; const { bankStarten } = await import(path.resolve("scripts/planspiel-abnahme-1222/bank.mjs"));
const an=["planspiel:fassung_1223","planspiel:fassung_alle_profile_1223","josan:zwilling_eins_1223","zwilling:nach_planspiel_1223","zwilling:entscheidungen_einsatzleitung_1223"];
const bank=await bankStarten({karte:process.env.KARTE,an:process.env.OHNE?an.slice(0,2):an,dist:process.env.DIST,bauen:false});
const P=process.argv[2].split(",");
const oeffne=async p=>{for(let r=0;r<2;r++){await p.evaluate(()=>{document.querySelectorAll("main details:not([open])").forEach(d=>{d.open=true});const q=document.querySelector("main")||document.body;[...q.querySelectorAll("button")].filter(b=>/^(Mehr dazu|Alle ansehen|Alle zeigen)/.test((b.innerText||"").trim())).forEach(b=>{if(b.getAttribute("aria-expanded")!=="true")b.click()})});await p.waitForTimeout(1200);}};
const T='[data-anker="assistent.antwort"]';
for(const [i,r] of P.entries()){if(i===1){const s=await bank.sitzung({drole:"qm",breite:360,hoehe:780,planspiel:false});await s.geh("/lage");await s.page.waitForTimeout(85000);await s.zu();console.log("-- QM offen gewesen");}
 const s=await bank.sitzung({drole:r,breite:360,hoehe:780,planspiel:false}),p=s.page,o=[];
 for(const v of ["lage","mein_zwilling","abweichungen","todos"]){await s.geh("/"+v);await s.ruhig(12000,1800);await oeffne(p);const x=await p.evaluate(()=>({p:location.pathname,t:document.body.innerText.replace(/\n+/g," | ")}));const ti=/Absperrung unv/.test(x.t),j=x.t.search(/Abweichung ist noch nicht bewertet|Neue Abweichung/);o.push(`${v}${x.p==="/"+v?"":"→"+x.p}: Titel ${ti?"JA":"nein"}${j>=0?" · «"+x.t.slice(j,j+(ti?90:230))+"»":" · keine Zeile"}${v==="abweichungen"?" · Register Alle "+((x.t.match(/Alle \| (\d+)/)||[])[1]??"?"):""}`);}
 await s.geh("/assistent");await s.ruhig(10000,1500);await p.locator('[data-anker="assistent.eingabe"]').first().fill("Welche Abweichungen sind offen?");await p.locator('[data-anker="assistent.fragen"]').first().click();await p.waitForTimeout(4500);const a=(await p.locator(T).last().innerText().catch(()=>"(keine Antwort)")).replace(/\s+/g," ");o.push(`Josan: Titel ${/Absperrung unv/.test(a)?"JA":"nein"} · ${a.slice(0,130)}`);
 console.log("== "+r+"\n  "+o.join("\n  "));await s.zu();}
await bank.zu();process.exit(0)
