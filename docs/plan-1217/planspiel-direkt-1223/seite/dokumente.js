/* ---------- Dokumente in der Stadt: was sie halten, was gerade frei geworden ist ----------
   Daten: ZUSATZ.dok (Bauer `dok`, app: src/modules/planspielFassung/direkt/bauer/dok.js). Fehlt der Block, bleibt die Seite, wie sie ist.
     d[i].w = [[Satz, Ding oder null]] · neu = [{ z Uhrzeit, h Haus, o Ding, t Satz, c Farbe, f frei, w wartet }] · ng = nicht gelesen · ns = für dieses Profil nicht sichtbar
   DOK.setzen(Z): neue Lesung übernehmen. Zeichnet nichts neu, verschiebt nichts; meldet höchstens einmal, was angekommen ist. */
const DOK = (() => {
  let Z = (typeof ZUSATZ !== 'undefined' && ZUSATZ && ZUSATZ.dok) || null, gesagt = new Set(((Z || {}).neu || []).map(n => n.z + n.t));
  S.dokGesagt = [...gesagt];   // wandert mit der Ansicht in den nächsten Rahmen (e1-direkt.js, sicht): so weiß die neue Seite, was schon gemeldet ist
  const E = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const knopf = ([t, i], c, zeichen) => (i == null || !OBJ[i] ? `<p class="kleinp">${E(t)}</p>` : `<button data-ziel="${i}" style="--t:${c}">${ico(zeichen)}${E(t)}</button>`);
  const reihe = (titel, l, c, zeichen) => (l && l.length ? `<h4>${titel}</h4><div class="dinge ohne">${l.map(q => knopf(q, c, zeichen)).join('')}</div>` : '');
  /* auf der Karte eines Dokuments */
  const karte = d => { if (!Z) return ''; const n = (Z.neu || []).find(q => q.o === d), w = ((Z.d || {})[d] || {}).w; return (n && n.f.length ? reihe('Frei geworden, gesehen um ' + E(n.z) + ' Uhr', n.f, C.mint, 'check') : '') + reihe('Wartet auf dieses Dokument', w, C.gelb, 'clock'); };
  /* das Fenster: heute angekommen */
  function zeig() {
    const l = (Z && Z.neu) || [], ng = (Z && Z.ng) || [], ns = (Z && Z.ns) || [];
    fenster('Dokumente: neu angekommen', `${!Z ? '<p>Die Dokumente sind nicht gelesen.</p>' : l.length ? l.map(n => `<div class="log oz" style="--t:${TC[n.c] || C.soft}"><i class="pkt" style="color:${TC[n.c] || C.soft}"></i><span><b>${E(n.t)}</b><br><small>Gesehen um ${E(n.z)} Uhr${HAUS[n.h] ? ' · ' + HAUS[n.h].n : ''}</small></span></div>${n.o != null && OBJ[n.o] ? `<div class="dinge ohne"><button data-ziel="${n.o}" style="--t:${C.blau}">${ico('doc')}Dokument ansehen</button></div>` : ''}${reihe('Frei geworden', n.f, C.mint, 'check')}${reihe('Wartet noch', n.w, C.gelb, 'clock')}`).join('') : `<p>${ns.length || ng.length ? 'In dem, was du siehst, ist seit dem Öffnen kein Dokument angekommen.' : 'Seit dem Öffnen ist kein Dokument angekommen.'}</p>`}${ng.length ? `<p class="kleinp">Nicht gelesen: ${E(ng.join(', '))}.</p>` : ''}${ns.length ? `<p class="kleinp">Für dein Profil nicht sichtbar: ${E(ns.join(', '))}.</p>` : ''}<div class="paar" style="margin-top:14px">${kn('zu', 'Schließen', 'check')}</div>`);
  }
  function setzen(neu) { Z = neu || null; if (typeof ZUSATZ !== 'undefined' && ZUSATZ) ZUSATZ.dok = Z; return melden(); }
  /* einmal sagen, was noch nicht gesagt ist */
  function melden(spaeter) {
    const l = ((Z || {}).neu || []).filter(n => !gesagt.has(n.z + n.t)); l.forEach(n => gesagt.add(n.z + n.t)); S.dokGesagt = [...gesagt];
    if (l.length) setTimeout(() => toast(E(l.length === 1 ? l[0].t : l.length + ' Dokumente sind neu angekommen.'), ['dokumente', 'Ansehen'], l.length === 1 && /^[xw]$/.test(l[0].c || '') ? 'w' : 'ok'), spaeter || 0); return l.length;
  }
  /* In der Bühne baut sich die Seite mit jeder Lesung neu auf: gemeldet wird erst, wenn sie zu sehen ist, und nur, was die alte Seite noch nicht gesagt hat. */
  if (typeof BUEHNE !== 'undefined' && BUEHNE) setTimeout(() => { const A = window.PSDIREKT; if (!A) return; const alt = A.zeig; A.zeig = (v, war, teil) => { const weiter = alt(v, war, teil); if (!v || !v.s || !Array.isArray(v.s.dokGesagt)) return weiter; gesagt = new Set(v.s.dokGesagt); const sagen = () => melden($('toast').hidden ? 0 : 6600); if (!teil) return sagen(); return Object.assign(() => { const d = weiter && weiter(); if (Array.isArray(d)) return [...d, sagen]; sagen(); }, { teile: (weiter && weiter.teile) || [] }); }; }, 0);
  return { karte, zeig, setzen, da: () => !!Z };
})();
{ const alt = karteDing; karteDing = (d, wo) => { const h = alt(d, wo), x = DOK.karte(d), i = h.indexOf('<h4>Gehört zusammen'), j = i < 0 ? h.indexOf('<h4>Handgriffe') : i; return !x ? h : j < 0 ? h + x : h.slice(0, j) + x + h.slice(j); }; }
BEW.push(() => { ACT.dokumente = DOK.zeig; if (DOK.da()) LEGX.push(({ pk }) => `<h3 class="grp">Dokumente</h3><div class="lg">${pk(C.gelb, 'Wartet auf dieses Dokument', 'Diese Schicht, Person oder dieses Fahrzeug geht erst weiter, wenn das Dokument da und geprüft ist.')}${pk(C.mint, 'Frei geworden', 'Das Dokument ist geprüft und sperrt nicht mehr. Fehlt noch etwas anderes, steht es daneben.')}</div>`); });
window.DOK = DOK;
