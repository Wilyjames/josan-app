/* ---------- „Wo es hängt“: der vierte Teil des Überblicks ----------
   1. Wartezeit: wie lange seit dem letzten Schritt nichts mehr passiert ist, das Längste zuerst.
   2. Offene Stunden, zusammengezählt: Schicht → Person → Bereich → Betrieb. Gezählt in Minuten, jede Schicht genau einmal: Die Summen gehen auf jeder Stufe auf.
   3. Fristen: eingestellt gegen gemessen, wie oft rechtzeitig.
   Quellen: Verlauf der Fälle (`f.ev`), die Schichten in Gefahr (UEBER.lage), `D2.kz.fristen` und die Warnungen der App (`kom.warn`). Was fehlt, steht als „nicht gelesen“ da. */
const LIEGT = (() => {
  const L = x => (Array.isArray(x) ? x : []), jetzt = () => ZUSATZ.kern.jetzt, titel = f => KLAR.fkt(KLAR.titel(f)), lg = f => f.f.lage || {}, werT = f => (f ? lg(f).wer || f.wer : ''), stdM = m => komma(Math.round(m / 6) / 10) + ' Std.';
  /** Dauer in Worten: „35 Min.“, „3 Std. 20 Min.“, „9 Tage 5 Std.“ */
  function dauer(min) { const m = Math.max(0, Math.round(min)), h = Math.floor(m / 60), t = Math.floor(h / 24); return t >= 2 ? `${t} Tage${h % 24 ? ` ${h % 24} Std.` : ''}` : h ? `${h} Std.${m % 60 ? ` ${m % 60} Min.` : ''}` : `${m} Min.`; }
  const uhrT = ms => { const m = Math.floor(ms / 6e4); return `${KERN.tagVon(m).split('-').reverse().join('.')}, ${KLAR.uhr(m)} Uhr`; };
  /* Eine Prüfung oder eine Erinnerung bringt den Fall nicht weiter: Sie zählt nicht als Schritt. */
  const KEIN = /^(Zuletzt geprüft|Letzte Erinnerung|An fällige Aufgabe erinnert)|erinner/i;
  function warten() {
    const da = [], ohne = [];
    FALL.filter(f => f.id !== 'lohn-aussen').forEach(f => { const e = L(f.f.ev).map(q => [Date.parse(q[0]), q[1]]).filter(q => q[0] && q[0] <= jetzt() * 6e4 && !KEIN.test(q[1])).sort((a, b) => b[0] - a[0])[0]; if (e) da.push({ f, ms: e[0], min: jetzt() - e[0] / 6e4, was: KLAR.kurzJahr(KLAR.ereig(e[1])) }); else ohne.push({ f }); });
    /* Laufende Abläufe: Die Zeit, seit der jetzige Schritt offen ist, schickt die App als neunten Wert (Zeitpunkt). */
    L((RE.ab || {}).l).forEach(q => { const s = L(q[7]).find(x => x[2] === 'jetzt'), ms = typeof q[8] === 'string' ? Date.parse(q[8]) : 0, x = { ab: q, was: s ? KLAR.fkt(s[0]) : '', wer: s ? PN[s[1]] : '' }; if (ms) da.push({ ...x, ms, min: jetzt() - ms / 6e4 }); else ohne.push(x); });
    da.sort((a, b) => b.min - a.min); return { da, ohne };
  }
  const wartZ = (q, ohne) => (q.f ? { t: titel(q.f), u: ohne ? `Kein Schritt mit Uhrzeit im Verlauf · dran: ${werT(q.f)}` : `Letzter Schritt: ${q.was}, ${uhrT(q.ms)} · dran: ${werT(q.f)}`, z: q.f.z, d: -1, do: 'fallId:' + q.f.id, r: ohne ? '' : dauer(q.min) } : { t: KLAR.fkt(q.ab[0]), u: `Schritt ${q.ab[2]} von ${q.ab[3]}: ${q.was}${q.wer ? ' · dran: ' + q.wer : ''}${ohne ? ' · Beginn des Schritts nicht gelesen' : `, offen seit ${uhrT(q.ms)}`}`, z: 'w', d: -1, i: 'route', r: ohne ? '' : dauer(q.min) });
  /* ---------- Offene Stunden: Betrieb → Bereich → Person → Schicht ---------- */
  function summen() {
    const A = UEBER.lage(); if (!A) return null; const B = new Map(); let min = 0, ohne = 0;
    A.rot.forEach(s => { const f = s.f ? FALLE(s.f) : null, m = s.std == null ? 0 : Math.round(s.std * 60), b = f ? PN[f.werc] || f.wer : 'Noch kein Fall', p = f ? lg(f).person || (lg(f).wer && lg(f).wer !== b ? lg(f).wer : 'Person nicht eingetragen') : 'Person nicht eingetragen'; if (s.std == null) ohne++; min += m; if (!B.has(b)) B.set(b, { n: b, min: 0, p: new Map() }); const x = B.get(b); x.min += m; if (!x.p.has(p)) x.p.set(p, { n: p, min: 0, l: [] }); const y = x.p.get(p); y.min += m; y.l.push({ ...s, m }); });
    const ab = (a, b) => b.min - a.min; return { min, ohne, n: A.rot.length, b: [...B.values()].sort(ab).map(x => ({ ...x, p: [...x.p.values()].sort(ab) })) };
  }
  const zeileS = s => `<button class="zeile folge liegS" data-min="${s.m}" ${s.f ? `data-do="fallId:${s.f}"` : s.d >= 0 ? `data-do="dingX:${s.d}"` : 'disabled'}><strong>${s.bn}<small>${KLAR.tagName(s.tag).replace(/^./, c => c.toUpperCase())}, ${KLAR.uhr(s.von)}–${KLAR.uhr(s.bis)} Uhr${s.gr ? ' · ' + s.gr : ''}</small></strong><span class="st">${s.std == null ? 'ohne Uhrzeit' : stdM(s.m)}${ico('next')}</span></button>`;
  const klapp = (n, u, m, h, art, auf) => `<details class="uebgr liegG" data-art="${art}" data-min="${m}"${auf ? ' open' : ''}><summary class="zeile"><strong>${n}<small>${u}</small></strong><span class="st">${stdM(m)}${ico('next')}</span></summary><div class="liste">${h}</div></details>`;
  function summenAuf() {
    const q = summen(); if (!q) return fenster('Offene Stunden', `<p>${NGW}: Der Wochenplan fehlt in dieser Lesung.</p>`);
    fenster(`Offene Stunden: ${stdM(q.min)}`, `<p>Der ganze Betrieb, ${zahl(q.n, 'Schicht', 'Schichten')} in Gefahr. Jede Schicht zählt einmal, bei dem Bereich, der dran ist. ${q.ohne ? `${zahl(q.ohne, 'Schicht', 'Schichten')} ohne Uhrzeit ${q.ohne === 1 ? 'zählt' : 'zählen'} mit 0 Std.` : ''}</p>` + (q.b.length ? `<div class="liegB" data-min="${q.min}">${q.b.map((b, i) => klapp(b.n, zahl(b.p.reduce((n, p) => n + p.l.length, 0), 'Schicht', 'Schichten'), b.min, b.p.map(p => klapp(p.n, zahl(p.l.length, 'Schicht', 'Schichten'), p.min, p.l.map(zeileS).join(''), 'person', b.p.length === 1)).join(''), 'bereich', i === 0)).join('')}</div>` : '<p>Keine Schicht ist in Gefahr.</p>') + `<div class="paar" style="margin-top:14px">${kn('zu', 'Schließen', 'check')}</div>`);
  }
  /* ---------- Fristen: eingestellt gegen gemessen ---------- */
  function fristen() {
    const K = (REST.kz || {}).fristen; if (Array.isArray(K)) return { da: 1, l: K.map(q => ({ n: q.name, soll: q.eingestellt, ist: q.gemessen, ok: q.rechtzeitig, von: q.erledigt, dazu: [q.offen && `${q.offen} noch offen`, q.zuSpaet && `${q.zuSpaet} erst nach der Frist gemeldet, nicht mitgezählt`, q.still && `${q.still} nicht mehr gemeldet, aber nicht erledigt`].filter(Boolean).join(', '), d: L(q.l) })).sort((a, b) => (a.von ? a.ok / a.von : 2) - (b.von ? b.ok / b.von : 2)) };
    const W = typeof KOM !== 'undefined' && KOM && KOM.warn; return W && L(W.regeln).length ? { da: 0, l: W.regeln.filter(q => q[2]).map(q => ({ n: q[0], ist: q[3], zu: q[2], von: q[1], spaet: q[5] })).sort((a, b) => b.ist - a.ist), seit: W.seit, bis: W.bis } : null;
  }
  const h1 = v => (v == null ? NGW : komma(Math.round(v * 10) / 10) + ' Std.');
  function fristenAuf() {
    const F = fristen(); if (!F) return fenster('Fristen: eingestellt und gemessen', `<p>${NGW}: Wie lange die Schritte wirklich dauern, hat die App nicht mitgeschickt.</p><div class="paar" style="margin-top:14px">${kn('zu', 'Schließen', 'check')}</div>`); const de = t => t.split('-').reverse().join('.');
    fenster('Fristen: eingestellt und gemessen', `<p>${F.da ? 'Das Schwächste zuerst. Gemessen ist die Mitte der erledigten Fälle: Die Hälfte ging schneller, die Hälfte langsamer.' : `Gemessen vom ${de(F.seit)} bis ${de(F.bis)}: die Mitte der Zeit von der ersten Meldung bis zum Schließen. Die eingestellte Frist und wie oft sie gehalten wurde, sind ${NGW}.`}</p><div class="liste">${F.l.map(q => `<div class="zeile liegF"><strong>${q.n}<small>${F.da ? `eingestellt ${h1(q.soll)}, ${q.ist == null ? 'noch nicht gemessen' : 'gemessen ' + h1(q.ist)}${q.dazu ? '. ' + q.dazu.replace(/^./, c => c.toUpperCase()) : ''}` : `gemessen ${h1(q.ist)} · ${q.zu} von ${q.von} geschlossen${q.spaet ? `, ${q.spaet} offen nach der Frist` : ''}`}</small></strong><span class="st" style="color:${F.da && q.von ? (q.ok / q.von < .5 ? C.rot : q.ok < q.von ? C.gelb : C.mint) : C.soft}">${F.da ? (q.von ? `${q.ok} von ${q.von} rechtzeitig` : 'noch nichts erledigt') : ''}</span></div>`).join('')}</div><div class="paar" style="margin-top:14px">${!F.da ? kn('vwarn', 'Alle Warnungen', '', 'neben') : ''}${kn('zu', 'Schließen', 'check')}</div>`);
  }
  /* ---------- Der Teil im Überblick ---------- */
  function wartenAuf(i) { const q = warten(), v = [{ n: 'Steht seit', l: q.da.map(x => wartZ(x)) }, { n: 'Ohne Uhrzeit', l: q.ohne.map(x => wartZ(x, 1)) }]; return UEBER.liste('Wo etwas stehen geblieben ist', 'liegW', 'x', v, i, 'Die Zeit seit dem letzten Schritt, das Längste zuerst. Prüfungen und Erinnerungen zählen nicht als Schritt.'); }
  function teilT() {
    const ohneF = UNGELESEN.has('faelle'), w = ohneF ? null : warten(), s = summen(), F = fristen(), b = s && s.b[0], f0 = F && F.l[0], z = (d, t, u, r) => `<button class="zeile folge uebz liegZ" data-do="${d}"><strong>${t}<small>${u}</small></strong><span class="st"><b>${r}</b>${ico('next')}</span></button>`;
    return teil(`<h2 class="uebh">Wo es hängt</h2><div class="liste">` + (w && w.da.length ? z('liegW:x:0', 'Steht am längsten', `${w.da[0].f ? titel(w.da[0].f) : KLAR.fkt(w.da[0].ab[0])}. Dazu ${zahl(w.da.length - 1, 'weitere Sache', 'weitere Sachen')}`, dauer(w.da[0].min)) : z('liegW:x:1', 'Steht am längsten', ohneF ? 'Die Fälle sind nicht gelesen.' : 'Kein Fall hat einen Schritt mit Uhrzeit.', ohneF ? NGW : '–'))
      + z('liegS', 'Offene Stunden, zusammengezählt', s ? (b ? `Am meisten bei: ${b.n}, ${stdM(b.min)}` : 'Keine Schicht ist in Gefahr.') : 'Der Wochenplan ist nicht gelesen.', s ? stdM(s.min) : NGW)
      + z('liegF', 'Fristen: eingestellt und gemessen', F && f0 ? `${f0.n}: ${F.da ? `eingestellt ${h1(f0.soll)}, ` : ''}${F.da && f0.ist == null ? 'noch nicht gemessen' : 'gemessen ' + h1(f0.ist)}` : 'Wie lange die Schritte wirklich dauern, ist nicht mitgeschickt.', F && f0 ? (F.da ? (f0.von ? `${f0.ok} von ${f0.von}` : '–') : h1(f0.ist)) : NGW) + '</div>', 'eng uebt" id="ueb-h');
  }
  return { teil: teilT, warten, summen, fristen, dauer, wartenAuf, summenAuf, fristenAuf };
})();
window.LIEGT = LIEGT;
Object.assign(ACT, { liegW: (n, v, w) => LIEGT.wartenAuf(+w || 0), liegS: () => LIEGT.summenAuf(), liegF: () => LIEGT.fristenAuf() });
