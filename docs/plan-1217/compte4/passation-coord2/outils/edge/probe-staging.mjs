// Probe der vier Server-Funktionen in der TESTUMGEBUNG, mit einem Testkonto (*.invalid), das nur an sich selbst schreibt.
import { oeffne, sql, REF } from '../../sinn/st-oeffnen.mjs';
const { b, p, ende } = await oeffne({ drole: 'chefin', W: 1000, H: 700 });
await p.waitForTimeout(6000);
const lauf = async (f, koerper, ohne) => p.evaluate(async ({ REF, f, koerper, ohne }) => { const k = Object.keys(localStorage).find((x) => x.includes('auth-token')) || ''; const t = JSON.parse(localStorage.getItem(k) || '{}').access_token; const a = performance.now(); const r = await fetch(`https://${REF}.supabase.co/functions/v1/${f}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(ohne ? {} : { Authorization: 'Bearer ' + t }) }, body: JSON.stringify(koerper) }).catch((e) => ({ status: 'FEHLER ' + e.message, text: async () => '' })); const x = await r.text(); return { status: r.status, ms: Math.round(performance.now() - a), felder: (() => { try { return Object.keys(JSON.parse(x)).join(',') } catch { return x.slice(0, 80) } })(), roh: x.length < 160 ? x : '' }; }, { REF, f, koerper, ohne });
const ich = await p.evaluate(() => { const k = Object.keys(localStorage).find((x) => x.includes('auth-token')) || ''; return JSON.parse(localStorage.getItem(k) || '{}').user?.id; });
console.log('kartenlink ohne Anmeldung', JSON.stringify(await lauf('kartenlink', { url: 'https://maps.app.goo.gl/abc' }, true)));
console.log('kartenlink fremde Seite  ', JSON.stringify(await lauf('kartenlink', { url: 'https://example.com/x' })));
console.log('kartenlink Kartenlink    ', JSON.stringify(await lauf('kartenlink', { url: 'https://maps.app.goo.gl/abc' })));
await sql(`update public.profiles set aktiv=false where id='${ich}' and (select email from auth.users where id='${ich}') like '%.invalid'`);
console.log('kartenlink, Konto gesperrt', JSON.stringify(await lauf('kartenlink', { url: 'https://maps.app.goo.gl/abc' })));
await sql(`update public.profiles set aktiv=true where id='${ich}'`);
console.log('konfig lesen             ', JSON.stringify(await lauf('konfig', { action: 'lesen' })));
console.log('konfig prüfen            ', JSON.stringify(await lauf('konfig', { action: 'pruefen' })));
const id = 'probe-edge-1223-' + Date.now().toString(36) + '+a&b#c';
for (const n of [1, 2]) console.log('notify an sich selbst', n, JSON.stringify(await lauf('notify', { an: 'konto:' + ich, titel: 'Probe der Mitteilungen', text: 'Probe, bitte nicht beachten.', id, prioritaet: 'info' })));
console.log('Zeilen in der Tabelle    ', JSON.stringify(await sql(`select count(*) n, count(distinct quelle_id) q from public.notifications where empfaenger_id='${ich}' and quelle_id like 'probe-edge-1223-%' and created_at > now() - interval '5 minutes'`)));
console.log('notify zurückziehen      ', JSON.stringify(await lauf('notify', { aktion: 'zurueckziehen', ids: [id] })));
await ende().catch(() => {}); await b.close(); process.exit(0);
