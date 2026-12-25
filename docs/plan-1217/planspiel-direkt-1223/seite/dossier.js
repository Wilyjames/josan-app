/* ---------- Ein Dossier, vom Problem bis zum Ergebnis (LOTS-VILLE, 25.12.2026, ordre du Chef 01:48) ----------
   Dasselbe Dossier in Smart, in der Stadt und bei Wily. Form: src/lib/zwilling/dossier1225.js der App
     { id, art, titel, ort, dinge: [{ id, tag, von, bis, funktion, gewaehlt }], schritteAus, variante, planFassung, gelesenAm, modus, zurueck: { view, reiter, filter, scroll } }
   Die App schickt es als Ziel (josan-ziel, { dossier, spaet? }). Es liegt in S.dos und reist so mit jeder neuen Lesung mit ; die Nummern der Seite werden jedes Mal neu gesucht.
     DOSSIER.auf(d, spaet?)   öffnen      DOSSIER.jetzt()   das Dossier oder null (JUMEAU-1: Motoren)      DOSSIER.zu()   schließen
   Tafel: <section id="dossier" data-modus> mit .do-kopf (.do-ort .do-tag .do-modus), .do-posten, .do-mach, .do-loes, .do-wily (Telefon: JUMEAU-3, dossier-telefon.js) */
const DOSSIER = (() => {
  const MODI = ['jetzt', 'verlauf', 'simulation', 'vorschau'], WORT = { jetzt: 'Jetzt', verlauf: 'Verlauf', simulation: 'Simulation', vorschau: 'Vorschau' }, WOHER = { smart: 'Smart', assistent: 'Wily', wily: 'Wily', start: 'Start', wochenplan: 'Wochenplan' };
  const L = x => (Array.isArray(x) ? x : []), rein = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const D = () => S.dos || null, jetzt = () => { const d = D(); if (!d) return null; const { auf, spaet, mehr, ...r } = d; return { ...r, modus: MODI[S.modus] || 'jetzt' }; };
  /* Die Kennung der App → die Nummer der Seite. Nur offene Dinge haben eine (Bauer „loesen“ der App) */
  const nrVon = id => { const q = ZUSATZ && ZUSATZ.loesen; if (!q || !id) return -1; const w = String(id); for (const k in q.i) if (q.i[k] === w || (Array.isArray(q.i[k]) && q.i[k].includes(w))) return +k; for (const k in q.a || {}) if (L(q.a[k]).includes(w)) return nrVon(k === w ? '' : k); return -1; };
  const posten = () => L(D().dinge).map((x, i) => ({ ...x, i, nr: nrVon(x.id) })), an = l => l.filter(x => x.gewaehlt !== false);
  const tagT = t => { const d = new Date(`${t}T12:00:00Z`); return isNaN(d) ? '' : d.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'UTC' }).replace('.,', '').replace(',', ''); };
  const tage = l => { const t = [...new Set(l.map(x => x.tag).filter(Boolean))].sort(); return !t.length ? '' : t.length < 3 ? t.map(tagT).join(' und ') : `${tagT(t[0])} bis ${tagT(t[t.length - 1])}`; };
  const zeit = x => (x.von && x.bis ? `${x.von}–${x.bis} Uhr` : ''), stand = () => (typeof UM !== 'undefined' ? UM : '');
  /* ---------- Die Tafel ---------- */
  function kopf(d, l) {
    const w = d.zurueck && d.zurueck.view, t = tage(an(l).length ? an(l) : l);
    return `<div class="do-kopf"><div class="split">${w ? `<button class="mini" data-do="dosZurueck">${ico('back')}Zurück zu ${WOHER[w] || 'deinem Bildschirm'}</button>` : '<span></span>'}<button class="rund" data-do="dosZu" aria-label="Fall schließen">${ico('close')}</button></div>
      <h2>${rein(d.titel)}</h2><p class="do-wo">${d.ort ? `<span class="do-ort">${rein(d.ort)}</span>` : ''}${t ? `<span class="do-tag">${t}</span>` : ''}<span class="do-modus">${WORT[MODI[S.modus]]}</span></p></div>`;
  }
  const FRISE = ['Ausgangslage', 'Prüfen', 'Ergebnis'], frise = () => `<ol class="do-frise">${FRISE.map(t => `<li><i></i>${t}</li>`).join('')}</ol>`;
  const probe = () => (S.modus === 2 ? `<p class="do-probe">${ico('route')}<span><b>Probe</b> · Keine Änderung am Plan</span></p>` : '');
  function liste(l) {
    const eins = l.length === 1, zl = x => { const o = x.nr >= 0 ? OBJ[x.nr] : null, t = [x.funktion && rein(x.funktion), x.tag && tagT(x.tag), zeit(x)].filter(Boolean).join(' · '), n = o ? o.n : t || 'Diese Sache', u = o ? [t, o.g].filter(Boolean).join(' · ') : `Steht nicht bei den offenen Sachen, Stand ${stand()} Uhr`;
      const inn = `<span><strong>${n}</strong><small>${u}</small></span>`; return `<li class="${o ? '' : 'weg'}">${eins ? '' : `<button class="do-wahl" role="checkbox" aria-checked="${x.gewaehlt !== false}" data-do="dosWahl:${x.i}" aria-label="${rein(String(n).replace(/<[^>]*>/g, ''))}"${o ? '' : ' disabled'}>${ico('check')}</button>`}${o ? `<button class="do-ding" data-do="dosDing:${x.nr}">${inn}</button>` : `<div class="do-ding">${inn}</div>`}</li>`; };
    return `<div class="do-posten">${eins ? '' : `<h3>Worum es geht <small>${an(l).length} von ${l.length} gewählt</small></h3>`}<ul>${l.map(zl).join('')}</ul></div>`;
  }
  /* Machbarkeit: die vier Antworten rechnet die App (SMART-2: d.machbar = { wort, satz, hilft, um }). Ohne Rechnung steht das da, und nur wo es um eine Schicht geht */
  const TON = { Bereit: C.mint, 'Mit Bedingung': C.gelb, Gesperrt: C.rot, 'Nicht geprüft': C.soft };
  function mach(d) {
    const m = d.machbar && TON[d.machbar.wort] ? d.machbar : /^(schicht|posten)/.test(d.art || '') || L(d.dinge).some(x => /^schicht:/.test(x.id)) ? { wort: 'Nicht geprüft', satz: 'Für diese Auswahl liegt noch keine Prüfung vor.' } : null; if (!m) return '';
    return `<div class="do-mach" style="--t:${TON[m.wort]}"><h3>Machbarkeit</h3><p><i class="pkt"></i><b>${m.wort}</b>${m.um ? ` <small>${rein(m.um)} Uhr</small>` : ''}</p>${m.satz ? `<p class="kleinp">${rein(m.satz)}</p>` : ''}${m.hilft ? `<p class="kleinp"><b>Das hilft:</b> ${rein(m.hilft)}</p>` : ''}${m.wort === 'Nicht geprüft' ? kn('motor:1', 'Machbarkeit ansehen', 'next', 'neben') : ''}</div>`;
  }
  /* Der volle Knopf, seine Wirkung und zwei andere Wege: dieselben Lösungen wie überall (loesen.js), je Ursache eine Gruppe */
  function loes(l) {
    if (S.modus !== 0) return `<div class="do-loes">${kn('modus:0', 'Zurück zu Jetzt und lösen', 'live')}</div>`;
    const w = an(l).filter(x => x.nr >= 0); if (!l.some(x => x.nr >= 0)) return `<div class="do-loes"><p class="do-leer">In der Lesung von ${stand()} Uhr steht dazu nichts Offenes. Ob es gelöst ist, zeigt der Bildschirm, aus dem der Fall kommt.</p></div>`;   /* nicht gefunden ist kein Beweis */ if (!w.length) return '<div class="do-loes"><p class="kleinp">Wähle oben, was gelöst werden soll.</p></div>';
    const m = new Map(); w.forEach(x => { const s = STAU.von(x.nr); if (s) m.set(s.u, [...(m.get(s.u) || []), x.nr]); }); const g = [...m].map(([u, n]) => [u, n, LOESEN.zone(u, n)]).filter(q => q[2]);
    return `<div class="do-loes${D().mehr ? ' mehr' : ''}">${g.map(([u, n, z]) => `<div class="do-grp">${g.length > 1 ? `<h3>${STAU.U[u][0]} <small>${n.length}</small></h3>` : ''}${z}</div>`).join('') || '<p class="kleinp">Für diese Sache gibt es hier noch keinen Knopf.</p>'}<button class="mini do-mehr" data-do="dosMehr" hidden>${D().mehr ? 'Weniger Wege' : 'Weitere Wege'}</button></div>`;
  }
  const wily = d => { const w = d.ort || d.titel; return `<div class="do-wily"><button data-do="dosWily">${ico('chat')}<span><b>Wily</b> · Was fehlt für ${rein(w)}?</span></button></div>`; };
  function tafel() { const d = D(), l = posten(); return `<section id="dossier" data-modus="${MODI[S.modus]}" aria-label="${rein(d.titel)}">${kopf(d, l)}${probe()}${frise()}${liste(l)}${mach(d)}${loes(l)}${wily(d)}</section>`; }
  /* Wo das Dossier steht: Ausgangslage, Prüfen (eine Probe, ein Schritt läuft), Ergebnis (gedrückt und beantwortet) */
  function nachziehen() {
    const e = $('dossier'); if (!e) return; const nr = e.querySelector('.loes.fertig') ? 2 : S.modus === 2 || e.querySelector('[aria-busy],[data-do="loesungJa"]') ? 1 : 0;
    e.querySelectorAll('.do-frise li').forEach((x, i) => { const k = i < nr ? 'war' : i === nr ? 'ist' : ''; if (x.className !== k) x.className = k; if (i === nr) x.setAttribute('aria-current', 'step'); else x.removeAttribute('aria-current'); });
    const m = e.querySelector('.do-mehr'), viel = [...e.querySelectorAll('.loes-haupt')].some(h => h.querySelectorAll('.loes-weg').length > 2); if (m && m.hidden === viel) m.hidden = !viel;
  }
  /* Wer weitergeht, verliert das Dossier nicht: Es wartet als Zeile über der Tafel */
  function band() {
    const d = D(), t = $('tafelR'), a = t.querySelector('.do-band'); if (!d || $('dossier') || S.tour) { if (a) a.remove(); return; } if (a) return;
    t.insertAdjacentHTML('afterbegin', geh(`<div class="do-band"><p>${d.spaet ? '<b>Gesamtansicht geöffnet</b>' : '<b>Dein Fall wartet hier</b>'}<small>${rein(d.titel)}</small></p><button data-do="dosFinden">Fall wiederfinden</button><button class="rund" data-do="dosZu" aria-label="Fall schließen">${ico('close')}</button></div>`));
  }
  const hin = () => { const d = D(), l = posten().filter(x => x.nr >= 0), x = an(l)[0] || l[0]; if (x) { act('dingX:' + x.nr); d.auf = S.haus; } else { S.haus = ''; d.auf = ''; } };
  function auf(x, spaet) {
    if (!x || typeof x !== 'object' || !x.titel) return false; zuF(); const m = MODI.indexOf(x.modus); S.dos = { ...x, dinge: L(x.dinge).slice(0, 200).map(q => ({ ...q })), auf: null, spaet: !!spaet, mehr: 0 };
    if (spaet) { S.haus = ''; if (S.modus !== 0) modus(0); malen({ alles: true, oben: true }); return true; }
    if ((m < 0 ? 0 : m) !== S.modus) { S.haus = ''; modus(m < 0 ? 0 : m); } hin(); malen({ alles: true, oben: true }); return true;
  }
  const zu = () => { S.dos = null; malen({ alles: true, oben: true }); };
  Object.assign(ACT, {
    dosZu: zu, dosFinden: () => { D().spaet = false; hin(); malen({ alles: true, oben: true }); }, dosMehr: () => { D().mehr = D().mehr ? 0 : 1; malen(); },
    dosWahl: n => { const x = D().dinge[n]; if (x) { x.gewaehlt = x.gewaehlt === false; malen(); const b = document.querySelector(`[data-do="dosWahl:${n}"]`); if (b) b.focus(); } }, dosDing: n => { act('dingX:' + n); D().auf = S.haus; malen({ alles: true }); },
    dosWily: () => { const d = D(); if (typeof JOSAN !== 'undefined') JOSAN.schicken(`Was fehlt für ${d.ort || d.titel}?`); },
    dosZurueck: () => { const d = jetzt(); if (window.parent !== window) parent.postMessage({ kanal: 'josan-planspiel', v: 1, art: 'dossier-zurueck', dossier: d }, location.origin); },
  });
  const da = () => { const d = D(); return !!d && !d.spaet && d.auf === S.haus && !S.einst && !S.auto && !S.live && !S.tour && !S.bezug; };
  BEW.push(() => { TAFEL.unshift([da, tafel]); SIGX.push(() => (D() ? 'DO' + D().auf : '')); const t0 = tafelR; tafelR = o => { const r = t0(o); band(); nachziehen(); return r; }; new MutationObserver(nachziehen).observe($('tafelR'), { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-busy'] }); });
  return { auf, zu, jetzt, da, nrVon };
})();
window.DOSSIER = DOSSIER;
