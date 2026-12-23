/* ---------- FADEN: Die Geschichte jeder Sache, bis jetzt (Rezept vom 22.12., Zeilen 7.10, 7.13, I.3, I.8; C2-SPERRE) ----------
   Unter jeder Karte (Sache, Person, Baustelle) stehen bis zu vier Zeilen: was zuletzt passiert ist, was der Zwilling dabei darf, „Was wäre, wenn …“ und bei einer Schicht „In der Stadt“ (alles zusammen auf der Karte).
   Warum, Folge, Stunden und Handgriff stehen schon auf der Karte (ding-sieben.js, dingkarte.js). Zusammen sind das die sechs Griffe des Konzepts.
   Quelle ist nur der gelesene Verlauf der App (FAKT). Ein Eintrag gehört zu einer Sache, wenn die App sie dort nennt. Nennt er nur Baustelle und Tag, und dort liegen mehrere Schichten, steht das dabei: Es wird nichts geraten. */
const FADEN = (() => {
  const L = x => (Array.isArray(x) ? x : []), E = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), deT = t => t.split('-').reverse().join('.');
  const da = () => !!NE && !UNGELESEN.has('verlauf');
  /* ---------- Welche Einträge nennen diese Sache? ---------- */
  let M = null, MO = null;
  function verz() {
    if (M && MO === FAKT) return M; MO = FAKT; const auf = (m, k, i) => { const l = m.get(k); if (l) l.push(i); else m.set(k, [i]); }; M = { d: new Map(), m: new Map(), b: new Map(), n: new Map() };
    FAKT.forEach((q, i) => { if (q.leer) return; if (q.d >= 0) auf(M.d, q.d, i); if (q.m >= 0) auf(M.m, q.m, i); if (q.b >= 0) auf(M.b, q.b, i); }); return M;
  }
  const PERS = /^(mensch|helm)$/, wort = (t, w) => { let i = t.indexOf(w); while (i >= 0) { if (!/[\wäöüß]/i.test(t[i - 1] || ' ') && !/[\wäöüß]/i.test(t[i + w.length] || ' ')) return true; i = t.indexOf(w, i + 1); } return false; };
  const nenntName = n => { const v = verz(); if (!v.n.has(n)) v.n.set(n, FAKT.reduce((l, q, i) => (!q.leer && wort(q.l, n) ? (l.push(i), l) : l), [])); return v.n.get(n); };
  /** Die Einträge einer Sache: { n: Name, l: [Nummer in FAKT], lose: Set (nur Baustelle und Tag genannt), dazu: [[Ziel, Name]] } */
  function von(ref) {
    const v = verz(); let m = /^(ma|bs)\.(\d+)$/.exec(ref); if (m) { const i = +m[2], q = (m[1] === 'ma' ? MA : BS)[i]; return q ? { n: q.n, l: L((m[1] === 'ma' ? v.m : v.b).get(i)), lose: new Set(), dazu: [] } : null; }
    const o = OBJ[ref]; if (!o) return null; const ix = DK.idx(), aus = { n: o.n, l: [], lose: new Set(), dazu: [] }, mas = ix.maL(o), bss = ix.bsL(o);
    if (PERS.test(o.a) && mas.length === 1 && MA[mas[0]].n === o.n) return { ...von('ma.' + mas[0]), n: o.n };
    if (o.a === 'bau' && bss.length === 1 && BS[bss[0]].n === o.n) return { ...von('bs.' + bss[0]), n: o.n };
    const s = ix.je.get(ref), set = new Set();
    if (s) {
      s.d.forEach(d => L(v.d.get(d)).forEach(i => set.add(i))); const T = deT(s.t), tag = L(ix.bS.get(s.b)).filter(x => x.t === s.t), art = s.art && new RegExp(s.art, 'i');
      L(v.b.get(s.b)).forEach(i => { const q = FAKT[i]; if (set.has(i) || !q.l.includes(T)) return; if (q.d >= 0 && !s.d.includes(q.d) && ix.je.has(q.d)) return; const andere = q.m >= 0 && !s.ma.includes(q.m) && tag.some(x => x !== s && x.ma.includes(q.m)); if (andere) return; set.add(i); if (tag.length > 1 && !(q.m >= 0 && s.ma.includes(q.m)) && !(art && art.test(q.l))) aus.lose.add(i); });
      aus.n = `${o.n}, ${DK.tagT(s.t)}`;
    } else { L(v.d.get(ref)).forEach(i => set.add(i)); if (o.a === 'wagen') nenntName(ix.kz(o.n)).forEach(i => set.add(i)); else if (/\d/.test(o.n) && o.n.length > 5) nenntName(o.n).forEach(i => set.add(i)); }
    aus.l = [...set].sort((a, b) => a - b); const nur = x => [...new Set(x)]; nur(mas).slice(0, 4).forEach(i => { if (L(v.m.get(i)).length) aus.dazu.push(['ma.' + i, MA[i].n]); }); nur(bss).slice(0, 2).forEach(i => { if (L(v.b.get(i)).length) aus.dazu.push(['bs.' + i, BS[i].n]); });
    return aus;
  }
  const wann = q => `${q.tag.replace(/\.$/, '.')} um ${q.z} Uhr`, ab = () => (NE ? FAKT[0].tag : '');
  /* ---------- Was tut der Zwilling dabei? Die Stufe des Schritts, wie im Autopilot ---------- */
  const TUT = { block: 'darf hier nichts tun', vorschlag: 'darf vorschlagen, du entscheidest', ja: 'darf es nach deinem Ja', frist: 'darf es selbst, wenn niemand widerspricht', sofort: 'darf es selbst' };
  const fallVon = ref => { if (typeof ref === 'number') return SIEBEN.fall(ref); const k = DK.von(ref); return k && k.sd != null ? SIEBEN.fall(k.sd) : null; };
  function zwilling(ref) {
    const k = DK.von(ref), d = k && (k.sd ?? (typeof ref === 'number' ? ref : null)), offen = d != null && /^[xw]$/.test(OBJ[d].z); if (!offen) return ['Der Zwilling', 'schaut mit. Hier wartet nichts.', ''];
    const f = fallVon(ref), a = f && L(AUTO.akt()).find(x => x.fall === f.id); return a ? ['Der Zwilling', TUT[a.art] || a.stufeT, `${a.stufeT}. ${a.grund || ''}`.trim()] : ['Der Zwilling', 'zeigt es nur. Kein Fall von heute gehört dazu.', ''];
  }
  /* ---------- Was wäre, wenn …? Nur Versuche, die der Rechenkern kennt (was-waere.js) ---------- */
  function wenn(ref) {
    const l = [], z = (art, i, t) => { if (i != null && WW.knopf(art, i)) l.push([`faelltAus:${art}:${i}`, t]); }, m = /^(ma|bs)\.(\d+)$/.exec(ref);
    if (m) { z(m[1], +m[2], m[1] === 'ma' ? `${MA[m[2]].n} fällt aus` : `${BS[m[2]].n} fällt weg`); return l; } const o = OBJ[ref]; if (!o) return l; const ix = DK.idx(), s = ix.je.get(ref);
    (s ? s.ma : ix.maL(o)).forEach(i => z('ma', i, `${MA[i].n} fällt aus`)); (s ? s.w : o.a === 'wagen' ? [ix.kz(o.n)] : []).forEach(w => { const d = typeof w === 'number' ? w : null, kz = d == null ? w : ix.kz(OBJ[d].n), i = L(DATEN.fz).find(x => ix.kz((OBJ[x] || {}).n || '') === kz) ?? L(ix.wag.get(kz)).find(x => WW.knopf('fz', x)); z('fz', i, `Das Fahrzeug ${kz} fällt aus`); });
    (s ? [s.b] : ix.bsL(o)).forEach(i => z('bs', i, `${BS[i].n} fällt weg`)); return l.filter((x, i) => l.findIndex(y => y[0] === x[0]) === i);
  }
  /* ---------- Die Zeilen. Im Haus einer Person oder Baustelle steht „Fällt aus: durchrechnen“ schon ---------- */
  function html(ref) {
    const k = DK.von(ref); if (!k || k.zu) return ''; const x = von(ref); if (!x) return ''; const q = x.l.length ? FAKT[x.l[x.l.length - 1]] : null, w = typeof ref === 'number' ? wenn(ref) : [], q0 = typeof ref === 'number' ? quelleS(ref) : null, Z = zwilling(ref), G = (n, t, tu) => (tu ? `<button data-do="${tu}"><span><small>${n}</small><b>${t}</b></span>${ico('next')}</button>` : `<p><small>${n}</small><b>${t}</b></p>`);
    const zuletzt = !da() ? 'nicht gelesen' : q ? `${E(q.l)}<i>${wann(q)}${x.l.length > 1 ? `, ${x.l.length} Einträge` : ''}</i>` : `Kein Eintrag seit ${ab()}`;
    return `<div class="fad" role="group" aria-label="Geschichte, Zwilling und Versuch">${G('Zuletzt', zuletzt, da() && (q || x.dazu.length) ? 'faden:' + ref : '')}${G(Z[0], E(Z[1]), Z[2] ? 'fadZw:' + ref : '')}${w.length ? G('Was wäre, wenn …', w.length === 1 ? `${E(w[0][1])}?` : `${zahl(w.length, 'Versuch', 'Versuche')} mit dieser Sache`, w.length === 1 ? w[0][0] : 'fadWenn:' + ref) : ''}${q0 != null ? G('In der Stadt', 'Alles zu dieser Schicht zeigen', 'licht:' + q0) : ''}${typeof ref === 'number' && FADEN.zusatz ? FADEN.zusatz(ref) : ''}</div>`;
  }
  /* ---------- Die ganze Geschichte ---------- */
  const TREND = /entfernt|abgelehnt|gelöscht|zurückgenommen/i;
  function zeig(ref) {
    const x = von(ref); if (!x) return; if (!da()) return toast('Der Verlauf ist nicht gelesen.'); const l = x.l.slice().reverse(); let tag = '';
    const zeilen = l.slice(0, 120).map(i => { const q = FAKT[i], h = q.tag !== tag ? `<h3 class="grp">${(tag = q.tag)}</h3>` : ''; return `${h}<button class="log lauf fadz" style="--t:${C[q.c] || C.blau}" data-do="fadZeit:${i}"><time>${q.z}</time><i class="pkt"></i><span>${E(q.l)}<br><small>${[q.wer && 'von ' + E(q.wer), x.lose.has(i) && 'genannt sind nur Baustelle und Tag'].filter(Boolean).join(' · ') || 'ohne Namen eingetragen'}</small></span></button>`; }).join('');
    fenster('Geschichte: ' + E(x.n), `<p>${l.length ? `${zahl(l.length, 'Eintrag', 'Einträge')} im Verlauf seit ${ab()}, der neueste zuerst. Ein Tipp zeigt den Moment in der Stadt.` : `Im Verlauf steht seit ${ab()} kein Eintrag, der diese Sache nennt.`}</p>${zeilen}${l.length > 120 ? `<p class="kleinp">und ${l.length - 120} ältere</p>` : ''}<p class="kleinp">Weiter zurück als ${ab()} ist der Verlauf hier nicht gelesen.</p>${x.dazu.length ? `<h3 class="grp">Mehr dazu</h3><div class="dinge ohne">${x.dazu.map(([r, n]) => `<button data-do="faden:${r}">${ico('past')}<b class="gtext">${E(n)}</b></button>`).join('')}</div>` : ''}`);
  }
  const rf = s => { const v = s.slice(s.indexOf(':') + 1); return /^\d+$/.test(v) ? +v : v; };
  ACT.faden = (n, v, w, s) => zeig(rf(s));
  ACT.fadZeit = n => { zuF(); act('modus:1'); act('fakt:' + n); };
  ACT.fadZw = (n, v, w, s) => { const Z = zwilling(rf(s)); fenster('Was der Zwilling hier tut', `<p><b>Er ${E(Z[1])}.</b></p><p>${E(Z[2])}</p><div class="tun">${kn('autopilot', 'Zum Autopilot', 'next', 'neben')}</div>`); };
  ACT.fadWenn = (n, v, w, s) => fenster('Was wäre, wenn …', `<p>Der Zwilling rechnet die ganze Woche neu. In der App ändert sich nichts.</p><div class="dinge ohne">${wenn(rf(s)).map(([d, t]) => `<button data-do="${d}">${ico('sim')}<b class="gtext">${E(t)}</b></button>`).join('')}</div>`);
  /* ---------- Alles auf einmal in der Stadt (Zeilen I.9, 2C.3): eine Schicht zeigt ihre Baustelle, ihre acht Bedingungen, ihre sieben Bahnhöfe, die Profile dahinter und den Ablauf ---------- */
  const dran = d => { const o = OBJ[d]; return !!o && o.a === 'schicht' && L(o.b).length === 8 && o.l.some(x => /^bs\./.test(x)); }, quelleS = d => { if (dran(d)) return d; const s = DK.idx().je.get(d); return s ? s.d.find(dran) ?? null : null; };
  const lichtAn = () => S.licht != null && dran(S.licht) && !S.modus && !S.live && !S.folgen && !S.bezug && !S.tour && !(typeof WOCHE !== 'undefined' && WOCHE.an());
  const profCode = n => Object.keys(PN).find(c => PN[c] === n) || (n === 'Qualitätsmanagement' ? 'qm' : '');
  function lichtSzene() {
    const o = OBJ[S.licht], bs = o.l.find(x => /^bs\./.test(x)), K = Object.keys(BRK), b = {}, w = [], g = new Set(), zu = (h, f) => { if (h && !g.has(h) && O[oid(h)] && oid(h) !== oid(bs)) { g.add(h); w.push({ ...wegVon([h, bs, 'blatt', f, 'm', ['fest', '']]), ohne: 1 }); } };
    o.b.forEach((q, i) => { if (!K[i]) return; b[K[i]] = q[1]; zu(profCode(q[2]), { x: 'rot', w: 'gelb', ok: 'mint' }[q[1]] || 'blau'); }); zu(profCode(o.v), { x: 'rot', w: 'gelb' }[o.z] || 'mint');
    const x = L(o.w).findIndex(q => q[2] === 'x'), n = x >= 0 ? x : L(o.w).findIndex(q => q[2] === 'w'); return { o: oid(bs), c: TC[o.z] || C.blau, w, k: String(n < 0 ? 7 : n + 1) + (o.z === 'x' ? '!' : ''), b, ziel: bs, org: '', hell: ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7'] };
  }
  function lichtTafel() {
    const d = S.licht, o = OBJ[d], K = Object.keys(BRK), f = SIEBEN.fall(d), A = f && f.ab, j = A && (A.s.find(x => x[2] === 'jetzt') || A.s[0]);
    const Z = (tu, z, n, t, r = '') => `<button class="fadl" data-do="${tu}" style="--t:${TC[z] || C.soft}"><i class="pkt"></i><span><b>${n}</b><small>${t}</small></span>${r ? `<small class="fadr">${r}</small>` : ''}</button>`;
    const prof = [...new Set([o.v, ...o.b.map(q => q[2]), j && PN[j[1]]].filter(x => x && profCode(x)))];
    return teil(`<button class="mini" data-do="lichtZu">${ico('back')}Zurück zur Karte</button><h2>${E(o.n)}</h2><p>${E(o.u)}. Die Stadt zeigt alles, was zu dieser Schicht gehört.</p>`)
      + teil(`<h3>Weg der Stunde</h3>${L(o.w).map((q, i) => Z('haus:g' + (i + 1), q[2], `${i + 1} · ${E(q[0])}`, E(q[1]))).join('')}`, 'eng')
      + teil(`<h3>Bedingungen</h3>${o.b.map((q, i) => { const [n, ...t] = q[0].split(': '); return Z('haus:bed.' + K[i], q[1], E(n), E(t.join(': ') || 'nicht gelesen'), E(q[2])); }).join('')}`, 'eng')
      + teil(`<h3>Ablauf</h3>${A ? `<p><b>${E(A.n)}</b></p>${A.s.map(x => Z('haus:' + (HAUS[x[7]] ? x[7] : 'netz'), x[2] === 'jetzt' ? 'w' : x[2] === 'fertig' ? 'ok' : 's', E(x[0]), `${{ jetzt: 'jetzt dran', fertig: 'erledigt' }[x[2]] || 'kommt danach'}${x[3] ? ', ' + E(x[3]) : ''}`, E(PN[x[1]] || 'Der Zwilling'))).join('')}` : '<p>Zu dieser Schicht läuft gerade kein Ablauf.</p>'}`, 'eng')
      + teil(`<h3>Profile</h3><div class="dinge ohne">${prof.map(n => `<button data-ort="${profCode(n)}">${ico(icV(oid(profCode(n))))}<b class="gtext">${E(n)}</b></button>`).join('')}</div>`, 'eng');
  }
  { const sz = szene; szene = () => (lichtAn() ? lichtSzene() : sz()); }
  TAFEL.unshift([() => lichtAn() && !S.haus && !S.einst && !S.auto, lichtTafel]); SIGX.push(() => (S.licht == null ? '' : 'L' + S.licht));
  ACT.licht = (n, v, w, s) => { zuF(); act('modus:0'); Object.assign(S, { haus: '', ding: '', karte: -1, nah: 0, auto: 0, einst: '', folgen: 0, licht: rf(s) }); malen({ alles: true, oben: true }); };
  ACT.lichtZu = () => { const d = S.licht; S.licht = null; act('dk:' + d); };
  const RAUS = new Set(['modus', 'fall', 'fallId', 'stufe', 'fakt', 'live', 'sim', 'sim2', 'profil', 'tourFall', 'tourStadt', 'tourMot', 'tour', 'motor', 'bezug', 'folgen', 'auto', 'autopilot', 'woche', 'faelltAus', 'wasWaere', 'los']);
  BEW.push(() => { const a = act; act = s => { if (S.licht != null && RAUS.has(s.split(':')[0])) S.licht = null; return a(s); }; });
  /* ---------- An jede Karte ---------- */
  const an = (h, ref) => { const x0 = html(ref); if (!x0) return h; const n = von(ref).l.length, x = DK.gruppe('faden', 'Verlauf und „Was wäre, wenn“', !da() ? 'nicht gelesen' : n ? zahl(n, 'Eintrag', 'Einträge') : '', x0); const i = h.indexOf('<button class="dkmehr"'); return i < 0 ? h + x : h.slice(0, i) + x + h.slice(i); };
  { const alt = karteDing; karteDing = (d, wo) => { const h = alt(d, wo); try { return an(h, d); } catch (e) { return h; } }; const hs = DK.haus; DK.haus = h => { const t = hs(h); if (!t) return t; try { return an(t, h); } catch (e) { return t; } }; }
  return { von, html, zwilling, wenn, da, dran, szene: lichtSzene, fehlt: UNGELESEN };
})();
window.FADEN = FADEN;   // für die Probe (abnahme/test-40)
