// Abnahme 23 · Direkt, Stadt, Zahlen (Audit 23.12., Seite 5, und zwei Hinweise aus der Produktion).
//   A  Jede Zahl, die man antippen kann, öffnet genau das, was sie zählt: so viele Zeilen wie die Zahl. „Alle zeigen“ ist ein eigener Schritt.
//   B  Verbindung und Lesung sind zwei Angaben: „wird gelesen“, „teilweise gelesen“, „vollständig gelesen“, „Verbindung unterbrochen“ ; je Quelle das Fehlende ; zwei Lesungen, zwei Zählungen.
//   C  Der Weg des Falls: jetzt durchgezogen, als Nächstes gestrichelt, auch in der Pause ; die Namen daneben bleiben lesbar.
//   D  „n Änderungen ansehen“ verdeckt nichts.
//   E  Lädt die App sich für eine neue Fassung selbst neu, steht danach alles wieder da ; wer das Planspiel nur schließt, beginnt von vorn.
import fs from 'node:fs'; import zlib from 'node:zlib'; import { probe, direktDa } from './lib.mjs';
const HELFER = () => {
  const $ = i => document.getElementById(i), warte = ms => new Promise(r => setTimeout(r, ms)), f = $('fenster');
  const zahl = t => { const m = /\d[\d.]*(?:,\d+)?/.exec(String(t || '')); return m ? m[0].replace(/\./g, '') : ''; };
  const zu = () => { if (f.open) f.close(); if (S.haus) act('raus'); };
  /* zählt die Zeilen des Fensters über alle Seiten */
  const zeilen = async () => { let n = 0; for (let i = 0; i < 80; i++) { n += f.querySelectorAll('.zliste .zz').length; const w = f.querySelector('.blaett [data-do="zahlS:1"]'); if (!w || w.disabled) break; w.click(); await warte(30); } return n; };
  /* Was steht hinter dieser Zahl? */
  const dahinter = async hol => { zu(); await warte(40); const b = hol(), wert = zahl((b.querySelector('b') || b).textContent), was = b.innerText.replace(/\s+/g, ' ').trim(), em = b.querySelector('em'), ei = /^\s*(?:Std|%)/.test((b.querySelector('b') || b).textContent.replace(/^[\d.,\s]+/, '')) ? zahl(em && em.textContent) : wert; b.click(); await warte(130); if (!f.open) return { was, wert, fehlt: 'kein Fenster' };
    const h = f.querySelector('h2').textContent, l = f.querySelector('.zliste'), g = f.querySelector('.gemeint'), ng = /Einträge sind in dieser Lesung nicht dabei|hier keine Liste/.test(f.innerText); let n = null; if (l) n = await zeilen(); return { was, wert, ei, h, n: n != null ? n : f.querySelectorAll('[data-do^="fallId:"]').length && /Fälle/.test(h) ? f.querySelectorAll('[data-do^="fallId:"]').length : /In Gefahr/.test(h) ? f.querySelectorAll('.liste .zeile').length : null, dn: l ? +l.dataset.n : null, gem: g ? zahl(g.textContent) : '', ng, zeilen: f.querySelectorAll('.liste .zeile, .liste button').length }; };
  window.T23 = { $, warte, f, zahl, zu, zeilen, dahinter };
};
/* stimmt die Zahl mit dem überein, was sich öffnet? */
const passt = q => { if (q.fehlt) return false; if (q.gem) return q.gem === q.wert; if (q.n != null) return (q.dn == null || q.n === q.dn) && (String(q.n) === q.ei || String(q.n) === q.wert || q.h.replace(/\./g, '').includes(q.wert)); return q.ng || !q.wert || (q.wert === '0' && /^0 /.test(q.h)); };
await probe('test-23-stadt', process.argv[2], async (T) => {
  await T.js(HELFER); const anfang = await T.js(() => ({ p: S.profil, f: S.fall }));
  // --- A · Kacheln aller Profile
  const profile = await T.js(() => PROFIL.map(p => (Array.isArray(p) ? p[0] : p.k || p.id)).filter(Boolean)), alle = [];
  for (const p of profile) { await T.js(k => { T23.zu(); profil(k); }, p); await T.p.waitForTimeout(160); alle.push(...await T.js(async k => { const o = []; for (let i = 0; i < document.querySelectorAll('#werte .wert').length; i++) { const b = document.querySelectorAll('#werte .wert')[i]; if (b.offsetParent) o.push({ p: k, ...await T23.dahinter(() => document.querySelectorAll('#werte .wert')[i]) }); } T23.zu(); return o; }, p)); }
  const taub = alle.filter(q => !passt(q)), ohne = alle.filter(q => q.ng);
  T.pruefe('A1 Kacheln aller Profile: Jede Zahl öffnet genauso viele Zeilen, wie sie nennt', alle.length > 30 && !taub.length, `${alle.length} Kacheln in ${profile.length} Profilen${taub.length ? ' ; falsch: ' + taub.slice(0, 5).map(q => `${q.p} „${q.was}“ → ${q.fehlt || q.h + ' / ' + q.n}`).join(' | ') : ''}`);
  T.pruefe('A2 … und wo die App nur die Zahl nennt, steht genau das da (höchstens eine Kachel und der Lohn)', ohne.length <= 3, ohne.map(q => q.p + ' ' + q.was).join(' | '));
  // --- A3 · Träger ohne Recht: genau diese Aufgaben, dann alle
  await T.js(() => { T23.zu(); profil('ad'); }); await T.p.waitForTimeout(250);
  const tr = await T.js(async () => { const f0 = ZAHLEN.fallVon('traeger'); if (!f0) return null; const n = ZAHLEN.anzahl(f0); act('zahl:f:' + f0.id); await T23.warte(200); const h = T23.f.querySelector('h2').textContent, z = await T23.zeilen(), b = [...T23.f.querySelectorAll('button')].find(q => /^Alle zeigen/.test(q.innerText.trim())); const m = b ? +T23.zahl(b.innerText) : 0; return { n, h, z, m }; });
  if (tr) { await T.bild('traeger-ohne-recht'); T.pruefe('A3 „Träger ohne Recht“ öffnet genau diese Aufgaben, die Zahl steht im Titel', tr.z === tr.n && tr.h.startsWith(tr.n + ' ') && /Träger kein Recht/.test(tr.h), `${tr.n} → ${tr.z} Zeilen, „${tr.h}“`);
    const a = await T.js(async () => { act('zahlAlle'); await T23.warte(500); return { haus: S.haus, summe: [...document.querySelectorAll('#tafelR .raumz .z')].reduce((n, e) => n + (+T23.zahl(e.textContent) || 0), 0), offen: T23.f.open }; });
    T.pruefe('A3b … „Alle zeigen (n)“ führt in das Gebäude, und n ist die Summe seiner Räume', !!a.haus && !a.offen && tr.m > tr.n && a.summe === tr.m, `${tr.m} = ${a.summe}`); }
  // --- A4 · Menü links, Woche, Zahl der Fälle, Gefahr
  await T.js(() => { T23.zu(); profil('gf'); }); await T.p.waitForTimeout(250);
  const mn = await T.js(async () => { const o = []; for (const b of document.querySelectorAll('[data-do^="zahl:m:"]')) { const n = T23.zahl(b.innerText || b.textContent); T23.zu(); b.click(); await T23.warte(150); o.push([b.dataset.do, n, String(await T23.zeilen())]); } T23.zu(); return o; });
  T.pruefe('A4 Die Zahlen im Menü links öffnen ihre Liste', mn.length === 2 && mn.every(q => q[1] === q[2]), mn.map(q => q[1] + ' → ' + q[2]).join(', '));
  const wo = await T.js(async () => { const o = []; for (const b of [...document.querySelectorAll('[data-do^="gefahr:"]')].filter(b => b.offsetParent)) { const m = /(\d+)\s*(?:(\d+) rot|vorbei)?\s*$/.exec(b.innerText.replace(/^\S+\s*\d\d\.\s*/, '').replace(/\s+/g, ' ').trim()); T23.zu(); b.click(); await T23.warte(120); const l = T23.f.open ? T23.f.querySelectorAll('.liste .zeile').length : 0; o.push([b.innerText.replace(/\s+/g, ' '), m ? +m[1] : null, l]); } T23.zu(); return o; });
  T.pruefe('A5 Jeder Tag der Woche öffnet alle seine Schichten', wo.length === 7 && wo.every(q => q[1] != null && q[1] === q[2]), wo.map(q => q[1] + ' → ' + q[2]).join(', '));
  const fz = await T.js(async () => { const n = faelle().length, b = [...document.querySelectorAll('[data-do="faelle"]')].filter(x => x.offsetParent).map(x => (/(\d+)\s*$/.exec(x.innerText.trim()) || [])[1]); act('faelle'); await T23.warte(200); const l = T23.f.querySelectorAll('[data-do^="fallId:"]').length; const h = T23.f.querySelector('h2').textContent; T23.zu(); return { n, b, l, h }; });
  T.pruefe('A6 „1 von n“ und „Alle n“: So viele Fälle stehen in der Liste', fz.b.length > 0 && fz.b.every(x => +x === fz.n) && fz.l === fz.n && fz.h.includes(String(fz.n)), `${fz.n} Fälle, ${fz.l} Zeilen, „${fz.h}“`);
  // --- A7 · Gebäude: blockiert, warten, jeder Raum
  const hs = await T.js(async () => { const o = { n: 0, r: 0, falsch: [] }; for (const h of Object.keys(HAUS).filter(h => !HAUS[h].modul && !/^(bs\.|ma\.|bed\.|ort\.|g\d|netz|kat|lohn)/.test(h))) { T23.zu(); oeffnen(h); await T23.warte(70); for (const z of ['x', 'w']) { const b = document.querySelector(`#tafelR [data-do="zahl:h:${h}:${z}"]`), soll = ZAHLEN.imHaus(h, z).length; if (!b) { if (soll) o.falsch.push(`${h} ${z}: Knopf fehlt (${soll})`); continue; } const n = +T23.zahl(b.innerText); b.click(); await T23.warte(60); const l = await T23.zeilen(); o.n++; if (n !== soll || l !== n) o.falsch.push(`${h} ${z}: ${n} → ${l}`); T23.f.close(); } HAUS[h].r.forEach((r, i) => { const e = document.querySelector(`#tafelR .raumz[data-raum="${i}"] .z`); if (e && /^\d/.test(e.textContent.trim())) { o.r++; if (+T23.zahl(e.textContent) !== r[3].length) o.falsch.push(`${h} Raum ${i}`); } }); } T23.zu(); return o; });
  T.pruefe('A7 Gebäude: „n blockiert“ und „n warten“ öffnen genau diese, jeder Raum nennt so viele, wie in ihm liegen', hs.n > 10 && !hs.falsch.length, `${hs.n} Knöpfe, ${hs.r} Räume${hs.falsch.length ? ' ; falsch: ' + hs.falsch.slice(0, 5).join(' | ') : ''}`);
  // --- A8 · Mitteilungen
  const mt = await T.js(async () => { act('glocke'); await T23.warte(250); const l = [...T23.f.querySelectorAll('button[data-do^="zahl:f:"]')].map(b => [b.dataset.do, (b.querySelector('.nrb') || {}).textContent]), o = []; for (const [d, n] of l) { T23.zu(); act(d); await T23.warte(120); const q = T23.f.open && T23.f.querySelector('.zliste') ? await T23.zeilen() : null; o.push([d, n, q, T23.f.open ? T23.f.querySelector('h2').textContent : '']); } T23.zu(); return o; });
  T.pruefe('A8 Mitteilungen: Die Zahl am Signal ist die Zahl der Zeilen dahinter', mt.every(q => q[2] == null ? q[3].replace(/\./g, '').includes(q[1]) : +q[1] === q[2]), mt.length + ' Signale mit Fall' + (mt.some(q => q[2] != null && +q[1] !== q[2]) ? ' ; falsch: ' + mt.filter(q => q[2] != null && +q[1] !== q[2]).map(q => q.join(' ')).slice(0, 4).join(' | ') : ''));

  // --- C · Der Weg des Falls: jetzt und als Nächstes
  const suche = async () => T.js(async () => { T23.zu(); modus(0); for (const f of faelle().slice(0, 12)) { fallSetzen(f.id, null, false); await T23.warte(60); const w = szene().w; if (w.some(q => !q.naechst && q.a !== 'w') && w.some(q => q.naechst)) return f.id; } return ''; });
  const fid = await suche(); T.pruefe('C0 Es gibt einen Fall mit einem Weg jetzt und einem danach', !!fid);
  if (fid) {
    const lies = () => T.js(() => { const m = (sel) => [...document.querySelectorAll(sel)].map(e => { const c = getComputedStyle(e); return { b: parseFloat(c.strokeWidth) * S.scale, d: c.strokeDasharray, o: +c.strokeOpacity, f: c.stroke }; });
      const wl = [...document.querySelectorAll('#schilder .wl')].map(e => ({ t: e.innerText.trim(), k: e.className, r: (r => [r.left, r.top, r.right, r.bottom])(e.getBoundingClientRect()) })), hell = q => { const m = /(\d+(?:\.\d+)?), (\d+(?:\.\d+)?), (\d+(?:\.\d+)?)/.exec(q) || (q => q && [0, ...q.slice(1).map(x => x * 255)])(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/.exec(q)) || [0, 0, 0, 0]; const l = [m[1], m[2], m[3]].map(x => { x = +x / 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * l[0] + .7152 * l[1] + .0722 * l[2]; };
      const neb = [...document.querySelectorAll('#schilder .s.neb')].map(e => { const c = getComputedStyle(e), a = hell(c.color), b = hell(c.backgroundColor); return { v: (Math.max(a, b) + .05) / (Math.min(a, b) + .05), o: +c.opacity }; });
      return { voll: m('#boden .wk.voll.jz'), saum: m('#boden .wk.saum.jz'), kern: m('#boden .wk.kern.jz'), nx: m('#boden .wk.fliess.nx'), kette: m('#boden path:not(.wk)[stroke-width]').length, wl, neb: { n: neb.length, v: Math.min(99, ...neb.map(q => q.v)), o: Math.min(1, ...neb.map(q => q.o)) }, spielt: !!S.spielt }; });
    await T.js(() => { S.spielt = true; malen({ alles: true }); }); await T.p.waitForTimeout(500); const a = await lies();
    await T.js(() => { S.spielt = false; malen({ alles: true }); }); await T.p.waitForTimeout(400); const c = await lies(); await T.bild('jetzt-und-als-naechstes');
    const gut = q => q.voll.length > 0 && q.voll.every(x => x.d === 'none' && x.b >= (T.klein ? 2.4 : 3.6)) && q.saum.length > 0 && q.kern.length > 0 && q.nx.length > 0 && q.nx.every(x => x.d !== 'none' && x.b >= 1.8 && x.b < q.voll[0].b + 2);
    T.pruefe('C1 Jetzt ist durchgezogen, mit dunklem Saum und hellem Kern ; der nächste Schritt ist gestrichelt', gut(a), `jetzt ${a.voll.map(x => x.b.toFixed(1)).join('/')} Punkte breit, danach ${a.nx.map(x => x.b.toFixed(1)).join('/')}`);
    T.pruefe('C2 … genauso in der Pause', !c.spielt && gut(c));
    const w = (q, t) => q.wl.some(x => x.t === t); T.pruefe('C3 An den Wegen stehen die Worte „Jetzt“ und „als Nächstes“, auch in der Pause', w(a, 'Jetzt') && w(a, 'als Nächstes') && w(c, 'Jetzt') && w(c, 'als Nächstes'), c.wl.map(x => x.t).join(' · '));
    T.pruefe('C4 Die Namen daneben bleiben lesbar: volle Deckung, Kontrast mindestens 7 zu 1', T.klein && !c.neb.n || c.neb.v >= 7 && c.neb.o === 1, `${c.neb.n} Namen, Kontrast ${c.neb.v.toFixed(1)}`);
    const rest = await T.js(() => { const f = F(); if (!f.j) return { vor: false }; act('stufe:0'); const vor = szene().w.some(q => q.naechst); act('stufe:' + f.j); return { vor }; }); T.pruefe('C5 „als Nächstes“ steht nur beim jetzigen Schritt, nicht bei einem vergangenen', !rest.vor);
  }
  if (!direktDa) return;

  // --- B · Verbindung und Lesung
  const iso = d => T.js(d => new Date(Date.now() + d).toISOString(), d), kopf = () => T.js(() => { const z = document.getElementById('zband'), c = z.querySelector('.zchip'), g = e => (e ? parseFloat(getComputedStyle(e).fontSize) : 0); return { t: z.innerText.replace(/\s+/g, ' ').trim(), gruen: !!c && c.classList.contains('k-best'), live: g(c && c.querySelector('.dz1 b')), les: g(c && c.querySelector('.dles')) }; });
  await T.js(() => { T23.zu(); profil('ad'); modus(0); }); await T.p.waitForTimeout(300);
  const NAMEN = ['Wochenplan und Regeln', 'Stammdaten', 'Baustellen und Personen einzeln', 'Einsätze der Sakra', 'Verbindungen zwischen den Dingen', 'Kosten', 'Fälle'], fe = Array.from({ length: 54 }, (_, i) => ({ was: i < NAMEN.length ? NAMEN[i] : 'Angabe ' + (i + 1), grund: i % 9 ? 'keine Antwort vom Server' : 'wird gelesen' }));
  await T.app({ art: 'puls', verbunden: true, laeuft: false, netz: 'live', nichtGelesen: [], gelesen: await iso(1000) }, 500); const b0 = await kopf();
  T.pruefe('B1 Alles gelesen: „Live“ und gleich daneben, gleich groß, „vollständig gelesen“ ; der Punkt ist grün', /Live/.test(b0.t) && /vollständig gelesen/.test(b0.t) && b0.gruen && b0.live === b0.les, b0.t);
  await T.app({ art: 'puls', verbunden: true, laeuft: true, netz: 'live', nichtGelesen: fe, gelesen: await iso(2000) }, 500); const b1 = await kopf(); await T.app({ art: 'puls', verbunden: true, laeuft: false, netz: 'live' }, 500); const b2 = await kopf(); await T.bild('teilweise-gelesen');
  T.pruefe('B2 Liest die App noch, steht „wird gelesen …“ da, nicht „unterbrochen“', /Live/.test(b1.t) && /wird gelesen/.test(b1.t) && /54/.test(b1.t) && !/unterbrochen|Getrennt/.test(b1.t) && !b1.gruen, b1.t);
  T.pruefe('B3 Ist sie fertig und es fehlt etwas: „teilweise gelesen“ mit der Zahl, der Punkt ist nicht grün', /teilweise gelesen/.test(b2.t) && /54/.test(b2.t) && !b2.gruen, b2.t);
  await T.tu('dstand', 400); const q = await T.js(() => ({ h: T23.f.innerText.replace(/\s+/g, ' '), z: [...document.querySelectorAll('#fenster .dq')].map(e => [+e.dataset.fehlt, e.innerText.replace(/\s+/g, ' ')]) })); await T.bild('je-quelle'); await T.js(() => T23.zu());
  T.pruefe('B4 Das Fenster nennt jede Quelle: gelesen um, wie viele Einträge, was seit wann fehlt ; zusammen sind es genau die 54', q.z.length >= 5 && q.z.reduce((n, x) => n + x[0], 0) === 54 && q.z.filter(x => x[0]).every(x => /fehl/.test(x[1])) && /\d\d:\d\d/.test(q.h), `${q.z.length} Quellen, Summe ${q.z.reduce((n, x) => n + x[0], 0)}`);
  await T.app({ art: 'puls', verbunden: true, laeuft: true, netz: 'minute', nichtGelesen: [], gelesen: await iso(3000) }, 500); const b3 = await kopf(); await T.app({ art: 'puls', verbunden: false, laeuft: true, netz: 'weg' }, 500); const b4 = await kopf(); await T.app({ art: 'puls', verbunden: true, laeuft: false, netz: 'live' }, 500); const b5 = await kopf();
  T.pruefe('B5 Der schnelle Kanal ist zu, die App liest trotzdem: verbunden, nicht grün ; erst ohne jede Antwort „Verbindung unterbrochen“ ; danach wieder grün', /Live/.test(b3.t) && !b3.gruen && /unterbrochen|Getrennt/.test(b4.t) && b5.gruen, [b3.t, b4.t, b5.t].join(' | '));
  // zweite Lesung: eine Zahl ist anders, und zwei Reihen sind es auch
  const P = JSON.parse(fs.readFileSync(process.env.PS_APP_DATEN, 'utf8')), aus = t => JSON.parse(t.trim()[0] === '{' ? t : zlib.inflateRawSync(Buffer.from(t, 'base64')).toString('utf8')), d2 = aus(P.d2), d1 = aus(P.d1); let alt = '';
  for (const z of d2.pr.l.ad.z) if (/System/.test(z[0])) { alt = z[1]; z[1] = '32 Std.'; } let n = 0; for (const o of d1.o) { const k = Array.isArray(o) ? 3 : 'z'; if (n < 10 && o[k] === 'w') { o[k] = 'ok'; n++; } }
  await T.app({ art: 'stand', gelesen: await iso(60000), quelle: 'direkt', d1: JSON.stringify(d1), d2: JSON.stringify(d2), nichtGelesen: [] }, 500); await T.p.waitForFunction(() => document.querySelector('#zband .dwas'), null, { timeout: 40000 }); await T.p.waitForTimeout(900); await T.js(HELFER);

  // --- D · Der Knopf verdeckt nichts
  const deckt = () => T.js(() => { const k = document.querySelector('.dwas'); if (!k) return null; const r = k.getBoundingClientRect(); return { t: k.innerText.trim(), h: Math.round(r.height), innen: r.left >= 0 && r.right <= innerWidth, l: [...document.querySelectorAll('#werte, #legL, #werkzeug, #zeit, #meldung, #folgK, #schilder .s, #schilder .wl, header nav, #tafel, .zchip')].filter(e => { if (e === k || e.contains(k) || e.offsetParent === null || e.hidden) return false; const q = e.getBoundingClientRect(); return q.width && q.left < r.right - 1 && q.right > r.left + 1 && q.top < r.bottom - 1 && q.bottom > r.top + 1; }).map(e => e.id || e.className) }; });
  const d0 = await deckt(); await T.bild('aenderungen-ansehen'); T.pruefe('D1 „n Änderungen ansehen“ liegt auf nichts: nicht auf den Farben, nicht auf Zahlen, nicht auf einem Namen', !!d0 && d0.innen && !d0.l.length, d0 ? d0.t + (d0.l.length ? ' ; verdeckt: ' + d0.l.join(', ') : '') : 'kein Knopf');
  // --- B6 · Zwei Lesungen, zwei Zählungen
  if (alt) { await T.tu('dstand', 400); const u = await T.js(() => ({ k: [...document.querySelectorAll('#fenster .du')].map(e => e.innerText.replace(/\s+/g, ' ')), t: T23.f.innerText.replace(/\s+/g, ' ') })); await T.js(() => { const e = document.querySelector('#fenster .dul'); if (e) e.scrollIntoView({ block: 'center' }); }); await T.p.waitForTimeout(200); await T.bild('zwei-lesungen');
    T.pruefe('B6 Eine andere Zahl nach der nächsten Lesung: vorher, jetzt und die Quelle, die sich geändert hat ; nie als verlorene oder gewonnene Arbeit', u.k.some(x => x.includes('32 Std.') && x.includes(alt.replace(/\s+/g, ' '))) && /Quelle, die sich geändert hat/i.test(u.t) && /heißt nicht, dass Arbeit verloren oder dazugekommen ist/.test(u.t), `${alt} → 32 Std., ${u.k.length} Karte(n)`); await T.js(() => T23.zu()); }

  // --- E · Neu laden für eine neue Fassung
  const lage = () => T.js(() => ({ p: S.profil, f: S.fall, m: S.modus, v: !!S.voll, h: S.haus, r: S.raum, arb: parent.PSBUEHNE.arbeitet() }));
  await T.js(() => { T23.zu(); parent.PSBUEHNE.beruehrt = 0; }); await T.p.waitForTimeout(1500); const e0 = await lage();
  await T.js(() => { modus(2); act('sim:0'); parent.PSBUEHNE.beruehrt = Date.now(); }); await T.rechnet(); const e1 = await lage(); await T.js(() => { parent.PSBUEHNE.beruehrt = Date.now() - 11 * 60000; }); const e2 = await lage();
  T.pruefe('E1 Die Seite sagt der App, ob gearbeitet wird: in Ruhe frei, in einer Simulation nicht ; eine vergessene Probe hält das Update nach zehn Minuten nicht mehr auf', e0.arb === '' && e1.arb === 'probe' && e2.arb !== 'probe', [e0.arb || 'frei', e1.arb, e2.arb || 'frei'].join(' → '));
  const ziel = await T.js(() => { modus(0); profil('el'); const l = faelle(), f = l[Math.min(3, l.length - 1)]; fallSetzen(f.id, null, false); S.voll = 1; kopf(); malen({ alles: true }); return { p: S.profil, f: S.fall }; }); await T.p.waitForTimeout(400);
  await T.js(() => sessionStorage.setItem('josan:pwa:aktualisiert', 'neu')); await T.p.reload(); await T.p.waitForTimeout(1500); await T.js(HELFER); await T.js(() => sessionStorage.removeItem('josan:pwa:aktualisiert')); const e3 = await lage(); await T.bild('nach-dem-update');
  T.pruefe('E2 Nach dem Neuladen für eine neue Fassung: gleiches Profil, gleicher Fall, gleiche Ansicht, wieder im ganzen Fenster', e3.p === ziel.p && e3.f === ziel.f && e3.m === 0 && e3.v, JSON.stringify([ziel, e3]));
  await T.js(() => { profil('fp'); S.voll = 0; kopf(); malen({ alles: true }); }); await T.p.waitForTimeout(300); await T.p.reload(); await T.p.waitForTimeout(1200); const e4 = await lage();
  T.pruefe('E3 Ohne neue Fassung wird nichts gemerkt: Die Stadt beginnt wie sonst', e4.p === anfang.p && e4.f === anfang.f && !e4.v, JSON.stringify([anfang, e4]));
});
