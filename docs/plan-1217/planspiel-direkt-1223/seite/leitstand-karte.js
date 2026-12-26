/* ---------- Der Leitstand auf der Karte (JUMEAU-1, 26.12.2026 ; ZWILLING-LEITSTAND-1226.md, Teil D ; Schalter zwilling:leitstand_1226) ----------
   Die Karte erzählt den Augenblick, nicht die ganze Firma:
     · Hervor tritt nur, was ein offener Fall berührt (die ersten drei der Tafel). Jedes andere Haus behält Platz, Zeichen, Farbe und seinen Namen, klein und ohne Kasten (Ordre du Chef, 24.12., 23:16).
     · Der gewählte Fall, sonst der erste, zeigt seinen Weg: Ursache → Betroffen → wer jetzt dran ist.
     · Auf diesem Weg fährt niemand: Bewegt wird nur, was wirklich geschieht (film-szene.js).
   Hier wird nichts gerechnet. Ursache und „liegt bei“ schickt die App mit dem Fall (weg, src/lib/zwilling/fallWeg1226.js) ; betroffen sind die Orte seiner Dinge (SMARTSTADT.ort). Weiß die App es nicht, steht nichts da. */
const LEITK = (() => {
  if (!LEIT.an || !SMARTSTADT.an) return { an: false, jetzt: () => null };
  const TELEFON = matchMedia('(max-width:950px)'), NAH = 1.5, MAX = 6, frei = () => S.modus === 0 && !S.haus && !S.live && !S.bezug && !S.tour && !S.folgen && !S.einst && !S.auto;
  const prof = d => { const k = 'prof.' + (d === 'admin' ? 'master' : d); return d && O[k] ? k : ''; };
  const fall = () => { const l = SMARTSTADT.faelle().slice(0, 3), id = SMARTSTADT.hell(); return l.find(f => String(f.id) === id) || (id ? SMARTSTADT.faelle().find(f => String(f.id) === id) : null) || l[0] || null; };
  /** Der Weg eines Falls: { id, ursache, betroffen: [Ort], weiter, selbst } ; null: Die Stadt kennt keinen Ort dafür */
  function weg(f = fall()) {
    if (!f) return null; const w = SMARTSTADT.weg(f) || {}, u = prof(w.ursache), b = SMARTSTADT.orteVon(f).filter(k => k !== u), bei = prof(w.weiter), hier = DEIN(), z = bei || (O[hier] ? hier : '');
    return u || b.length ? { id: String(f.id), ursache: u, betroffen: b.filter(k => k !== z).slice(0, MAX), mehr: Math.max(0, b.filter(k => k !== z).length - MAX), weiter: z, selbst: !bei } : null;
  }
  let W = null, wk = ''; const jetzt = () => { if (!frei() || (DOS.dossier() && !DOS.dossier().hier)) return null; const w = weg(), k = w ? [w.id, w.ursache, w.betroffen, w.weiter, w.selbst].join('|') : ''; if (k !== wk || !W) { wk = k; W = w && { ...w, wege: linien(w), rolle: rollen(w) }; } return w ? W : null; };
  function linien(w) { const l = []; const zu = (a, b, c, st) => { if (a && b && a !== b) l.push({ ...wegVon([a, b, 'blatt', c, 'm', [st, '']]), ohne: 1, still: 1 }); }; if (w.betroffen.length) { w.betroffen.forEach(k => zu(w.ursache, k, 'rot', 'fest')); zu(w.betroffen[0], w.weiter, 'mint', 'probe'); } else zu(w.ursache, w.weiter, 'mint', 'probe'); return l; }
  function rollen(w) { const m = new Map(); w.betroffen.forEach(k => m.set(k, ['Betroffen', 'b'])); if (w.weiter) m.set(w.weiter, [w.selbst ? 'Du entscheidest' : 'Liegt hier', 'w']); if (w.ursache) m.set(w.ursache, m.has(w.ursache) ? ['Ursache · ' + m.get(w.ursache)[0].replace(' ', '\u00a0'), 'u'] : ['Ursache', 'u']); return m; }
  { const alt = szene; szene = () => { const z = alt(); if (z.wandel && z.wandel !== 'smart') return z; const w = jetzt(); if (!w) return z; const l = [...new Set([w.ursache, w.betroffen[0], w.weiter, ...w.rolle.keys()].filter(Boolean))] /* in dieser Folge bekommen die Schilder ihren Platz: am Telefon zuerst die drei der Geschichte */, o = w.ursache || w.betroffen[0];
    return { ...z, o, c: C.rot, ziel: '', org: '', k: '0', b: {}, w: w.wege, wandel: 'smart', wc: C.gelb, hell: [...new Set([...l, ...SMARTSTADT.orte().keys()])], ringe: [...(z.ringe || []).filter(r => !w.rolle.has(r[0])), ...[...w.rolle].map(([k, r]) => [k, r[1] === 'w' ? C.mint : C.rot, 62])] }; }; }
  /** Steht dieses Haus gerade ohne Namen da? (teile/a3-karte.js fragt für jedes Schild) */
  const streif = () => frei() && S.blp > 0, still = (k, hot) => frei() && (S.zoom < NAH || streif()) && !hot && !/^(bed\.|ma\.|fz\.)/.test(k);
  const ruhig = o => frei() && S.zoom < NAH && !steht(o), steht = o => { const w = jetzt(); return !!w && w.rolle.has(o); };   /* Zahlen stehen nur an den Orten des gezeigten Falls */
  const breite = k => { const w = jetzt(), q = w && w.rolle.get(k); if (!q) return false; const nr = SMARTSTADT.orte().get(k); const beide = TELEFON.matches && q[0].startsWith('Ursache ·'); /* am Telefon steht darunter nur „Du entscheidest“, die rote Farbe sagt „Ursache“ */ const T = TELEFON.matches, f = n => Math.ceil(Math.max(n * (T ? 6 : 6.9), (beide ? 15 : q[0].length) * (T ? 5.8 : 6.2)) + (nr ? 26 + 12 * nr.n.length : T ? 32 : 36)); f.h = T ? 35 : 42; return f; };
  /* Das Wort unter dem Namen: welche Rolle dieses Haus im Fall hat */
  { const alt = schilder; schilder = (...a) => { const r = alt(...a), w = jetzt(); if (w) document.querySelectorAll('#schilder button.s[data-ort]').forEach(b => { const q = w.rolle.get(b.dataset.ort); if (!q || b.classList.contains('p')) return;   /* ohne Platz bleibt nur das Zeichen am Haus */ b.classList.add('lk', 'lk' + q[1]); const e = document.createElement('small'); e.className = 'lkr'; { const i = q[0].indexOf(' · '); if (i < 0) e.textContent = q[0]; else { const v = document.createElement('i'); v.textContent = q[0].slice(0, i + 3); e.append(v, q[0].slice(i + 3)); } } b.append(e); b.setAttribute('aria-label', b.getAttribute('aria-label') + ', ' + q[0]); }); return r; }; }
  /* Zeigt jemand auf ein Haus, kommen auch seine Zahlen (film-gruppen.js) */
  let zeig = ''; const auf = e => { const b = e.target && e.target.closest && e.target.closest('#schilder [data-ort], #filmb .fgr'), k = b ? b.dataset.ort || b.dataset.gr.split('|')[0] : ''; if (k === zeig) return; zeig = k; document.querySelectorAll('#filmb .fgr').forEach(x => x.classList.toggle('zeig', !!k && x.dataset.gr.split('|')[0] === k)); };
  document.addEventListener('pointerover', auf); document.addEventListener('focusin', auf);
  /* Der Satz oben (leit-lage.js) bricht am Telefon früher um, als sein Kasten breit ist: Neben ihm ist Platz für ein Schild. → so breit ist er wirklich ; gemessen nur, wenn er sich ändert */
  let sT = '', sB = 0; const satz = w => { const s = w.querySelector('.ls-s'); if (!s || !s.offsetHeight) return 0; const t = s.textContent + w.offsetWidth; if (t !== sT) { const g = document.createRange(), x = w.getBoundingClientRect().left; sT = t; sB = Math.ceil(Math.max(0, ...[...s.children].map(e => { g.selectNodeContents(e); return g.getBoundingClientRect().right - x; }))) + 4; } return sB; };
  /* Telefon: Wer die Stadt heranholt, will die Stadt sehen. Das halbe Blatt geht auf eine Zeile und kommt zurück, wenn die ganze Stadt wieder da ist ; wer es selbst bewegt, behält seine Höhe */
  { let nah = false, selbst = 0, uhr = 0; const alt = lage; lage = (...a) => { const r = alt(...a), q = S.zoom > 1.3; if (q !== nah && !uhr && TELEFON.matches) uhr = setTimeout(() => { uhr = 0; const j = S.zoom > 1.3; if (j === nah) return; nah = j; if (typeof BLATT === 'undefined' || !S.blp || S.haus) return; if (j && S.bl === 'halb' && frei()) { selbst = 1; BLATT.setze('zeile'); } else if (!j) { if (selbst && S.bl === 'zeile') BLATT.setze('halb'); selbst = 0; } }, 250); return r; }; }
  return { an: true, ziffern: k => { const o = SMARTSTADT.orte().get(k); return o ? o.n.length : 1; }, satz, streif, still, breite, ruhig, genannt: o => frei() && S.zoom < NAH && (steht(o) || SMARTSTADT.orte().has(o)), weg, jetzt };
})();
window.LEITK = LEITK;
