/* ---------- Vom Ziel zum Plan (motor:0) : drei Schritte, einer nach dem anderen ----------
   Auftrag des Chefs, 25.12.2026, 12:45: „très mal fait … même pas un peu compréhensif“. Eine Frage, drei Bilder:
     S.zp 0  Was willst du erreichen?      große Karten, jede mit ihrem Stand in Worten ('b': die Liste der Baustellen)
     S.zp 1  Dafür brauchst du 3 Schritte  wer, womit, bis wann ; danach erreicht, oder was noch fehlt ; EIN voller Knopf „So machen“
     S.zp 2  Erledigt                      was die App wirklich eingetragen hat, Schritt für Schritt, mit Rückgängig
   Nichts wird hier gerechnet: zielSchritte (a2-szene.js), der Vorschlag der Übernahme (ALT/altZiel, wie nehmen.js), STUNDEN.ohneFn, KOSTEN. Nichts wird hier geschrieben:
   „So machen“ gibt den Vorschlag an die App (in-app.js), dort liest sie neu, zeigt ihre Liste und wartet auf ein Ja. Ohne die Tür der App bleibt es bei der Probe (nehmen).
   Die ganze Ansicht von früher (Regler, Kostengrenze, Auswahl, Ausfall-Probe, Streifen, Vergleich) steht unverändert unter „Mehr einstellen“. Schalter: zwilling:dossier_1225 (DOS.an). */
const ZIELP = (() => {
  if (!DOS.an) return { an: false };
  const L = x => (Array.isArray(x) ? x : []), rein = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;'), JZ = () => ZUSATZ.kern.jetzt, uhr = t => KERN.berlinTeile(t).uhr, hier = () => S.modus === 2 && S.sim === 1;
  const WT = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'], KEYP = Object.fromEntries(Object.entries(PKEY).map(([k, v]) => [v, k])), ZUPROF = ['lohn', 'master', 'mitarbeiter', 'sakra'];
  const wt = t => { const [y, m, d] = KERN.tagVon(t).split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
  /* heute · morgen · am Samstag · am 03.01. */
  const wann = t => { const d = KERN.tagVon(t), h = KERN.tagVon(JZ()); if (d === h) return 'heute'; if (d === KERN.plusTage(h, 1)) return 'morgen'; return d < KERN.plusTage(h, 7) && d > h ? 'am ' + WT[wt(t)] : `am ${d.slice(8, 10)}.${d.slice(5, 7)}.`; };
  const tage = l => { const T = [...new Map([...l].sort((a, b) => a - b).map(t => [KERN.tagVon(t), wann(t)])).values()]; return und(T.map((w, i) => (i && T[i - 1].startsWith('am ') ? w.replace(/^am /, '') : w))); };
  const sch = n => zahl(n, 'Schicht', 'Schichten'), offenVon = y => (y.nOff == null ? 0 : y.nOff) + STUNDEN.ohneFn({ id: y.id, ids: y.ids0 }).n, bauN = y => y.t.replace(/^„|“ hält$/g, '');
  const NAME = { woche: 'Die ganze Woche', tage3: 'Die nächsten 3 Tage', morgen: 'Morgen ist alles besetzt', naechte3: 'Die nächsten 3 Nächte' }, name = y => (!y ? '' : NAME[y.id] || bauN(y));
  /* ---- der Stand des gewählten Ziels ---- */
  const weg = q => { const ids = q.n.map(s => s.id).sort(); if (!ids.length) return { l: [] }; const f = { art: 'bau', zid: q.z.zid, ids }, r = R.hole(f); if (!r) return null; return { l: ALT(r).map(altZiel).filter(o => !o.x.umsonst && o.x.wahl.length), fp: f }; };
  const grundK = t => klarF(String(t)).replace(/: ohne Material wird die Schicht auch mit Ersatz nicht frei/, '').replace(/^Die Schicht läuft schon\. Ein Ersatz rettet nur noch den Rest\.?$/, 'Die Schicht läuft schon').replace(/\.$/, '');
  /* Was nach den Schritten noch offen ist, Schicht für Schicht, und was dafür fehlt */
  function rest(q, wahl) {
    const da = new Set(wahl.map(s => s.id)), y = q.z.ziele.find(x => x.id === q.z.zid) || {}, l = q.z.stunden.filter(x => !da.has(x.id)), g = new Map();
    const dazu = (k, t, rolle, s, n) => { const e = g.get(k) || { t, rolle, s: [], n: 0 }; e.s.push(s); e.n += n || 0; g.set(k, e); };
    for (const x of l) { const f = q.z.fehlt.filter(e => e.o.includes(x.o)), n = q.z.nicht.find(e => e.o === x.o);
      if (f.length) f.forEach(e => dazu(e.text, klarF(e.text), e.rolle, x)); else { const t = L(n && n.gr)[0] || x.warum[0] || x.gr[0] || 'Niemand ist frei'; dazu(t, grundK(t), /material/i.test(t) ? 'material' : /fahrzeug/i.test(t) ? 'fuhrpark' : /bett|unterkunft/i.test(t) ? 'unterkunft' : 'einsatzleiter', x); } }
    for (const x of STUNDEN.ohneFn({ id: y.id, ids: y.ids0 }).l) dazu('fn', 'Die Funktion ist nicht eingetragen', 'einsatzleiter', { ...x, ohneFn: 1 });
    const pers = q.z.fehlt.filter(e => e.code === 'PERSON' && e.o.some(o => l.some(x => x.o === o))); return { n: l.length + STUNDEN.ohneFn({ id: y.id, ids: y.ids0 }).n, l, g: [...g.values()], pers: pers.reduce((n, e) => n + e.n, 0), nurPers: pers.length > 0 && [...g.values()].length === pers.length, fehlt: q.z.fehlt };
  }
  /* Die Schritte in Sätzen: gleiche Person und gleiche Baustelle stehen zusammen */
  function saetze(wahl) {
    const P = new Map(), F = new Map();
    for (const s of wahl) { const p = L(s.bes).filter(x => x.p >= 0), k = p.map(x => x.p).sort().join() + '|' + s.b; if (p.length) { const e = P.get(k) || { p, s: [] }; e.s.push(s); P.set(k, e); }
      if (s.fz && s.fz.art !== 'bleibt' && s.fz.f >= 0) { const f = s.fz.f + '|' + s.b, e = F.get(f) || { fz: s.fz, s: [], mit: p.length }; e.s.push(s); F.set(f, e); } }
    const bn = s => rein(s.bn || 'der Baustelle'), z = e => { const u = [...new Set(e.s.map(s => uhr(s.beginn) + ' bis ' + uhr(s.bis) + ' Uhr'))]; return u.length === 1 ? u[0] : ''; };
    return [...[...P.values()].map(e => ({ ico: 'user', ids: e.s.map(s => s.id), t: `<b>${und([...new Set(e.p.map(x => rein(NM(x.p))))])}</b> ${e.p.length > 1 ? 'springen' : 'springt'} ${tage(e.s.map(s => s.von))} in ${bn(e.s[0])} ein`, x: [[...new Set(e.p.map(x => klarF(x.fn)))].map(f => f.replace(/^\d{3} /, '')).filter(Boolean).join(', '), z(e)].filter(Boolean).join(' · ') })),
      ...[...F.values()].map(e => ({ ico: 'car', ids: e.s.map(s => s.id), t: `<b>Fahrzeug ${rein(FZN(e.fz.f))}</b> ${e.mit ? 'fährt mit' : `fährt ${tage(e.s.map(s => s.von))} nach ${bn(e.s[0])}`}`, x: e.fz.fahrer >= 0 ? 'Am Steuer: ' + rein(NM(e.fz.fahrer)) : 'Wer fährt, bestimmt der Fuhrpark. Er bekommt dafür eine Aufgabe.' }))];
  }
  const frist = wahl => { const t = Math.min(...wahl.map(ANFAHRT.bis)); return !Number.isFinite(t) ? '' : t <= JZ() ? `Entscheide jetzt${wahl.some(s => s.von <= JZ()) ? (wahl.length === 1 ? ': Die Schicht läuft schon' : ': Eine Schicht läuft schon') : ''}` : `Entscheide bis ${wann(t).replace(/^am /, '')} ${uhr(t)} Uhr`; };
  /* ---- Bauteile ---- */
  const zurueckK = (d, t) => `<button type="button" class="zp-zur" data-do="${d}">${ico('back')}<span>${t}</span></button>`, kopf0 = (d, t) => `<div class="zp-kopf">${d ? zurueckK(d, t) : `<span class="zp-name">${MOTN[0][0]}</span>`}</div>`;
  const mehr = h => { if (!h) return ''; const i = h.lastIndexOf('<div class="tun'), a = i < 0 ? h : h.slice(0, i), t = i < 0 ? '' : h.slice(i).replace(/^<div class="[^"]*"/, '<div class="zp-alt"'); return `<details class="zp-mehr" data-dt="zielmehr" ${String(S.dt || '').split(',').includes('zielmehr') ? 'open' : ''}><summary><span>Mehr einstellen</span>${ico('next')}</summary><div class="zp-innen">${a.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/, '<h3$1>$2</h3>')}${t}</div></details>`; };
  const stand = (n, y) => (n ? `<span class="zp-st offen"><i></i>${sch(n)} offen</span>` : y && !y.n ? '<span class="zp-st">Keine Schicht geplant</span>' : '<span class="zp-st gut"><i></i>Schon erreicht</span>');
  const karte = (d, t, st, x = '') => `<button type="button" class="zp-karte" ${d ? `data-do="${d}"` : 'disabled'}><span class="zp-t"><b>${t}</b>${st}</span>${x}${d ? ico('next') : ''}</button>`;
  const fuss = h => `<div class="tun simend zp-fuss">${h}</div>`, raus = kn('modus:0', 'Zurück', 'back', 'neben');
  const kopfH = (h, p = '') => `<h2>${h}</h2>${p ? `<p class="zp-p">${p}</p>` : ''}`, BEIDES = h => mehr(h);
  /* ---- A: Was willst du erreichen? ---- */
  function bildA(h) {
    const l = ZIELE(); if (!l) { const z = ZIEL(); return `<section class="zp" data-zp="a">${kopf0()}${kopfH('Was willst du erreichen?')}${z && !z.gelesen ? `<p class="zp-p">${z.grund}</p>` : warteT('Der Wochenplan wird gelesen …')}${BEIDES(h)}</section>${fuss(raus)}`; }
    const i = id => l.findIndex(y => y.id === id), K = (id, t) => { const n = i(id); return n < 0 ? karte('', t, stand(0, { n: 0 })) : karte('zielA:' + n, t, stand(offenVon(l[n]), l[n])); }, bau = l.filter(y => y.id.startsWith('bau:') && offenVon(y));
    return `<section class="zp" data-zp="a">${kopf0()}${kopfH('Was willst du erreichen?')}<div class="zp-karten">${K('morgen', NAME.morgen)}${K('tage3', NAME.tage3)}${K('woche', NAME.woche)}${karte(bau.length ? 'zielBau' : '', 'Eine Baustelle sichern', bau.length ? `<span class="zp-st offen"><i></i>${zahl(bau.length, 'Baustelle', 'Baustellen')} mit offenen Schichten</span>` : '<span class="zp-st gut"><i></i>Schon erreicht</span>')}</div>${BEIDES(h)}</section>${fuss(raus)}`;
  }
  const bildBau = h => { const l = ZIELE() || []; return `<section class="zp" data-zp="bau">${kopf0('zielZur:0', 'Zurück')}${kopfH('Welche Baustelle?')}<div class="zp-karten">${l.map((y, i) => (y.id.startsWith('bau:') && offenVon(y) ? karte('zielA:' + i, rein(bauN(y)), stand(offenVon(y), y)) : '')).join('')}</div>${BEIDES(h)}</section>${fuss(raus)}`; };
  /* ---- B: Dafür brauchst du … ---- */
  /* Was mit „So machen“ von selbst als Aufgabe hinausgeht, in einfachen Worten: dieselbe Liste, die die App bekommt (INAPP.botschaft ; zuTun in geste/uebersetzen.js). Was nur zu bestätigen ist, steht unter „Mehr einstellen“. */
  function zusatz(o) {
    const m = INAPP.botschaft(o, '', null, ''), je = new Map(), an = INAPP.geht() && !NURLESEN.uebernehmen() && !NURLESEN.planen(); for (const q of m.offen) if (q.z === 'f' || !q.z || (q.z === 'w' && q.profil === 'unterkunft')) je.set(q.profil, [...(je.get(q.profil) || []), q]);
    const was = { unterkunft: n => (n === 1 ? 'Ein Bett fehlt noch' : `${n} Betten fehlen noch`), fahrgemeinschaft: n => (n === 1 ? 'Eine Fahrt fehlt noch' : `${n} Fahrten fehlen noch`), fuhrpark: n => (n === 1 ? 'Ein Fahrzeug braucht noch einen Fahrer' : `${n} Fahrzeuge brauchen noch einen Fahrer`), material: () => 'Material fehlt noch', verwaltung: () => 'Ein Nachweis fehlt noch' };
    return [...je].map(([p, l]) => `${(was[p] || (() => 'Etwas ist noch zu klären'))(l.length)}. ${an ? `Mit „So machen“ geht dafür eine Aufgabe an ${PN[PKEY[p]] || p}.` : `Zuständig: ${PN[PKEY[p]] || p}.`}`).concat(m.offen.filter(q => q.z === 'x').slice(0, 2).map(q => `Das geht so noch nicht: ${rein(q.titel || q.text)}.`));
  }
  function fehltT(r) { const e = r.g[0]; if (!e) return ''; const x = e.s[0], wo = `${wann(x.von)} in ${rein(x.bn || 'einer Baustelle')}`; return { t: e.t, wo: e.s.length > 1 ? `${wo} und in ${sch(e.s.length - 1)} mehr` : wo, rolle: e.rolle, s: e.s }; }
  function restH(r, mitSchritten) {
    if (!r.n) return `<p class="zp-danach gut">${ico('check')}<span>Danach ist das Ziel erreicht${mitSchritten && !mitSchritten.every(x => x.sicher) ? ', sobald alle zusagen' : ''}.</span></p>`;
    const T = tage(r.l.concat(r.g.flatMap(e => e.s.filter(x => x.ohneFn))).map(x => x.von)), n = r.pers && r.nurPers ? `${r.pers === 1 ? 'fehlt' : 'fehlen'} noch ${zahl(r.pers, 'Person', 'Personen')} ${T}` : `${r.n === 1 ? 'bleibt' : 'bleiben'} noch ${sch(r.n)} offen, ${T}`;
    return mitSchritten ? `<p class="zp-danach offen">${ico('warn')}<span>Danach ${n}.</span></p>` : '';
  }
  const aufgabeK = r => { const e = fehltT(r); if (!e || !INAPP.geht() || NURLESEN.uebernehmen() || ZUPROF.includes(e.rolle)) return null; const p = PKEY[e.rolle]; return p ? { d: 'zielAuf', t: `Aufgabe an ${PN[p]}` } : null; };
  /* Eine Sache: ein Satz. Mehrere: ein Satz und die Liste */
  const esFehlt = (r, ganz) => { const k = ganz ? 'Mit eigenen Leuten geht es nicht' : 'Mit eigenen Leuten geht es nicht ganz', ort = e => `${rein(e.s[0].bn || 'Baustelle')}, ${tage(e.s.map(x => x.von))}`;
    if (r.g.length === 1) { const e = r.g[0], m = /^(.*) fehlt$/.exec(e.t); return `<p class="zp-fehlt">${k}: <b>${m ? 'Es fehlt ' + m[1] : e.t}</b> (${ort(e)}).</p>`; }
    return `<div class="zp-fehlt"><p>${k}:</p><ul>${r.g.slice(0, 3).map(e => `<li><b>${e.t}</b><small>${ort(e)}</small></li>`).join('')}${r.g.length > 3 ? `<li>und ${r.g.length - 3} weitere Gründe</li>` : ''}</ul></div>`; };
  /* Ein Betrag oder nichts: Fehlt ein Preis, trägt man ihn unter „Mehr einstellen“ ein */
  const kostet = c => (c.eur ? `Das kostet zusätzlich ${c.unvoll ? 'mindestens ' : ''}${KOSTEN.zahlE(c.eur)}.` : c.unvoll ? '' : 'Es kostet nichts zusätzlich.');
  function bildB(h) {
    const y = MZ(), q = zielSchritte(), oben = kopf0('zielZur:0', name(y)); let z = null;
    const warte = t => `<section class="zp" data-zp="b">${oben}${kopfH('Ich suche den kürzesten Weg …')}${warteT(t)}${BEIDES(h)}</section>${fuss(raus)}`;
    if (!q) { z = ZIEL(); return z && !z.gelesen ? `<section class="zp" data-zp="b">${oben}${kopfH('Gerade nicht zu rechnen')}<p class="zp-p">${z.grund}</p>${BEIDES(h)}</section>${fuss(raus)}` : warte('Der Wochenplan wird gelesen …'); }
    const w = weg(q); if (!w) return warte('Personen, Fahrzeuge und Zeiten werden geprüft …');
    const o = w.l[Math.min(S.zw || 0, w.l.length - 1)] || null, wahl = o ? o.x.wahl : [], r = rest(q, wahl), nur = NURLESEN.uebernehmen(), auf = r.n && !(NURLESEN.planen() && wahl.length && r.g[0] && r.g[0].rolle === 'einsatzleiter') ? aufgabeK(r) : null;
    if (!r.n && !wahl.length) return `<section class="zp" data-zp="b" data-erreicht>${oben}${kopfH('Schon erreicht', `Alle ${sch(q.z.nSchichten)} sind besetzt. Du musst nichts tun.`)}${BEIDES(h)}</section>${fuss(kn('zielZur:0', 'Anderes Ziel wählen', '', 'haupt') + raus)}`;
    if (!wahl.length) return `<section class="zp" data-zp="b" data-geht="nicht">${oben}${kopfH('Hier fehlt etwas')}${esFehlt(r, true)}${BEIDES(h)}</section>${fuss((auf ? kn(auf.d, auf.t, '', 'haupt') : '') + kn('zielAnders', 'Anders lösen', '', 'neben'))}`;
    const s = saetze(wahl), f = frist(wahl), n = s.length, zeig = S.za ? s : s.slice(0, 3), k = KOSTEN.darf() && /^(gf|ad)$/.test(S.profil) ? kostet(KOSTEN.von(o.x)) : '';
    const li = (i, x) => `<li><i>${i}</i><span>${x.t}${x.x ? `<small>${x.x}</small>` : ''}</span></li>`;
    return `<section class="zp" data-zp="b" data-schritte="${n}">${oben}${kopfH(`Dafür brauchst du ${zahl(n, 'Schritt', 'Schritte')}`)}<ol class="zp-l">${zeig.map((x, i) => li(i + 1, x)).join('')}${s.length > zeig.length ? `<li class="zp-w"><button type="button" class="mini" data-do="zielAlle">${zahl(s.length - zeig.length, 'weiteren Schritt', 'weitere Schritte')} zeigen${ico('next')}</button></li>` : ''}</ol>${f ? `<p class="zp-frist">${ico('clock')}<span>${NURLESEN.planen() ? `${INAPP.DASEL} ${f.replace(/^Entscheide /, '').replace(/^(.)/, c => c.toUpperCase())}` : f}.</span></p>` : ''}${restH(r, wahl)}${r.n ? esFehlt(r) + (auf ? kn(auf.d, auf.t, 'next', 'zp-auf') : '') : ''}${[...zusatz(o), k].filter(Boolean).map(t => `<p class="zp-neben">${t}</p>`).join('')}${BEIDES(h)}</section>`
      + fuss(nur ? NURLESEN.hinweis + raus : (NURLESEN.planen() ? (INAPP.geht() ? kn('zielPlan', 'Aufgabe an Einsatzleitung', 'next', 'haupt', S.zl ? 'disabled' : '') : '') : kn('zielTun', 'So machen', 'check', 'haupt', S.zl ? 'disabled' : '')) + kn('zielAnders', w.l.length > 1 ? `Anders lösen (${Math.min(S.zw || 0, w.l.length - 1) + 1} von ${w.l.length})` : 'Anders lösen', '', 'neben')) + (S.zs ? `<p class="zp-sagt" role="status">${rein(S.zs)}</p>` : '');
  }
  /* ---- C: Erledigt. Nur, was die App selbst nachgelesen hat, heißt „Erledigt“ ---- */
  const STW = { erledigt: ['Erledigt', 'gut'], zurueckgenommen: ['Zurückgenommen', ''], wartet: ['Wartet auf das Netz', 'offen'], zum_teil: ['Zum Teil erledigt', 'offen'], nicht_bestaetigt: ['Noch nicht bestätigt', 'offen'] };
  function bildC(h) {
    const e = S.ze, l = L(e.schritte), weg = l.some(s => s.stand === 'zurueckgenommen'), zur = l.filter(s => s.zurueck).length, plan = weg && !NURLESEN.planen() && l.find(s => s.woche && s.stand === 'erledigt'), t = e.stand === 'ganz' ? 'Erledigt' : weg && !zur ? 'Zurückgenommen' : e.stand === 'zurueck' ? 'Zurückgenommen' : 'Zum Teil erledigt';
    const satz = plan ? 'Der gesendete Plan zeigt noch die Änderung. Sende ihn neu, dann wissen alle Bescheid.' : e.stand === 'ganz' ? (zur ? 'Du kannst jeden Schritt noch zurücknehmen, der einen Knopf hat.' : '') : rein(e.satz);
    return `<section class="zp" data-zp="c" data-stand="${e.stand}">${kopf0('zielZur:0', 'Neues Ziel')}${kopfH(t, satz)}<ol class="zp-l zp-fertig">${l.map((s, i) => { const w = STW[s.stand] || ['Nicht gemacht', 'offen']; return `<li><i class="${w[1]}">${s.stand === 'erledigt' ? ico('check') : s.stand === 'zurueckgenommen' ? ico('undo') : i + 1}</i><span>${rein(s.woche && s.stand === 'erledigt' ? s.text.replace(' geht an ', ' ging an ') : s.text)}<small class="${w[1]}">${w[0]}${s.grund ? ': ' + rein(s.grund) : ''}</small></span>${s.zurueck ? `<button type="button" class="mini" data-do="zielRueck:${i}"${S.zl ? ' disabled' : ''}>Rückgängig</button>` : ''}</li>`; }).join('')}</ol>${S.zs ? `<p class="zp-sagt" role="status">${rein(S.zs)}</p>` : ''}</section>${fuss((plan ? kn('zielNeu', 'Neuen Plan senden', 'next', 'haupt', S.zl ? 'disabled' : '') : '') + kn('zielFertig', 'Fertig', plan ? '' : 'check', plan ? 'neben' : 'haupt') + (zur > 1 ? kn('zielRueck:-1', 'Alles rückgängig', 'undo', 'neben', S.zl ? 'disabled' : '') : ''))}`;
  }
  /* ---- die Ansicht ---- */
  { const alt = pSim; pSim = (...a) => { const h = alt(...a); if (!hier()) return h; try { return S.zp === 2 && S.ze ? bildC(h) : S.zp === 1 ? bildB(h) : S.zp === 'b' ? bildBau(h) : bildA(h); } catch (e) { console.warn('[ziel-plan]', e); return h; } }; }
  let war = ''; { const t0 = tafelR; tafelR = (...a) => { const da = hier(); if (!da && window.FERTIG) { S.zp = 0; S.ze = null; S.zs = ''; S.zl = 0; } const o = t0(...a); const bl = typeof BLATT !== 'undefined' && BLATT.an(), k = da ? (bl ? 'tel' : 'tisch') : ''; if (k !== war) { const v = war; war = k; if (bl && (k === 'tel' || v === 'tel')) BLATT.setze(da ? 'gross' : 'halb'); } return o; }; }
  const neu = () => { malen({ alles: true, oben: true }); zband(); /* die Zeile im Kopf sagt nach „Erledigt“ nicht mehr „nichts wird geändert“ */ }, setz = o => { Object.assign(S, o); neu(); };
  { const z = ACT.ziel; ACT.ziel = (n, ...a) => { S.zp = 1; S.zw = 0; S.zs = ''; return z(n, ...a); }; }
  ACT.zielA = n => { S.zd = null; S.za = 0; S.zl = 0; ACT.ziel(n); }; ACT.zielBau = () => setz({ zp: 'b' }); ACT.zielZur = () => setz({ zp: 0, ze: null, zs: '', zl: 0, zw: 0 }); ACT.zielAlle = () => setz({ za: 1 });
  ACT.zielFertig = () => { S.zp = 0; S.ze = null; act('modus:0'); };
  const jetzt = () => { const q = zielSchritte(), w = q && weg(q); return w ? { q, w, o: w.l[Math.min(S.zw || 0, w.l.length - 1)] || null } : null; };
  /* „Anders lösen“: der nächste Vorschlag mit anderen Leuten ; gibt es keinen, öffnet sich „Mehr einstellen“ */
  ACT.zielAnders = () => { const j = jetzt(); if (j && j.w.l.length > 1) return setz({ zw: ((S.zw || 0) + 1) % j.w.l.length, za: 0, zs: '' }); const d = document.querySelector('.zp-mehr'); if (!d) return; d.open = true; d.scrollIntoView({ block: 'start', behavior: S.ruhig ? 'auto' : 'smooth' }); d.querySelector('summary').focus({ preventScroll: true }); };
  /* Die Antwort der App. „zu“ und „abgelehnt“: nichts ist passiert, der Vorschlag steht noch da */
  const hoert = d => { S.zl = 0; if (d.stand === 'offen') { S.zl = 1; return; } if (d.stand === 'entschieden') return ACT.zielFertig();
    if (d.stand === 'zurueckfehlt') return setz({ zs: d.satz }); if (d.schritte.length && ['ganz', 'teilweise', 'zurueck', 'nichts'].includes(d.stand)) return setz({ zp: 2, zs: '', ze: { ruf: d.ruf || (S.ze || {}).ruf, stand: d.stand, satz: d.satz, schritte: d.schritte } }); setz({ zs: d.satz }); };
  ACT.zielTun = () => { const j = jetzt(); if (!j || !j.o) return toast('Der Weg wird noch geprüft.'); if (!INAPP.geht()) return ACT.nehmen(); if (!INAPP.imRahmen()) return INAPP.senden(INAPP.botschaft(j.o, name(MZ()), null, ''), j.o.x.fp);
    const m = INAPP.botschaft(j.o, name(MZ()), null, ''); m.titel = 'Ziel: ' + name(MZ()); m.kurz = true; m.grund = `Damit erreichst du dein Ziel${rest(j.q, j.o.x.wahl).n ? ' zum Teil' : ''}: ${name(MZ())}.`; m.frist = Math.min(...j.o.x.wahl.map(s => s.bis)); S.zs = ''; INAPP.senden(m, j.o.x.fp, hoert); };
  /* Wer nicht plant: derselbe Vorschlag als Aufgabe. Was danach noch fehlt, steht mit darin */
  ACT.zielPlan = () => { const j = jetzt(); if (!j || !j.o) return toast('Der Weg wird noch geprüft.'); const m = INAPP.auftrag(INAPP.botschaft(j.o, name(MZ()), null, ''), j.o.x.wahl, `Bitte planen: ${name(MZ())}`), e = fehltT(rest(j.q, j.o.x.wahl)); if (e) m.offen[0].text += ` · Es fehlt noch: ${String(e.t).replace(/<[^>]+>/g, '')} (${e.s[0].bn || 'Baustelle'})`; S.zs = ''; INAPP.senden(m, j.o.x.fp, hoert); };
  ACT.zielRueck = i => { const e = S.ze; if (!e) return; const s = i >= 0 ? e.schritte[i] : null; S.zl = 1; if (!INAPP.zurueck(e.ruf, s ? s.id : null, hoert)) { S.zl = 0; return toast('Das geht nur in der App.'); } setz({ zs: 'Wird zurückgenommen …' }); };
  ACT.zielNeu = () => { const s = S.ze && S.ze.schritte.find(x => x.woche); if (!s) return; S.zs = ''; INAPP.senden({ kanal: 'josan-planspiel', v: 1, art: 'uebernehmen', ruf: 'z' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), titel: 'Neuen Plan senden', kurz: true, nurSenden: [s.woche], grund: 'Ein Schritt wurde zurückgenommen.', schichten: [], faelltAus: [], offen: [] }, '', hoert); };
  /* Es fehlt etwas: eine Aufgabe an den Dienst, der es beschaffen kann. Auch sie geht erst nach dem Ja in der App hinaus */
  ACT.zielAuf = () => { const j = jetzt(), e = j && fehltT(rest(j.q, j.o ? j.o.x.wahl : [])); if (!e) return; const klar = t => String(t).replace(/<[^>]+>/g, ''), o = { wo: e.s.map(x => `${x.bn || 'Baustelle'}, ${wann(x.von)} ab ${uhr(x.von)} Uhr`) };
    INAPP.senden({ kanal: 'josan-planspiel', v: 1, art: 'uebernehmen', ruf: 'z' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), titel: 'Ziel: ' + name(MZ()), kurz: true, frist: Math.min(...e.s.map(x => (x.von > JZ() ? x.von : x.bis))), grund: '', stand: new Date(JZ() * 60000).toISOString(), schichten: [], faelltAus: [], offen: [{ profil: KEYP[PKEY[e.rolle]] || e.rolle, name: 'Ziel', z: 'f', titel: klar(`${e.t}: ${o.wo[0]}`), text: klar(`Für das Ziel „${name(MZ())}“ fehlt etwas. ${o.wo.join(' · ')}`), ids: e.s.map(x => x.id) }] }, '', hoert); };
  /* Die drei Zahlen über der Stadt: Schichten statt Stunden */
  const werte = () => { const y = MZ(), q = zielSchritte(); if (!q || !y.id) return null; const n = offenVon(y), w = S.zp === 1 ? weg(q) : null, o = w && w.l[Math.min(S.zw || 0, w.l.length - 1)], F = k => (k ? C.gelb : C.mint); return S.zp === 1 ? [['Ziel', name(y), C.ink], ['Jetzt offen', sch(n), F(n)], ...(w ? [['Danach offen', sch(rest(q, o ? o.x.wahl : []).n), F(rest(q, o ? o.x.wahl : []).n)]] : [])] : [['Diese Woche offen', sch(offenVon(ZIELE()[0])), F(offenVon(ZIELE()[0]))]]; };
  return { an: true, werte, name, offenVon, saetze, rest, wann, jetzt };
})();
window.ZIELP = ZIELP;
