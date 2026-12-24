/* ---------- TAGWAHL: der Kalender im Verlauf ----------
   Oben eine Zeile („‹ Gestern · Di 22.12.2026 ›“), darunter ein ganzer Monat. Er ist von selbst offen ; wer ihn zuklappt, findet ihn auf diesem Gerät zu.
   Jeder Tag sagt ohne Antippen, was war: Die Füllung wird kräftiger, je mehr sich auf den Baustellen geändert hat. Roter Punkt: eine Absage oder ein Notfall. Gelber Punkt: ein Fall, der an dem Tag begann, ist noch offen.
   Unter der Maus, mit dem Fokus oder nach langem Drücken sagt eine Blase den Tag in Worten. Wählbar ist jeder Tag, an dem im Verlauf etwas steht (TAGL).
   Mehrere Tage: mit der Maus ziehen, mit dem Finger lange drücken und ziehen, mit der Tastatur Umschalt und Pfeile, dann Enter. Die Stadt spielt diese Tage ab (S.zr = [erster, letzter Tag]).
   S.kal = 1: der Monat ist offen ; S.kalM: der gezeigte Monat „2026-12“, leer = der Monat des gewählten Tags. Beides bleibt, wenn ein neuer Stand die Seite ablöst.
   Ein Tipp auf den Monatsnamen zeigt das ganze Jahr (S.kalJ = das gezeigte Jahr, 0 = der Monat): zwölf kleine Monate mit denselben Farben, ein Tipp öffnet einen. „nicht gelesen“ und „kommt noch“ stehen dort als Wort.
   „Wochen davor“ setzt vergangen.js an die Marke davor. */
Object.assign(S, { kal: 1, kalM: '', kalJ: 0, zr: null }); try { if (localStorage.getItem('josan-ps-kal') === '0') S.kal = 0; } catch (e) { /* dieser Browser merkt sich nichts: Der Kalender ist offen */ }
const TAGWAHL = (() => {
  const MONAT = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'], WT = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], LANG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  const ISO = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }), de = t => t.split('-').reverse().join('.'), wt = t => new Date(t + 'T12:00:00Z').getUTCDay(), ZWEI = n => String(n).padStart(2, '0');
  const heute = () => KERN.tagVon(ZUSATZ.kern.jetzt), kurzT = t => WT[(wt(t) + 6) % 7] + ' ' + de(t), voll = t => LANG[wt(t)] + ', ' + de(t);
  let P = null, frisch = '', ziel = '';
  /* je Tag: sein Datum, sein Platz in TAGL, seine Stufe 0 bis 4 (0 = nur Büro und App, sonst Viertel der Tage mit Änderungen) */
  function plan() {
    if (P) return P; const n = new Map(); if (NE) FAKT.forEach(f => { if (VERLAUFK.istBau(f)) n.set(f.tag, (n.get(f.tag) || 0) + 1); });
    const iso = NE ? TAGL.map(q => ISO.format(RE.t0 + EVT[q.i][0] * 1000)) : [], l = [...n.values()].sort((a, b) => a - b), viertel = [.25, .5, .75].map(q => l[Math.floor(q * (l.length - 1))]);
    return (P = { iso, nr: new Map(iso.map((t, i) => [t, i])), stufe: TAGL.map(q => { const z = n.get(q.t) || 0; return z ? 1 + viertel.filter(v => z > v).length : 0; }) });
  }
  const satzL = l0 => { const k = VERLAUFK.kurz(l0), u = Math.max(k.raus, k.rein), l = [k.zu ? zahl(k.zu, 'Zusage', 'Zusagen') : '', k.ab ? zahl(k.ab, 'Absage', 'Absagen') : '', u ? u + ' umgeteilt' : '', k.da ? k.da + ' eingecheckt' : ''].filter(Boolean); return l.length ? l.join(', ') : l0.some(VERLAUFK.istBau) ? 'Änderungen auf den Baustellen' : 'auf den Baustellen nichts geändert'; }, satz = i => satzL(VERLAUFK.vonTag(i));
  /* Der Zeitraum: welche Tage mit Einträgen, welche Einträge, wie er heißt. Gemerkt, damit beim Abspielen nichts neu gerechnet wird. */
  let ZR = { k: '' }; const zrVon = (a, b) => { const k = a + b; if (ZR.k === k) return ZR; const p = plan(), i = p.iso.map((t, n) => n).filter(n => p.iso[n] >= a && p.iso[n] <= b), l = i.flatMap(n => VERLAUFK.vonTag(n)); return (ZR = { k, a, b, i, l, bau: l.filter(VERLAUFK.istBau).map(q => q.i) }); };
  const zr = () => { if (!S.zr) return null; const z = zrVon(...S.zr); return z.l.length ? z : (S.zr = null); };
  const zrName = (a, b) => `${+a.slice(8)}.${a.slice(0, 7) === b.slice(0, 7) ? '' : +a.slice(5, 7) + '.'} bis ${+b.slice(8)}.${b.slice(5, 7)}.`, zrTage = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5) + 1;
  /** der nächste Eintrag beim Abspielen, -1 = zu Ende. Im Zeitraum nur, was sich auf den Baustellen geändert hat. */
  const weiter = () => { const z = zr(); if (!z) return S.vf < NF - 1 ? S.vf + 1 : -1; const v = (z.bau.length ? z.bau : z.l.map(q => q.i)).find(i => i > S.vf); return v == null ? -1 : v; };
  /* Rot nur, wenn an dem Tag wirklich eine Absage oder ein Notfall eingetragen ist */
  const notfall = i => VERLAUFK.vonTag(i).filter(q => /notfall|unfall/.test(q.a)).length, rot = i => VERLAUFK.kurz(VERLAUFK.vonTag(i)).ab > 0 || notfall(i) > 0;
  /* Gelb: Fälle dieses Profils, die an dem Tag begonnen haben und noch offen sind. Ohne gelesene Fälle steht kein Punkt da. */
  const tagAus = s => { const a = /^(\d{4}-\d\d-\d\d)/.exec(s || ''), b = /^(\d\d)\.(\d\d)\.(\d{4})/.exec(s || ''); return a ? a[1] : b ? `${b[3]}-${b[2]}-${b[1]}` : ''; };
  const offene = () => { const m = new Map(); if (!UNGELESEN.has('faelle')) for (const f of faelleVon(S.profil)) { const t = tagAus((f.f.lage || {}).seit) || tagAus(f.f.seit); if (t) m.set(t, (m.get(t) || 0) + 1); } return m; };
  /* Feiertage in Rheinland-Pfalz, dazu Heiligabend und Silvester. Ostern nach Gauß. */
  const FEST = {}, feste = j => { if (FEST[j]) return FEST[j]; const a = j % 19, b = Math.floor(j / 100), c = j % 100, d = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - (c % 4)) % 7, f = d + e - 7 * Math.floor((a + 11 * d + 22 * e) / 451) + 114, o = `${j}-${ZWEI(Math.floor(f / 31))}-${ZWEI(f % 31 + 1)}`;
    return (FEST[j] = { [`${j}-01-01`]: 'Neujahr', [plusT(o, -2)]: 'Karfreitag', [plusT(o, 1)]: 'Ostermontag', [`${j}-05-01`]: 'Tag der Arbeit', [plusT(o, 39)]: 'Christi Himmelfahrt', [plusT(o, 50)]: 'Pfingstmontag', [plusT(o, 60)]: 'Fronleichnam', [`${j}-10-03`]: 'Tag der Deutschen Einheit', [`${j}-11-01`]: 'Allerheiligen', [`${j}-12-24`]: 'Heiligabend', [`${j}-12-25`]: '1. Weihnachtstag', [`${j}-12-26`]: '2. Weihnachtstag', [`${j}-12-31`]: 'Silvester' }); }, fest = t => feste(+t.slice(0, 4))[t] || '';
  const kwVon = t => { const d = new Date(t + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7)); return Math.ceil(((d - Date.UTC(d.getUTCFullYear(), 0, 1, 12)) / 864e5 + 1) / 7); };
  /** Ein Tag in Worten: [Datum, was war] */
  function worte(t, of) {
    const p = plan(), i = p.nr.get(t), H = heute(), n = of.get(t), F = fest(t), w = i != null ? [satz(i), notfall(i) ? zahl(notfall(i), 'Notfall', 'Notfälle') : ''].filter(Boolean).join(', ') : t > H ? 'kommt noch' : NACHLESEN.fehlt(t) ? NACHLESEN.wort(t) : t < p.iso[0] && !(typeof BUEHNE !== 'undefined' && BUEHNE) /* nur die Kopie ohne App weiß nichts von den Tagen davor ; in der App sind sie gelesen und leer */ ? 'nicht gelesen, der Verlauf beginnt am ' + de(p.iso[0]).slice(0, 6) : t === H ? 'noch nichts eingetragen' : 'nichts eingetragen';
    return [WT[(wt(t) + 6) % 7] + ' ' + de(t).slice(0, 6), [F, w, n ? zahl(n, 'Fall', 'Fälle') + ' offen geblieben' : ''].filter(Boolean).join(' · ')];
  }
  /* wohin die beiden Pfeile führen: immer zu einem Tag, an dem etwas steht */
  const davor = () => (S.verl === 1 ? TAGL.length - 1 : (zr() ? zr().i[0] : S.tag) - 1), danach = () => (S.verl === 1 ? TAGL.length : (zr() ? zr().i[zr().i.length - 1] : S.tag) + 1), gelesenAb = () => plan().iso[0].slice(0, 7), monate = () => { const l = plan().iso; return [RE.vs ? plusM(l[0].slice(0, 7), -12) : l[0].slice(0, 7), [heute(), l[l.length - 1]].sort()[1].slice(0, 7)]; };
  const plusM = (m, n) => { const [j, k] = m.split('-').map(Number), d = new Date(Date.UTC(j, k - 1 + n, 1)); return d.getUTCFullYear() + '-' + ZWEI(d.getUTCMonth() + 1); };
  /** Das ganze Jahr: je Monat ein Knopf mit seinen Tagen als kleine Flächen */
  function jahr() {
    const p = plan(), [von, bis] = monate(), H = heute(), of = offene(), j0 = +von.slice(0, 4), j1 = +bis.slice(0, 4), j = S.kalJ = Math.max(j0, Math.min(j1, S.kalJ)), an = S.verl ? '' : p.iso[S.tag], wahl = S.kalM || (an || p.iso[p.iso.length - 1]).slice(0, 7);
    const pfeil = (d, zu, l) => { const t = d < 0 ? 'Jahr davor' : 'Jahr danach'; return `<button class="vtp${l}" data-do="kalj:${j + d}" title="${t}" aria-label="${t}"${zu ? ' disabled' : ''}>${ico('next')}</button>`; };
    const mon = k => {
      const m = j + '-' + ZWEI(k), aus = m < von || m > bis, name = MONAT[k - 1]; if (!aus && RE.vs && m < gelesenAb()) return `<button class="vkjm" data-do="kalmon:${m}" data-m="${m}" title="noch nicht gelesen"><b>${name}</b><em>noch nicht gelesen</em></button>`; if (aus) return `<span class="vkjm" data-m="${m}"><b>${name}</b><em>${m > H.slice(0, 7) ? 'kommt noch' : 'nicht gelesen'}</em></span>`;
      const n = new Date(Date.UTC(j, k, 0)).getUTCDate(), leer = (new Date(Date.UTC(j, k - 1, 1)).getUTCDay() + 6) % 7; let da = 0, r = 0, g = 0;
      const z = Array.from({ length: n }, (_, i) => { const t = m + '-' + ZWEI(i + 1), q = p.nr.get(t), R = q != null && rot(q); if (q != null) da++; if (R) r++; if (of.has(t)) g++; return `<i class="${q != null ? 's' + p.stufe[q] : 'l'}${R ? ' r' : of.has(t) ? ' g' : ''}${t === H ? ' h' : ''}${t === an ? ' an' : ''}"${i ? '' : ` style="grid-column:${leer + 1}"`}></i>`; }).join('');
      const w = [zahl(da, 'Tag', 'Tage') + ' mit Einträgen', r ? `${zahl(r, 'Tag', 'Tage')} mit Absage oder Notfall` : '', g ? `an ${zahl(g, 'Tag', 'Tagen')} noch etwas offen` : ''].filter(Boolean).join(', ');
      return `<button class="vkjm${m === wahl ? ' an' : ''}" data-do="kalmon:${m}" data-m="${m}" title="${w}" aria-label="${name} ${j}: ${w}"${m === wahl ? ' aria-current="true"' : ''}><b>${name}</b><span class="vkjt" aria-hidden="true">${z}</span></button>`;
    };
    return `<div class="vkal vkjahr" id="vkal" role="group" aria-label="Kalender, ganzes Jahr"><div class="vkk"><b aria-live="polite">${j}</b>${pfeil(-1, j <= j0, ' l')}${pfeil(1, j >= j1, '')}</div><div class="vkjg">${Array.from({ length: 12 }, (_, i) => mon(i + 1)).join('')}</div>`
      + `<p class="vkw"><span><i class="s1"></i><i class="s2"></i><i class="s3"></i><i class="s4"></i> mehr</span><span><i class="r"></i> Absage, Notfall</span><span><i class="g"></i> noch offen</span></p><div class="vkf"><button data-do="kalmon:${wahl}">Zurück zum Monat</button></div></div>`;
  }
  function monat() {
    if (S.kalJ) return jahr();
    const p = plan(), an = S.verl ? '' : p.iso[S.tag], [von, bis] = monate(), m = S.kalM || (an || p.iso[p.iso.length - 1]).slice(0, 7), [j, k] = m.split('-').map(Number), H = heute(), Z = S.verl ? null : zr(), leer = (new Date(Date.UTC(j, k - 1, 1)).getUTCDay() + 6) % 7, n = new Date(Date.UTC(j, k, 0)).getUTCDate(), tage = Array.from({ length: n }, (_, i) => m + '-' + ZWEI(i + 1));
    const da = tage.filter(t => p.nr.has(t)), rein = da.includes(ziel) ? ziel : da.includes(an) ? an : da[da.length - 1], offenV = tage.some(NACHLESEN.fehlt), neu = frisch, of = offene(); frisch = '';
    const tag = t => {
      const i = p.nr.get(t), F = fest(t), kl = [t === H ? 'heute' : '', wt(t) % 6 ? '' : 'we', F ? 'fest' : '', t > H ? 'kommt' : '', i == null && t < p.iso[0] ? 'ungel' : '', Z && t >= Z.a && t <= Z.b ? 'im' + (t === Z.a ? ' ima' : '') + (t === Z.b ? ' ime' : '') : ''].filter(Boolean).join(' '), z = +t.slice(8), [d, x] = worte(t, of), pk = `<i>${i != null && rot(i) ? '<b class="r"></b>' : ''}${of.has(t) ? '<b class="g"></b>' : ''}</i>`;
      if (i == null && NACHLESEN.fehlt(t)) return `<button class="vkl ungel ${kl}" data-do="vlesen:${t}" data-d="${t}" data-w="${d}|${x}" tabindex="-1" aria-label="${voll(t)}: ${x}">${z}${pk}</button>`;
      return i == null ? `<span class="vkl ${kl}" data-d="${t}" data-w="${d}|${x}">${z}${pk}<em>${x}</em></span>` : `<button class="s${p.stufe[i]} ${kl}${t === an ? ' an' : ''}" data-do="tag:${i}" data-t="${t}" data-d="${t}" data-w="${d}|${x}" tabindex="${t === rein ? 0 : -1}"${t === an ? ' aria-current="date"' : ''} aria-label="${voll(t)}: ${x}">${z}${pk}</button>`;
    };
    const wochen = []; for (let i = -leer; i < n; i += 7) { const T = Array.from({ length: 7 }, (_, q) => tage[i + q] || ''), e = T.find(Boolean); wochen.push(`<small class="kw" title="Kalenderwoche ${kwVon(e)}">${kwVon(e)}</small>${T.map(t => (t ? tag(t) : '<span></span>')).join('')}`); }
    const F = tage.filter(fest), vorT = tage.filter(NACHLESEN.fehlt), liest = vorT.some(NACHLESEN.kommt);
    const pfeil = (d, t, zu, l) => `<button class="vtp${l}" data-do="kalm:${d}" title="${t}" aria-label="${t}"${zu ? ' disabled' : ''}>${ico('next')}</button>`;
    return `<div class="vkal${neu ? ' ' + neu : ''}" id="vkal" role="group" aria-label="Kalender"><div class="vkk"><button class="vkj" data-do="kalj:${j}" title="Das ganze Jahr zeigen"><b aria-live="polite">${MONAT[k - 1]} <span>${j}</span></b>${ico('next')}</button>${pfeil(-1, 'Monat davor', m <= von, ' l')}${pfeil(1, 'Monat danach', m >= bis, '')}</div>`
      + `<div class="vkg"><small class="kw" title="Kalenderwoche">KW</small>${WT.map((t, i) => `<small aria-hidden="true"${i > 4 ? ' class="we"' : ''}>${t}</small>`).join('')}${wochen.join('')}</div>`
      + (offenV ? `<p class="vkh vkv" role="status">${liest ? `Der Verlauf ab ${NACHLESEN.kurz(S.vab)} wird gelesen.` : `Gelesen ist der Verlauf ab ${NACHLESEN.kurz(NACHLESEN.seit())} Ein Tipp auf einen Tag davor holt ihn.`}</p>` : '')
      + (F.length ? `<p class="vkfe">${F.map(t => `<span><b>${+t.slice(8)}.</b> ${fest(t)}</span>`).join('')}</p>` : '')
      + `<p class="vkw"><span><i class="s1"></i><i class="s2"></i><i class="s3"></i><i class="s4"></i> mehr</span><span><i class="r"></i> Absage, Notfall</span><span><i class="g"></i> noch offen</span></p><p class="vkh">${matchMedia('(pointer:coarse)').matches ? 'Lange drücken und ziehen' : 'Ziehen'}: mehrere Tage abspielen</p>`
      + `<div class="vkf"><button class="${!S.verl && !Z && S.tag === TAGL.length - 1 ? 'an' : ''}" data-do="tag:${TAGL.length - 1}">${p.nr.has(H) ? 'Heute' : 'Neuester Tag'}</button><button class="${S.verl === 1 ? 'an' : ''}" data-do="verl:1">Letzte 24 Stunden</button><!--davor--></div><div class="vkb" role="tooltip" hidden><b></b><span></span></div></div>`;
  }
  /** Die Zeile mit dem gewählten Tag, darunter der Monat, wenn er offen ist */
  function zeile() {
    const p = plan(), H = heute(), t = p.iso[S.tag], v = davor(), d = danach(), Z = S.verl ? null : zr(), [n, x] = S.verl === 1 ? ['Letzte 24 Stunden', ''] : Z ? [zrName(Z.a, Z.b), zahl(zrTage(Z.a, Z.b), 'Tag', 'Tage')] : [t === H ? 'Heute' : t === plusT(H, -1) ? 'Gestern' : LANG[wt(t)], t === H || t === plusT(H, -1) ? kurzT(t) : de(t)];
    const pfeil = (a, i, wort, l) => { const holt = l && i < 0 && !!RE.vs, da = holt || (i >= 0 && i < TAGL.length), w = holt ? 'Die Woche davor lesen' : da ? `${wort}: ${kurzT(p.iso[i])}` : l ? 'Weiter zurück steht nichts im Verlauf' : 'Das ist der neueste Tag'; return `<button class="vtp${l}" data-do="${a}" title="${w}" aria-label="${w}"${da ? '' : ' disabled'}>${ico('next')}</button>`; };
    return `<div class="vtag${S.kal ? ' auf' : ''}"><div class="vtz" role="group" aria-label="Tag wählen">${pfeil('tagz', v, 'Tag davor', ' l')}<button class="vtn" data-do="kal:1" title="${S.kal ? 'Kalender schließen' : 'Einen anderen Tag wählen'}"><b>${n}</b>${x ? `<span>${x}</span>` : ''}</button>${pfeil('tagw', d, 'Tag danach', '')}<i></i><button class="vtk${S.kal ? ' an' : ''}" data-do="kal" aria-expanded="${!!S.kal}" aria-controls="vkal" title="${S.kal ? 'Kalender schließen' : 'Kalender öffnen'}" aria-label="${S.kal ? 'Kalender schließen' : 'Kalender öffnen'}">${ico(S.kal ? 'close' : 'cal')}</button></div>${S.kal ? monat() : ''}</div>`;
  }
  const el = q => document.querySelector('#tafelR ' + q), hin = q => { const e = el(q); if (e) e.focus({ preventScroll: false }); return e; }, taste = () => { const f = document.activeElement; return !!(f && f.closest && f.closest('.vtag') && f.matches(':focus-visible')); };
  function auf(an) { const k = taste(); S.kal = an; ziel = ''; try { localStorage.setItem('josan-ps-kal', an ? '1' : '0'); } catch (e) { /* dann merkt er es sich nur bis zum Neuladen */ } S.kalJ = 0; if (an) { S.kalM = ''; frisch = 'frisch'; } tafelR(); if (k) hin(an ? '.vkg button[tabindex="0"]' : '.vtk'); else if (an) { const e = el('.vkal'); if (e) e.scrollIntoView({ block: 'nearest' }); } }
  /* Tastatur im Monat: links und rechts der Tag davor und danach, hoch und runter eine Woche, Bild auf und ab ein Monat. Immer nur zu Tagen, an denen etwas steht. */
  function lauf(t, taste2) {
    const l = plan().iso, i = l.indexOf(t), ab = z => { const k = l.findIndex(x => x >= z); return k < 0 ? l.length - 1 : k; }, bis = z => { let k = l.length - 1; while (k > 0 && l[k] > z) k--; return k; }, mt = l.map((x, k) => [x, k]).filter(q => q[0].slice(0, 7) === t.slice(0, 7)), gleich = n => plusM(t.slice(0, 7), n) + '-' + t.slice(8);
    const w = { ArrowLeft: () => i - 1, ArrowRight: () => i + 1, ArrowUp: () => bis(plusT(t, -7)), ArrowDown: () => ab(plusT(t, 7)), Home: () => mt[0][1], End: () => mt[mt.length - 1][1], PageUp: () => bis(gleich(-1)), PageDown: () => ab(gleich(1)) }[taste2]; if (!w) return false;
    const n = Math.max(0, Math.min(l.length - 1, w())); ziel = l[n]; const M0 = (S.kalM || t).slice(0, 7); S.kalM = ziel.slice(0, 7); if (S.kalM !== M0) frisch = S.kalM < M0 ? 'vonl' : 'vonr'; tafelR(); if (anker) malZ(anker, ziel); hin(`.vkg [data-t="${ziel}"]`); return true;
  }
  /* ---- die Blase und der Zeitraum ---- */
  let anker = '', zieht = null, stumm = 0;
  const sicht = e => { for (let p = e.parentElement; p; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY)) return p.getBoundingClientRect().top; return 0; };   /* der obere Rand dessen, was man vom Blatt sieht */
  function blase(c, w) {
    const k = document.getElementById('vkal'), b = k && k.querySelector('.vkb'); if (!b) return; if (!c) { b.hidden = true; return; } const i = w.indexOf('|'); b.firstChild.textContent = w.slice(0, i); b.lastChild.textContent = w.slice(i + 1).replace(/(\d) (?=\S)/g, '$1\u00a0'); b.hidden = false;
    const K = k.getBoundingClientRect(), r = c.getBoundingClientRect(), mx = r.left - K.left + r.width / 2, x = Math.max(8, Math.min(K.width - b.offsetWidth - 8, mx - b.offsetWidth / 2)), o = r.top - K.top - b.offsetHeight - 6, u = r.top - b.offsetHeight - 6 < Math.max(K.top, sicht(k)) + 2; b.classList.toggle('u', u); b.style.left = x + 'px'; b.style.top = (u ? r.bottom - K.top + 6 : o) + 'px'; b.style.setProperty('--x', Math.max(14, Math.min(b.offsetWidth - 14, mx - x)) + 'px');
  }
  const zelle = t => el(`.vkg [data-d="${t}"]`), sort = (a, b) => (a <= b ? [a, b] : [b, a]);
  function malZ(t, u) { const [a, b] = sort(t, u); document.querySelectorAll('#tafelR .vkg [data-d]').forEach(e => { const d = e.dataset.d; e.classList.toggle('im', d >= a && d <= b); e.classList.toggle('ima', d === a); e.classList.toggle('ime', d === b); }); const p = plan(), l = p.iso.flatMap((x, i) => (x >= a && x <= b ? [i] : [])); requestAnimationFrame(() => blase(zelle(u), `${a === b ? worte(a, offene())[0] : zrName(a, b)}|${l.length ? satzL(l.flatMap(i => VERLAUFK.vonTag(i))) : 'nichts eingetragen'}`)); }
  const zuTag = (x, y) => { const e = document.elementFromPoint(x, y), q = e && e.closest('#tafelR .vkg [data-d]'); return q ? q.dataset.d : ''; };
  function nimm(t, u) { const [a, b] = sort(t, u); anker = ''; act(`zeitraum:${a}:${b}`); }
  document.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('.dliste')) return;   /* der Kalender eines Datumsfelds hat seine eigene Tastatur (datumfeld.js) */
    const k = document.getElementById('vkal'), o = e.target.closest ? e.target.closest('.vtag') : null; if ((!o && !k) || $('fenster').open || e.ctrlKey || e.metaKey || e.altKey) return; const halt = () => { e.preventDefault(); e.stopPropagation(); };
    if (e.key === 'Escape' && anker) { halt(); const t0 = anker; anker = ''; ziel = t0; tafelR(); hin(`.vkg [data-t="${t0}"]`); return; } if (e.key === 'Escape' && k && S.kalJ) { halt(); act('kalmon:' + (S.kalM || (S.verl ? monate()[1] : plan().iso[S.tag].slice(0, 7)))); return; } if (e.key === 'Escape' && k) { halt(); const f = !!o; auf(0); if (f) hin('.vtk'); return; } if (!o) return;
    const t = e.target.closest('.vkg button[data-t]'); if (t) { if (/^(Enter| )$/.test(e.key) && anker && anker !== t.dataset.t) { halt(); nimm(anker, t.dataset.t); return; } if (/^(Arrow|Page|Home|End)/.test(e.key)) anker = e.shiftKey ? anker || t.dataset.t : ''; if (lauf(t.dataset.t, e.key)) halt(); return; }
    if (!e.target.closest('.vtz')) return; if (e.key === 'ArrowDown') { halt(); if (!k) auf(1); hin('.vkg button[tabindex="0"]'); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { halt(); act(e.key === 'ArrowLeft' ? 'tagz' : 'tagw'); }
  }, true);
  BEW.push(() => {
    const inJ = () => { const f = document.activeElement; return !!(f && f.closest && f.closest('.vkal')); };
    Object.assign(ACT, { kalj: n => { const f = inJ(); S.kalJ = +n; tafelR(); if (f) hin('.vkjm.an') || hin('.vkjg button') || hin('.vkf button'); }, kalmon: (n, v, w, s) => { const f = inJ(); S.kalJ = 0; S.kalM = s.slice(7); ziel = ''; frisch = 'frisch'; tafelR(); if (f) hin('.vkj'); }, tagz: () => (davor() >= 0 ? act('tag:' + davor()) : RE.vs ? act('vlesen:' + plusT(NACHLESEN.seit(), -1)) : undefined), tagw: () => (danach() < TAGL.length ? act('tag:' + danach()) : undefined), kal: () => auf(S.kal ? 0 : 1), kalm: n => { const [von, bis] = monate(), m = plusM(S.kalM || (S.verl ? bis : plan().iso[S.tag].slice(0, 7)), n); const M0 = S.kalM || (S.verl ? bis : plan().iso[S.tag].slice(0, 7)); S.kalM = m < von ? von : m > bis ? bis : m; if (S.kalM === M0) return; frisch = S.kalM < M0 ? 'vonl' : 'vonr'; ziel = ''; return tafelR(); } });
    /* Ein Zeitraum: Die Stadt beginnt mit der ersten Änderung des ersten Tags und spielt bis zur letzten des letzten */
    ACT.zeitraum = (n, v, w) => { const k = taste(), z = zrVon(v, w); if (!z.l.length) { S.zr = null; tafelR(); return toast('An diesen Tagen ist nichts eingetragen.'); } if (v === w) return act('tag:' + z.i[0]); Object.assign(S, { zr: [v, w], verl: 0, vf: z.bau.length ? z.bau[0] : z.l[0].i, ph: 0, spielt: !still && !S.ruhig, haus: '', kalM: v.slice(0, 7) === w.slice(0, 7) ? '' : S.kalM }); tagNach(); malen({ oben: true }); if (k) hin('.vkg button.an'); };
    /* Ist ein Tag gewählt, zeigt der Kalender seinen Monat und bleibt offen ; mit der Tastatur bleibt man auf dem Tag */
    const a = act; act = s => { const w = /^(tag|verl):/.test(s), k = w && S.kal && taste(); if (s === 'los' && S.modus === 1 && !S.live && !S.spielt && zr() && weiter() < 0) { S.vf = (zr().bau[0] ?? zr().l[0].i); S.ph = 0; } if (w) { S.zr = null; anker = ''; S.kalM = ''; S.kalJ = 0; ziel = ''; } const r = a(s); if (k && S.modus === 1) hin('.vkg button.an') || hin('.vkf .an'); return r; };
    /* Der Tag unter der Maus oder unter dem Fokus steht in Worten in der Blase */
    const R = $('tafelR'), zeig = e => { if (zieht && zieht.an) return; const q = e.target.closest && e.target.closest('.vkg [data-w]'); blase(q, q ? q.dataset.w : ''); };
    R.addEventListener('mouseover', zeig); R.addEventListener('focusin', e => { if (!anker && e.target.matches(':focus-visible')) zeig(e); }); R.addEventListener('focusout', () => { if (!zieht) blase(null); }); R.addEventListener('mouseleave', () => { if (!zieht) blase(null); });
    /* Mit der Maus ziehen: mehrere Tage */
    const fuehre = t => { if (!t || t === zieht.b) return; if (!zieht.an) { if (S.spielt) { S.spielt = false; takt(); } } zieht.an = 1; zieht.b = t; malZ(zieht.a, t); }, ende = () => { const z = zieht; zieht = null; if (!z || !z.an) return false; if (z.a !== z.b) { stumm = Date.now(); nimm(z.a, z.b); } return true; };
    R.addEventListener('mousedown', e => { const q = !e.button && Date.now() - tipp > 800 && e.target.closest('.vkg [data-d]'); if (q) { if (!e.shiftKey) zieht = { a: q.dataset.d, b: q.dataset.d }; e.preventDefault(); } });
    document.addEventListener('mousemove', e => { if (zieht && !zieht.f) { if (e.buttons & 1) fuehre(zuTag(e.clientX, e.clientY)); else ende(); } }); document.addEventListener('mouseup', () => { if (zieht && !zieht.f) ende(); });
    R.addEventListener('click', e => { const q = e.target.closest('.vkg [data-d]'); if (Date.now() - stumm < 350 && e.target.closest('.vkg')) { e.preventDefault(); e.stopPropagation(); return; } if (q && e.shiftKey && !S.verl && plan().iso[S.tag]) { e.preventDefault(); e.stopPropagation(); nimm(plan().iso[S.tag], q.dataset.d); } }, true);
    /* Mit dem Finger: kurz tippen wählt, lange drücken zeigt die Blase und beginnt einen Zeitraum, seitlich wischen wechselt den Monat */
    let F0 = null, warte = 0, tipp = 0; const loesen = () => { clearTimeout(warte); warte = 0; };
    R.addEventListener('touchstart', e => { loesen(); tipp = Date.now(); F0 = null; zieht = null; if (!e.target.closest('.vkg')) { blase(null); return; } if (e.touches.length !== 1) return; const f = e.touches[0], q = e.target.closest('[data-d]'); F0 = [f.clientX, f.clientY]; if (q) warte = setTimeout(() => { zieht = { a: q.dataset.d, b: q.dataset.d, f: 1 }; const c = zelle(q.dataset.d); if (c) blase(c, c.dataset.w); }, 380); }, { passive: true });
    R.addEventListener('touchmove', e => { const f = e.touches[0]; if (zieht && zieht.f) { if (e.cancelable) e.preventDefault(); fuehre(zuTag(f.clientX, f.clientY)); } else if (F0 && Math.hypot(f.clientX - F0[0], f.clientY - F0[1]) > 9) loesen(); }, { passive: false });
    R.addEventListener('touchend', e => { loesen(); tipp = Date.now(); if (zieht && zieht.f) { if (e.cancelable) e.preventDefault(); stumm = Date.now(); ende(); F0 = null; return; } if (!F0) return; const q = e.changedTouches[0], x = q.clientX - F0[0], y = q.clientY - F0[1]; F0 = null; if (Math.abs(x) > 44 && Math.abs(x) > Math.abs(y) * 1.6) { if (e.cancelable) e.preventDefault(); act('kalm:' + (x < 0 ? 1 : -1)); } });
    R.addEventListener('touchcancel', () => { loesen(); zieht = null; F0 = null; }); R.addEventListener('contextmenu', e => { if (Date.now() - tipp < 3000 && e.target.closest('.vkg')) e.preventDefault(); });
  });
  return { /* lange gedrückt: Der Finger wählt Tage, das Blatt bleibt stehen (blatt.js) */ imZug: () => !!(zieht && zieht.f), zeile, plan, auf, zr, zrName, weiter, MONAT, WT, kwVon, fest, plusM, heute, voll, de };
})();
window.TAGWAHL = TAGWAHL;
