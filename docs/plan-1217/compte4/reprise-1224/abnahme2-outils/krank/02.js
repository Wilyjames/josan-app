// die fünf Fälle vorbereiten : Ist-Zeiten des 18.11., dann Krank über den Schirm der Zeiterfassung
const ist=await G("state:ist"); const ks=Object.keys(ist).filter(k=>/^16\.11/.test(k)); log(ks.length, ks.slice(0,3), JSON.stringify(ist[ks[0]]));
log(ks.filter(k=>/:t2|:2:|t2/.test(k)).map(k=>k+" "+ist[k].von+"-"+ist[k].bis+" "+ist[k].st).join("\n"));
const df=await G("state:durchfuehrung"); const dk=Object.keys(df||{}); log("durchf",dk.length,dk.slice(0,4),JSON.stringify(df?.[dk[0]]||null).slice(0,400));
Z.G=await Z.auf("chefin"); const s=Z.G,p=s.page; await s.geh("/durchfuehrung/kw47-2026"); await p.waitForTimeout(6000); log((await Z.t(s)).slice(0,2500)); await p.screenshot({path:R+"/df0.png"});
