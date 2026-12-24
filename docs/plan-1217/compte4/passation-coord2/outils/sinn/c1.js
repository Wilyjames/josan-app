const da = await planspiel(); await bild('stadt'); 
const f = await warte(async () => { const l = await F().evaluate(() => FALL.map((x) => ({ id: x.id, z: x.z, n: x.f.opt.length, sorte: x.f.sorte }))); return l.length ? l : false; }, 150000);
await bild('faelle');
return { da, um: uhr(), faelle: f && f.map((x) => [x.id.replace(/(-).*/, '$1…'), x.z, x.n, x.sorte]), marken: await F().evaluate(() => ['geste', 'einstellen', 'stopp'].map((k) => k + '=' + sessionStorage.getItem('josan-planspiel-' + k + '-an'))) };
