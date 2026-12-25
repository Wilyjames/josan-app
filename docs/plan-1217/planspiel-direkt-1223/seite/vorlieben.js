/* ---------- „Vorlieben (nur bei Gleichstand)“ (L12, Konzept 7.3): in „Der beste Plan“ ----------
   Was das Büro bevorzugt: ein Fahrzeug oder eine Person, überall oder für eine Baustelle. Der Rechenkern nimmt es NUR, wenn zwei Lösungen sonst gleich gut sind (optimum/suche.js, letzte Stelle).
   Ohne Vorliebe rechnet er genau wie immer. Zuerst gilt eine Vorliebe nur in der Probe. Gespeichert wird sie erst, wenn ein Mensch „In der App speichern“ drückt.
   Vertrag mit der App: src/modules/planspielFassung/vorlieben/vertrag.js (josan-app).
   S.vorl = { probe: [{ art, name, bau }], app: [{ id, art, name, bau, einsatz }] } ; mit Namen statt Nummern: So bleibt es beim Tausch der Daten stehen (e1-direkt.js) und wird neu angewendet. */
const VORLIEB = (() => {
  const KANAL = 'josan-planspiel', MARKE = 'josan-planspiel-vorlieben-an', GEDULD = 20000, L = x => (Array.isArray(x) ? x : []), e = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  let F = { art: 'fahrzeug', name: '', bau: '' }, A = null, ruf = '', uhr = 0, satz = '', weg = '', her = 0;
  const K = () => ZUSATZ.kern, geht = () => !!(K() && !K().ohne && K().welt), da = () => { try { return window.parent !== window && window.parent.location.origin === location.origin && sessionStorage.getItem(MARKE) === '1'; } catch (x) { return false; } };
  const st = () => { const v = S.vorl; return (S.vorl = v && typeof v === 'object' && !Array.isArray(v) ? { probe: L(v.probe), app: L(v.app) } : { probe: [], app: [] }); };
  const klein = t => String(t || '').trim().toLowerCase(), kz = t => klein(t).replace(/[^a-z0-9äöü]/g, ''), schl = q => [q.art, q.art === 'fahrzeug' ? kz(q.name) : klein(q.name), klein(q.bau)].join('|');
  const wagen = () => (geht() ? L((K().welt.fahrzeug || {}).fahrzeuge) : []).map(q => ({ id: q.id, name: (q.eigenschaften || {}).kennzeichen || '', o: L(K().f)[+String(q.id).slice(1)] })).filter(q => q.name), leute = () => (geht() ? L(K().p) : []).map((i, r) => ({ id: 'p' + String(r).padStart(3, '0'), i, name: MA[i] ? MA[i].n : '' })).filter(q => q.name);
  const finde = q => (q.art === 'fahrzeug' ? wagen().filter(x => kz(x.name) === kz(q.name)) : leute().filter(x => klein(x.name) === klein(q.name)));
  /* alles, was gilt: Gespeichertes zuerst. Eine Vorliebe für einen einzelnen Einsatz kennt der Wochenplan hier nicht, sie bleibt ohne Wirkung. */
  const alle = () => { const g = new Set(), s = st(); return [...s.app, ...s.probe].filter(q => !g.has(schl(q) + (q.einsatz ? '#' + q.id : '')) && g.add(schl(q) + (q.einsatz ? '#' + q.id : ''))); };
  const kern = () => alle().filter(q => !q.einsatz).flatMap(q => { const t = finde(q); return t.length === 1 ? [{ art: q.art, ressourceId: t[0].id, ...(q.bau ? { baustelle: q.bau } : {}) }] : []; });
  const wartet = () => geht() && JSON.stringify(kern()) !== JSON.stringify(L(K().welt.vorlieben));
  /* Dem Rechenkern geben. Ist ein Vorschlag übernommen, bleibt die Rechnung, wie sie geprüft wurde. */
  function anwenden(trotz) {
    if (!wartet() || (AN.genommen.length && !trotz)) return false; const l = kern(), w = { ...K().welt }; if (l.length) w.vorlieben = l; else delete w.vorlieben;
    ZUSATZ.kern = { ...K(), welt: w }; return R.neu(ZUSATZ.kern, MA.map(m => m.n), BS.map(b => b.n));
  }
  /* Eine neue Seite, die noch im Hintergrund prüft, soll mit denselben Vorlieben rechnen wie die alte (neuer-stand.js). */
  const setz = v => { if (v) { S.vorl = v; anwenden(true); } }, raus = () => (alle().length ? st() : null);
  const zeig = () => { if (S.modus === 2 && S.sim === 3) malen({ alles: true }); };
  let GEFRAGT = ''; function sag(m) { GEFRAGT = m.tun; ruf = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); const r = ruf; clearTimeout(uhr); uhr = setTimeout(() => { if (ruf === r) { ruf = ''; A = A || { stand: 'still' }; satz = m.tun === 'lesen' ? 'Die App hat nicht geantwortet. Welche Vorlieben gespeichert sind, ist nicht bekannt.' : 'Die App hat nicht geantwortet. Ob es gespeichert ist, ist nicht bekannt.'; zeig(); } }, GEDULD); parent.postMessage({ kanal: KANAL, v: 1, art: 'vorlieben', ruf, ...m }, location.origin); }
  const lies = () => { if (da() && !A && !ruf) sag({ tun: 'lesen' }); };
  window.addEventListener('message', x => {
    const d = x.data; if (x.origin !== location.origin || x.source !== window.parent || !d || d.kanal !== KANAL || d.art !== 'vorlieben-antwort' || !ruf || d.ruf !== ruf) return; clearTimeout(uhr); ruf = ''; A = d; const tat = GEFRAGT !== 'lesen'; satz = String(d.satz || '');
    if (Array.isArray(d.liste)) { const s = st(); s.app = d.liste.filter(q => q && /^(fahrzeug|buero)$/.test(q.art)).map(q => ({ id: q.id, art: q.art, name: String(q.name || ''), bau: String(q.baustelle || ''), einsatz: q.einsatz ? 1 : 0 })); const h = new Set(s.app.filter(q => !q.einsatz).map(schl)); s.probe = s.probe.filter(q => !h.has(schl(q))); her = anwenden() && tat ? 1 : 0; }
    zeig();
  });
  let mal = 0; const spaeter = () => { if (A || ruf || mal++ > 20) return; if (window.FERTIG && da()) lies(); else setTimeout(spaeter, 1500); }; setTimeout(spaeter, 800);   // die App meldet sich manchmal erst nach der Seite
  /* ---------- Zeigen ---------- */
  const wer = q => (q.name ? e(q.name) : 'Name nicht gelesen'), wo = q => (q.einsatz ? 'für einen einzelnen Einsatz' : q.bau ? 'für ' + e(q.bau) : 'überall');
  const wirkt = (q, x) => { if (q.einsatz) return 'Hier ohne Wirkung: Die Planempfehlung kennt nur Vorlieben für alle Baustellen oder für eine.'; const t = finde(q); if (t.length !== 1) return t.length ? 'Hier ohne Wirkung: Diesen Namen gibt es mehrmals.' : 'Hier ohne Wirkung: steht nicht in diesem Wochenplan.'; if (wartet()) return 'Gilt, sobald der übernommene Vorschlag zurückgenommen ist.'; if (!x) return 'Wird gerechnet …';
    const n = L(x.wahl).filter(s => (!q.bau || klein(s.bn) === klein(q.bau)) && (q.art === 'fahrzeug' ? s.fz && s.fz.art !== 'bleibt' && s.fz.f === t[0].o : L(s.bes).some(b => b.p === t[0].i))).length; return n ? `Im gewählten Plan in ${zahl(n, 'Schicht', 'Schichten')}.` : 'Kommt im gewählten Plan nicht vor: Es gab keinen Gleichstand für sie, oder etwas anderes war besser.'; };
  const orte = () => [...new Set((geht() ? L(K().welt.engagements) : []).filter(q => q.segment.bis > K().jetzt).map(q => q.baustelle))].filter(Boolean).sort((a, b) => a.localeCompare(b, 'de'));
  const wahl = (k, t, l, leer) => { if (F[k] && !l.includes(F[k])) F[k] = ''; return `<label class="wwf"><span>${t}</span><select id="vorl-${k}" data-vorl="${k}"><option value="">${leer}</option>${l.map(n => `<option value="${e(n)}"${F[k] === n ? ' selected' : ''}>${e(n)}</option>`).join('')}</select></label>`; };
  function innen(x) {
    lies(); const s = st(), l = alle(), app = da(), fest = AN.genommen.length > 0, zu = ruf ? 'disabled' : '', namen = [...new Set((F.art === 'fahrzeug' ? wagen() : leute()).map(q => q.name))].sort((a, b) => a.localeCompare(b, 'de'));
    return `<p class="kleinp">Eine Vorliebe zählt nur, wenn zwei Lösungen sonst gleich gut sind: gleiche Stunden, gleiche Kosten, gleiche Änderungen. Sie ist nie eine Pflicht. Ohne Vorliebe ändert sich nichts.</p>`
      + (l.length ? `<ul class="vorl">${l.map(q => { const i = s.probe.indexOf(q), g = i < 0; return `<li data-gemerkt="${g ? 1 : 0}"><b>${q.art === 'fahrzeug' ? 'Fahrzeug' : 'Person'}: ${wer(q)}</b><span>${wo(q)} · ${g ? 'in der App gespeichert' : 'nur in dieser Probe'}</span><span>${wirkt(q, x)}</span><div class="vorlk">${g ? (app && q.id != null && A && A.schreiben && !NURLESEN.uebernehmen() ? `<button class="mini" data-do="vorlWeg:${e(q.id)}" ${zu}>${weg === String(q.id) ? 'Wirklich in der App löschen?' : 'In der App löschen'}</button>` : '') : `${app && A && A.schreiben && !NURLESEN.uebernehmen() ? `<button class="mini" data-do="vorlMerk:${i}" ${zu}>In der App speichern</button>` : ''}<button class="mini" data-do="vorlLos:${i}" ${zu}>Entfernen</button>`}</div></li>`; }).join('')}</ul>` : `<p>${app && !A ? 'Gespeicherte Vorlieben werden gelesen …' : 'Keine Vorliebe gesetzt.'}</p>`)
      + (A && A.ohneWirkung ? `<p class="kleinp">${zahl(+A.ohneWirkung, 'weitere Vorliebe', 'weitere Vorlieben')} für Material oder Projekte: hier ohne Wirkung. Material wählt dieser Plan nicht aus, Projekte bleiben von Hand.</p>` : '')
      + (satz ? `<p class="hinw" role="status">${ico('bell')}<span>${e(satz)}</span></p>` : !app ? '<p class="kleinp">Gespeicherte Vorlieben liest die App, sobald das Planspiel in der App geöffnet ist. Hier sind sie nicht gelesen.</p>' : '')
      + (!geht() ? '<p>Der Wochenplan ist nicht gelesen.</p>' : fest ? '<p>Ein Vorschlag ist übernommen. Nimm ihn zuerst zurück, dann kannst du Vorlieben ändern.</p>'
        : `<div class="wwform vorlf"><b>Neue Vorliebe</b><div class="chips" role="group" aria-label="Art">${[['fahrzeug', 'Fahrzeug'], ['buero', 'Person']].map(([k, t]) => `<button class="${F.art === k ? 'an' : ''}" aria-pressed="${F.art === k}" data-do="vorlArt:${k}">${t}</button>`).join('')}</div>${wahl('name', F.art === 'fahrzeug' ? 'Welches Fahrzeug?' : 'Welche Person?', namen, F.art === 'fahrzeug' ? 'Fahrzeug wählen' : 'Person wählen')}${wahl('bau', 'Wo?', orte(), 'Überall')}<p id="vorlFehlt" class="kleinp" role="alert"></p>${kn('vorlNeu', 'Ausprobieren', 'plus', 'neben')}</div>`);
  }
  /* Während der Plan neu gesucht wird, ist die Seite kurz leer und rollt nach oben. Danach steht wieder da, was du gerade geändert hast. */
  const zurueck = () => { if (!her) return; if (!R.laeuft) her = 0; /* solange noch etwas dazukommt, wächst die Seite darüber */ setTimeout(() => { const d = document.querySelector('[data-dt="vorlieben"]'); if (d) d.scrollIntoView({ block: 'start' }); }, 0); };
  const KENNT = /*KERN-KENNT-VORLIEBEN*/true;   // bauen.py setzt es: Kennt der Rechner die Vorlieben ?
  const ganz = x => { if (!KENNT) return ''; zurueck(); const n = alle().length; return `<details class="simd" data-dt="vorlieben" ${String(S.dt || '').split(',').includes('vorlieben') ? 'open' : ''}><summary><b>Vorlieben (nur bei Gleichstand)</b><span>${n ? zahl(n, 'Vorliebe', 'Vorlieben') : 'keine'}</span>${ico('next')}</summary><div>${innen(x)}</div></details>`; };
  ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(n => addEventListener(n, () => { her = 0; }, { passive: true, capture: true }));   // wer selbst rollt, wird nicht zurückgeholt
  document.addEventListener('change', x => { const k = x.target.dataset && x.target.dataset.vorl; if (k) F[k] = x.target.value; });
  const fest = () => { if (!AN.genommen.length) return false; toast('Ein Vorschlag ist übernommen. Nimm ihn zuerst zurück.'); return true; }, danach = () => { weg = ''; satz = ''; her = anwenden() ? 1 : 0; zeig(); };
  ACT.vorlArt = (n, k) => { F = { art: k === 'buero' ? 'buero' : 'fahrzeug', name: '', bau: F.bau }; zeig(); };
  ACT.vorlNeu = () => { if (fest()) return; const f = t => { const p = $('vorlFehlt'); if (p) p.textContent = t; }; if (!F.name) return f(F.art === 'fahrzeug' ? 'Wähle ein Fahrzeug.' : 'Wähle eine Person.'); const q = { art: F.art, name: F.name, bau: F.bau }; if (alle().some(x => !x.einsatz && schl(x) === schl(q))) return f('Diese Vorliebe gibt es schon.'); st().probe.push(q); PROT.neu({ art: 'annahme', titel: `Vorliebe ausprobiert: ${e(q.name)}, ${wo(q)} (nur bei Gleichstand)`, wer: 'du' }); F = { art: F.art, name: '', bau: '' }; danach(); };
  ACT.vorlLos = (n, i) => { if (fest()) return; const [q] = st().probe.splice(+i, 1); if (q) PROT.neu({ art: 'annahme', titel: `Vorliebe entfernt: ${e(q.name)}, ${wo(q)}`, wer: 'du' }); danach(); };
  ACT.vorlMerk = (n, i) => { const q = st().probe[+i]; if (!q || ruf || NURLESEN.uebernehmen()) return; satz = ''; weg = ''; sag({ tun: 'merken', sorte: q.art, name: q.name, ...(q.bau ? { baustelle: q.bau } : {}) }); satz = 'Wird in der App gespeichert …'; zeig(); };
  ACT.vorlWeg = (n, id) => { if (ruf || NURLESEN.uebernehmen() || fest()) return; if (weg !== String(id)) { weg = String(id); return zeig(); } weg = ''; sag({ tun: 'entfernen', id }); satz = 'Wird in der App gelöscht …'; zeig(); };
  return { ganz, anwenden, setz, raus, alle, kern, da, get antwort() { return A; } };
})();
