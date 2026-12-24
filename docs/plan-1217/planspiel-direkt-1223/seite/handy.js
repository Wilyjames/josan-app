/* ---------- „So sieht es die Person auf dem Telefon“ (L12): im Haus eines Mitarbeiters ----------
   Gebaut aus derselben Lesung wie die Stadt, nicht vom Telefon abgelesen: Das steht da. Gezeigt wird nur, was die Person selbst sieht:
   ihre Schichten aus dem gesendeten Plan, was sie zugesagt hat, was von ihr noch fehlt. Nie, was Kollegen geantwortet haben, nie ein Betrag, nie ein Grund.
   Sind mehrere eingeteilt und nicht alle haben zugesagt, steht in der Schicht nur die Zahl. Wer es war, folgt nur dann, wenn die Zahl der Person keinen anderen Schluss zulässt ; sonst „nicht einzeln gelesen“. */
const HANDY = (() => {
  const zahlen = t => /(\d+) von (\d+)/.exec(t || ''), bed = (o, w) => (o.b.find(q => q[0].startsWith(w)) || [''])[0], WT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  const anfang = o => { const m = /^(\d\d)\.(\d\d)\.(\d{4}), (\d\d):(\d\d)–(\d\d):(\d\d)/.exec(o.u || ''); return m && KERN.berlinMinuten(`${m[3]}-${m[2]}-${m[1]}`, m[4] + ':' + m[5]); };
  const endeVon = o => { const m = /^(\d\d)\.(\d\d)\.(\d{4}), (\d\d:\d\d)–(\d\d:\d\d)/.exec(o.u || ''), a = anfang(o); if (!m) return null; const tag = `${m[3]}-${m[2]}-${m[1]}`, e = KERN.berlinMinuten(tag, m[5]); return e > a ? e : KERN.berlinMinuten(KERN.plusTage(tag, 1), m[5]); };
  function sicht(i) {
    const m = MA[i], alle = [...new Set(m.r.flat())].map(x => [x, OBJ[x]]).filter(q => q[1]), mensch = (alle.find(([, o]) => o.a === 'mensch' && o.n === m.n) || [])[1], jetzt = ZUSATZ.kern ? ZUSATZ.kern.jetzt : null;
    const roh = alle.filter(([, o]) => o.a === 'schicht' && anfang(o) != null).map(([x, o]) => ({ x, o, von: anfang(o), bis: endeVon(o) })).sort((a, b) => a.von - b.von);
    const l = roh.map(s => { const t = bed(s.o, 'Bestätigt'), z = zahlen(t), nein = t.includes(m.n + ' hat abgelehnt'); return { ...s, entwurf: /Planentwurf/.test(bed(s.o, 'Plan')), ja: nein ? 'nein' : /: ja$/.test(t) || (z && z[1] === z[2]) ? 'ja' : z && z[1] === '0' ? 'offen' : t ? '?' : 'ng' }; });
    const g = mensch && zahlen(bed(mensch, 'Bestätigt')), fr = l.filter(s => s.ja === '?'), sicher = l.filter(s => s.ja === 'ja').length;
    if (g && fr.length && +g[2] === l.length) { const rest = +g[1] - sicher; if (rest === fr.length) fr.forEach(s => (s.ja = 'ja')); else if (rest === 0) fr.forEach(s => (s.ja = 'offen')); }
    const sichtbar = l.filter(s => !s.entwurf), kommt = sichtbar.filter(s => jetzt == null || s.bis > jetzt), tun = [];
    for (const s of kommt) if (s.ja === 'offen' && s.von > jetzt) tun.push(['frage', `Bitte bestätige deine Schicht am ${tagK(s)} · ${s.o.n}.`]);
    for (const s of sichtbar) if (s.bis <= jetzt && /fehlt/.test(bed(s.o, 'Leistungsnachweis'))) tun.push(['doc', `Leistungsnachweis vom ${s.o.u.slice(0, 10)} · ${s.o.n} hochladen.`]);
    return { m, l, sichtbar, kommt, tun, zugesagt: sichtbar.filter(s => s.ja === 'ja').length, entwurf: l.length - sichtbar.length, ng: [...new Set([...alle.flatMap(([, o]) => o.b.map(b => b[0])).filter(t => /: nicht gelesen$/.test(t)).map(t => t.split(':')[0])])] };
  }
  const tagK = s => { const d = s.o.u.slice(0, 10).split('.'); return WT[new Date(Date.UTC(+d[2], d[1] - 1, +d[0])).getUTCDay()] + ' ' + d[0] + '.' + d[1] + '., ' + s.o.u.slice(12, 23); };
  const WORT = { ja: ['zugesagt', C.mint], offen: ['noch nicht zugesagt', C.gelb], nein: ['abgelehnt', C.rot], '?': ['Zusage nicht einzeln gelesen', C.soft], ng: ['Zusage nicht gelesen', C.soft] };
  const zeile = s => `<li data-hja="${s.ja}"><b>${tagK(s)}</b><span>${s.o.n}</span><em style="--t:${WORT[s.ja][1]}">${WORT[s.ja][0]}</em></li>`;
  function block(i) {
    if (!MA[i]) return ''; const q = sicht(i), [n, ...rest] = q.kommt;
    const schirm = `<div class="hdg" role="group" aria-label="Telefon von ${q.m.n}"><div class="hdk"><b>Plan</b><small>Stand ${AN.stand.split(', ')[1] || AN.stand}</small></div>${n ? `<small class="hdn">${ZUSATZ.kern && n.von <= ZUSATZ.kern.jetzt ? 'Deine Schicht läuft' : 'Deine nächste Schicht'}</small><ul class="hds eins">${zeile(n)}</ul>` : `<p class="hdl">${q.l.length ? 'Diese Woche kommt keine Schicht mehr.' : 'Diese Woche ist keine Schicht für dich geplant.'}</p>`}${rest.length ? `<small class="hdn">Danach</small><ul class="hds">${rest.map(zeile).join('')}</ul>` : ''}${q.tun.length ? `<small class="hdn">Zu tun</small><ul class="hdt">${q.tun.slice(0, 4).map(t => `<li>${ico(t[0] === 'doc' ? 'doc' : 'check')}<span>${t[1]}</span></li>`).join('')}${q.tun.length > 4 ? `<li><span>und ${q.tun.length - 4} weitere</span></li>` : ''}</ul>` : ''}</div>`;
    const satz = [q.sichtbar.length ? `Zugesagt: ${q.zugesagt} von ${q.sichtbar.length} ${q.sichtbar.length === 1 ? 'Schicht' : 'Schichten'} dieser Woche.` : '', q.entwurf ? `${q.entwurf === 1 ? 'Eine Schicht ist' : q.entwurf + ' Schichten sind'} im Plan geändert, aber noch nicht gesendet: Auf dem Telefon steht noch der letzte gesendete Stand. Welcher das ist, ist hier nicht gelesen.` : ''].filter(Boolean).join(' ');
    return teil(`<h3>So sieht es ${q.m.n} auf dem Telefon</h3>${schirm}${satz ? `<p class="hdz">${satz}</p>` : ''}<p class="kleinp">Nachgebaut aus dieser Lesung, nicht vom Telefon abgelesen. Ob die Person den Plan geöffnet hat, hält die App nirgends fest: Eine Zusage zeigt, dass sie ihn gesehen hat.${q.ng.length ? ` Ebenso nicht gelesen: ${q.ng.join(', ')}.` : ''}</p>`, 'eng handy');
  }
  return { sicht, block };
})();
