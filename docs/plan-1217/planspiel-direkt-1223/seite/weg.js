/* ---------- Ein echter Wechsel geht EINMAL durch die Stadt (K5, direkt, Zeile 35): Gebäude → Brücke → Baustelle, dann ist Ruhe. ----------
   WEG.nimm({ um, l: [{ id, von, name, bruecken, orte: [{ name, n }], text, art: 'zu' | 'frei' | 'anders', schwer }] }), aus direkt/teile/wege.js der App (wegeSeite).
   Eine Rafale zeigt nur den schwersten Weg und nennt die Zahl der anderen ; der nächste läuft frühestens nach RUHE. In einer Probe, im Rundgang oder
   bei offenem Fenster wartet alles. Ohne Bewegung: nur der Satz. Gezeichnet wird nichts Neues: dieselben Figuren, dieselben Straßen. */
const WEG = (() => {
  const RUHE = 12000, HALT_MS = 350, FAHRT_MS = 3300, CODE = { fuhrpark: 'fp', unterkunft: 'uk', material: 'ma', kraftstoff: 'kr', fahrgemeinschaft: 'fg', mitarbeiter: 'mi', wochenplan: 'el' }, FARBE = { zu: C.rot, frei: C.mint, anders: C.blau };
  const BR = b => (b === 'person' ? 'person_regel' : b), SCHWER = l => l.sort((a, b) => 'zu frei anders'.indexOf(a.art) - 'zu frei anders'.indexOf(b.art) || (b.schwer || 0) - (a.schwer || 0) || (b.schichten || 0) - (a.schichten || 0));
  /* Der Stand überlebt den Tausch der Daten: In der App liegt er in der Bühne, sonst hier. */
  const M = (() => { let w = window; try { if (typeof BUEHNE !== 'undefined' && BUEHNE) w = window.parent; } catch (e) { w = window; } return w.PSWEG || (w.PSWEG = { letzt: '', offen: [], ab: 0 }); })();
  let gang = null, bild = 0, uhr = 0;
  const zu = () => S.modus === 2 || AN.zahl() > 0 || $('fenster').open || S.tour || S.live || S.bezug || (typeof UEBERGABE !== 'undefined' && UEBERGABE.unterwegs() > 0);
  const bs = n => BS.findIndex(b => b.n === n), sieht = w => S.profil === 'gf' || CODE[w.von] === S.profil || w.bruecken.some(b => BRK[BR(b)] && PKEY[BRK[BR(b)][2]] === S.profil) || (S.profil === 'el' && w.orte.length > 0);
  /* zwei Änderungen an derselben Sache: Was sich aufhebt, war für die Stadt nie da */
  function dazu(l) { l.forEach(w => { const i = M.offen.findIndex(q => q.id === w.id), a = M.offen[i]; if (i >= 0) M.offen.splice(i, 1); if (a && ((a.art === 'zu' && w.art === 'frei') || (a.art === 'frei' && w.art === 'zu'))) return; M.offen.push(w); }); SCHWER(M.offen); }
  function halte(w) {
    const l = []; if (CODE[w.von] && O[oid(CODE[w.von])]) l.push(CODE[w.von]); w.bruecken.forEach(b => { const k = 'bed.' + BR(b); if (O[k]) l.push(k); }); const i = w.orte.length ? bs(w.orte[0].name) : -1; if (i >= 0 && O['bs.' + i]) l.push('bs.' + i); return l;
  }
  const satz = (w, mehr) => {
    const b = w.bruecken.map(q => (BRK[BR(q)] || [q])[0]).join(', '), o = w.orte[0], t = String(w.text || w.name || '').replace(/[&<>"]/g, ''), wo = o ? o.name.replace(/[&<>"]/g, '') + (w.orte.length > 1 ? ' und ' + zahl(w.orte.length - 1, 'weitere Baustelle', 'weitere Baustellen') : '') : '';
    return (w.art === 'frei' ? 'Wieder frei: ' : '') + [t, b && 'Brücke ' + b, wo].filter(Boolean).join(' → ') + '.' + (mehr ? ' Dazu ' + zahl(mehr, 'weitere Änderung', 'weitere Änderungen') + '.' : '');
  };
  function ende() { cancelAnimationFrame(bild); bild = 0; if (gang) gang.g.remove(); gang = null; }
  function takt(t) {
    if (!gang) return; let r = t - gang.t0, i = 0; while (i < gang.l.length && r > gang.l[i].ms + HALT_MS) { r -= gang.l[i].ms + HALT_MS; i++; } if (i >= gang.l.length || document.hidden || S.haus) return ende();
    const a = gang.l[i], [x, y, d] = Wege.bei(a.r, (GAENGE[GANG[gang.fig]] || GAENGE.weich)(Math.max(0, Math.min(1, r / a.ms)))), dreh = gang.fig === 'wagen' || gang.fig === 'bus' ? d : 1;
    gang.g.dataset.bei = r >= a.ms ? a.nach : ''; gang.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(gang.sz * dreh).toFixed(3)} ${gang.sz.toFixed(3)})`); gang.g.setAttribute('opacity', 1); bild = requestAnimationFrame(takt);
  }
  function gehen(w) {
    const h = halte(w); if (h.length < 2 || S.ruhig || S.haus || document.hidden) return; ende();
    const r = h.slice(1).map((n, i) => ({ nach: n, r: Wege.route(ort(h[i]), ort(n)) })), ges = r.reduce((n, q) => n + q.r.ges, 0) || 1; r.forEach(q => { q.ms = Math.max(250, FAHRT_MS * q.r.ges / ges); });
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), fig = FOLGF[CODE[w.von]] || 'blatt'; g.dataset.weg = h.join('>'); g.setAttribute('opacity', 0); g.innerHTML = Figur(fig, FARBE[w.art] || C.blau); $('akteure').parentNode.appendChild(g);
    gang = { g, fig, l: r, t0: performance.now(), sz: Math.min(1.8, Math.max(1.05, .5 / S.scale)) }; bild = requestAnimationFrame(takt);
  }
  function schau() {
    clearTimeout(uhr); if (!M.offen.length) return; const warten = M.ab + RUHE - Date.now(); if (gang || zu() || warten > 0) { uhr = setTimeout(schau, gang || zu() ? 500 : Math.min(warten, 1000)); return; }
    const l = M.offen.filter(sieht); M.offen = []; if (!l.length) return; M.ab = Date.now(); const w = l[0], i = w.orte.length ? bs(w.orte[0].name) : -1; toast(satz(w, l.length - 1), i >= 0 && HAUS['bs.' + i] ? ['haus:bs.' + i, 'Ansehen'] : null); if (w.art === 'zu' && $('toast').firstElementChild) $('toast').firstElementChild.outerHTML = ico('warn'); gehen(w);
  }
  function nimm(D) { if (!D || !D.um || D.um <= M.letzt || !Array.isArray(D.l)) return 0; M.letzt = D.um; dazu(D.l.filter(w => w && w.id && Array.isArray(w.bruecken) && Array.isArray(w.orte))); schau(); return D.l.length; }
  let ich = S.profil; SIGX.push(() => { if (ich !== S.profil) { ich = S.profil; ende(); } return ''; });
  /* In der App: Nachricht { art: 'wege', wege }. Solange eine Figur unterwegs ist (höchstens rund 4,5 Sekunden), wartet der Tausch der Daten. */
  addEventListener('ps-app', e => { if (e.detail && e.detail.art === 'wege') nimm(e.detail.wege); });
  if (window.PSDIREKT) { const frei = PSDIREKT.frei; PSDIREKT.frei = (...a) => frei(...a) || (gang ? 'hand' : ''); }
  setTimeout(schau, 1500);
  return { nimm, unterwegs: () => (gang ? 1 : 0), offen: () => M.offen.length, ende };
})(); window.WEG = WEG;
