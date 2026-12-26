/* ---------- Ein Dossier, vom Problem bis zum Ergebnis (LOTS-VILLE, 25.12.2026, ordre du Chef 01:48) ----------
   Dasselbe Dossier in Smart, in der Stadt und bei Wily. Form: src/lib/zwilling/dossier1225.js der App
     { id, art, titel, ort, dinge: [{ id, tag, von, bis, funktion, gewaehlt }], schritteAus, variante, loesungen, frist, liegtBei, beweis, planFassung, gelesenAm, modus, zurueck: { view, reiter, filter, scroll } }
   Die App schickt es als Ziel (josan-ziel, { dossier, spaet? }). Es liegt in S.dos und reist so mit jeder neuen Lesung mit ; die Nummern der Seite werden jedes Mal neu gesucht.
     DOSSIER.auf(d, spaet?)   öffnen      DOSSIER.jetzt()   das Dossier oder null (JUMEAU-1: Motoren)      DOSSIER.zu()   schließen
   Tafel: <section id="dossier" data-modus> mit .do-kopf (.do-ort .do-tag .do-modus), .do-posten, .do-mach, .do-loes, .do-wily (Telefon: JUMEAU-3, dossier-telefon.js) */
const DOSSIER = (() => {
  const MODI = ['jetzt', 'verlauf', 'simulation', 'vorschau'], WORT = { jetzt: 'Jetzt', verlauf: 'Verlauf', simulation: 'Simulation', vorschau: 'Vorschau' }, WOHER = { showroom: 'Team', smart: 'Smart', lage: 'Smart', assistent: 'Wily', wily: 'Wily', start: 'Start', wochenplan: 'Wochenplan' };
  const L = x => (Array.isArray(x) ? x : []), rein = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const D = () => S.dos || null, jetzt = () => { const d = D(); if (!d) return null; const { auf, spaet, re, machbar, hier, ...r } = d; return { ...r, modus: MODI[S.modus] || 'jetzt' }; };
  /* Die Kennung der App → die Nummer der Seite. Nur offene Dinge haben eine (Bauer „loesen“ der App) */
  const nrVon = id => { const q = ZUSATZ && ZUSATZ.loesen; if (!q || !id) return -1; const kl = x => String(x).toLowerCase(), w = kl(id), hat = x => (Array.isArray(x) ? x.some(y => kl(y) === w) : x != null && kl(x) === w);   /* die App schreibt „ue-1“, der Plan „UE-1“ (JUMEAU-2) */ if (typeof LOHND !== 'undefined' && /^lohnschritt:/.test(w)) { const s = [...LOHND].find(x => kl('lohnschritt:' + x[1]) === w); if (s) return s[0]; } for (const k in q.i) if (hat(q.i[k])) return +k; for (const k in q.a || {}) if (hat(L(q.a[k]))) return nrVon(kl(k) === w ? '' : k); return -1; };
  const posten = () => L(D().dinge).map((x, i) => ({ ...x, i, nr: nrVon(x.id) })), an = l => l.filter(x => x.gewaehlt !== false);
  const tagT = t => { const d = new Date(`${t}T12:00:00Z`); return isNaN(d) ? '' : d.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'UTC' }).replace('.,', '').replace(',', ''); };
  const tage = l => { const t = [...new Set(l.map(x => x.tag).filter(Boolean))].sort(); return !t.length ? '' : t.length < 3 ? t.map(tagT).join(' und ') : `${tagT(t[0])} bis ${tagT(t[t.length - 1])}`; };
  const zeit = x => (x.von && x.bis ? `${x.von}–${x.bis} Uhr` : ''), stand = () => (typeof UM !== 'undefined' ? UM : '');
  /* Die Lesung der Stadt endet mit dieser Woche. Was danach liegt, ist nicht verschwunden: Es bleibt wählbar, die App prüft es mit, und es geht mit zurück */
  const sonntag = () => { const h = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' }), d = new Date(h + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + (7 - d.getUTCDay()) % 7); return d.toISOString().slice(0, 10); };
  const spaeter = x => x.nr < 0 && !!x.tag && x.tag > sonntag();
  /* Mehrere Orte: Das Dossier nennt dann keinen, die Stadt nennt die ihrer Schichten */
  const orte = l => { const o = [...new Set(l.filter(x => x.nr >= 0 && /^schicht:/.test(x.id)).map(x => OBJ[x.nr].n))]; return !o.length ? '' : o.length < 3 ? o.join(' und ') : `${o[0]} und ${o.length - 1} weitere`; };
  /* Eine Sache aus einer Gruppe heißt wie sie selbst, nie wie die Gruppe („5 Aufgaben sind überfällig“ über einer einzigen, JUMEAU-2) */
  const einName = (d, l) => (l.length === 1 && /^(?:[2-9]|\d\d+) \S/.test(d.titel) ? (l[0].nr >= 0 ? OBJ[l[0].nr].n : l[0].name ? rein(l[0].name) : '') : '');
  /* „Falk Demowski · Probeheim Strecke · Mo 28.12.2026, 06:00 Uhr“: der Tag steht daneben schon ; gefragt wird nach dem ersten, was kein Datum ist */
  const TAG = /^(?:seit |bis )?(?:(?:Mo|Di|Mi|Do|Fr|Sa|So)\.? )?\d\d\.\d\d\./, ortTeile = o => String(o || '').split(' · ').filter(t => t && !TAG.test(t)), ortK = o => ortTeile(o).join(' · ');
  /* ---------- Die Tafel ---------- */
  function kopf(d, l) {
    const z = d.zurueck, w = d.hier ? 'smart' : z && (WOHER[z.reiter] ? z.reiter : z.view), t = tage(an(l).length ? an(l) : l);
    return `<div class="do-kopf"><div class="split">${w ? `<button class="mini" data-do="dosZurueck">${ico('back')}Zurück zu ${WOHER[w] || 'deinem Bildschirm'}</button>` : '<span></span>'}<button class="rund" data-do="dosZu" aria-label="Fall schließen">${ico('close')}</button></div>
      <h2>${einName(d, l) || rein(d.titel)}</h2><p class="do-wo">${ortK(d.ort) || orte(l) ? `<span class="do-ort">${ortK(d.ort) ? rein(ortK(d.ort)) : orte(l)}</span>` : ''}${t ? `<span class="do-tag">${t}</span>` : ''}<span class="do-modus">${WORT[MODI[S.modus]]}</span></p></div>`;
  }
  const FRISE = ['Ausgangslage', 'Prüfen', 'Ergebnis'], frise = () => `<ol class="do-frise">${FRISE.map(t => `<li><i></i>${t}</li>`).join('')}</ol>`;
  const probe = () => (S.modus === 2 ? `<p class="do-probe">${ico('route')}<span><b>Probe</b> · Keine Änderung am Plan</span></p>` : '');
  /* „SI“ und „HELFER“ sind Kürzel des Plans: hier steht das Wort */
  const fktW = f => { const k = String(f).trim().toUpperCase(), q = Object.values(FKTN).find(w => w[1].toUpperCase() === k); return q ? q[0] : KLAR.fkt(f); };
  /* Was die Person vorher weggelassen hat, bleibt weg, und es steht da */
  const ausT = () => { const n = L(D().schritteAus).length; return n ? `<p class="kleinp do-aus">${n === 1 ? 'Ein Schritt ist' : `${n} Schritte sind`} nicht dabei: von dir weggelassen.</p>` : ''; };
  function liste(l) {
    const eins = l.length === 1, zl = x => { const o = x.nr >= 0 ? OBJ[x.nr] : null, t = [x.tag && tagT(x.tag), zeit(x), x.funktion && rein(fktW(x.funktion))].filter(Boolean).join(' · '), n = o ? o.n : rein(x.name) || t || 'Diese Sache', g = o ? String(o.g || '').replace(/^Besetzt: niemand eingeteilt/, 'Niemand eingeteilt') : rein(x.grund), u = o ? [t, g].filter(Boolean).join(' · ') : spaeter(x) ? [x.name && t, 'Kommende Woche'].filter(Boolean).join(' · ') : x.name ? [t, g].filter(Boolean).join(' · ') : `Steht nicht bei den offenen Sachen, Stand ${stand()} Uhr`;
      const da = !!o || spaeter(x) || !!x.name, inn = `<span>${einName(D(), l) && u ? '' : `<strong>${n}</strong>`}<small>${u}</small></span>`; return `<li class="${da ? '' : 'weg'}">${eins ? '' : `<button class="do-wahl" role="checkbox" aria-checked="${x.gewaehlt !== false}" data-do="dosWahl:${x.i}" aria-label="${rein(String(n).replace(/<[^>]*>/g, ''))}"${da ? '' : ' disabled'}>${ico('check')}</button>`}${o ? `<button class="do-ding" data-do="dosDing:${x.nr}">${inn}</button>` : `<div class="do-ding">${inn}</div>`}</li>`; };
    return `<div class="do-posten">${eins ? '' : `<h3>Worum es geht <small>${an(l).filter(x => x.nr >= 0 || spaeter(x) || x.name).length} von ${l.length} gewählt</small></h3>`}<ul>${l.map(zl).join('')}</ul>${ausT()}</div>`;
  }
  /* Was die App dazu rechnet, dieselbe Antwort wie in Smart und bei Wily (SMART-2: dossier-lesen → dossier-stand): die beste Lösung mit ihrer Wirkung, bis wann sie geht, die Machbarkeit.
     Die Antwort liegt in S.dos.re und reist mit jeder neuen Lesung mit: Bis neu gerechnet ist, steht die letzte da, mit ihrer Uhrzeit. Eine andere Auswahl ist eine andere Frage. */
  const KANAL = 'josan-planspiel', GEDULD = 60000, FEHLT = 'Die Prüfung ist gerade nicht gelesen.'; let RUF = null, GEFRAGT = '';
  const ohr = () => { try { return !!(ZUSATZ && ZUSATZ.loesen) && window.parent !== window && window.parent.location.origin === location.origin && sessionStorage.getItem('josan-planspiel-loesen-an') === '1'; } catch (e) { return false; } };
  const PLAN = /^(person|niemand|absage|abwesend|doppelt|sakra|fahrzeug|bett|material)$/, imPlan = () => PLAN.test(D().art || '') || L(D().dinge).some(x => /^(schicht|ohne-sakra|sakra):/.test(x.id));
  const gruppen = l => { const m = new Map(); an(l).filter(x => x.nr >= 0).forEach(x => { const s = STAU.von(x.nr); if (s) m.set(s.u, [...(m.get(s.u) || []), x.nr]); }); return m; };
  /* Was die Stadt nicht als Zeile führt (ein ganzer Ort, die kommende Woche), kennt die App trotzdem: Es geht so mit, wie es im Dossier steht */
  const rohVon = l => an(l).filter(x => x.nr < 0 && (x.name || spaeter(x))).map(({ i, nr, gewaehlt, ...x }) => x);
  const frage = l => { const m = gruppen(l), a = D().art, u = m.has(a) || rohVon(l).length ? a : [...m.keys()][0]; return u ? { u, eins: new Set([...m.keys(), ...(rohVon(l).length ? [a] : [])]).size === 1, l: [...m.values()].flat(), key: u + '|' + an(l).map(x => x.id).sort().join('|') } : null; };
  const re = l => { const q = frage(l), r = D().re; return q && r && r.key === q.key ? r : null; };
  function fragen(l, neu) {
    const q = frage(l); if (!q || !ohr() || (GEFRAGT === q.key && !neu)) return; GEFRAGT = q.key; const nr = 'd' + Date.now().toString(36); RUF = { nr, q };
    if (neu) D().re = null; setTimeout(() => { if (RUF && RUF.nr === nr) antwort({ nr, fertig: true, fehler: FEHLT }); }, GEDULD);
    parent.postMessage({ kanal: KANAL, v: 1, art: 'dossier-lesen', nr, ursache: q.u, dinge: [...q.l.flatMap(n => LOESEN.dinge(n)), ...rohVon(l)], ...(neu ? { neu: true } : {}) }, location.origin);
  }
  function antwort(m) {
    if (!RUF || RUF.nr !== m.nr || !D()) return; const { q } = RUF, alt = D().re && D().re.key === q.key ? D().re : null, r = m.machbar, best = L(m.loesungen).find(x => x && x.beste); if (m.fertig) RUF = null;
    const hilft = r && r.antwort === 'gesperrt' ? Object.values(r.je || {}).map(x => x && x.hilfe && x.hilfe.text).find(Boolean) : '', um = r && r.gelesenAm ? new Date(r.gelesenAm) : null;
    D().re = { key: q.key, fertig: !!m.fertig, best: q.eins && best ? String(best.wirkung || '') : '', frist: String(m.frist || ''), fehler: String(m.fehler || ''),
      machbar: r && TON[r.wort] ? { wort: r.wort, satz: r.satz, hilft, um: um && !isNaN(um) ? um.toLocaleTimeString('de-DE', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit' }) : '' } : m.fertig ? null : alt && alt.machbar };
    const e = $('dossier'); if (!e) return; const l = posten(), teil = { lage: lageT(D(), l), mach: mach(D(), l), best: bestT(l) }; e.querySelectorAll('[data-re]').forEach(x => { const h = geh(teil[x.dataset.re]); if (x.innerHTML !== h) x.innerHTML = h; });
  }
  addEventListener('message', e => { const m = e.data; if (e.origin === location.origin && e.source === window.parent && m && m.kanal === KANAL && m.art === 'dossier-stand') antwort(m); });
  /* Machbarkeit: vier Antworten. Nur wo es um eine Schicht geht ; ohne Rechnung steht nie „Bereit“ da */
  const TON = { Bereit: C.mint, 'Mit Bedingung': C.gelb, Gesperrt: C.rot, 'Nicht geprüft': C.soft, 'Wird geprüft …': C.soft };
  function mach(d, l) {
    const r = re(l), wartet = !!RUF && !(r && r.fertig), m = r && r.machbar ? r.machbar : !imPlan() || !frage(l) ? null : r && r.fertig ? (r.fehler ? { wort: 'Nicht geprüft', satz: r.fehler } : null) : wartet ? { wort: 'Wird geprüft …' } : d.machbar && TON[d.machbar.wort] ? d.machbar : { wort: 'Nicht geprüft', satz: 'Für diese Auswahl liegt noch keine Prüfung vor.' }; if (!m) return '';
    return `<div class="do-mach" style="--t:${TON[m.wort]}"><h3>Machbarkeit</h3><p><i class="pkt"></i><b>${m.wort}</b>${m.um ? ` <small>${rein(m.um)} Uhr</small>` : ''}</p>${m.satz ? `<p class="kleinp">${rein(m.satz)}</p>` : ''}${m.hilft ? `<p class="kleinp"><b>Das hilft:</b> ${rein(m.hilft)}</p>` : ''}${m.wort === 'Nicht geprüft' && ohr() ? kn('dosNeu', 'Neu lesen', 'live', 'neben') : ''}</div>`;
  }
  /* Drei Pläne rechnet die App für gewählte Schichten (SMART-4, drei-plaene.js) */
  const plan = () => !!D() && D().art === 'person' && an(L(D().dinge)).some(x => /^schicht:/.test(x.id));
  const bestT = l => { const r = re(l), b = r && r.best ? { wirkung: r.best } : L(D().loesungen).find(q => q.beste && q.wirkung); return b && (frage(l) || {}).eins ? `${NOCHV}<p class="do-best">${rein(b.wirkung)}</p>` : ''; };
  /* Der volle Knopf, seine Wirkung und zwei andere Wege: dieselben Lösungen wie überall (loesen.js), je Ursache eine Gruppe */
  function loes(l) {
    if ((beweis(l) || {}).ok) return '';   /* nachgelesen und gelöst: kein Knopf ruft noch einmal */
    if (S.modus !== 0) return `<div class="do-loes">${kn('dosJetzt', 'Zurück zu Jetzt und lösen', 'live')}</div>`;
    const w = an(l).filter(x => x.nr >= 0); const roh = rohVon(l), nichts = `<p class="do-leer">In der Lesung von ${stand()} Uhr steht dazu nichts Offenes. Ob es gelöst ist, zeigt der Bildschirm, aus dem der Fall kommt.</p>`; const ist = u => LOESEN.bleibt(an(l).map(x => x.id), u); if (!l.some(x => x.nr >= 0 || x.name || spaeter(x))) return `<div class="do-loes">${ist([]) || nichts}</div>`;   /* nicht gefunden ist kein Beweis */ if (!w.length && !roh.length) return '<div class="do-loes"><p class="kleinp">Wähle oben, was gelöst werden soll.</p></div>';
    const G = gruppen(l), a = D().art; if (roh.length && !G.has(a)) G.set(a, []); const g = [...G].map(([u, n]) => [u, n, LOESEN.zone(u, n, null, u === a ? roh : [])]).filter(q => q[2]);
    const war = ist(g.map(q => q[0])); return `<div class="do-loes">${war}<div data-re="best">${bestT(l)}</div>${g.map(([u, n, z]) => `<div class="do-grp">${(g.length > 1 || war) && !/class="loes fertig(?! nochoffen| wartet)/.test(z) /* das Ergebnis steht da: kein Titel „Person fehlt 2“ darüber */ ? `<h3>${STAU.U[u][0]} <small>${n.length + (u === a ? roh.length : 0)}</small></h3>` : ''}${z}</div>`).join('') || '<p class="kleinp">Für diese Sache gibt es hier noch keinen Knopf.</p>'}${roh.length && !w.length && !war ? nichts : ''}${DREIP.da() && plan() ? kn('dreiPlaene', 'Plan A, B und C vergleichen', 'next', 'neben do-drei') : ''}</div>`;
  }
  /* Bis wann das noch geht, wer es gerade hat, und was nachgelesen ist (dossier1225.js: frist, liegtBei, beweis). Ohne Angabe steht nichts da. „Geprüft“ nur, wenn JEDE gewählte Sache nachgelesen ist */
  const DIENST = { chefin: 'der Geschäftsführung', projektmanager: 'Projektmanagement', einsatzleiter: 'der Einsatzleitung', teamleiter: 'der Teamleitung', lnb: 'LN-Management', lohn: 'der Lohnbuchhaltung', statistiker: 'Statistik', verwaltung: 'der Verwaltung', qm: 'QM', fuhrpark: 'Fuhrpark', fahrgemeinschaft: 'Fahrgemeinschaft', unterkunft: 'Unterkunft', material: 'Materialwirtschaft', kraftstoff: 'Kraftstoff', admin: 'dem Administrator' };
  const wannT = am => { const x = new Date(am); if (isNaN(x)) return ''; const o = { timeZone: 'Europe/Berlin' }, u = x.toLocaleTimeString('de-DE', { ...o, hour: '2-digit', minute: '2-digit' }), tag = x.toLocaleDateString('sv-SE', o); return tag === new Date().toLocaleDateString('sv-SE', o) ? `heute ${u}` : `${tagT(tag)}, ${u}`; };
  const beweis = l => { const m = new Map(); L(D().beweis).forEach(b => m.set(b.ding, b)); const w = an(l), q = w.map(x => m.get(x.id)); return !w.length || !q.some(Boolean) ? null : q.every(b => b && b.stand === 'geprueft') ? { ok: true, am: q.map(b => b.am).sort().pop() } : { ok: false, blind: q.some(b => b && b.stand === 'nicht_gelesen'), n: q.filter(b => b && b.stand === 'geprueft').length, von: w.length }; };
  function lageT(d, l) {
    const b = beweis(l), r = re(l), f = d.frist && Date.parse(d.frist.am) > Date.now() && wannT(d.frist.am), g = r && /^Nur bis [^:]*\d\d:\d\d: /.test(r.frist) ? r.frist.match(/^(Nur bis .*?\d\d:\d\d:) (.*)$/) : null, z = d.liegtBei && DIENST[d.liegtBei.dienst], a = [b && b.ok ? `<p class="do-gut">${ico('check')}<span><b>Gelöst, ${wannT(b.am)}</b> · geprüft</span></p>` : b && b.blind ? '<p>Geschrieben. Das Nachlesen ist nicht gelungen, der Stand ist offen.</p>' : b ? `<p>${b.n} von ${b.von} nachgelesen und gelöst</p>` : '', z && !(b && b.ok) ? `<p>Liegt bei ${z} seit ${wannT(d.liegtBei.seit)}</p>` : '', b && b.ok ? '' : g ? `<p><b>${rein(g[1])}</b> ${rein(g[2])}</p>` : f ? `<p><b>Nur bis ${f}:</b> ${rein(d.frist.warum)}</p>` : ''].filter(Boolean).join(''); return a ? `<div class="do-lage">${a}</div>` : '';
  }
  /* Wily fragt nach einem Ort, nie nach dem Titel: „Was fehlt für Person fehlt?“ ist kein Satz */
  const wilyT = () => { const o = ortTeile(D().ort)[0] || (posten().find(x => x.nr >= 0 && /^schicht:/.test(x.id)) ? klarT(orte(posten())) : ''); return o ? `Was fehlt für ${o}?` : 'Was fehlt hier noch?'; }, klarT = h => { const e = document.createElement('i'); e.innerHTML = h; return e.textContent; };
  const wily = () => { return `<div class="do-wily"><button data-do="dosWily">${ico('chat')}<span><b>Wily</b> · ${rein(wilyT())}</span></button></div>`; };
  function tafel() { const d = D(), l = posten(); fragen(l); return `<section id="dossier" data-modus="${MODI[S.modus]}" aria-label="${rein(d.titel)}">${kopf(d, l)}${probe()}${frise()}<div data-re="lage">${lageT(d, l)}</div>${liste(l)}<div data-re="mach">${mach(d, l)}</div>${loes(l)}${wily(d)}</section>`; }
  /* Wo das Dossier steht: Ausgangslage, Prüfen (eine Probe, ein Schritt läuft), Ergebnis (gedrückt und beantwortet) */
  function nachziehen() {
    const e = $('dossier'); if (!e) return; const best = e.querySelector('.do-best'), bt = best ? best.textContent.trim() : '';   /* die Wirkung steht oben, dann nicht noch einmal unter den Knöpfen */
    e.querySelectorAll('.do-loes .loes-w').forEach(x => { const h = !!bt && x.textContent.trim() === bt; if (x.hidden !== h) x.hidden = h; });
    const nr = e.querySelector('.loes.fertig:not(.wartet),.do-gut') ? 2 : S.modus === 2 || e.querySelector('[aria-busy],[data-do="loesungJa"]') ? 1 : 0;
    e.querySelectorAll('.do-frise li').forEach((x, i) => { const k = i < nr ? 'war' : i === nr ? 'ist' : ''; if (x.className !== k) x.className = k; if (i === nr) x.setAttribute('aria-current', 'step'); else x.removeAttribute('aria-current'); });
  }
  /* Wer weitergeht, verliert das Dossier nicht: Es wartet als Zeile über der Tafel */
  function band() {
    const d = D(), t = $('tafelR'), a = t.querySelector('.do-band'); if (!d || $('dossier') || S.tour) { if (a) a.remove(); return; } if (a) return;
    t.insertAdjacentHTML('afterbegin', geh(`<div class="do-band"><p>${d.spaet ? '<b>Gesamtansicht geöffnet</b>' : '<b>Dein Fall wartet hier</b>'}<small>${rein(d.titel)}</small></p><button data-do="dosFinden">Fall wiederfinden</button><button class="rund" data-do="dosZu" aria-label="Fall schließen">${ico('close')}</button></div>`));
  }
  const hin = () => { const d = D(), l = posten().filter(x => x.nr >= 0), x = an(l)[0] || l[0]; if (x) { act('dingX:' + x.nr); d.auf = S.haus; } else { S.haus = ''; d.auf = ''; } };
  function auf(x, spaet) {
    if (!x || typeof x !== 'object' || !x.titel) return false; zuF(); GEFRAGT = ''; RUF = null; const m = MODI.indexOf(x.modus); S.dos = { ...x, dinge: L(x.dinge).slice(0, 200).map(q => ({ ...q })), auf: null, spaet: !!spaet };
    if (spaet) { S.haus = ''; if (S.modus !== 0) modus(0); malen({ alles: true, oben: true }); return true; }
    if ((m < 0 ? 0 : m) !== S.modus) { S.haus = ''; modus(m < 0 ? 0 : m); } hin(); malen({ alles: true, oben: true }); return true;
  }
  const zu = () => { if (D() && D().hier) { S.haus = ''; S.ueb = 1; } S.dos = null; dispatchEvent(new Event('smart-tafel')); malen({ alles: true, oben: true }); };
  Object.assign(ACT, {
    /* aus der Probe zurück: derselbe Fall, jetzt mit seinem Knopf */
    dosJetzt: () => { modus(0); D().spaet = false; hin(); malen({ alles: true, oben: true }); },
    dosNeu: () => { fragen(posten(), true); malen(); },
    dosZu: zu, dosFinden: () => { D().spaet = false; hin(); malen({ alles: true, oben: true }); },
    dosWahl: n => { const x = D().dinge[n]; if (x) { x.gewaehlt = x.gewaehlt === false; fach(); malen(); const b = document.querySelector(`[data-do="dosWahl:${n}"]`); if (b) b.focus(); } }, dosDing: n => { act('dingX:' + n); D().auf = S.haus; malen({ alles: true }); },
    dosWily: () => { const d = D(); if (typeof JOSAN !== 'undefined') JOSAN.schicken(d.ort || wilyT() !== 'Was fehlt hier noch?' ? wilyT() : `Was fehlt noch: ${d.titel}?`); },
    dosZurueck: () => { if (D().hier) return zu();   /* aus der Tafel Smart der Stadt: dorthin zurück */ const d = jetzt(); if (window.parent !== window) parent.postMessage({ kanal: 'josan-planspiel', v: 1, art: 'dossier-zurueck', dossier: d }, location.origin); },
  });
  /* Die Wahl geht ins gemeinsame Fach (dossierSpeicher1225.js): Die drei Pläne, Smart und Wily lesen sie dort */
  const fach = () => { try { const k = 'josan-dossier-1225', r = JSON.parse(sessionStorage.getItem(k) || 'null'); if (!r || !r.d || r.d.id !== D().id) return; const w = new Map(D().dinge.map(x => [x.id, x.gewaehlt !== false])); r.d.dinge.forEach(x => { if (w.has(x.id)) x.gewaehlt = w.get(x.id); }); sessionStorage.setItem(k, JSON.stringify(r)); } catch (e) { /* ohne Fach geht die Wahl mit „Zurück“ mit */ } };
  const da = () => { const d = D(); return !!d && !d.spaet && d.auf === S.haus && !S.einst && !S.auto && !S.live && !S.tour && !S.bezug; };
  BEW.push(() => { TAFEL.unshift([da, tafel]); SIGX.push(() => (D() ? 'DO' + D().auf : '')); const t0 = tafelR; tafelR = o => { const r = t0(o); band(); nachziehen(); return r; }; new MutationObserver(nachziehen).observe($('tafelR'), { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-busy'] }); });
  return { auf, zu, jetzt, da, nrVon, plan };
})();
window.DOSSIER = DOSSIER;
