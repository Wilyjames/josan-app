/* ---------- LEITSTAND, F: die Zeitleiste (ZWILLING-LEITSTAND-1226.md ; Schalter zwilling:leitstand_1226, LEIT.an) ----------
   Jetzt → 24 Stunden → 7 Tage, über dem Film: die Schichten in Gefahr (UEBER.lage, dieselbe Liste wie Machbarkeit) und die echten Fristen (VORAUSK, dieselben wie in der Vorschau).
   Gerechnet wird nur im gemeinsamen Modul der App (leitstand/zeitleiste1226.js, über KERN). Ein Druck geht zur Sache ; stehen mehrere an einer Stelle, kommt zuerst ihre Liste.
   Am Telefon ist sie beim Öffnen eine Zeile: jetzt, das Nächste, und ein Pfeil, der sie groß macht ; so bleibt der Platz für die Stadt. Ein Druck, und alles steht wieder da, auch der Film.
   Der Rückblick bleibt, wie er ist: „Letzte 5 Stunden“ steht im Film darunter (film-szene.js). */
const LEITZL = window.LEITZL = (() => {
  if (!LEIT.an || typeof KERN.zeitleiste !== 'function') return { an: false };
  const L = x => (Array.isArray(x) ? x : []), rein = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), J = () => ZUSATZ.kern.jetzt, TEL = matchMedia('(max-width:950px)'); let el = null, Z = null, war = '', br = 0;
  /* wie der Überblick: Mitarbeiter und Sakra sehen den Betrieb nicht, also auch diese Leiste nicht */
  const hier = () => S.modus === 0 && !S.live && !S.tour && !S.bezug && !S.haus && !S.einst && !['mi', 'sa'].includes(S.profil) && !(typeof WOCHE !== 'undefined' && WOCHE.an());
  const eigen = () => (HAUSVON[oid(S.profil)] || [])[0] || '';
  const daten = () => {
    const A = UEBER.lage(), ung = UNGELESEN.has('motor kommt') || UNGELESEN.has('kommt'), mein = eigen(), leitet = KLAR.leitung(S.profil), G = A ? A.rot : [], F = ung ? [] : [0, 1, 2].flatMap(i => VORAUSK.liste(i)).filter(r => !L(r.l).length && r.ab);
    return KERN.zeitleiste({ jetzt: J(), gelesen: !!A, rechnet: !ung && VORAUSK.alle().rechnet, fristenGelesen: !ung, abstand: br ? Math.min(.3, 44 / br) : .06, jeTag: TEL.matches,
      gefahr: G.map(x => ({ von: x.von, bis: x.bis, was: x.bn || 'Baustelle ohne Namen', folge: x.gr || '', std: x.std || 0, hin: x.d >= 0 && OBJ[x.d] ? 'dingX:' + x.d : x.f && FALLE(x.f) ? 'vfall:' + x.f : '', d: x.d, mein: leitet || S.profil === 'el' })),
      fristen: F.map(r => ({ tag: r.ab, was: r.t, folge: r.folge || r.x || '', hin: MKLAR.an ? MKLAR.zielV(r) : HAUS[r.haus] ? 'haus:' + r.haus : '', haus: r.haus, mein: leitet || r.haus === mein })) });
  };
  /* „Folgen“ steht immer über der Leiste, nie auf einem Zeichen: Sie ist höher als die alte */
  const frei = () => { const k = $('folgK'), z = $('zeit'); if (!k) return; const u = k.offsetParent || k.parentElement, da = z.classList.contains('zl') && z.offsetHeight; k.style.bottom = da ? Math.round(u.getBoundingClientRect().bottom - z.getBoundingClientRect().top + 8) + 'px' : ''; };
  const bauen = () => { el = document.createElement('section'); el.id = 'leitzl'; el.setAttribute('aria-label', 'Zeitleiste: was in den nächsten 7 Tagen kommt'); $('zeit').prepend(el); new ResizeObserver(() => { frei(); const g = el.querySelector('.zl-gleis'), b = g ? g.clientWidth : br; if (Math.abs(b - br) > 3) { br = b; zeigen(); } }).observe(el); };
  /* Am Telefon ein Zeichen je Tag, der Tag steht darunter ; am Computer die 24 Stunden mit ihrer Uhrzeit, danach die Tage */
  /* Ein Zeichen: rot mit Zahl = Schichten in Gefahr ; heller Ring mit Zahl = nur Fristen ; beides: rot, und der Ring klein daneben */
  const punkt = (p, i) => `<button type="button" class="zl-p" data-do="zlP:${i}" data-art="${p.schichten ? 'schicht' : 'frist'}"${p.laeuft ? ' data-laeuft="1"' : ''}${p.mein ? '' : ' data-fremd="1"'} style="left:${(p.x * 100).toFixed(2)}%" title="${rein(p.titel)}" aria-label="${rein(p.titel)}"><b>${p.schichten || p.fristen}</b>${p.schichten && p.fristen ? `<i>${p.fristen}</i>` : ''}</button>`;
  const marke = m => `<span data-art="${m.art}" style="left:${(m.x * 100).toFixed(2)}%"${m.lang ? ` title="${m.lang}"` : ''}>${m.t}</span>${m.art === 'tag' && m.ab > .345 ? `<i class="zl-t" style="left:${(m.ab * 100).toFixed(2)}%"></i>` : ''}`;
  /* Tief oder groß: gilt, solange die Stadt offen ist, auch über die nächste Lesung (dann steht ein neuer Rahmen da, die Bühne bleibt). Läuft der Film nicht im Jetzt, ist die Leiste immer groß: sonst sähe niemand, dass die Stadt gerade etwas von vorhin zeigt */
  let offenHier = 0; const buehne = () => { try { return parent !== window && parent.PSBUEHNE || null; } catch (e) { return null; } }, gross = () => { const b = buehne(); return !!(b ? b.zlGross : offenHier); }, tief = () => TEL.matches && !gross() && !(typeof FILM !== 'undefined' && FILM.an && FILM.alle.length && !FILM.folgt);
  const uhrJ = () => new Date().toLocaleTimeString('de-DE', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit' });
  const naechstes = () => { for (const p of Z.punkte) { const q = p.l.find(q => q.art === 'schicht' && q.von > J()) || p.l.find(q => q.art === 'frist' && !/^seit/.test(q.wann)); if (q) return q; } return null; };
  const zeileTief = () => { const q = naechstes(), wann = q ? `Als Nächstes, ${q.wann.replace(', ', ' ')}` : 'Nächste 7 Tage', was = q ? q.was : Z.satz; return `<button type="button" class="zl-n" data-do="zlN" data-art="${q ? q.art : Z.ton}" aria-label="${rein(`Jetzt ${uhrJ()} Uhr. ${wann}: ${was}`)}"><span class="zl-j"><small>Jetzt</small><b>${uhrJ()}</b></span><i></i><span class="zl-w"><small>${rein(wann)}</small><b>${rein(was)}</b></span></button>`; };
  const pfeil = () => (TEL.matches ? `<button type="button" class="zl-pf" data-do="zlGross" aria-expanded="${!tief()}" aria-label="${tief() ? 'Zeitleiste groß zeigen' : 'Zeitleiste klein machen'}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${tief() ? 'm6 15 6-6 6 6' : 'm6 9 6 6 6-6'}"/></svg></button>` : '');
  function zeigen() {
    const da = hier() && !(typeof BALD !== 'undefined' && BALD); $('zeit').classList.toggle('zl', da); { const z = $('zeit'), t = da && tief(); if (z.classList.contains('zl-tief') !== t) { z.classList.toggle('zl-tief', t); if (window.FERTIG) requestAnimationFrame(() => lage()); } } if (!da) { if (el) el.hidden = true; frei(); return; } if (!el) bauen(); el.hidden = false; if (TEL.matches && S.voll) $('zeit').style.setProperty('--zlu', $('modi').offsetHeight + 8 + 'px'); Z = daten(); const K = typeof LEITL !== 'undefined' && LEITL.an ? Z.kurz : null;   /* oben steht die Lage schon in einem Satz (leit-lage.js) */
    const h = tief() ? zeileTief() + pfeil() : `<button type="button" class="zl-kopf" data-do="zlAlle" data-ton="${K ? '' : Z.ton}"${K ? ' data-kurz="1"' : ''}><b>${(K || Z).satz}</b><small>${(K || Z).dazu}</small></button><div class="zl-bahn"><div class="zl-gleis"><i class="zl-linie" style="--k:${TEL.matches ? 14 : 50}%"></i>${Z.punkte.map(punkt).join('')}</div><div class="zl-marken" aria-hidden="true">${Z.marken.map(marke).join('')}</div></div>` + pfeil();
    frei(); if (h === war) return; war = h; const f = document.activeElement, i = f && el.contains(f) ? f.dataset.do : ''; el.innerHTML = h; if (i) { const n = el.querySelector(`[data-do="${i}"]`); if (n) n.focus({ preventScroll: true }); }
    if (!br && !tief()) { br = el.querySelector('.zl-gleis').clientWidth; if (br) zeigen(); }
  }
  /* Liegen alle am selben Tag, sagt ihn der Titel ; in der Zeile steht dann nur noch die Uhrzeit */
  const TAGWORT = /^(heute|morgen|[A-Z][a-z] \d\d\.\d\d\.)(, |$)/, einTag = l => l.length > 1 && new Set(l.map(q => (TAGWORT.exec(q.wann) || [])[1] || (/^läuft|^seit/.test(q.wann) ? 'heute' : q.wann))).size === 1, gr = t => (t ? t[0].toUpperCase() + t.slice(1) : '');
  const zeile = (q, knapp) => ({ t: `<span class="zl-l">${rein(q.was)}</span>`, u: rein(gr([knapp ? q.wann.replace(TAGWORT, '') : q.wann, q.folge].filter(Boolean).join(' · '))), z: q.art === 'schicht' ? 'x' : 'w', i: q.art === 'schicht' ? 'site' : 'clock', r: q.std ? KLAR.hs(q.std) : '', ...(q.art === 'schicht' && q.d >= 0 && OBJ[q.d] ? { d: q.d } : { d: -1, do: q.hin }) });
  const liste = (l, titel, satz, eins) => ZAHLEN.zeigen({ titel, satz, l: l.map(q => zeile(q, eins && einTag(l))), fest: 1, knopf: '', zusatz: kn('zu', 'Schließen', 'check') });
  Object.assign(ACT, {
    zlP: n => { const p = Z && Z.punkte[n]; if (!p) return; if (p.n === 1 && p.l[0].hin) return act(p.l[0].hin); liste([...p.l].sort((a, b) => (TEL.matches ? 0 : !!b.mein - !!a.mein)), p.titel, 'Tippe eine Zeile an, um zur Sache zu gehen.', 1); },
    zlGross: () => { const b = buehne(), n = !gross(); if (b) b.zlGross = n; else offenHier = n; zeigen(); }, zlN: () => { const q = Z && naechstes(); if (q && q.hin) act(q.hin); else ACT.zlGross(); },
    zlAlle: () => { if (!Z) return; if (!Z.alle.length) return modus(3); liste(Z.alle, `${Z.satz}${Z.fristen ? `, ${zahl(Z.fristen, 'Frist', 'Fristen')}` : ''}`, 'Bis zu 7 Tage voraus, das Früheste zuerst.'); },
  });
  { const alt = zeitleiste; zeitleiste = (...a) => { const o = alt(...a); try { zeigen(); } catch (e) { console.warn('[leit-zeitleiste]', e); } return o; }; }
  setInterval(() => { if (el && !el.hidden && !document.hidden && $('zeit').classList.contains('zl-tief')) zeigen(); }, 20000);   /* die Uhrzeit in der Zeile */
  R.hoerer.push(() => { if (window.FERTIG) zeigen(); });
  return { an: true, zeigen, get stand() { return Z; } };
})();
