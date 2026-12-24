const f = F(); const k = (sel) => f.locator(sel).filter({ visible: true }).first(); const id = await f.evaluate(() => (FALL.find((x) => x.id.startsWith('abwesend-')) || {}).id);
await f.evaluate((i) => act('fallId:' + i), id); await p.waitForTimeout(1000); await bild('fall-ersatz'); await f.evaluate(() => act('modus:2'));
await warte(async () => f.evaluate(() => !!document.querySelector('[data-do="opt:0"]')), 40000);
const wer = await f.evaluate(() => opts().map((o) => (o.x.p || []).map((i) => NM(i))));
const urteil = []; for (const l of wer) { const n = l[0]; const r = n ? await sql("select public.plan_sperre_ma_gesperrt(m.id, '200 HELFER', null) zu, exists (select 1 from public.profiles p join auth.users u on u.id = p.id where u.email like '%.invalid' and p.mitarbeiter_id::text in (m.id::text, m.source_key)) test, exists (select 1 from public.profiles p join auth.users u on u.id = p.id where u.email not like '%.invalid' and p.mitarbeiter_id::text in (m.id::text, m.source_key)) echt from public.mitarbeiter m where m.aktiv and m.name = '" + n.replace(/'/g, "''") + "'") : []; urteil.push(r[0] || null); }
const i = urteil.findIndex((u) => u && !u.zu && u.test && !u.echt); if (i < 0) return { urteil, halt: 'kein einplanbares Testkonto unter den Wegen' };
if (i > 0) { await k('[data-do="opt:' + i + '"]').click({ timeout: 8000 }); await p.waitForTimeout(700); } await bild('simulation-ersatz');
await k('[data-do="nehmen"]').click({ timeout: 8000 }); await p.waitForTimeout(900); await k('[data-do="inapp"]').click({ timeout: 8000 });
const da = await warte(async () => p.evaluate(() => { const d = document.querySelector('dialog.pfg-dialog'); return !!d && (d.querySelectorAll('[data-hand-pas]').length > 0 || !!d.querySelector('[data-geste-selbst]')) && !/Der Stand wird gelesen/.test(d.innerText); }), 60000);
await p.waitForTimeout(500); await p.evaluate(() => { const e = document.querySelector('dialog.pfg-dialog [data-hand-pas]'); if (e) e.scrollIntoView({ block: 'center' }); }); await bild('liste-ersatz');
const t = await p.evaluate(() => { const d = document.querySelector('dialog.pfg-dialog'); return d ? d.innerText.slice(0, 3200) : ''; });
return { weg: 'ABC'[i], urteil, da, t };
