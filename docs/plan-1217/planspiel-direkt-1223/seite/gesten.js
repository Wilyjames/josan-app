/* ---------- Handgriffe: der Bildschirm der App, schon am Ding ----------
   Daten: ZUSATZ.gesten (Bauer `gesten`, app: src/modules/planspielFassung/direkt/gesten/form.js). Fehlt der Block, bleibt die Seite, wie sie ist.
     k = {p: [Pfad, Name], [Ding]: [Kasten, Tag, heute?]} (der Kontrollbogen einer Schicht) ·
     z = [[Pfad, Name, am Ding? 1/0, [Montag, Kasten, Tag]? | 0, 1?]] (der fünfte Wert: Dieses Profil hat das Fenster nicht im Menü, also kein Knopf) · o[Ding] = Nummern in z je Handgriff · w[Ding] = [Grund, Nummer in z]
   Die Seite öffnet nichts selbst: Sie nennt der App den Ort (postMessage, gleiche Adresse), die App prüft das Recht und öffnet. Gegenstück: direkt/gesten/anschluss.js.
   Vorher merkt sie sich, wo du stehst (nur in diesem Tab): Beim Zurück steht die Stadt wieder im selben Haus, im selben Raum, beim selben Ding. */
const GESTEN = (() => {
  const ORT = 'josan-planspiel-ort', FRIST = 45 * 60000, Z = () => (typeof ZUSATZ !== 'undefined' && ZUSATZ && ZUSATZ.gesten) || null;
  const imRahmen = () => parent !== window, netz = () => /^https?:$/.test(location.protocol), buehne = () => { try { return parent.performance.timeOrigin; } catch (e) { return 0; } };
  let NR = 0, WART = 0;
  /* ---------- wo du stehst ---------- */
  const name = d => (OBJ[d] ? OBJ[d].a + '|' + OBJ[d].n + '|' + OBJ[d].u : ''), offen = () => { const [r, k] = (S.ding || '').split(':').map(Number), q = S.haus && HAUS[S.haus] && HAUS[S.haus].r[r]; return q && q[3][k] != null ? q[3][k] : S.karte >= 0 ? S.karte : -1; };
  const hausName = h => (HAUS[h] || {}).n || '';
  function merken() { try { const v = window.PSDIREKT ? PSDIREKT.sicht() : null; if (v) v.rahmen = [];   /* Wer zurückkommt, sieht die Stadt, nicht das offene Menü */
    sessionStorage.setItem(ORT, JSON.stringify({ am: Date.now(), b: buehne(), v, h: S.haus, hn: hausName(S.haus), r: S.raum, d: name(offen()), nah: S.nah, m: S.modus, f: S.fall, y: $('seite').scrollTop })); } catch (e) { /* ohne Speicher öffnet sich das Fenster trotzdem */ } }
  const vergessen = () => { try { sessionStorage.removeItem(ORT); } catch (e) { /* nichts gemerkt */ } };
  function zurueck() {
    let q = null; try { q = JSON.parse(sessionStorage.getItem(ORT) || 'null'); } catch (e) { q = null; }
    if (!q || (imRahmen() && q.b === buehne())) return false;   /* dieselbe Bühne: Hier war noch niemand weg, nur neue Daten kamen */
    vergessen(); if (Date.now() - q.am > FRIST) return false;
    if (q.v && window.PSDIREKT) { PSDIREKT.zeig(q.v); return true; }
    if (q.f && FALLE(q.f) && faelle().includes(FALLE(q.f))) fallSetzen(q.f, null, false); S.modus = q.m || 0; kopf();
    const h = HAUS[q.h] && hausName(q.h) === q.hn ? q.h : Object.keys(HAUS).find(k => hausName(k) === q.hn); if (!q.h || !h) { malen({ alles: true }); return true; }
    oeffnen(h, Math.min(q.r || 0, HAUS[h].r.length - 1)); const l = HAUS[h].r[S.raum][3], k = q.d ? l.findIndex(d => name(d) === q.d) : -1; if (k >= 0) { S.ding = S.raum + ':' + k; S.seite = Math.floor(k / 60); } else if (q.d) { const d = OBJ.findIndex((o, i) => name(i) === q.d); if (d >= 0) S.karte = d; } S.nah = q.nah || 0; malen({ alles: true }); $('seite').scrollTop = q.y || 0; return true;
  }
  /* ---------- öffnen ---------- */
  const GRUND = { nicht_offen: 'Dieses Fenster ist für dein Profil nicht offen.', schon_da: 'Das entscheidest du in „Mein Überblick“. Schließe dafür das Planspiel.' };
  const offenZ = i => { const q = Z() && Z().z[i]; return !!q && !q[4]; };
  const auf = i => hin(Z() && Z().z[i]);
  let DANACH = null; const sagt = (ok, grund) => !!(DANACH && DANACH(ok, grund));   /* wer die Antwort selbst sagt (leiste.js), gibt danach(ok, grund) mit und 1 zurück ; grund „still“: keine Antwort, „datei“: ohne die App geöffnet */
  function hin(q, danach = null) {   /* q = [Pfad, Name, am Ding?, Stelle?, …, Ort der bisherigen Stadt] ; auch für Orte, die nicht in z stehen (antwort-app.js) */
    DANACH = danach; if (!q) return toast('Zu diesem Handgriff ist kein Fenster hinterlegt.'); if (q[4]) return toast(GRUND.nicht_offen); if (!netz()) return sagt(false, 'datei') || toast(`In der App öffnet sich hier: ${q[1]}. Diese Datei ist ohne die App geöffnet.`);
    merken(); if (!imRahmen()) { location.href = '/?ort=' + encodeURIComponent(q[0]); return; }
    const nr = ++NR; clearTimeout(WART); WART = setTimeout(() => { WART = setTimeout(() => { if (nr === NR) { vergessen(); if (!sagt(false, 'still')) toast('Die App hat nicht geantwortet. Es ist nichts passiert.'); } }, 200); }, 3800);   /* zusammen 4 Sekunden, zweimal: Hat die App so lange gerechnet, liegt ihre Antwort schon da und kommt zuerst */
    parent.postMessage({ art: 'geste-oeffnen', nr, pfad: q[0], ...(q[3] ? { ln: q[3] } : {}), ...(q[5] ? { qm: q[5] } : {}), ...(q[6] ? { lohn: q[6] } : {}), ...(q[7] ? { bisher: q[7] } : {}) }, location.origin);
  }
  addEventListener('message', e => { const d = e.data; if (!imRahmen() || e.source !== parent || e.origin !== location.origin || !d || d.art !== 'geste-antwort' || d.nr !== NR) return; clearTimeout(WART); if (!d.ok) vergessen(); if (!sagt(!!d.ok, d.grund) && !d.ok) toast(GRUND[d.grund] || 'Das Fenster ließ sich nicht öffnen. Es ist nichts passiert.'); });
  /* ---------- auf der Karte eines Dings ---------- */
  const knopf = (ruf, t, i, c) => { const q = Z().z[i]; if (typeof ANTWAPP !== 'undefined' && ANTWAPP.entscheidet(t)) return `<button data-do="antwAuf" style="--t:${C.mint}">${ico('hand')}<b class="gtext">Ja oder Nein sagen<small>gleich hier, die App fragt nach</small></b></button>`; return `<button data-do="${ruf}" style="--t:${c}" title="Öffnet in der App: ${q[1]}">${ico('hand')}<b class="gtext">${t}<small>${q[1]}</small></b></button>`; };
  /* Karten, die erst die Seite baut: Eine Person, die mehrmals in einem Raum lag, ist eine Karte. Ihre Handgriffe kommen von ihren Quellen. */
  const quellen = d => { const o = OBJ[d], n = DATEN.o.length, l = []; if (d < n || !/^(mensch|helm)$/.test(o.a)) return l; for (let i = 0; i < n; i++) if (OBJ[i].n === o.n && /^(mensch|helm)$/.test(OBJ[i].a)) l.push(i); return l; };
  function ziele(d) {
    const z = Z(), o = OBJ[d]; if (z.o[d]) return z.o[d]; if (!o || !o.h.length) return null; const q = quellen(d);
    return o.h.map(t => { const l = [...new Set(q.map(i => (z.o[i] ? z.o[i][OBJ[i].h.indexOf(t)] : null)).filter(x => x != null))]; if (l.length === 1) return l[0]; return z.n[t] != null ? z.n[t] : l.length ? l[0] : null; });
  }
  const grund = d => { const z = Z(); if (z.w[d]) return z.w[d]; const q = quellen(d).find(i => z.w[i] && OBJ[i].u === OBJ[d].u) ?? quellen(d).find(i => z.w[i]); return q == null ? null : z.w[q]; };
  function eigen(d) {
    const o = OBJ[d], h = (WOLIEGT.get(d) || [''])[0];
    if (h === 'lohn' || /Lohn bleibt geschlossen/.test(o.g || '')) return 'Der Lohn bleibt geschlossen. Hier wird nichts bedient.';
    if (o.si != null) return 'Eine Art von Meldung. Erledigt wird sie bei dem Fall, der sie auslöst.';
    if (o.prc) return 'Ein Profil. Oben kannst du die Stadt mit seinen Augen ansehen.';
    if (STAU.istFrist(o)) return 'Eine Frist. Erledigt wird die Sache bei dem, der dran ist.';
    if (o.a === 'uhr') return 'Ein Ablauf. Hier siehst du seine Schritte; erledigt wird jeder Schritt bei dem, der dran ist.';
    if (o.a === 'werkzeug') return 'Dieses Teil ist noch nicht gebaut. Deshalb gibt es noch keinen Handgriff.';
    if (o.z === 's') return 'Hier ist gerade nichts zu tun.';
    return 'Nur zum Ansehen: Diese Karte gehört zum Planspiel und hat kein eigenes Fenster in der App.';
  }
  function karte(d) {
    const o = OBJ[d], z = Z(), l = ziele(d), w = grund(d);
    if (o.h.length && l) { const da = l.filter(i => i != null && offenZ(i)), zu = o.h.filter((t, i) => l[i] != null && !offenZ(l[i])), wo = [...new Set(l.filter(i => i != null && !offenZ(i)).map(i => z.z[i][1]))], suche = da.some(i => !z.z[i][2]); return `<h4>Handgriffe</h4>${da.length ? `<div class="dinge ohne">${o.h.map((t, i) => (l[i] == null || !offenZ(l[i]) ? '' : knopf(`geste:${d}:${i}`, t, l[i], C.mint))).join('')}</div>` : ''}${zu.length ? `<p class="kleinp">${da.length ? 'Nicht bei dir' : 'Das macht ein anderes Profil'}: ${zu.join(', ')} (${wo.map(w => '„' + w + '“').join(', ')}).</p>` : ''}${suche ? `<p class="kleinp">Steht das Fenster nicht schon richtig, suchst du dort: ${o.n}.</p>` : ''}`; }
    if (o.app) return o.app[4] ? '<h4>Handgriffe</h4><p class="kleinp">Dieser Bildschirm ist für dein Profil nicht offen: ' + o.app[1] + '.</p>' : `<h4>Handgriffe</h4><div class="dinge ohne"><button data-do="gteil:${d}" style="--t:${C.mint}">${ico('hand')}<b class="gtext">In der App öffnen<small>${o.app[1]}</small></b></button></div>`;   /* ein Teil, das seit dem Entwurf läuft (echt.js, Werkstatt) */
    if (o.h.length) return null;
    const g = w ? w[0] : eigen(d);
    return `<h4>Handgriffe</h4><p class="kleinp">${g}</p>${w && offenZ(w[1]) ? `<div class="dinge ohne">${knopf('gschau:' + d, 'In der App ansehen', w[1], C.soft)}</div>` : ''}`;
  }
  /* Der Kontrollbogen auf der Karte einer Schicht (24.12.2026): für jedes Profil, das ihn vorbereiten darf (QM, Projektmanager, Einsatzleitung). Die App schickt in z.k nur Schichten ab heute, und nur mit dem Recht ;
     die Marke sagt, dass sie das Ziel „kontrolle“ kennt (anschluss.js). Der Bogen, das Recht und das Schreiben bleiben im Bildschirm der App. */
  const bogenZ = d => { const k = (Z() || {}).k; let an = false; try { an = netz() && sessionStorage.getItem('josan-planspiel-qm-an') === '1'; } catch (e) { an = false; } return an && k && k.p && Array.isArray(k[d]) ? k[d] : null; };
  const bogen = d => { const q = bogenZ(d); return q ? `<div class="dinge ohne bogenk"><button data-do="gbogen:${d}" style="--t:${C.mint}" title="Öffnet in der App den Kontrollbogen dieser Schicht">${ico('shield')}<b class="gtext">${q[2] ? 'Kontrolle jetzt machen' : 'Kontrolle vorbereiten'}<small>Kontrollbogen dieser Schicht</small></b></button></div>` : ''; };
  const bogenAuf = d => { const q = bogenZ(d), p = q && Z().k.p; return q && hin([p[0], p[1], 1, 0, 0, { tun: 'kontrolle', kasten: q[0], tag: q[1], jetzt: !!q[2] }]); };
  return { da: () => !!Z(), karte, bogen, bogenAuf, auf, hin, zurueck, offen: offenZ, ziel: (d, i) => { const l = Z() && ziele(d); return l && offenZ(l[i]) ? l[i] : null; }, zu: (d, i) => { const l = Z() && ziele(d); return !!l && l[i] != null && !offenZ(l[i]); }, grund: d => (Z() ? grund(d) : null) };
})();
{ const alt = karteDing; karteDing = (d, wo) => { const h = alt(d, wo); if (!GESTEN.da() || !OBJ[d]) return h; const k = GESTEN.karte(d), b = GESTEN.bogen(d); if (k == null) return h + b; const i = h.lastIndexOf('<h4>Handgriffe</h4>'); return (i < 0 ? h : h.slice(0, i)) + k + b; }; }
BEW.push(() => {
  ACT.lageGriff = () => LAGE.oeffnen(F());   /* der Handgriff, den der Fall selbst nennt (lage.js) */
  ACT.geste = (n, v, w, s) => { const i = GESTEN.ziel(n, +w); if (i != null) return GESTEN.auf(i); if (GESTEN.zu(n, +w)) return toast('Dieses Fenster ist für dein Profil nicht offen.'); const f = ACT.geste; delete ACT.geste; try { return act(s); } finally { ACT.geste = f; } };
  ACT.gteil = n => { const o = OBJ[n]; if (o && o.app) GESTEN.hin(o.app); };
  ACT.gbogen = n => GESTEN.bogenAuf(n);
  ACT.gschau = n => { const q = GESTEN.grund(n); if (q) GESTEN.auf(q[1]); };
  const warte = () => (window.FERTIG ? GESTEN.zurueck() || VONAPP.nimm() /* von einem Bildschirm der App hierher (von-der-app.js) */ : setTimeout(warte, 60)); setTimeout(warte, 80);
});
window.GESTEN = GESTEN;
