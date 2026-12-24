schreiben.length = 0; antworten.length = 0; const t0 = Date.now();
await p.locator('[data-hand-ja]').click({ timeout: 8000 }); const verlauf = [];
const lies = () => p.evaluate(() => { const d = document.querySelector('dialog.pfg-dialog'); const q = document.querySelector('.frage-bg:not([aria-hidden])'); return { frage: q ? q.innerText.replace(/\s+/g, ' ').slice(0, 700) : null, pas: d ? [...d.querySelectorAll('[data-hand-pas]')].map((x) => x.dataset.handPas + ': ' + (x.dataset.stand || '')) : null, busy: !!(d && d.querySelector('[data-hand][aria-busy="true"]')) }; });
let letzt = ''; for (let i = 0; i < 80; i++) { const x = await lies(); const s = JSON.stringify(x); if (s !== letzt) { verlauf.push([((Date.now() - t0) / 1000).toFixed(1), x]); letzt = s; if (x.frage) { await bild('frage-der-app'); break; } } if (i > 6 && !x.busy && !x.frage && x.pas && !x.pas.some((q) => /bereit|laeuft/.test(q))) break; await p.waitForTimeout(400); }
await p.waitForTimeout(500); await bild('nach-dem-ja');
const d = await p.evaluate(() => { const d = document.querySelector('dialog.pfg-dialog'); const t = d ? d.innerText : ''; const i = t.indexOf('Das macht die App'); return t.slice(i < 0 ? 0 : i, (i < 0 ? 0 : i) + 2600); });
return { verlauf, d, geschrieben: schreiben.map((q) => q.was), fehler: antworten.slice(-6) };
