/* ---------- ZEITNEU: Die offene Karte einer Schicht bleibt offen, wenn sich ihre Uhrzeit ändert, und sagt es (K11, 3 von 3 Mal ging sie wortlos zu) ----------
   Dieselbe Schicht: gleiche Karte im selben Haus, gleicher Ort, gleicher Tag und dieselbe Kennung `kn` (Kasten und Tag, von der App). Ohne `kn` (ältere App) gilt die Regel über den Namen (e1-direkt.js, reinD).
   Der Satz bleibt stehen, bis die Karte zugeht. */
const ZEITNEU = (() => {
  const RX = /(\d\d:\d\d)(?:–(\d\d:\d\d))?/, tag = o => (/\d\d\.\d\d\.\d{4}/.exec(o.u || '') || [''])[0], form = o => (/^\d/.test(o.u || '') ? 'zeit' : 'wort'); let M = null;   /* M: { d, satz, von } */
  /** [Beginn, Ende] ; beides leer, wenn keine Uhrzeit eingetragen ist */
  const zeit = o => { const q = RX.exec(o.u || '') || RX.exec((o.q || [])[0] || ''); return q ? [q[1], q[2] || ''] : ['', '']; };
  /** Was die alte Seite über die offene Schicht mitgibt */
  const raus = d => { const o = OBJ[d]; return o && o.a === 'schicht' ? { kn: o.kn || '', n: o.n, tag: tag(o), form: form(o), zeit: M && M.d === d ? M.von : zeit(o) } : null; };
  /** Die Stelle derselben Schicht in der neuen Seite, oder -1. Dieselbe Schicht kann in mehreren Häusern je eine Karte haben: Es gilt die aus dem offenen Haus (`h`), dort nie zwei. */
  const finde = (v, h) => { if (!v || !v.kn) return -1; const l = []; OBJ.forEach((o, d) => { if (o.a === 'schicht' && o.kn === v.kn && o.n === v.n && tag(o) === v.tag && form(o) === v.form) l.push(d); }); if (l.length < 2) return l.length ? l[0] : -1; const hier = h && HAUS[h] ? new Set(HAUS[h].r.flatMap(r => r[3])) : null, m = hier ? l.filter(d => hier.has(d)) : l; return m.length === 1 || (m.length && !hier) ? m[0] : -1; };
  const satz = (a, b) => { const t = [['Beginn', 0], ['Ende', 1]].filter(([, i]) => a[i] !== b[i]).map(([n, i]) => (!a[i] ? n + ' eingetragen: ' + b[i] : !b[i] ? n + ' entfernt, vorher ' + a[i] : n + ' geändert: ' + a[i] + ' → ' + b[i])); return t.length ? t.join(' · ') : ''; };
  /** Nach dem Tausch: d ist die Schicht, v das, was die alte Seite wusste */
  const nimm = (d, v) => { const x = d >= 0 && v ? satz(v.zeit, zeit(OBJ[d])) : ''; M = x ? { d, satz: x, von: v.zeit } : null; };
  const zu = () => { M = null; };
  return { raus, finde, nimm, zu, satz, zeit, karte: d => (M && M.d === d ? `<p class="zeitneu" role="status">${sym('clock', C.gelb)}<b>${M.satz}</b></p>` : '') };
})();
{ const alt = karteDing; karteDing = (d, wo) => { const h = alt(d, wo), x = ZEITNEU.karte(d); if (!x) return h; const i = h.indexOf('<div class="kv">'); return i < 0 ? x + h : h.slice(0, i) + x + h.slice(i); }; }
BEW.push(() => { const act0 = act; act = s => { if (s === 'dingZu' || s === 'raus') ZEITNEU.zu(); return act0(s); }; });
window.ZEITNEU = ZEITNEU;
