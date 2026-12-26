/* ---------- Smart in der Stadt: die ersten drei Fälle auf der Karte, die neun Motoren am Ende (JUMEAU-1, 25.12.2026 ; COORD 06:38 ; Schalter zwilling:dossier_1225) ----------
   Das Feld mit der Liste gehört LOTS-VILLE. Es gibt hier nur seine Fälle ab, in der Folge, in der sie dastehen ; diese Datei rechnet und ordnet nichts selbst.
     SMARTTAFEL.faelle()      [{ id, titel, dinge: [{ id, tag }] }], wie sie dastehen
     SMARTTAFEL.gewaehlt()    die Id des gewählten Falls oder null ; ohne Wahl gilt der erste
     data-smart="<id>"        an der Zeile eines Falls: wer sie berührt, sieht ihr Haus leuchten
     #smartMotoren            das leere Ende des Feldes: hier stehen die neun Knöpfe ; ein Druck öffnet den Fall und darin den Motor
     Ereignis smart-tafel     bei jeder Änderung
   SMARTSTADT.nimm(() => faelle) setzt eine andere Liste ein (Probe). */
const SMARTSTADT = (() => {
  if (!DOS.an) return { an: false, orte: () => new Map(), nimm: () => {}, motoren: () => '', wahl: () => null };
  const L = x => (Array.isArray(x) ? x : []), VORN = 3; let quelle = null, beruehrt = '', gewaehlt = '';
  const tafel = () => (!quelle && typeof SMARTTAFEL !== 'undefined' && SMARTTAFEL && typeof SMARTTAFEL.faelle === 'function' ? SMARTTAFEL : null);
  /* Leitstand (leit-lage.js, JUMEAU-3): Steht rechts „Jetzt entscheiden“, sind das die drei Fälle der Karte, in derselben Folge ; ist einer davon geöffnet, zeigt sie nur diesen. Karte und Tafel meinen so immer dieselbe Sache.
     Es zählt, was rechts wirklich dasteht. Ursache = woran es hängt ; weiter = wer dran ist, leer, wenn du es selbst bist. */
  const GRUND = { niemand: 'mitarbeiter', posten: 'mitarbeiter', abwesend: 'mitarbeiter', 'absage-gemeldet': 'mitarbeiter', abgesagt: 'mitarbeiter', zusage: 'mitarbeiter', 'fahrzeug-bedarf': 'fuhrpark', fahrzeug: 'fuhrpark', tuev: 'fuhrpark', schaden: 'fuhrpark', material: 'material', unterkunft: 'unterkunft', 'ln-fehlt': 'lnb', 'ln-pruefen': 'lnb', tankbeleg: 'kraftstoff', tankanfrage: 'kraftstoff' }, ohneP = k => (/^prof\./.test(k || '') ? k.slice(5) : '');
  const ausLeit = f => ({ id: f.id, titel: KLAR.titel(f), dinge: [], orte: [...new Set([...KLAR.offen(f).flatMap(s => (s.d >= 0 && OBJ[s.d] ? L(OBJ[s.d].l).filter(x => /^bs\.\d+$/.test(x)) : [])), f.f.b >= 0 ? 'bs.' + f.f.b : ''].filter(k => O[k]))], weg: { ursache: GRUND[KLAR.sorte(f)] || ohneP((HAUS[f.haus] || {}).o), weiter: f.werc && f.werc !== S.profil ? ohneP(oid(f.werc)) : '' } });
  const leit = () => { if (quelle || !LEIT.an || typeof LEITL === 'undefined' || !LEITL.an) return null; const t = $('tafelR'); if (S.ueb && t.querySelector('.uebers.ls')) return LEITL.jetzt().map(ausLeit); return !S.ueb && t.querySelector('.ls-e') && hatFall() && FALLE(S.fall) ? [ausLeit(FALLE(S.fall))] : null; };
  const faelle = () => { try { const e = leit(); if (e) return e; const t = tafel(); return quelle ? L(quelle()) : t ? L(t.faelle()) : []; } catch (e) { return []; } };
  const gew = () => { if (leit()) return ''; const t = tafel(); return t ? String((t.gewaehlt && t.gewaehlt()) || '') : gewaehlt; };
  /** Wo eine Sache in der Stadt liegt: die Baustelle ihrer Schicht, sonst das Gebäude, in dem sie steht. Ohne Platz keine Zahl. */
  let HV = null, HVq = null; const imHaus = nr => { if (HVq !== HAUS || !HV) { HV = new Map(); HVq = HAUS; for (const h in HAUS) if (HAUS[h].o && O[HAUS[h].o] && !/^(bs|ma)\./.test(h)) L(HAUS[h].r).forEach(r => L(r.d).forEach(i => { if (!HV.has(i)) HV.set(i, HAUS[h].o); })); } return HV.get(nr) || ''; };
  /* Was keine Baustelle hat, steht am Gebäude des Bereichs, der es bearbeitet (HAUS) ; sieht das Profil dieses Gebäude nicht, gibt es keine Zahl. */
  const BEREICH = { fahrzeug: 'fuhrpark', panne: 'fuhrpark', tank: 'kraftstoff', material: 'material', bett: 'unterkunft', planungsfall: 'einsatzleitung', bestaetigung: 'mod.bestaetigung', antrag: 'antraege', tagesbericht: 'mod.tagesbericht', aufgabe: 'mod.aufgaben', dokument: 'mod.stammdaten', mitteilung: 'kommunikation', signal: 'signale', stoerungen: 'signale', zugang: 'mod.rechte_konto', 'kosten-gruppe': 'mod.kosten' };
  const amBereich = id => { const h = HAUS[BEREICH[String(id).split(':')[0]]]; return h && O[h.o] ? h.o : ''; };
  const ortVon = d => ortSelbst(d) || amBereich(d.id);
  /* Die Zahl in „schicht:3-1“ ist die Baustelle in der Liste der App, nicht die der Stadt: Den Platz sagt nur die Schicht der gelesenen Woche. */
  const passt = (x, m, d) => { const t = KERN.tagVon(x.von); return (!d.tag || d.tag === t) && (!m[1] || (Date.parse(t) - Date.parse(m[1])) / 864e5 === +m[3]); };   /* m[1]: der Montag der Woche */
  const ausWoche = d => { const m = /^schicht:(?:(\d{4}-\d\d-\d\d):)?(\d+)-(\d+)/.exec(String(d.id)), r = m && R.woche(), x = r && L(r.woche).find(x => x.id.endsWith(`|${m[2]}|${m[3]}`) && passt(x, m, d)), k = x && x.b >= 0 ? 'bs.' + x.b : ''; return O[k] ? k : ''; };
  const ortSelbst = d => {
    const nr = typeof DOSSIER !== 'undefined' ? DOSSIER.nrVon(d.id) : -1, o = nr >= 0 ? OBJ[nr] : null, b = o && L(o.l).find(x => /^bs\.\d+$/.test(x));
    return b && O[b] ? b : ausWoche(d) || (o ? imHaus(nr) : '');
  };
  /** Ort → { n: die Nummern der Fälle, dieser }. Ein Fall mit mehreren Orten steht an jedem, zwei Fälle an einem Ort stehen dort zusammen. */
  const orteVon = f => f.orte || [...new Set(L(f.dinge).filter(d => d.gewaehlt !== false).map(ortVon).filter(Boolean))];
  /* Leitstand (leitstand-karte.js): Der Weg eines Falls kommt fertig aus der App ({ ursache, weiter }). Hat der Fall keinen Platz in der Stadt, steht seine Nummer an seiner Ursache. */
  const weg = f => f.weg || (L((S.smart || {}).faelle).find(x => String(x.id) === String(f.id)) || {}).weg || null;
  const ortDavon = f => { const l = orteVon(f), u = !l.length && LEIT.an ? 'prof.' + ((weg(f) || {}).ursache || '') : ''; return u && O[u] ? [u] : l; };
  let M = null, mk = ''; function orte() {
    const l = faelle().slice(0, VORN), w = l.length ? R.woche() : null, k = R.datenStand + '|' + !!(w && w.gelesen) + '|' + l.map(f => f.id + ':' + L(f.orte).join(',') + L(f.dinge).filter(d => d.gewaehlt !== false).map(d => d.id).join(',') + (LEIT.an ? '>' + ((weg(f) || {}).ursache || '') : '')).join('|'); if (M && mk === k) return M; mk = k; M = new Map();
    l.forEach((f, i) => { for (const p of ortDavon(f)) { const q = M.get(p) || { n: [], ids: [] }; q.n.push(i + 1); q.ids.push(String(f.id)); M.set(p, q); } }); return M;
  }
  const an = () => S.modus === 0 && !S.haus && !S.live && !S.bezug && !S.tour && !S.folgen && !S.einst && !S.auto && !DOS.dossier() && orte().size > 0;
  const hell = () => beruehrt || gew(), dabei = q => !!hell() && q.ids.includes(hell());
  /* Die Karte: Die drei Orte stehen mit Namen da ; der berührte Fall leuchtet, die anderen treten zurück. Nichts blinkt von selbst. */
  { const alt = szene; szene = () => { const z = alt(); if (!an() || z.wandel) return z; const l = [...orte()]; return { ...z, w: hell() ? [] : z.w, wandel: 'smart', wc: C.gelb, hell: [...(z.hell || []), ...l.map(x => x[0])], ringe: [...(z.ringe || []), ...l.map(([k, q]) => [k, dabei(q) ? C.rot : C.gelb, dabei(q) ? 74 : 40])] }; }; }
  const nummern = () => { const da = an(); $('schilder').classList.toggle('smartda', da && !!hell()); if (!da) return; const m = orte(); document.querySelectorAll('#schilder button.s[data-ort]').forEach(b => { const q = m.get(b.dataset.ort); if (!q) return; b.classList.add('smartn'); b.classList.toggle('smarth', dabei(q)); const t = q.n.join(' · '), e = document.createElement('b'); e.className = 'snr'; e.textContent = t; b.prepend(e); const w = `Smart: Fall ${q.n.join(' und ')}`; b.title += ' · ' + w; b.setAttribute('aria-label', b.getAttribute('aria-label') + ', ' + w); }); };
  /* Ist das Feld offen, spricht die Karte leiser (COORD, 25.12.2026): Mit Namen stehen die drei Orte da, die Gebäude, in denen etwas zu tun ist, und das eigene. Alle anderen behalten Platz, Zeichen und Farbe ; ihr Name kommt beim Zeigen, mit der Tastatur und beim Näherkommen. */
  const NAH = 1.5, leise = () => innerWidth > 950 && S.zoom < NAH && S.modus === 0 && !S.haus && !S.live && !S.tour && !S.einst && !S.folgen && !DOS.dossier() && (!!quelle || !!(tafel() && tafel().offen && tafel().offen()));
  const still = () => {
    if (LEITKN(() => true)) return;   /* leitstand-karte.js: Dort entscheidet es das Schild selbst */
    const l = leise(), alle = [...document.querySelectorAll('#schilder button.s[data-ort]')]; alle.forEach(b => b.classList.toggle('still', l && !b.matches('.smartn,.ich,.h,.kl') && !b.querySelector('.oz') && !!b.querySelector('.n') && b.children.length > 1)); if (!l) return;
    /* Ein langer Name musste weit weg von seinem Haus ausweichen. Sein Zeichen allein hat daneben Platz: Es rückt zurück, die Linie dorthin fällt weg. */
    const belegt = alle.filter(b => !b.matches('.still.fern')).concat([...document.querySelectorAll('#schilder .wl')]).map(b => b.getBoundingClientRect()), R0 = $('schilder').getBoundingClientRect();
    alle.filter(b => b.matches('.still.fern')).forEach(b => { const o = b.previousElementSibling; if (!o || !o.matches('.ost')) return; const x = parseFloat(o.style.left), y = parseFloat(o.style.top);
      for (const [dx, dy] of [[0, 0], [30, 8], [-30, 8], [56, 14], [-56, 14], [82, 20], [-82, 20], [0, 34], [0, -34]]) { b.style.left = x + dx + 'px'; b.style.top = y + dy + 'px'; const q = b.getBoundingClientRect(); if (!belegt.some(r => r.left < q.right + 3 && r.right > q.left - 3 && r.top < q.bottom + 3 && r.bottom > q.top - 3) && q.top > R0.top) { belegt.push(q); o.hidden = true; o.style.display = 'none'; b.classList.remove('fern'); return; } } });
  };
  { const alt = schilder; schilder = (...a) => { const r = alt(...a); nummern(); still(); return r; }; }
  const zeichne = () => { boden(); akteure(); lage(); wecken(); };
  const beruehre = id => { if (id === beruehrt) return; beruehrt = id; if (an()) zeichne(); };
  const zeile = e => { const z = e.target && e.target.closest && e.target.closest('[data-smart],.ls-k[data-id]'); return z ? z.dataset.smart || z.dataset.id : ''; };
  document.addEventListener('pointerover', e => { if (e.pointerType !== 'touch') beruehre(zeile(e)); }); document.addEventListener('focusin', e => beruehre(zeile(e))); document.addEventListener('pointerleave', () => beruehre(''));
  document.addEventListener('pointerdown', e => { const id = zeile(e); if (id && id !== gewaehlt) { gewaehlt = id; if (an()) zeichne(); } }, true);
  const wahl = () => { const l = faelle(); return l.find(f => String(f.id) === gew()) || l[0] || null; };
  /* Die neun Motoren am Ende: erst der Fall, dann der Motor, mit dem, was er zu genau diesem Fall sagt */
  const motoren = () => { const f = wahl(); return f ? `<section class="smo" aria-label="Die neun Motoren zu diesem Fall"><h3>Was der Zwilling dazu weiß<small>${rein(f.titel)}</small></h3><div class="smo-l">${MOTV.knoepfe('smo')}</div></section>` : ''; };
  const rein = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  ACT.smo = i => { const f = wahl(); if (f && !(DOS.dossier() || {}).titel) DOSSIER.auf({ ...f, modus: 'jetzt' }); act('motor:' + i); };
  /* Das Ende des Feldes: nur neu schreiben, was sich geändert hat, sonst verliert die Tastatur ihren Platz */
  let war = '', voll = ''; const fuelle = () => { const e = document.getElementById('smartMotoren'); if (!e) return; const h = motoren(); if (h === voll && e.innerHTML) return; voll = h; e.innerHTML = h; };
  const neu = () => { fuelle(); const k = gew() + '|' + (S.modus === 0 ? [...orte()].map(([o, q]) => o + ':' + q.n).join(' ') : ''); if (k === war) return; war = k; if (S.modus === 0) zeichne(); };
  { let q = 0; addEventListener('smart-tafel', () => { if (!q) q = requestAnimationFrame(() => { q = 0; neu(); still(); }); }); }   /* die Tafel zuerst, die Karte ein Bild später */ { const alt = lage; lage = (...a) => { const r = alt(...a); fuelle(); return r; }; }
  return { an: true, nimm: q => { quelle = typeof q === 'function' ? q : null; M = null; }, orte, orteVon, weg, faelle, hell, wahl, motoren, zeichne, waehle: id => { gewaehlt = String(id || ''); if (an()) zeichne(); } };
})();
window.SMARTSTADT = SMARTSTADT;
