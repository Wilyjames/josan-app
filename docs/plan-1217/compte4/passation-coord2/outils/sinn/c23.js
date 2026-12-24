schreiben.length = 0; antworten.length = 0; const t0 = Date.now(); await p.locator('[data-hand-ja]').click({ timeout: 8000 });
const frage = await warte(async () => p.evaluate(() => { const q = document.querySelector('.frage-bg:not([aria-hidden])'); return q ? q.innerText.slice(0, 600) : false; }), 45000); const t1 = ((Date.now() - t0) / 1000).toFixed(1); await bild('frage-ersatz');
await p.locator('.frage-bg:not([aria-hidden]) button').filter({ hasText: /^Abbrechen$/ }).click({ timeout: 8000 });
const fertig = await warte(async () => p.evaluate(() => { const d = document.querySelector('dialog.pfg-dialog'); return !!d && !d.querySelector('[data-hand][aria-busy="true"]'); }), 45000); await p.waitForTimeout(500);
await p.evaluate(() => { const e = document.querySelector('dialog.pfg-dialog [data-hand-pas]'); if (e) e.scrollIntoView({ block: 'center' }); }); await bild('ergebnis-ersatz');
const t = await p.evaluate(() => { const d = document.querySelector('dialog.pfg-dialog'); const t = d ? d.innerText : ''; const i = t.indexOf('Das macht die App'); return t.slice(i < 0 ? 0 : i, (i < 0 ? 0 : i) + 1700); });
return { frage, nach: t1 + ' s', fertig, t, geschrieben: schreiben.map((x) => x.was), fehler: antworten.slice(-4) };
