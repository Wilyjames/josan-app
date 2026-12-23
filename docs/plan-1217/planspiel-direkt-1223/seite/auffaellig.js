/* ---------- AUFFÄLLIG: Was passt im Plan nicht zusammen? (Rezept vom 22.12., Zeile 7.5; C2-SIM-FREI) ----------
   Fünf Prüfungen auf den gelesenen Schichten, jede mit der Regel, die sie auslöst. Gemeldet wird eine Tatsache zum Nachsehen, nie ein Urteil über eine Person.
   1 zwei Schichten zur selben Zeit · 2 weniger als 11 Std. Ruhe · 3 mehr als 6 Tage am Stück · 4 mehr als 10 Std. Arbeit nach 45 Min. Pause · 5 ein Fahrzeug zur selben Zeit auf zwei Baustellen.
   Nur ab heute: Vergangenes lässt sich nicht mehr umplanen. Eine Schicht ohne Uhrzeit wird nicht geprüft und unten gezählt. */
const AUFFAELLIG = (() => {
  const L = x => (Array.isArray(x) ? x : []), RUHE = 660, PAUSE = 45, LANG = 600 + PAUSE, TAGE = 6, st = { a: -1 };
  const T1 = [
    ['doppelt', 'Zwei Schichten zur selben Zeit', 'x', 'Eine Person kann nur an einer Stelle arbeiten.', 'Eine der beiden Schichten neu besetzen.'],
    ['ruhe', 'Weniger als 11 Std. Ruhe', 'x', 'Zwischen zwei Schichten liegen 11 Std. Ruhe (Arbeitszeitgesetz).', 'Den Beginn verschieben oder die zweite Schicht neu besetzen.'],
    ['serie', 'Mehr als 6 Tage am Stück', 'w', 'Nach 6 Arbeitstagen folgt ein freier Tag.', 'Einen freien Tag einplanen.'],
    ['lang', 'Mehr als 10 Std. Arbeit am Tag', 'w', 'Gerechnet mit 45 Min. Pause. Mehr als 10 Std. sind nur mit Ausnahme erlaubt.', 'Eine längere Pause eintragen oder die Schicht kürzen.'],
    ['wagen', 'Ein Fahrzeug auf zwei Baustellen', 'x', 'Ein Fahrzeug kann zur selben Zeit nur an einem Ort sein.', 'Ein zweites Fahrzeug zuordnen.'],
  ];
  const tagW = t => KLAR.tagName(t), uhr = m => KLAR.uhr(m), nr = t => Math.round(Date.parse(t) / 864e5), wo = s => (BS[s.b] || {}).n || 'Baustelle nicht eingetragen', zeit = s => `${tagW(s.t)}, ${uhr(s.von)} bis ${uhr(s.bis)} Uhr`;
  /** Jede echte Schicht einmal je Träger (Person oder Kennzeichen) */
  function je(feld) {
    const ix = DK.idx(), M = new Map(), seh = new Set(); [...new Set(ix.je.values())].forEach(s => { if (s.von == null || s.bis == null) return; (feld === 'ma' ? L(s.ma) : [...new Set(L(s.w).map(d => ix.kz(OBJ[d].n)).filter(Boolean))]).forEach(k => { const x = `${k}|${s.b}|${s.von}|${s.bis}`; if (seh.has(x)) return; seh.add(x); const l = M.get(k); if (l) l.push(s); else M.set(k, [s]); }); });
    M.forEach(l => l.sort((a, b) => a.von - b.von || a.bis - b.bis)); return M;
  }
  function pruefe() {
    const ix = DK.idx(), jetzt = ZUSATZ.kern.jetzt, aus = { doppelt: [], ruhe: [], serie: [], lang: [], wagen: [] }, alle = [...new Set(ix.je.values())], ohne = alle.filter(s => s.von == null || s.bis == null).length;
    je('ma').forEach((l, i) => {
      const n = (MA[i] || {}).n; if (!n) return;
      l.forEach((s, k) => l.slice(k + 1).forEach(q => { if (q.bis <= jetzt) return; if (q.von < s.bis) aus.doppelt.push({ n, s: [s, q], t: `${wo(s)} und ${wo(q)}` }); }));
      l.forEach((s, k) => { const q = l[k + 1]; if (q && q.bis > jetzt && q.von >= s.bis && q.von - s.bis < RUHE) aus.ruhe.push({ n, s: [s, q], t: `Nur ${std((q.von - s.bis) / 60)} zwischen ${wo(s)} und ${wo(q)}` }); });
      const tage = [...new Set(l.map(s => s.t))].sort(); let a = 0; tage.forEach((t, k) => { if (k && nr(t) - nr(tage[k - 1]) !== 1) a = k; if (k - a + 1 > TAGE && (k === tage.length - 1 || nr(tage[k + 1]) - nr(t) !== 1)) { const e = l.filter(s => s.t === t).slice(-1)[0]; if (e.bis > jetzt) aus.serie.push({ n, s: [e], t: `${k - a + 1} Tage, von ${tagW(tage[a])} bis ${tagW(t)}` }); } });
    });
    const lg = new Map(); alle.forEach(s => { if (s.von == null || s.bis == null || s.bis <= jetzt || s.bis - s.von <= LANG) return; const k = `${s.b}|${s.von}|${s.bis}`; if (!lg.has(k)) lg.set(k, { n: wo(s), s: [s], t: `${std((s.bis - s.von - PAUSE) / 60)} Arbeit nach ${PAUSE} Min. Pause` }); }); aus.lang = [...lg.values()];
    je('w').forEach((l, k) => l.forEach((s, i) => l.slice(i + 1).forEach(q => { if (q.bis > jetzt && q.von < s.bis && q.b !== s.b) aus.wagen.push({ n: k, s: [s, q], t: `${wo(s)} und ${wo(q)}` }); })));
    Object.values(aus).forEach(l => l.sort((a, b) => a.s[a.s.length - 1].von - b.s[b.s.length - 1].von)); return { aus, ohne, n: alle.length };
  }
  function blatt() {
    if (!DK.idx().je.size) return '<p>Der Wochenplan ist nicht gelesen. Ohne ihn lässt sich nichts prüfen.</p>'; const P = pruefe(), q = T1[st.a];
    if (q) { const l = P.aus[q[0]]; return `<button class="mini" data-do="auffA:-1">${ico('back')}Alle Prüfungen</button><h3 class="emh">${q[1]}</h3><p>${q[3]}</p>${l.map(x => `<button class="fadl" data-do="auffD:${x.s[x.s.length - 1].d[0]}" style="--t:${TC[q[2]]}"><i class="pkt"></i><span><b>${x.n}</b><small>${x.t}</small>${x.s.map(s => `<small>${zeit(s)}</small>`).join('')}</span><small class="fadr">ansehen</small></button>`).join('') || '<p>Nichts gefunden.</p>'}${l.length ? `<p><b>Was hilft:</b> ${q[4]}</p>` : ''}`; }
    const n = Object.values(P.aus).reduce((a, l) => a + l.length, 0); return `<p>${n ? `<b>${zahl(n, 'Stelle passt', 'Stellen passen')} nicht zusammen.</b>` : '<b>Alles passt zusammen.</b>'} Geprüft sind die Schichten ab jetzt.</p>${T1.map((q, i) => { const k = P.aus[q[0]].length; return `<button class="fadl" data-do="auffA:${i}" style="--t:${k ? TC[q[2]] : C.mint}"><i class="pkt"></i><span><b>${q[1]}</b><small>${q[3]}</small></span><small class="fadr">${k || 'keine'}</small></button>`; }).join('')}${P.ohne ? `<p class="kleinp">${zahl(P.ohne, 'Schicht hat', 'Schichten haben')} keine Uhrzeit und ${P.ohne === 1 ? 'ist' : 'sind'} nicht geprüft.</p>` : ''}<p class="kleinp">Eine Auffälligkeit heißt: nachsehen. Gibt es eine Ausnahme, kennt sie die App, nicht dieses Blatt.</p>`;
  }
  const zeig = () => { fenster('Was passt nicht zusammen?', blatt(), 'empf'); $('fenster').scrollTop = 0; };
  Object.assign(ACT, { auffaellig: () => { st.a = -1; zeig(); }, auffA: n => { st.a = +n; zeig(); }, auffD: n => { zuF(); act('dk:' + n); } });
  SUCHL.push(['Was passt im Plan nicht zusammen?', 'Doppelt eingeteilt, zu wenig Ruhe, zu lange Schicht, Fahrzeug an zwei Orten', 'auffaellig', 'warn', C.gelb]); SUCHT.push('was passt im plan nicht zusammen auffaellig doppelt eingeteilt ruhezeit elf stunden zu lange schicht fahrzeug an zwei orten');
  LEGX.push(() => `<div class="dinge ohne"><button data-do="auffaellig">${ico('warn')}<b class="gtext">Was passt im Plan nicht zusammen?</b></button></div>`);
  return { pruefe, st };
})();
