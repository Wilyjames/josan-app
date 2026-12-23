/* ---------- „Passen die Vorschläge für gemeinsame Fahrten noch?“ (L15): im Haus Fahrgemeinschaft ----------
   Die Seite rechnet das nicht selbst. Sie fragt die App ; die App liest, rechnet mit den Regeln von „Fahrgemeinschaft“ neu und vergleicht mit dem Gespeicherten.
   Hier wird nichts geschrieben: Speichern und Bestätigen bleibt in „Fahrgemeinschaft“. Vertrag: src/modules/planspielFassung/fahrt/vertrag.js (josan-app).
   S.fahrt = { tag, ohne: { Ort: [Kennung] } } ; bleibt beim Tausch der Daten stehen (e1-direkt.js), gefragt wird dann neu. */
const FAHRTNOCH = (() => {
  const KANAL = 'josan-planspiel', MARKE = 'josan-planspiel-fahrt-an', GEDULD = 20000, FRISCH = 60000; let A = null, ruf = '', am = 0, uhr = 0, still = 0, neuR = 0;
  const e = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), L = x => (Array.isArray(x) ? x : []);
  const da = () => { try { return window.parent !== window && window.parent.location.origin === location.origin && sessionStorage.getItem(MARKE) === '1'; } catch (x) { return false; } };
  const st = () => (S.fahrt = S.fahrt && typeof S.fahrt === 'object' ? S.fahrt : { tag: null, ohne: {} });
  const zeig = () => { if (S.haus === 'fahrgemeinschaft') malen(); };
  function fragen(neu) {
    ruf = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); am = Date.now(); still = 0; clearTimeout(uhr); const r = ruf;
    uhr = setTimeout(() => { if (ruf === r) { ruf = ''; still = 1; neuR = 0; zeig(); } }, GEDULD);
    parent.postMessage({ kanal: KANAL, v: 1, art: 'fahrt', ruf, ...(st().tag ? { tag: st().tag } : {}), ohne: st().ohne, ...(neu ? { neu: true } : {}) }, location.origin);
  }
  window.addEventListener('message', x => { const d = x.data; if (x.origin !== location.origin || x.source !== window.parent || !d || d.kanal !== KANAL || d.art !== 'fahrt-antwort' || d.ruf !== ruf) return; clearTimeout(uhr); ruf = ''; neuR = 0; A = d; zeig(); });
  const tagW = t => { const d = new Date(t + 'T12:00:00Z'); return ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][d.getUTCDay()] + ' ' + t.slice(8, 10) + '.' + t.slice(5, 7) + '.'; };
  const zeitW = z => { const d = new Date(z); return isNaN(d) ? '' : d.toLocaleString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' Uhr'; };
  const autos = (l, leer) => (L(l).length ? L(l).map(a => `<div class="fnw">${ico('car')}<span><b>${e(a.wagen)}</b>${a.plaetze ? `<small>${a.plaetze} ${a.plaetze === 1 ? 'Platz' : 'Plätze'} für Mitfahrer</small>` : ''}<span>Es fährt: ${e(a.fahrer || 'offen')}</span>${L(a.mit).length ? `<span>Mit: ${L(a.mit).map(m => e(m || 'Mitfahrer')).join(', ')}</span>` : ''}</span></div>`).join('') : `<p class="kleinp">${leer}</p>`);
  const TON = { gleich: C.mint, anders: C.gelb, nie: C.blau };
  function ort(o, i) {
    const off = L(o.alt).length + L(o.neu).length > 0, ohne = L(o.ohne), wer = L(o.fahrer).filter(f => ohne.includes(f.id)).map(f => e(f.name)).join(' und '), z = o.letzte || {};
    return `<div class="fno" data-fno="${e(o.stand)}" style="--t:${TON[o.stand] || C.soft}"><h4>${e(o.ort)}</h4><p><b>${e(o.satz)}</b></p>` + (o.stand === 'nie' && o.versorgt ? '' : `<div class="fnz"><div><small>Gespeichert</small><p class="kleinp">${z.gab ? `Letzte Analyse: ${z.zeit && zeitW(z.zeit) || 'Zeit nicht gespeichert'}. Ausgelöst von: ${e(z.ausloeser)}.` : 'Noch keine Analyse.'}</p>${z.gab ? autos(o.alt, 'Kein offener Vorschlag.') : ''}</div><div><small>${o.probe ? 'Probe: ohne ' + (wer || 'bisherigen Fahrer') + ' am Steuer' : 'Neu gerechnet'}</small>${autos(o.probe || o.neu, 'Zurzeit lässt sich keine gemeinsame Fahrt bilden.')}${L(o.gruppen).map(g => `<p class="kleinp">Ohne Fahrer: ${L(g.namen).map(e).join(', ')}.</p>`).join('')}${L(o.einzeln).map(p => `<p class="kleinp">${e(p.name)}: ${e(p.grund)}.</p>`).join('')}${o.schonUnterwegs ? `<p class="kleinp">${o.schonUnterwegs} ${o.schonUnterwegs === 1 ? 'Person hat' : 'Personen haben'} an diesem Tag schon eine Fahrt.</p>` : ''}</div></div>`)
      + (L(o.fahrer).length ? `<small class="fnt">Was, wenn jemand nicht fahren kann?</small><div class="chips">${o.fahrer.map((f, k) => `<button class="${ohne.includes(f.id) ? 'an' : ''}" aria-pressed="${ohne.includes(f.id)}" data-do="fahrtOhne:${i}:${k}">${e(f.name)} fährt nicht</button>`).join('')}</div>` : '')
      + `<p class="kleinp">${o.bestaetigt ? `Bestätigt: ${o.bestaetigt} ${o.bestaetigt === 1 ? 'Fahrt' : 'Fahrten'}.${off ? ' Alles andere ist nur ein Vorschlag.' : ''}` : off ? 'Nichts davon ist bestätigt. Es ist nur ein Vorschlag.' : 'Hier ist kein Vorschlag offen.'}</p></div>`;
  }
  function innen() {
    if (!da()) return '<p>Das rechnet die App, sobald das Planspiel in der App geöffnet ist. Hier ist es nicht gelesen.</p>';
    if (!ruf && !still && (!A || Date.now() - am > FRISCH)) fragen();
    if (still) return '<p role="status">Die App hat nicht geantwortet. Ob die Vorschläge noch passen, ist nicht bekannt.</p>';
    if (!A) return '<p role="status">Wird gerechnet …</p>';
    if (A.stand !== 'ok') return `<p role="status">${e(A.satz || 'Nicht gelesen.')}</p>`;
    if (!L(A.orte).length) return '<p>In den nächsten sieben Tagen fahren nirgends zwei Personen zur selben Baustelle.</p>';
    return `<p class="kleinp">Mit den Daten von ${zeitW(A.um)} neu gerechnet und mit dem Gespeicherten verglichen. Geändert wird dabei nichts.</p><div class="chips" role="group" aria-label="Tag">${L(A.tage).map(t => `<button class="${t === A.tag ? 'an' : ''}" aria-pressed="${t === A.tag}" data-do="fahrtTag:${e(t)}">${tagW(t)}</button>`).join('')}</div>${A.orte.map(ort).join('')}`;
  }
  ACT.fahrtTag = (n, t) => { st().tag = t; st().ohne = {}; fragen(); zeig(); };
  ACT.fahrtOhne = (n, i, k) => { const o = A && L(A.orte)[+i], f = o && L(o.fahrer)[+k]; if (!f) return; const l = L(st().ohne[o.ort]); st().tag = A.tag; st().ohne = { ...st().ohne, [o.ort]: l.includes(f.id) ? l.filter(q => q !== f.id) : [...l, f.id] }; fragen(); zeig(); };
  ACT.fahrtNeu = () => { neuR = 1; fragen(true); zeig(); };
  ACT.fahrtAuf = () => GESTEN.hin([A.pfad, 'Fahrgemeinschaft', 0]);
  const block = () => { const i = innen(); return teil(`<h3>Passen die Vorschläge für gemeinsame Fahrten noch?</h3>${i}${da() && (A || still) ? `<div class="paar eng">${kn('fahrtNeu', neuR ? 'Wird gerechnet …' : 'Neu rechnen', 'undo', 'neben', neuR ? 'disabled' : '')}${A && A.pfad ? kn('fahrtAuf', 'Fahrgemeinschaft öffnen', 'arrow', 'neben') : ''}</div>` : ''}`, 'eng fahrtn'); };
  return { block, da, get antwort() { return A; } };
})();
