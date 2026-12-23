/* ---------- TAGWAHL: den Tag im Verlauf wählen ----------
   Eine ruhige Zeile („‹ Gestern · Di 22.12.2026 ›“) und darunter, auf Wunsch, ein Monat. Früher stand hier ein Knopf je Tag, zuletzt 55 Stück.
   Wählbar ist jeder Tag, an dem im Verlauf etwas steht (TAGL). Der Strich unter der Zahl sagt, wie viel sich an dem Tag auf den Baustellen geändert hat.
   S.kal = 1: der Monat ist offen ; S.kalM: der gezeigte Monat „2026-12“, leer = der Monat des gewählten Tags. Beides bleibt, wenn ein neuer Stand die Seite ablöst.
   „Wochen davor“ setzt vergangen.js an die Marke davor. */
Object.assign(S, { kal: 0, kalM: '' });
const TAGWAHL = (() => {
  const MONAT = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'], WT = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], LANG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  const ISO = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }), de = t => t.split('-').reverse().join('.'), wt = t => new Date(t + 'T12:00:00Z').getUTCDay(), ZWEI = n => String(n).padStart(2, '0');
  const heute = () => KERN.tagVon(ZUSATZ.kern.jetzt), kurzT = t => WT[(wt(t) + 6) % 7] + ' ' + de(t), voll = t => LANG[wt(t)] + ', ' + de(t);
  let P = null, frisch = 0, ziel = '';
  /* je Tag: sein Datum, sein Platz in TAGL, seine Stufe 0 bis 4 (0 = nur Büro und App, sonst Viertel der Tage mit Änderungen) */
  function plan() {
    if (P) return P; const n = new Map(); if (NE) FAKT.forEach(f => { if (VERLAUFK.istBau(f)) n.set(f.tag, (n.get(f.tag) || 0) + 1); });
    const iso = NE ? TAGL.map(q => ISO.format(RE.t0 + EVT[q.i][0] * 1000)) : [], l = [...n.values()].sort((a, b) => a - b), viertel = [.25, .5, .75].map(q => l[Math.floor(q * (l.length - 1))]);
    return (P = { iso, nr: new Map(iso.map((t, i) => [t, i])), stufe: TAGL.map(q => { const z = n.get(q.t) || 0; return z ? 1 + viertel.filter(v => z > v).length : 0; }) });
  }
  const satz = i => { const k = VERLAUFK.kurz(VERLAUFK.vonTag(i)); return k.t.length ? k.t.join(', ') : plan().stufe[i] ? 'Änderungen auf den Baustellen' : 'auf den Baustellen nichts geändert'; };
  /* wohin die beiden Pfeile führen: immer zu einem Tag, an dem etwas steht */
  const davor = () => (S.verl === 1 ? TAGL.length - 1 : S.tag - 1), danach = () => (S.verl === 1 ? TAGL.length : S.tag + 1), monate = () => { const l = plan().iso; return [l[0].slice(0, 7), [heute(), l[l.length - 1]].sort()[1].slice(0, 7)]; };
  const plusM = (m, n) => { const [j, k] = m.split('-').map(Number), d = new Date(Date.UTC(j, k - 1 + n, 1)); return d.getUTCFullYear() + '-' + ZWEI(d.getUTCMonth() + 1); };
  function monat() {
    const p = plan(), an = S.verl ? '' : p.iso[S.tag], [von, bis] = monate(), m = S.kalM || (an || p.iso[p.iso.length - 1]).slice(0, 7), [j, k] = m.split('-').map(Number), H = heute(), leer = (new Date(Date.UTC(j, k - 1, 1)).getUTCDay() + 6) % 7, n = new Date(Date.UTC(j, k, 0)).getUTCDate(), tage = Array.from({ length: n }, (_, i) => m + '-' + ZWEI(i + 1));
    const da = tage.filter(t => p.nr.has(t)), rein = da.includes(ziel) ? ziel : da.includes(an) ? an : da[da.length - 1], neu = frisch; frisch = 0;
    const tag = t => { const i = p.nr.get(t), h = t === H ? ' heute' : '', z = +t.slice(8); return i == null ? `<span class="vkl${h}${t > H ? ' kommt' : ''}"${h ? ' title="Heute steht noch nichts im Verlauf"' : ''}>${z}</span>` : `<button class="s${p.stufe[i]}${h}${t === an ? ' an' : ''}" data-do="tag:${i}" data-t="${t}" tabindex="${t === rein ? 0 : -1}"${t === an ? ' aria-current="date"' : ''} title="${voll(t)}: ${satz(i)}" aria-label="${voll(t)}: ${satz(i)}">${z}<i></i></button>`; };
    const pfeil = (d, t, zu, l) => `<button class="vtp${l}" data-do="kalm:${d}" title="${t}" aria-label="${t}"${zu ? ' disabled' : ''}>${ico('next')}</button>`;
    return `<div class="vkal${neu ? ' frisch' : ''}" id="vkal" role="group" aria-label="Kalender"><div class="vkk"><b aria-live="polite">${MONAT[k - 1]} ${j}</b>${pfeil(-1, 'Monat davor', m <= von, ' l')}${pfeil(1, 'Monat danach', m >= bis, '')}</div>`
      + `<div class="vkg">${WT.map(t => `<small aria-hidden="true">${t}</small>`).join('')}${'<span></span>'.repeat(leer)}${tage.map(tag).join('')}</div>`
      + `<p class="vkw"><span aria-hidden="true"><i class="s1"></i><i class="s2"></i><i class="s3"></i><i class="s4"></i></span>wenig bis viel geändert</p>`
      + `<div class="vkf"><button class="${!S.verl && S.tag === TAGL.length - 1 ? 'an' : ''}" data-do="tag:${TAGL.length - 1}">${p.nr.has(H) ? 'Heute' : 'Neuester Tag'}</button><button class="${S.verl === 1 ? 'an' : ''}" data-do="verl:1">Letzte 24 Stunden</button><!--davor--></div></div>`;
  }
  /** Die Zeile mit dem gewählten Tag, darunter der Monat, wenn er offen ist */
  function zeile() {
    const p = plan(), H = heute(), t = p.iso[S.tag], v = davor(), d = danach(), [n, x] = S.verl === 1 ? ['Letzte 24 Stunden', ''] : [t === H ? 'Heute' : t === plusT(H, -1) ? 'Gestern' : LANG[wt(t)], t === H || t === plusT(H, -1) ? kurzT(t) : de(t)];
    const pfeil = (a, i, wort, l) => { const da = i >= 0 && i < TAGL.length, w = da ? `${wort}: ${kurzT(p.iso[i])}` : l ? 'Weiter zurück steht nichts im Verlauf' : 'Das ist der neueste Tag'; return `<button class="vtp${l}" data-do="${a}" title="${w}" aria-label="${w}"${da ? '' : ' disabled'}>${ico('next')}</button>`; };
    return `<div class="vtag${S.kal ? ' auf' : ''}"><div class="vtz" role="group" aria-label="Tag wählen">${pfeil('tagz', v, 'Tag davor', ' l')}<button class="vtn" data-do="kal:1" title="${S.kal ? 'Kalender schließen' : 'Einen anderen Tag wählen'}"><b>${n}</b>${x ? `<span>${x}</span>` : ''}</button>${pfeil('tagw', d, 'Tag danach', '')}<i></i><button class="vtk${S.kal ? ' an' : ''}" data-do="kal" aria-expanded="${!!S.kal}" aria-controls="vkal" title="${S.kal ? 'Kalender schließen' : 'Kalender öffnen'}" aria-label="${S.kal ? 'Kalender schließen' : 'Kalender öffnen'}">${ico(S.kal ? 'close' : 'cal')}</button></div>${S.kal ? monat() : ''}</div>`;
  }
  const el = q => document.querySelector('#tafelR ' + q), hin = q => { const e = el(q); if (e) e.focus({ preventScroll: false }); return e; }, taste = () => { const f = document.activeElement; return !!(f && f.closest && f.closest('.vtag') && f.matches(':focus-visible')); };
  function auf(an) { const k = taste(); S.kal = an; ziel = ''; if (an) { S.kalM = ''; frisch = 1; } tafelR(); if (k) hin(an ? '.vkg button[tabindex="0"]' : '.vtk'); else if (an) { const e = el('.vkal'); if (e) e.scrollIntoView({ block: 'nearest' }); } }
  /* Tastatur im Monat: links und rechts der Tag davor und danach, hoch und runter eine Woche, Bild auf und ab ein Monat. Immer nur zu Tagen, an denen etwas steht. */
  function lauf(t, taste2) {
    const l = plan().iso, i = l.indexOf(t), ab = z => { const k = l.findIndex(x => x >= z); return k < 0 ? l.length - 1 : k; }, bis = z => { let k = l.length - 1; while (k > 0 && l[k] > z) k--; return k; }, mt = l.map((x, k) => [x, k]).filter(q => q[0].slice(0, 7) === t.slice(0, 7)), gleich = n => plusM(t.slice(0, 7), n) + '-' + t.slice(8);
    const w = { ArrowLeft: () => i - 1, ArrowRight: () => i + 1, ArrowUp: () => bis(plusT(t, -7)), ArrowDown: () => ab(plusT(t, 7)), Home: () => mt[0][1], End: () => mt[mt.length - 1][1], PageUp: () => bis(gleich(-1)), PageDown: () => ab(gleich(1)) }[taste2]; if (!w) return false;
    const n = Math.max(0, Math.min(l.length - 1, w())); ziel = l[n]; S.kalM = ziel.slice(0, 7); tafelR(); hin(`.vkg [data-t="${ziel}"]`); return true;
  }
  document.addEventListener('keydown', e => {
    const k = document.getElementById('vkal'), o = e.target.closest ? e.target.closest('.vtag') : null; if ((!o && !k) || $('fenster').open || e.ctrlKey || e.metaKey || e.altKey) return; const halt = () => { e.preventDefault(); e.stopPropagation(); };
    if (e.key === 'Escape' && k) { halt(); const f = !!o; auf(0); if (f) hin('.vtk'); return; } if (!o) return;
    const t = e.target.closest('.vkg button'); if (t) { if (lauf(t.dataset.t, e.key)) halt(); return; }
    if (!e.target.closest('.vtz')) return; if (e.key === 'ArrowDown') { halt(); if (!k) auf(1); hin('.vkg button[tabindex="0"]'); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { halt(); act(e.key === 'ArrowLeft' ? 'tagz' : 'tagw'); }
  }, true);
  BEW.push(() => {
    Object.assign(ACT, { tagz: () => (davor() >= 0 ? act('tag:' + davor()) : undefined), tagw: () => (danach() < TAGL.length ? act('tag:' + danach()) : undefined), kal: () => auf(S.kal ? 0 : 1), kalm: n => { const [von, bis] = monate(), m = plusM(S.kalM || (S.verl ? bis : plan().iso[S.tag].slice(0, 7)), n); S.kalM = m < von ? von : m > bis ? bis : m; ziel = ''; return tafelR(); } });
    /* Ist ein Tag gewählt oder geht es woandershin, schließt sich der Monat ; mit der Tastatur bleibt man auf seinem Knopf */
    const a = act; act = s => { const zu = S.kal && /^(tag|verl|woche|modus|live|haus|ding|fall|tour|einst|auto|suche)/.test(s) && !/^tag[zw]$/.test(s), k = zu && taste(); if (zu) S.kal = 0; const r = a(s); if (k && S.modus === 1 && el('.vtk')) hin('.vtk'); return r; };
  });
  return { zeile, plan, auf };
})();
window.TAGWAHL = TAGWAHL;
