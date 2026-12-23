G.log=log; await G.runde("S1a beide online","02:07-10:07"); await G.runde("S1b beide online","02:09-10:09"); await G.runde("S1c beide online","02:11-10:11");
await G.runde("S2a Stadt 10 s ohne Netz","02:13-10:13",()=>a.netz.aus(),()=>G.netzA(10)); await a.page.screenshot({path:(process.env.BILDER||"/tmp")+"/s4-"+a.page.viewportSize().width+".png"});
await G.runde("S2b Stadt 60 s ohne Netz","02:17-10:17",()=>a.netz.aus(),()=>G.netzA(60));
