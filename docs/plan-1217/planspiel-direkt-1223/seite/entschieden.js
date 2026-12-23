/* ---------- Echte Antworten und Entscheidungen (K10, direkt): was Menschen in der App wirklich geantwortet und gewählt haben, mit dem Grund. ----------
   ENT.nimm(D), D = ENTSCHIEDEN aus direkt/teile/entschieden.js der App. Der Grund einer Person ist nur ein Wort („Anfahrt“, „persönlicher Grund“), nie ihr Text.
   Eine echte Absage zählt sofort im Gedächtnis (gelernt.js#erf fragt ENT.absagen). Während einer Probe wird nur eingetragen; die Meldung wartet, bis sie zu Ende ist. */
const ENT = (() => {
  const NI = new Map(), DOPPELT = new Set(); MA.forEach((m, i) => { if (NI.has(m.n)) DOPPELT.add(m.n); else NI.set(m.n, i); });
  const E = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), L = v => (Array.isArray(v) ? v : []);
  const WORT = { absage: ['abgesagt', 'rot'], zusage: ['zugesagt', 'mint'], unsicher: ['unsicher', 'gelb'] }, AN_SCHICHT = ['anfahrt', 'unterkunft', 'doppelt', 'ruhe', 'schein', 'nacht'], KURZ = 6;
  let D = null, wartet = [], ich = S.profil;
  const zeit = iso => { const t = Date.parse(iso); return Number.isFinite(t) ? new Date(t).toLocaleString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' Uhr' : 'Zeit nicht gelesen'; };
  const tag = iso => (/^\d{4}-\d\d-\d\d$/.test(iso || '') ? new Date(iso + 'T12:00:00Z').toLocaleDateString('de-DE', { timeZone: 'UTC', weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' }).replace('.,', '') : 'Tag nicht gelesen');
  const idx = n => (n && !DOPPELT.has(n) && NI.has(n) ? NI.get(n) : -1), wer = a => a.person || 'Person nicht eindeutig', zl = (t, h) => (h ? `<div class="ged-z"><small>${t}</small><span>${h}</span></div>` : '');
  const grund = g => (!g ? '' : g.t ? E(g.t) : `geschützt (${E(g.zu)}). Der Wortlaut steht in der App.`), mk = (d, t, i) => `<button class="mini" data-do="${d}">${ico(i)}${t}</button>`;
  const wann = a => (a.n > 1 ? `${zahl(a.n, 'Schicht', 'Schichten')}, ${tag(a.tag)}${a.bis ? ' bis ' + tag(a.bis) : ''}` : tag(a.tag)) + (a.baustelle ? ' · ' + E(a.baustelle) : '');
  /* Was sagte dieselbe Person in dieser Probe? Nur zeigen, nichts ändern. */
  function gegenProbe(a) { const i = idx(a.person); if (i < 0 || a.art === 'unsicher') return ''; let l = []; try { l = GED.antworten().filter(e => GED.personen(e).includes(i)); } catch (x) { return ''; } if (!l.length) return ''; const p = l[l.length - 1].art === 'absage' ? 'absage' : 'zusage'; return p === a.art ? 'In deiner Probe war es genauso.' : `In deiner Probe hat die Person ${WORT[p][0]}. Es gilt die echte Antwort.`; }
  function antwort(a, hier) {
    const w = WORT[a.art], i = idx(a.person);
    return `<div class="wahl ged-e" data-ent="${E(a.id)}"><div class="split"><b>${E(wer(a))}</b>${chip(w[0], C[w[1]])}</div>` + zl('Schicht', wann(a)) + zl('Grund', a.art === 'absage' ? E(a.grund) : '') + zl('Davor', a.vorher ? `abgesagt${a.vorher.um ? ' am ' + zeit(a.vorher.um) : ''}. Grund: ${E(a.vorher.grund)}` : '')
      + zl('Geantwortet', zeit(a.um) + ' · ' + E(a.weg)) + zl('Vergleich', gegenProbe(a)) + (i >= 0 && hier !== true ? `<div class="ap-kz">${mk('ged:' + i, 'Erfahrung: ' + E(a.person), 'memo')}</div>` : '') + '</div>';
  }
  function wahl(w, hier) {
    const z = w.zurueck, i = idx(w.person);
    return `<div class="wahl ged-e" data-ent="${E(w.id)}"><div class="split"><b>${E(w.titel)}</b>${chip(z ? 'zurückgenommen' : E(w.stand), z ? C.gelb : /Nein|Einspruch|verworfen|nicht|nichts/.test(w.stand) ? C.rot : C.mint)}</div>` + zl('Für', [w.person, w.baustelle, w.tag && tag(w.tag)].filter(Boolean).map(E).join(' · ')) + zl('Grund', grund(w.grund) || 'kein Grund eingetragen') + zl('Schritte', E(w.schritte)) + zl('Offen', E(w.offen)) + zl('Wirkung', E(w.wirkung))
      + zl('Entschieden', zeit(w.um) + (w.von ? ' · ' + E(w.von) : '')) + (z ? zl('Zurück', (z.um ? zeit(z.um) : 'Zeit nicht gelesen') + (z.grund ? '. Grund: ' + grund(z.grund) : '')) : '') + (i >= 0 && hier !== true ? `<div class="ap-kz">${mk('ged:' + i, 'Erfahrung: ' + E(w.person), 'memo')}</div>` : '') + '</div>';
  }
  const offen = () => { const l = L(D && D.nichtGelesen); return l.length ? `<p class="kleinp" style="color:${C.gelb}">${l.map(q => `${E(q.was)}: ${E(q.weil)}.`).join('<br>')}</p>` : ''; };
  /* für „Gelernt“ › Entscheidungen */
  function tafel() {
    if (!D) return '';
    const A = D.antworten, j = D.jeArt, wichtig = [...L(A).filter(a => a.art !== 'zusage').map(a => ({ um: a.um, h: antwort(a) })), ...L(D.wahlen).map(w => ({ um: w.um, h: wahl(w) }))].sort((x, y) => (x.um < y.um ? 1 : -1)), zu = L(A).filter(a => a.art === 'zusage'), zeig = S.entAlle ? wichtig : wichtig.slice(0, KURZ);
    return teil(`<h3>Echte Antworten und Entscheidungen</h3><p>Aus der App, letzte ${D.tage} Tage. Gelesen am ${zeit(D.um)}.</p>`
      + (j ? `<div class="kz4 drei">${[['zusage', 'zugesagt'], ['absage', 'abgesagt'], ['unsicher', 'unsicher']].map(([k, t]) => `<div class="kz" style="--t:${j[k] ? C[WORT[k][1]] : C.soft}"><b>${j[k]}</b><small>${t}</small></div>`).join('')}</div>` : '') + offen()
      + zeig.map(q => q.h).join('') + (wichtig.length > KURZ ? `<div style="margin-top:8px">${kn('entAlle:' + (S.entAlle ? 0 : 1), S.entAlle ? 'Weniger zeigen' : `Alle ${wichtig.length} zeigen`, 'memo', 'neben')}</div>` : '')
      + (!wichtig.length && A && D.wahlen ? '<p>In dieser Zeit gab es keine Absage und keine Entscheidung.</p>' : '')
      + (zu.length ? '<h3 class="grp">Zuletzt zugesagt</h3>' + zu.slice(0, 3).map(antwort).join('') : '') + (D.weggelassen ? `<p class="kleinp">${zahl(D.weggelassen, 'ältere Zusage ist', 'ältere Zusagen sind')} hier nicht aufgelistet, aber gezählt.</p>` : ''), 'eng ged-ent ent-echt');
  }
  /* für „Gelernt“ › Antworten: Gründe in Worten */
  function gruende() {
    if (!D || !D.gruende) return ''; const g = D.gruende, mx = Math.max(1, ...g.map(q => q[2]));
    return teil(`<h3>Warum abgesagt wird</h3><p class="kleinp">Letzte 8 Wochen, ${zahl(D.absagen8, 'Absage', 'Absagen')}. Gezeigt ist nur die Art des Grundes, nie der Wortlaut. Gesundheit und Familie heißen immer „persönlicher Grund“.</p>` + (g.length ? g.map(q => `<div class="balken" style="--p:${Math.round(q[2] / mx * 100)}%;--t:${AN_SCHICHT.includes(q[0]) ? C.gelb : C.rot}"><span>${E(q[1])}</span><i></i><span>${q[2]}</span></div>`).join('') : '<p>Keine Absage.</p>'), 'eng');
  }
  const von = i => (D && MA[i] && !DOPPELT.has(MA[i].n) ? L(D.antworten).filter(a => a.person === MA[i].n) : []);
  /* für das Fenster „Erfahrung“ */
  const person = i => { const l = von(i), w = D && MA[i] && !DOPPELT.has(MA[i].n) ? L(D.wahlen).filter(q => q.person === MA[i].n) : []; return !D ? '' : `<h3 class="grp">Echt, letzte ${D.tage} Tage</h3>` + (!D.antworten ? '<p class="kleinp">Antworten auf Schichten: nicht gelesen.</p>' : l.length || w.length ? l.slice(0, 8).map(a => antwort(a, true)).join('') + w.slice(0, 4).map(q => wahl(q, true)).join('') : '<p class="kleinp">Keine Antwort in dieser Zeit.</p>'); };
  /* echte Absagen auf Schichten dieser Woche: { n, gruende, anSchicht } */
  const absagen = i => { const l = von(i).filter(a => a.art === 'absage' && a.objekt); return { n: l.length, gruende: [...new Set(l.map(a => a.grund))].filter(g => g && g !== 'kein Grund eingetragen'), anSchicht: l.length > 0 && l.every(a => AN_SCHICHT.includes(a.grundArt)) }; };

  const probe = () => S.modus === 2 || AN.zahl() > 0 || $('fenster').open, darf = () => ['gf', 'el', 'tl', 'ad'].includes(S.profil);
  const satz = q => (q.w ? `${E(q.w.titel)}${q.w.zurueck ? ': zurückgenommen' : `: ${E(q.w.stand)}`}` : `${E(wer(q.a))} hat ${q.a.art === 'unsicher' ? 'unsicher geantwortet' : WORT[q.a.art][0]}: ${wann(q.a)}${q.a.art === 'absage' ? `. Grund: ${E(q.a.grund)}` : ''}`);
  function melden() { const l = wartet; wartet = []; if (!l.length || !darf()) return; const q = l.find(x => x.a && x.a.art === 'absage') || l[0]; toast(satz(q) + '.' + (l.length > 1 ? ` Und ${l.length - 1} weitere.` : ''), ['mgelernt:1', 'Ansehen']); }
  const kenn = d => new Map([...L(d && d.antworten).map(a => [a.id, { a }]), ...L(d && d.wahlen).map(w => [w.id + (w.zurueck ? '|z' : ''), { w }])]);
  /* Eine ausgefallene Lesung ersetzt nichts durch „0“: Der neue Stand sagt selbst, was fehlt, und danach wird Altes nicht noch einmal gemeldet. */
  let kennt = null;
  function nimm(N) {
    if (!N || !N.um || (D && N.um <= D.um)) return 0;
    const k = kenn(N), neu = kennt ? [...k].filter(([id]) => !kennt.has(id)).map(q => q[1]) : [], erst = !kennt; kennt = new Set([...(kennt || []), ...k.keys()]); D = N;
    if (!erst && neu.length) { wartet.push(...neu); if (!probe()) melden(); }
    if (S.modus === 1 && S.verl === 2 && !$('fenster').open) malen({ innen: false }); return neu.length;
  }
  SIGX.push(() => { if (ich !== S.profil) { ich = S.profil; wartet = []; } else if (wartet.length && !probe()) setTimeout(() => { if (!probe()) melden(); }, 0); return ''; }); $('fenster').addEventListener('close', () => { if (wartet.length && !probe()) melden(); });
  ACT.entAlle = n => { S.entAlle = n; tafelR(); };
  return { nimm, tafel, gruende, person, absagen, da: () => !!D, daten: () => D };
})(); window.ENT = ENT;
if (ZUSATZ.entschieden) ENT.nimm(ZUSATZ.entschieden);
