const { chromium } = require('playwright'); const http = require('http');
(async () => {
  const srv = http.createServer((q, r) => { if (q.url === '/m.js') { r.writeHead(200, {'content-type':'text/javascript'}); r.end('export const a=1;'); } else { r.writeHead(200,{'content-type':'text/html'}); r.end('<!doctype html><p>x'); } });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const P = srv.address().port;
  const b = await chromium.launch(); const ctx = await b.newContext(); const p = await ctx.newPage();
  await p.goto(`http://127.0.0.1:${P}/`); console.log('version', b.version());
  await ctx.setOffline(true);
  console.log('hors ligne :', await p.evaluate(() => import('/m.js').then(() => 'ok', e => 'échec ' + e.message)));
  await ctx.setOffline(false);
  console.log('en ligne, même URL :', await p.evaluate(() => import('/m.js').then(() => 'ok', e => 'échec ' + e.message)));
  await b.close(); srv.close();
})();
