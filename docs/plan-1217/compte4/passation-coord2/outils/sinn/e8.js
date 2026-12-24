const t0 = Date.now(), s = () => ((Date.now() - t0) / 1000).toFixed(1); await p.locator('[data-hand-ja]').click({ timeout: 60000 }); await p.waitForTimeout(800);
await warte(async () => p.evaluate(() => { const d = document.querySelector('dialog.pfg-dialog'); return !!d && !d.querySelector('[data-hand][aria-busy="true"]') && /übernommen|erledigt|Erledigt/.test(d.querySelector('.hd-satz').innerText); }), 120000); const tJa = s(); await p.waitForTimeout(300);
const seite = await F().evaluate(() => ({ modus: S.modus, fenster: document.getElementById('fenster').open, toast: (document.getElementById('toast') || {}).innerText })); await bild('ergebnis');
await p.locator('dialog.pfg-dialog button').filter({ hasText: /^Schließen$/ }).click({ timeout: 60000 }); await p.waitForTimeout(300); const tZu = s(); await bild('zurueck-in-der-stadt');
const weg = await warte(async () => F() && F().evaluate(() => typeof FALL !== 'undefined' && window.FERTIG === 1 && !FALL.some((x) => x.id.startsWith('abwesend-'))), 200000); const tWeg = s(); await p.waitForTimeout(1200); await bild('stadt-neuer-stand');
const danach = await F().evaluate(() => ({ faelle: FALL.length, band: [...document.querySelectorAll('.direkt')].map((e) => e.innerText.replace(/\s+/g, ' ')).join(' | '), modus: S.modus }));
return { jaNach: tJa, seite, listeZu: tZu, fallWeg: weg ? tWeg : 'nicht', danach };
