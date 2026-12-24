const f = F(); const k = (sel) => f.locator(sel).filter({ visible: true }).first();
await k('[data-do="zu"]').click({ timeout: 8000 }); await p.waitForTimeout(600); await k('[data-do="opt:2"]').click({ timeout: 8000 }); await p.waitForTimeout(900); await bild('weg-c');
await k('[data-do="nehmen"]').click({ timeout: 8000 }); await p.waitForTimeout(1000); await bild('vor-dem-ja-c'); await k('[data-do="inapp"]').click({ timeout: 8000 });
const da = await warte(async () => p.evaluate(() => { const d = document.querySelector('dialog.pfg-dialog'); return !!d && d.querySelectorAll('[data-hand-pas]').length > 0 && !/Der Stand wird gelesen/.test(d.innerText); }), 60000);
await p.waitForTimeout(600); await p.evaluate(() => { const e = document.querySelector('dialog.pfg-dialog [data-hand-pas]'); if (e) e.scrollIntoView({ block: 'center' }); }); await bild('liste-weg-c');
const t = await p.evaluate(() => { const d = document.querySelector('dialog.pfg-dialog'); const t = d ? d.innerText : ''; const i = t.indexOf('Das macht die App'); return t.slice(i < 0 ? 0 : i, (i < 0 ? 0 : i) + 2200); });
return { da, t };
