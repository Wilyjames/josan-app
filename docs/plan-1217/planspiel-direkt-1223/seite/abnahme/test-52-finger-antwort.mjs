// Der Finger wird sofort beantwortet: Der Knopf leuchtet, solange der Finger liegt, noch bevor das Neue entsteht (blatt.js, .druck). Wer rollt, sieht nichts aufleuchten.
//   node abnahme/test-52-finger-antwort.mjs [datei.html]     PS_NUR=360|390 ; nur Telefon, am Rechner gibt es keinen Finger
import { probe } from './lib.mjs';
await probe('test-52-finger-antwort', process.argv[2], async T => {
  if (!T.klein) return; const cdp = await T.p.context().newCDPSession(T.p), t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const ort = s => T.js(s => { const e = document.querySelector(s), r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, s), an = s => T.js(s => { const e = document.querySelector(s); return !!e && e.classList.contains('druck') && getComputedStyle(e).filter !== 'none'; }, s), keiner = () => T.js(() => !document.querySelector('.druck'));
  for (const [n, s] of [['Vorschau', '[data-do="modus:3"]'], ['Jetzt', '[data-do="modus:0"]'], ['Ebenen', '#werkzeug [data-do="ebenen"]'], ['Legende', '#rechts [data-do="legende"]']]) {
    const [x, y] = await ort(s); await t('touchStart', x, y); await T.p.waitForTimeout(60); T.pruefe(`${n}: leuchtet unter dem Finger`, await an(s)); await t('touchEnd'); await T.p.waitForTimeout(900); T.pruefe(`${n}: danach leuchtet nichts mehr`, await keiner());
    await T.js(() => { document.querySelector('dialog[open]')?.close(); const e = document.getElementById('ebenen'); if (e.getClientRects().length) act('ebenenZu'); }); await T.p.waitForTimeout(300); }
  const r = await T.js(() => { const q = document.getElementById('seite').getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height * .6]; }); await t('touchStart', ...r); for (let i = 1; i <= 8; i++) { await t('touchMove', r[0], r[1] - i * 12); await T.p.waitForTimeout(16); } const still = await keiner(); await t('touchEnd'); T.pruefe('Beim Rollen leuchtet nichts auf', still);
});
