const f = F(); const id = await f.evaluate(() => (FALL.find((x) => x.id.startsWith('niemand-')) || {}).id); if (!id) return 'kein Fall';
await f.evaluate((i) => act('fallId:' + i), id); await p.waitForTimeout(1200); await bild('fall-niemand');
const klick = async (sel) => { const l = f.locator(sel).filter({ visible: true }).first(); await l.click({ timeout: 8000 }); };
await f.evaluate(() => act('modus:2')); await p.waitForTimeout(1500);
await warte(async () => f.evaluate(() => !!document.querySelector('[data-do="opt:0"]')), 40000); await bild('simulation');
const t = await f.evaluate(() => { const s = document.querySelector('[data-do="opt:0"]'); return { fall: S.fall === undefined ? null : 'da', wege: opts().map((o) => ({ n: o.n, std: o.std, si: o.si, p: (o.x.p || []).length, fz: (o.x.f || []).length })), tafel: s ? s.closest('aside,section,div[id]').innerText.slice(0, 2500) : null }; });
return t;
