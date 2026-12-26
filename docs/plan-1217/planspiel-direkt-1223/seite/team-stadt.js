/* ---------- Team in der Stadt (JUMEAU-2, 25.12.2026 ; Chef: „intégrer Team dans le Zwilling“) ----------
   Schalter zwilling:team_1225: Die App schickt ZUSATZ.team1225 === true mit jeder Lesung. Ohne ihn ändert diese Datei nichts.
   Eine Person, eine Baustelle, ein Haus, ein Problem: Ein Druck öffnet den echten Chat aus „Team“ neben der Stadt. Hier steht nur, WEM geschrieben wird ;
   welcher Chat das ist, wer ihn lesen darf und was darin steht, weiß allein die App (josan-app: src/modules/planspielFassung/team/, Vertrag in ziel.js).
     Seite → App: { kanal, v: 1, art: 'team-oeffnen', nr, ziel }   App → Seite: { art: 'team-stand', nr, offen } · { art: 'team-zeigen', ziel }
     ziel = { art: 'person', name } · { art: 'baustelle', name } · { art: 'dienst', id: Profil der App, name } · { art: 'problem', id: '<Ursache>:<Ding der App>', name } · { art: 'faden', id }
   Solange der Chat offen ist, steht in der Stadt der Strich zwischen deinem Haus und dem Ort, um den es geht ; bei einem Problem rückt die Stadt an die Baustelle. Beim Schließen steht alles wieder wie vorher.
   TEAMS.faden(id): für ein Zeichen im Film, dessen Chat dieses Profil lesen darf (Spur.faden). data-do: teamAuf:<Nr> */
const TEAMS = (() => {
  const L = x => (Array.isArray(x) ? x : []), Z = typeof ZUSATZ !== 'undefined' && ZUSATZ ? ZUSATZ : {}, klar = t => { const e = document.createElement('textarea'); e.innerHTML = String(t == null ? '' : t).replace(/<[^>]*>/g, ''); return e.value.replace(/\s+/g, ' ').trim().slice(0, 120); };
  const da = () => { try { return Z.team1225 === true && !S.live && window.parent !== window && window.parent.location.origin === location.origin; } catch (e) { return false; } };
  const ZIEL = [], NRV = new Map(); let NR = 0;
  let wartet = null; const senden = (ziel, orte = null) => { if (!da()) return false; const nr = 't' + Date.now().toString(36) + (++NR); wartet = { nr, ziel, orte: orte || ortVon(ziel) }; parent.postMessage({ kanal: 'josan-planspiel', v: 1, art: 'team-oeffnen', nr, ziel }, location.origin); return true; };
  const knopf = (ziel, wort, klasse = '', orte = null) => { const s = JSON.stringify(ziel); let n = NRV.get(s); if (n == null) { n = ZIEL.push([ziel, orte]) - 1; NRV.set(s, n); } return `<button class="mini teamk${klasse}" data-do="teamAuf:${n}">${ico('chat')}${wort}</button>`; };
  ACT.teamAuf = n => { if (S.tour) S.tour.halt = true; if (ZIEL[n]) senden(...ZIEL[n]); };
  if (Z.team1225 !== true) return { da: () => false, faden: () => false };
  /* Eine Person oder eine Baustelle */
  const wen = ref => { const [a, n] = String(ref).split('.'), x = (a === 'ma' ? MA : a === 'bs' ? BS : [])[+n]; return x ? knopf(a === 'ma' ? { art: 'person', name: klar(x.n) } : { art: 'baustelle', name: klar(x.n) }, a === 'ma' ? 'Schreiben' : 'Baustellen-Chat') : ''; };
  const dazu = (h, k) => (k && h.includes('<div class="dkgr">') ? h.replace('<div class="dkgr">', () => k + '<div class="dkgr">') : h);
  /* die Karte einer Sache, die selbst eine Person ist: vor den geschlossenen Gruppen */
  const person = d => { const o = OBJ[d]; if (!o || !/^(mensch|helm)$/.test(o.a)) return ''; const l = L(MA).map((m, i) => (m.n === o.n ? i : -1)).filter(i => i >= 0); return l.length === 1 ? wen('ma.' + l[0]) : ''; };
  { const alt = karteDing; karteDing = (d, wo) => { const h = alt(d, wo); return da() ? dazu(h, person(d)) : h; }; }
  /* Ein Haus: wer es verantwortet, dem schreibt man ; der Knopf steht gleich unter dem Namen */
  /* Der Ort eines Ziels auf der Karte ; ist er nicht bekannt, gibt es keinen Strich */
  const klein = s => klar(s).toLowerCase(), bs = n => BS.findIndex(q => klein(q.n) === klein(n)), da2 = l => l.filter(o => O[o]);
  const ortVon = z => { if (!z) return []; if (z.art === 'dienst') return da2([oid(PKEY[z.id] || z.id), 'prof.' + z.id, (HAUS[z.id] || {}).o]).slice(0, 1); if (z.art === 'baustelle') return da2(['bs.' + bs(z.name)]); if (z.art === 'person') { const l = L(MA).map((m, i) => (klein(m.n) === klein(z.name) ? i : -1)).filter(i => i >= 0); return da2([l.length === 1 && O['ma.' + l[0]] ? 'ma.' + l[0] : 'prof.mitarbeiter']); } return []; };
  /* Ein Problem liegt an seiner Baustelle, wenn es eine nennt ; sonst in dem Haus, in dem es steht */
  const problemOrt = (l, D) => { const w = l.map(d => klein((OBJ[d] || {}).n)).concat(D.map(x => klein(x.name))).join(' | '), i = BS.findIndex(q => klein(q.n).length > 3 && w.includes(klein(q.n))), h = HAUS[S.haus]; return da2([i >= 0 ? 'bs.' + i : h ? h.o : '']); };
  const PROFILE = new Map(Object.entries(PKEY).map(([k, v]) => [PN[v], k]));
  const haus = () => { const h = S.haus; if (!h) return ''; if (/^(ma|bs)\.\d+$/.test(h)) { const k = wen(h); return k && `<div class="teamr">${k}</div>`; } const l = L(RAUML.traeger(h)).filter(n => PROFILE.has(n)).slice(0, 3); return l.length ? `<div class="teamr">${l.map(n => knopf({ art: 'dienst', id: PROFILE.get(n), name: klar(n) }, l.length > 1 ? n : 'Schreiben')).join('')}</div>` : /^(kommunikation|lohn)$/.test(h) && oid(PKEY[h] || h) !== DEIN() ? `<div class="teamr">${knopf({ art: 'dienst', id: h, name: klar(HAUS[h].n) }, 'Schreiben')}</div>` : ''; };
  { const alt = pHaus; pHaus = () => { const t = alt(); if (!da()) return t; const k = haus(), q = k ? t.indexOf('</h2>') : -1; return q < 0 ? t : t.slice(0, q + 5) + k + t.slice(q + 5); }; }
  /* Das Haus Lohn hat für manche Profile seine eigene Tafel (lohn-haus.js): Dort steht der Knopf auch unter dem Namen */
  { const alt = tafelR; tafelR = (...a) => { const r = alt(...a), h = da() && S.haus === 'lohn' && !S.ding && !(S.karte >= 0) && !document.querySelector('#tafelR .teamr') && document.querySelector('#tafelR h2'), k = h && haus(); if (k) h.insertAdjacentHTML('afterend', k); return r; }; }
  /* Wer beim Problem dabei ist: die Dienste, in deren Gebäude es liegt */
  const rolle = H => (/^prof\.([a-z_]+)$/.exec(H.o || '') || [])[1] || '', dienste = l => [...new Set(Object.values(HAUS).filter(H => !H.modul && PKEY[rolle(H)] && !/^(mitarbeiter|sakra)$/.test(rolle(H)) && H.r.some(r => r[3].some(d => l.includes(d)))).map(rolle))];
  /* Ein Problem hat sein eigenes Gespräch: Schlüssel sind die Ursache und das erste Ding, genau wie beim Lösen ; darum schreibt die App die gewählte Lösung dort hinein */
  { const alt = LOESEN.zone; LOESEN.zone = (u, l, fall, roh) => { const h = alt(u, l, fall, roh); if (!h || !da()) return h; const D = L(l).flatMap(d => (LOESEN.dingeU || LOESEN.dinge)(d, u)).concat(L(roh)), x = D.find(q => q && q.id && !/^zeile:/.test(q.id)); if (!x) return h; const n = klar(x.name) || klar(STAU.titel(u)); return h + knopf({ art: 'problem', id: `${u}:${x.id}`, name: [...new Set([klar(STAU.titel(u)), D.length > 1 ? `${n} und ${D.length - 1} weitere` : n])].join(': ').slice(0, 80), dienste: dienste(L(l)) }, 'Im Team besprechen', ' teamp', problemOrt(L(l), D)); }; }
  /* ---- Der Strich und der Blick ---- */
  let vorher = null, jetzt = null; const FACH = 'josanTeamStadt', merk = () => { try { parent[FACH] = jetzt ? { jetzt, vorher } : null; } catch (e) { /* ohne Bühne: nichts zu merken */ } };   /* neue Daten bauen die Stadt neu auf ; die Bühne darüber bleibt und weiß, welcher Chat offen ist */
  const strich = () => { let e = $('teamw'); if (!jetzt || S.haus || S.modus !== 0) { if (e) e.remove(); return; }
    const a = O[DEIN()], l = jetzt.orte.map(o => O[o]).filter(o => o && o !== a); if (!a || !l.length) { if (e) e.remove(); return; }
    if (!e) { e = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); e.id = 'teamw'; e.setAttribute('aria-hidden', 'true'); $('welt2').append(e); }
    const b = 2.6 / S.scale, w = l.map(o => { const dx = o.x - a.x, dy = o.y - a.y, n = Math.hypot(dx, dy) || 1, h = Math.min(140, n * .22), x = (a.x + o.x) / 2 - Math.abs(dy) / n * h, y = (a.y + o.y) / 2 - Math.abs(dx) / n * h, d = `M${a.x} ${a.y}Q${x.toFixed(1)} ${y.toFixed(1)} ${o.x} ${o.y}`; return `<path class="teamw-s" d="${d}" stroke-width="${(b * 2.6).toFixed(1)}"/><path class="teamw-l" d="${d}" stroke-width="${b.toFixed(1)}" pathLength="100"/><circle cx="${o.x}" cy="${o.y}" r="${(b * 2.2).toFixed(1)}"/>`; }).join('') + `<circle cx="${a.x}" cy="${a.y}" r="${(b * 2.2).toFixed(1)}"/>`;
    if (strich.w !== w || !e.firstChild) e.innerHTML = strich.w = w; };
  { const alt = lage; lage = (...a) => { const r = alt(...a); strich(); return r; }; }
  /* Alle Orte in die freie Fläche: rechts steht der Chat in der Spalte, am Telefon deckt er die unteren zwei Drittel */
  function blick(orte, nah) {
    const l = orte.map(o => O[o]).filter(Boolean); if (!l.length || S.modus !== 0 || S.tour) return; const M = lageMass(), sz = $('szene').getBoundingClientRect(), oben = M.ob + (M.kl ? 20 : 60), unten = innerWidth <= 720 ? Math.max(oben + 90, innerHeight * .34 - sz.top - 14) : M.h - (M.blatt || 0) - 120;
    const xs = l.map(o => o.x), ys = l.map(o => o.y), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys), eng = Math.min((M.w - (M.kl ? 90 : 260)) / ((b - a || 1) * M.k), (unten - oben - 40) / ((d - c || 1) * M.k));
    if (!S.ruhig) { $('welt').classList.add('flug'); $('schilder').classList.add('weg'); } KAM.an = 0; S.zoom = Math.max(zoomKlein(), Math.min(nah, eng)); S.scale = M.k * S.zoom; S.px = (KARTE.x - (a + b) / 2) * S.scale; S.py = (oben + unten) / 2 - M.my - ((c + d) / 2 - KARTE.y) * S.scale; lage(); akteure();
    clearTimeout(blick.t); blick.t = setTimeout(() => { $('welt').classList.remove('flug'); $('schilder').classList.remove('weg'); lage(); akteure(); }, S.ruhig ? 0 : 600);
  }
  const MERK = ['haus', 'raum', 'nah', 'ding', 'karte', 'einst', 'ursW', 'raumW', 'listeW', 'zoom', 'px', 'py'], mitDos = () => typeof DOSSIER !== 'undefined' && DOSSIER.da() /* das offene Dossier geht mit auf die Karte und zurück ins Haus */, raus = () => { const dos = mitDos(); Object.assign(S, { haus: '', nah: 0, ding: '', karte: -1, einst: '' }); if (dos) S.dos.auf = ''; malen({ oben: true, alles: true }); };
  function auf(z) { if (S.modus !== 0 || S.tour || !z.orte.length) return; const p = z.ziel.art === 'problem'; if (!vorher) vorher = Object.fromEntries(MERK.map(k => [k, S[k]])); if (S.haus) raus(); jetzt = z; merk(); blick(p ? z.orte : [DEIN(), ...z.orte], p ? 2.2 : 1.9); strich(); }
  function zu() { const v = vorher; vorher = jetzt = null; merk(); strich(); if (!v || S.haus || S.modus !== 0 || S.tour) return; const dos = mitDos(); Object.assign(S, v, v.haus && !HAUS[v.haus] ? { haus: '', raum: 0, nah: 0, ding: '', karte: -1 } : null); if (dos) S.dos.auf = S.haus; if (S.haus) malen({ oben: true, alles: true }); lage(); akteure(); }
  if (da()) try { const q = parent[FACH]; if (q && q.jetzt) { vorher = q.vorher; jetzt = { ...q.jetzt, orte: ortVon(q.jetzt.ziel).length ? ortVon(q.jetzt.ziel) : da2(q.jetzt.orte) }; setTimeout(strich, 0); } } catch (e) { /* keine Bühne */ }
  addEventListener('message', e => { const d = e.data; if (e.source !== parent || e.origin !== location.origin || !d || d.kanal !== 'josan-planspiel' || d.v !== 1) return;
    if (d.art === 'team-stand') { if (!d.offen) zu(); else if (wartet && d.nr === wartet.nr) auf(wartet); }
    if (d.art === 'team-zeigen' && jetzt) { if (S.haus) raus(); blick(jetzt.orte, 2.6); } });
  return { da, senden, faden: id => senden({ art: 'faden', id: String(id || '') }) };
})();
window.TEAMS = TEAMS;
