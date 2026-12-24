const f = F(); schreiben.length = 0;
const k = (sel) => f.locator(sel).filter({ visible: true }).first();
await k('[data-do="nehmen"]').click({ timeout: 8000 }); await p.waitForTimeout(1200); await bild('vor-dem-ja');
const fenster = await f.evaluate(() => { const b = document.querySelector('[data-do="inapp"]'); const w = b && b.closest('.fenster,dialog,[role=dialog]') || document.querySelector('.fenster,dialog[open],[role=dialog]'); return { knopf: !!b, text: w ? w.innerText.slice(0, 2600) : null }; });
return fenster;
