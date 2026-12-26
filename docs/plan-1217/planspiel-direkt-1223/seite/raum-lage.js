/* ---------- RAUML: Was passiert in diesem Raum? (INFO-STANDARD.md, C2-PREMIUM-MENUES) ----------
   Jeder Raum sagt: was, wie viele, warum, seit wann oder bis wann, was sonst passiert, wer dran ist, und EINEN Handgriff.
   Eine Ursache = eine Zeile (stau.js). Ihre Zahl öffnet darunter genau so viele Sachen. Was fehlt, steht als fehlend da. Die Zeichnung bleibt, wie sie ist. */
/* Was ein Raum ohne Sachen sagt. Solange die Lesung läuft, weiß die Seite noch nicht, ob er leer ist (COORD2, 23.12.2026); darum steht dann in jedem leeren Raum „wird gelesen“. */
const RLEER = r => (BALD ? 'wird gelesen' : r[9] === 1 ? 'nicht gelesen' : 'leer');
const RAUML = (() => {
  /* Was passiert, wenn niemand etwas tut */
  const FOLGE = {
    niemand: 'Solange niemand zuständig ist, bleibt es liegen.', person: 'Der Platz bleibt leer. Ist sonst niemand eingeteilt, findet die Schicht nicht statt.', absage: 'Ohne Ersatz fehlt auf der Baustelle eine Person.', nachweis: 'Der Nachweis bleibt offen. Aus dem Plan hält er die Person nur, wenn die Sperre dafür eingeschaltet ist.',
    uebernahme: 'Wer das Fahrzeug in welchem Zustand übernommen hat, ist nicht belegt.', fahrzeug: 'Mit abgelaufenem TÜV oder in der Werkstatt nimmt die App das Fahrzeug für keine Fahrt. Eine fehlende Versicherung meldet sie nur.', ablauf: 'Der Ablauf bleibt stehen, und alles danach wartet.', antwort: 'Die Person hat keine Antwort, obwohl der Beginn schon war.', ja: 'Ohne Entscheidung passiert hier nichts.',
    zusage: 'Ohne Zusage ist nicht sicher, ob die Person kommt.', abwesend: 'Bis dahin ist nicht klar, ob Ersatz nötig ist.', bett: 'In der App steht für die Nacht kein Bett.', haus: 'Wer wo schläft oder wie lange das Haus noch da ist, bleibt offen.', aufenthalt: 'Das Bett gilt weiter als belegt, auch wenn niemand mehr dort wohnt.', fahrt: 'In der App steht nicht, wie die Person zur Baustelle kommt.', doppelt: 'Eine der beiden Schichten hat eine Person zu wenig.', sakra: 'Ohne Sakra ist das ganze Team für den Leistungsnachweis zuständig.',
    plan: 'Die eingeteilten Personen sind über diesen Stand noch nicht benachrichtigt.', durch: 'Die App weiß nicht, ob die Schicht stattgefunden hat. Der Leistungsnachweis bleibt trotzdem fällig.', uhrzeit: 'Ohne Uhrzeit weiß niemand, wann es losgeht.', ln: 'Die Stunden sind gearbeitet, aber nicht belegt.', bericht: 'Für den Tag gibt es keinen Bericht.',
    pruefen: 'Bis zur Prüfung zählt es nicht als erledigt.', beleg: 'Ohne Tankbeleg ist die Ausgabe nicht belegt.', rechnung: 'Ohne Rechnung kommt kein Geld.', zahlung: 'Die Rechnung ist gestellt, das Geld ist noch nicht da.', zuordnung: 'Diese Kosten fehlen bei ihrer Baustelle.', projekt: 'Die Stunden gehören zu keinem Auftrag.', adresse: 'Fahrt und Bett lassen sich nicht berechnen.',
    konto: 'Die Person kommt nicht richtig in die App.', recht: 'Dieses Profil kann den Schritt nicht abschließen. Es braucht das Recht, oder jemand anders übernimmt.', lager: 'In der App liegt das Material noch im Lager. Ob es schon auf der Baustelle ist, weiß sie nicht.', nachricht: 'Jemand wartet auf eine Antwort.', abweichung: 'Der Mangel besteht weiter und kann wieder vorkommen.', unfall: 'Die Meldung an die Berufsgenossenschaft hat eine Frist.', bestand: 'Bei der nächsten Ausgabe reicht es vielleicht nicht.', material: 'Der Baustelle fehlt etwas, das sie braucht.', rueckgabe: 'Das Material fehlt im Lager und für andere Baustellen.', uebergabe: 'Wer das Material hat, ist nicht belegt.', defekt: 'Bis zur Entscheidung kann es niemand benutzen.',
    bau: 'Diesen Schritt kann die App noch nicht.', termin: 'Noch ist Zeit. Nach der Frist steht es hier als überfällig.',
    spaet: 'Sie hält keine Arbeit auf.', offen: 'Sie hält keine Arbeit auf.', alt: 'Sie hält keine Arbeit auf.', stunden: 'Der Unterschied bleibt für den Lohn ungeklärt.', kenntnis: 'Dazu ist keine Folge eingetragen.',
  }, VORHER = new Set(['person', 'absage', 'zusage', 'plan', 'sakra', 'uhrzeit', 'termin']), LEER = [];
  const tag = f => { const m = /(\d\d)\.(\d\d)\.(\d{4})/.exec(f || ''); return m ? +(m[3] + m[2] + m[1]) : 0; }, heute = () => { const j = ZUSATZ.kern.jetzt; if (HEUTE[0] !== j) HEUTE = [j, tag(new Date(j * 60000).toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric' }))]; return HEUTE[1]; }; let HEUTE = [];
  /* Der Tag einer Sache: ihre Frist ; hat eine Schicht keine, gilt ihr eigener Tag */
  const dat = d => { const o = OBJ[d]; return tag(o.f) || (o.a === 'schicht' ? tag(o.u) : 0); };
  const tagT = n => { const s = String(n), j = String(heute()).slice(0, 4); return `${s.slice(6)}.${s.slice(4, 6)}.${s.slice(0, 4) === j ? '' : s.slice(0, 4)}`; }, tageG = o => +((/seit (\d+) Tag/i.exec(`${o.g || ''} ${o.k || ''}`) || [])[1] || 0), offenF = new WeakMap();
  /** Die Ursachen eines Raums, die schwerste zuerst: [{ id, kl, u, l }] */
  function von(h, i) {
    const r = HAUS[h] && HAUS[h].r[i]; if (!r || r[9] === 'ok' || r[9] === 's') return LEER; if (offenF.has(r[3])) return offenF.get(r[3]);
    const m = new Map(), H = heute(); STAU.einmal(r[3]).forEach(d => { const q = STAU.von(d); if (!q) return; const id = q.kl + '.' + q.u; if (!m.has(id)) m.set(id, { id, kl: q.kl, u: q.u, l: [], eilt: 0 }); const e = m.get(id), t = dat(d); e.l.push(d); if (t === H) e.eilt = 1; });
    const K = STAU.KLR, a = q => (q.u === 'anders' ? 1 : 0), l = [...m.values()].sort((x, y) => K.indexOf(x.kl) - K.indexOf(y.kl) || a(x) - a(y) || y.eilt - x.eilt || std0(y.l) - std0(x.l) || y.l.length - x.l.length); offenF.set(r[3], l); return l;
  }
  /* Stunden zählen nur bei Schichten: Bei Personen und Nachweisen läge dieselbe Schicht sonst zweimal darin */
  function std0(l) { return Math.round(l.reduce((n, d) => n + (OBJ[d].a === 'schicht' ? OBJ[d].s || 0 : 0), 0) * 10) / 10; }
  function wann(q) {
    const H = heute(), t = q.l.map(d => dat(d)).filter(Boolean).sort((a, b) => a - b), vor = t.filter(x => x < H), h = t.filter(x => x === H).length, n = t.find(x => x > H), g = Math.max(0, ...q.l.map(d => tageG(OBJ[d]))), T = [], eins = q.l.length === 1;
    if (VORHER.has(q.u)) { if (h) T.push(eins ? 'heute' : `${h} heute`); if (n) T.push(eins ? `am ${tagT(n)}` : `${h ? 'dann' : 'zuerst'} am ${tagT(n)}`); if (vor.length) T.push(eins ? `war am ${tagT(vor[0])}` : `${vor.length} schon vorbei`); }
    else { if (g) T.push(`${eins ? '' : 'am längsten '}seit ${g === 1 ? '1 Tag' : g + ' Tagen'}`); else if (vor.length) T.push(`seit ${tagT(vor[0])}`); if (h) T.push(eins ? 'heute fällig' : `${h} heute fällig`); if (n) T.push(eins ? `Frist ${tagT(n)}` : `nächste Frist ${tagT(n)}`); }
    return T.length ? T.join(', ') : (!VORHER.has(q.u) && seitText(q, H)) || 'Seit wann, ist nicht eingetragen';
  }
  /* Ohne Frist: der Tag, den die Sache selbst nennt („gemeldet am …“, „Ein Nachweis für … am …“). Nur ein vergangener Tag heißt „seit“ */
  function seitText(q, H) { const t = q.l.flatMap(d => { const o = OBJ[d], x = `${o.g || ''} ${(o.q && o.q[0]) || ''}`; return (x.match(/\d\d\.\d\d\.\d{4}/g) || []).map(tag); }).filter(x => x && x <= H).sort((a, b) => a - b); return t.length ? (q.l.length === 1 ? '' : 'am längsten ') + (t[0] === H ? 'seit heute' : 'seit ' + tagT(t[0])) : ''; }
  const wer = q => { const w = STAU.wer(q.l, 2, true); return w === 'niemand genannt' || !w ? 'Dran: niemand eingetragen' : 'Dran: ' + w; };
  /** Die Sache, mit der man anfängt: bei Schichten die nächste, die noch kommt, sonst die älteste ; mit einem Handgriff, den die App kennt */
  function zuerst(q) {
    const H = heute(), hg = d => OBJ[d].h[0] || (OBJ[d].q && OBJ[d].q[4]) || '', w = d => { const t = dat(d); return !t ? 9e9 : VORHER.has(q.u) && t < H ? 8e9 - t : t; }, l = [...q.l].sort((a, b) => (hg(b) ? 1 : 0) - (hg(a) ? 1 : 0) || w(a) - w(b)), d = l[0]; return { d, tu: hg(d).replace(/\.$/, '') };
  }
  const id = (h, i) => { const k = S.ru || ''; return k.startsWith(h + '|' + i + '|') ? k.slice((h + '|' + i + '|').length) : ''; };
  /** Welche Plätze der Liste zeigt der Raum? Mit gewählter Ursache nur ihre */
  function plaetze(h, i) { const L = HAUS[h].r[i][3], w = id(h, i), q = w && von(h, i).find(x => x.id === w); if (!q) return L.map((d, k) => k); const s = new Set(q.l), da = new Set(); return L.map((d, k) => k).filter(k => s.has(L[k]) && !da.has(L[k]) && da.add(L[k])); }
  /* „Anderer Grund“ sagt nichts: Haben alle denselben Grund, steht er selbst da */
  const grund = q => { if (q.u !== 'anders') return ''; const g = new Set(q.l.map(d => OBJ[d].g || '')), t = ([...g][0] || '').split(/\.\s+/).filter(Boolean).pop() || ''; return g.size === 1 && t.length > 4 && t.length < 90 ? t.replace(/\.$/, '') : ''; }, name = q => grund(q) || (q.u === 'anders' ? 'Verschiedene Gründe' : STAU.U[q.u][0]);
  /** „12 stehen still: Versicherung, TÜV oder Werkstatt“ ; '' = nichts steht, nichts wartet */
  function kurz(h, i) {
    const l = von(h, i).filter(q => q.kl !== 'hinweis'), k = l.length && l[0].kl, g = l.filter(q => q.kl === k), n = g.reduce((a, q) => a + q.l.length, 0), K = STAU.KL[k]; if (!n) return '';
    const v = STAU.wovon(g.flatMap(q => q.l)).ein; return `${n} ${k !== 'meldung' && v ? v + ' ' : ''}${K[n === 1 ? 0 : 1]}: ${name(g[0])}${g.length > 1 ? ` und ${g.length === 2 ? 'eine andere Ursache' : g.length - 1 + ' andere Ursachen'}` : ''}`;
  }
  /* Nichts wartet: ein Satz, mit dem häufigsten Stand der Sachen */
  function gut(h, i) {
    const r = HAUS[h].r[i], n = r[3].length, m = new Map(); r[3].forEach(d => { const o = OBJ[d], t = (o.k || '').replace(/^(Mo|Di|Mi|Do|Fr|Sa|So) · /, '') || o.g || ''; if (t && t.length < 46) m.set(t, (m.get(t) || 0) + 1); }); const [t, k] = [...m].sort((a, b) => b[1] - a[1])[0] || ['', 0];
    return `Hier ${n === 1 ? 'liegt 1 Sache. Sie wartet auf nichts' : `liegen ${STAU.tsd(n)} Sachen. Keine steht still, keine wartet`}.${k > 1 && k >= n / 4 ? ` Bei ${k === n ? 'allen' : STAU.tsd(k)} steht: ${t.replace(/\.$/, '')}.` : ''}`;
  }
  /* Gehören alle Sachen einer Zeile zu EINEM Fall mit seiner Lage, sagt die App selbst, was folgt (mit Stunden) ; sonst der Satz der Ursache. Woher: die Quelle des Falls oder der Karte */
  const lageF = q => { const f = new Set(q.l.map(d => SIEBEN.fall(d))), e = f.size === 1 && [...f][0]; return e && e.lage ? e.lage : null; }, folge = q => { const l = lageF(q); return (l && l.folge) || FOLGE[q.u] || ''; }, quelle = q => { const l = lageF(q); let t = l && l.quelle; if (!t) try { t = (DK.von(q.l[0]) || {}).q; } catch (e) { t = ''; } return t ? '. Aus: ' + t : ''; };
  /** Für die Zeichnung: Wartet hier etwas? { n, k: x|w, t: „6 stehen still“ } ; ein leerer Raum sagt „leer“ oder „nicht gelesen“, ein ruhiger sagt nichts */
  function licht(h, i) { const r = HAUS[h].r[i], l = von(h, i).filter(q => q.kl === 'steht' || q.kl === 'wartet'), k = l.length && l[0].kl, n = l.filter(q => q.kl === k).reduce((a, q) => a + q.l.length, 0); return n ? { n, k: k === 'steht' ? 'x' : 'w', t: `${STAU.tsd(n)} ${STAU.KL[k][n === 1 ? 0 : 1]}` } : { n: 0, t: r[3].length ? '' : RLEER(r) }; }
  /** Wer ist für ein Haus verantwortlich? Die Namen der App ; ohne Namen das Profil, das es führt (COORD2, 23.12.2026) */
  const PROFILE = { baustelle: 'Einsatzleitung', sakra: 'Einsatzleitung', finanzen: 'Geschäftsführung', zwilling: 'Administrator' }, traeger = h => { const t = (HAUS[h] || {}).tr || []; return t.length ? t : PROFILE[h] ? [PROFILE[h]] : /^(ma|bs)\./.test(h) || !HAUS[h] ? [] : [HAUS[h].n]; };
  /** Ein leerer Raum: warum, und wer hier einträgt */
  const leer = (h, i) => { const q = HAUS[h].r[i], w = STAU.gross(String((BALD ? 'Dieser Raum wird gerade gelesen' : q[7]) || (q[9] === 1 ? 'Dieser Raum ist nicht gelesen. Was hier liegt, ist nicht bekannt' : 'Gerade liegt hier nichts')).replace(/^Gelesen: /, '')).replace(/([^.!?])$/, '$1.'), t = traeger(h); return `${w} ${t.length ? `<small>Hier ${t.length === 1 ? 'trägt' : 'tragen'} ein: ${t.join(', ')}.</small>` : ''}`; };
  /** der Satz über der großen Zeichnung */
  const satz = (h, i) => { const l = von(h, i), t = kurz(h, i); return t ? `${t}. ${folge(l[0])} ${wer(l[0])}.`.replace(/ {2}/g, ' ') : HAUS[h].r[i][3].length ? gut(h, i) : ''; };
  function block(h, i) {
    const r = HAUS[h].r[i], alle = von(h, i), l = alle.filter(q => q.kl !== 'hinweis' || q.u === 'stunden'), an = id(h, i); if (!r[3].length) return '';
    if (!l.length) return `<p class="rlgut">${gut(h, i)}</p>`;
    const MAX = 4, zeig = l.length > MAX + 1 && S.rum !== h + '|' + i ? l.slice(0, MAX) : l, rest = l.length - zeig.length, z = zuerst(l[0]), o = OBJ[z.d], k = r[3].indexOf(z.d), n = l.reduce((a, q) => a + q.l.length, 0), ruhig = STAU.einmal(r[3]).length - n, wo = [o.n, o.a === 'schicht' ? o.f ? (o.k || '').split(' · ')[0] + ', ' + o.f : (o.u || '').split(', ').slice(0, 2).join(', ') : o.f && /\d\d\.\d\d/.test(o.f) ? o.f.replace(/^Frist: /, '') : ''].filter(Boolean).join(' · ');
    return `<div class="rlage" data-raumlage="${n}">${zeig.map(q => { const s = std0(q.l), K = STAU.KL[q.kl]; return `<button class="rlz${an === q.id ? ' an' : ''}" data-do="raumU:${q.id}" aria-pressed="${an === q.id}" style="--t:${K[2]}"><b>${STAU.tsd(q.l.length)}</b><span><strong>${name(q)}${l.some(x => x !== q && x.u === q.u) ? ` <em>${K[q.l.length === 1 ? 0 : 1]}</em>` : ''}</strong><small>${folge(q) || (grund(q) ? 'Was daraus folgt, ist nicht eingetragen.' : 'Der Grund steht an jeder Zeile.')}${s ? ` ${q.l.length === 1 ? 'Daran hängen' : 'Zusammen hängen daran'} ${q.l.some(d => OBJ[d].a === 'schicht' && OBJ[d].s == null) ? 'mindestens ' : ''}${std(s)}` : ''}</small><small>${STAU.gross(wann(q)).replace(/\.$/, '')}. ${wer(q)}${quelle(q)}</small></span></button>`; }).join('')}${rest ? `<button class="rlz rlmehr" data-do="raumMehr"><b></b><span>${rest === 1 ? '1 weitere Ursache' : rest + ' weitere Ursachen'} zeigen</span></button>` : ''}`
      + `<button class="rltu" data-ding="${i}:${k}"><span><strong>${z.tu || 'Ansehen, was fehlt'}</strong><small>Zuerst: ${wo}</small></span>${ico('next')}</button>${ruhig > 0 ? `<p class="rlgut">${ruhig === 1 ? '1 weitere Sache wartet' : STAU.tsd(ruhig) + ' weitere Sachen warten'} auf nichts.</p>` : ''}</div>`
      + (an ? `<p class="rlnur"><span>Du siehst nur: ${name(alle.find(q => q.id === an) || { u: an.split('.')[1], l: [] })}</span><button data-do="raumU:${an}">Alle zeigen</button></p>` : '');
  }
  ACT.raumU = (n, v) => { const k = S.haus + '|' + S.raum + '|' + v; S.ru = S.ru === k ? '' : k; S.seite = 0; S.ding = ''; S.karte = -1; malen({ innen: false }); const b = document.querySelector('.rlage [data-do="raumU:' + v + '"]'); if (b) b.focus({ preventScroll: true }); };
  ACT.raumMehr = () => { S.rum = S.haus + '|' + S.raum; tafelR(); };
  /* Einen Raum gewählt: Seine Lage rückt in der Tafel nach oben. Am Telefon bleibt die Zeichnung stehen, dort sagt es die Zeile über den Räumen */
  const zeig = () => { const s = $('seite'), a = s.querySelector('.raumz.an'); if (loesOben.matches && s.querySelector('.loes-haus')) { s.scrollTop = 0; return; }   /* am Telefon steht der Knopf dieses Raums oben */ if (!a || s.scrollHeight <= s.clientHeight + 4 || !/auto|scroll/.test(getComputedStyle(s).overflowY)) return; s.scrollTo({ top: Math.max(0, s.scrollTop + a.getBoundingClientRect().top - s.getBoundingClientRect().top - 12) }); };
  return { traeger, licht, leer, von, block, zeig, satz, kurz, plaetze, FOLGE };
})();
window.RAUML = RAUML;   // für die Probe (abnahme/test-28)
