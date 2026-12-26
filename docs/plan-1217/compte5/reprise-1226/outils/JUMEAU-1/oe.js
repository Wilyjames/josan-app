// ouvre la ville pour S.wunsch {drole,breite}
const {drole,breite}=S.wunsch||{drole:'master',breite:1440}; if(S.t) await S.t.zu().catch(()=>{}); s=S.t=await bank.sitzung({drole,breite,planspiel:false});
S.err=[]; s.page.on('console',m=>{ if(/warn|error/.test(m.type())) S.err.push(m.text().slice(0,300)); }); s.page.on('pageerror',e=>S.err.push('PE '+String(e).slice(0,300)));
await s.page.waitForTimeout(2500); await s.geh('/plan'); await s.page.waitForTimeout(3500); await s.geh('/mein_zwilling'); await s.page.waitForTimeout(3500); await s.page.getByText('Digitaler Zwilling',{exact:true}).first().click();
S.F=()=>s.page.frames().filter(f=>/stadt\.html/.test(f.url())).pop(); let ok=0; for(let i=0;i<200;i++){ await s.page.waitForTimeout(500); const F=S.F(); if(F && await F.evaluate(()=>window.FERTIG===1&&!!REST.kz&&LOESEN.da()).catch(()=>0)){ok=1;break;} } await s.page.waitForTimeout(3000); return [drole,ok];
