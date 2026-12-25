/* ---------- Betriebswerte: womit die App rechnet und erinnert ----------
   Quelle (ZUSATZ.betr, gebaut von kern/betrieb-bauen.py, nur gelesen, Kopie der echten Zeilen): Regeln der Unterkunft, Kraftstoff,
   Arbeitszeit und Pausen, Bestätigung und Erinnerung, Geld, Bewertung, Rechte. Sie stehen NICHT im Katalog des Zwillings (einstell.js).
   Jeder Wert steht neben dem Standard der App. Standard zuerst: Die Probe rechnet mit dem Standard, damit alles läuft. Wo in der App
   ein anderer Wert steht, steht er daneben, mit seiner Folge, und du kannst die Probe auf den Wert der App umstellen.
   Lohn wird ohne Wert gezeigt. Geschrieben wird nichts. */
const BETR = (() => {
  const Z = (typeof ZUSATZ !== 'undefined' && ZUSATZ && ZUSATZ.betr) || null;
  if (!Z) return { da: false, n: 0, zahlen: () => null, tab: () => teil('<h3>Betriebswerte</h3><p>nicht gelesen</p>'), kurz: () => '', haus: () => '', jeHaus: () => 0, wert: () => null, mitApp: () => false, leer() {}, bettSatz: () => '', bett: () => ({ km: 400, min: 180 }) };
  const W = Z.w, G = Z.gr, ZU = Z.zust, n0 = v => Number(v || 0).toLocaleString('de-DE'), esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const st = { offen: '' }, P = { app: 0 };   /* Probe: 0 = mit dem Standard der App rechnen · 1 = mit den Werten, die in der App stehen */
  const KERN = new Map(W.filter(w => w[8]).map(w => [w[8].k, w[8]]));
  const darf = () => RECHTP.tief();
  const FARBE = ['mint', 'blau', 'rot', 'gelb', 'gelb', 'soft', 'lila'], MK = ['Standard', 'eigener Wert', 'kein Wert', 'auffällig', 'zwei Werte', 'Lohn', 'Annahme'];
  const anders = [...KERN.values()].filter(q => q.app != null && q.std != null && q.app !== q.std);   /* Werte, bei denen App und Standard verschieden sind */
  /* der Wert, mit dem die Motoren rechnen */
  const wert = k => { const q = KERN.get(k); if (!q) return null; return P.app && q.app != null ? q.app : q.std; };
  const bett = () => ({ km: wert('bettKm'), min: wert('bettMin') });
  const bq = k => KERN.get(k) || {}, bT = (km, min) => `${n0(km)} km oder ${n0(min)} Minuten`;
  const bettApp = () => bT(bq('bettKm').app, bq('bettMin').app), bettStd = () => bT(bq('bettKm').std, bq('bettMin').std);
  const gleichBett = () => bq('bettKm').app === bq('bettKm').std && bq('bettMin').app === bq('bettMin').std;
  /* ein Satz für die Tafel „Geld“: welche Regel gilt gerade, und was in der App steht */
  const bettSatz = () => (gleichBett() ? `Ein Bett wird geprüft ab ${bettStd()} einfache Fahrt.`
    : P.app ? `Gerechnet mit den Werten der App: Ein Bett wird geprüft ab ${bettApp()} einfache Fahrt. So wird nie ein Bett geprüft. Der Standard der App ist ${bettStd()}.`
      : `Ein Bett wird geprüft ab ${bettStd()} einfache Fahrt: der Standard der App. In der App steht zurzeit ${bettApp()}. Damit würde nie ein Bett geprüft.`);
  const zahlen = () => ({ n: W.length, je: Z.je.slice(), gleich: Z.je[0], eigen: Z.je[1], fehlt: Z.je[2], auff: Z.je[3], doppelt: Z.je[4], lohn: Z.je[5], annahme: Z.je[6], rechte: Z.rechteN, technik: Z.technik });

  /* ----- Bausteine (gleiche Form wie die Zeilen in einstell.js) ----- */
  const balken = (t, v, max, farbe) => `<div class="balken hoch ebal" style="--p:${Math.max(v ? 2 : 0, Math.round(v / (max || 1) * 100))}%;--t:${C[farbe] || farbe}"><span>${t}</span><i></i><span>${n0(v)}</span></div>`;
  const neben = w => (w[5] === 1 || w[5] === 3 || w[5] === 4) && w[4] ? ` · Standard der App: ${esc(w[4])}` : '';
  /* Die Folge der Entfernungsregel rechnet die Seite aus den Entfernungen des Rechenkerns: Der Leser der Betriebswerte kennt die Baustellen nicht, weil das Adressbuch der App leer ist. */
  const kmT = v => v.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  function folge(w) {
    if (w[6] || w[0] !== 'uk.kandidatAbKm' || w[5] !== 3) return w[6] || '';
    const l = ((ZUSATZ.kern || {}).km || []).map(q => q[2]), q = w[8]; if (!l.length || !q || q.app == null || q.std == null) return '';
    const ab = g => l.filter(x => x >= g).length, n = ab(q.app), s = ab(q.std);
    return `Die weiteste bekannte Fahrt ist ${kmT(Math.max(...l))} km (${l.length === 1 ? '1 bekannte Entfernung' : l.length + ' bekannte Entfernungen'}). Ab ${n0(q.app)} km wird über die Entfernung ${n ? n + ' Mal jemand' : 'niemand'} Kandidat. Mit dem Standard (${n0(q.std)} km) ${s === 1 ? 'wäre es 1 Fahrt' : `wären es ${s} Fahrten`}.`;
  }
  function detail(w, i) {
    const q = w[8], versch = q && q.app != null && q.std != null && q.app !== q.std, h = G[w[1]][2];
    return `<div class="ezd"><dl class="edl"><dt>In der App</dt><dd><b>${esc(w[3])}</b>${w[7] ? ' · seit ' + w[7] : ''}</dd>`
      + `<dt>Standard der App</dt><dd>${w[5] === 5 ? 'Lohn stellst du im Lohnbereich ein, nicht hier.' : w[4] ? esc(w[4]) : 'Dafür hat die App keinen Standard.'}</dd>`
      + (folge(w) ? `<dt>Folge</dt><dd>${esc(folge(w))}</dd>` : '')
      + (versch ? `<dt>Die Probe rechnet mit</dt><dd><b style="color:${C[P.app ? 'gelb' : 'mint']}">${P.app ? 'dem Wert der App' : 'dem Standard der App'}</b></dd>` : '')
      + `</dl>${w[5] === 3 ? `<p class="kleinp">Einen eigenen Wert setzt die Geschäftsführung in der App, im Bereich ${esc(typeof HAUS !== 'undefined' && HAUS[h] ? HAUS[h].n : 'Unterkunft')}. Im Planspiel wird nichts gespeichert.</p>` : ''}`
      + (typeof HAUS !== 'undefined' && HAUS[h] ? `<button class="mini" data-do="haus:${h}">Zum Gebäude ${esc(HAUS[h].n)}${ico('next')}</button>` : '') + `</div>`;
  }
  let FORM = null; const zeile = (w, i) => { if (FORM) return FORM(w, i); const auf = st.offen === 'b' + i, f = FARBE[w[5]]; return `<div class="ez ${auf ? 'auf' : ''} ez-b${w[5]}" style="--t:${C[f]}"><button class="ezk" data-do="bAuf:${i}" aria-expanded="${auf}"><strong>${esc(w[2])}</strong><span class="emk" style="--t:${C[f]}">${MK[w[5]]}</span><span class="ew">${esc(w[3])}${neben(w)}</span></button>${auf ? detail(w, i) : ''}</div>`; };
  const von = f => W.map((w, i) => [w, i]).filter(([w]) => f(w)).map(([w, i]) => zeile(w, i)).join('');
  /* womit die Probe rechnet */
  const regel = () => (anders.length ? `<div class="vgl"><b>Womit die Probe rechnet</b><p>${P.app ? `Mit den Werten der App: Bett ab ${bettApp()}. So wird nie ein Bett geprüft.` : `Mit dem Standard der App: Bett ab ${bettStd()}. So läuft die Prüfung von allein.`}</p>${darf() ? `<label class="haken"><input type="checkbox" data-do-check="bApp" ${P.app ? 'checked' : ''}>Probe: mit den Werten rechnen, die in der App stehen</label>` : '<p class="kleinp">Umstellen kann die Geschäftsführung oder der Administrator.</p>'}</div>` : '');

  /* ----- der Reiter „Betriebswerte“ ----- */
  function tab() {
    const z = zahlen(), max = Math.max(...z.je, 1), auff = W.filter(w => w[5] === 3), dop = W.filter(w => w[5] === 4), fehlt = W.filter(w => w[5] === 2);
    let h = teil(`<h3>Betriebswerte · ${n0(z.n)}</h3><p>Damit rechnet und erinnert die App: Bett oder Fahrt, Tankgeld, Pausen, Fristen. Jeder Wert steht hier neben dem Standard der App.</p>`
      + ZU.map((t, i) => (z.je[i] ? balken(t, z.je[i], max, FARBE[i]) : '')).join('')
      + `<p class="kleinp">Standard zuerst: ${n0(z.gleich)} von ${n0(z.n)} Werten stehen auf dem Standard der App. ${n0(z.lohn)} gehören zum Lohn und werden nur dort eingestellt.</p>`, 'eng');
    if (auff.length) h += teil(`<h3>Auffällig: bitte prüfen · ${n0(auff.length)}</h3><p>Diese Werte liegen weit über dem Standard der App. So, wie sie stehen, prüft die App nie ein Bett und warnt fast nie vor hohem Tankgeld.</p>` + von(w => w[5] === 3) + regel(), 'eng');
    if (dop.length) h += teil(`<h3>Zwei Stellen, zwei Werte · ${n0(dop.length)}</h3>` + von(w => w[5] === 4), 'eng');
    if (fehlt.length) h += teil(`<h3>Ohne Wert · ${n0(fehlt.length)}</h3><p>Dafür gibt es keinen Standard: Nur der Betrieb kennt den Wert. Bis dahin sagt die Rechnung „fehlt“ und setzt nie 0 € ein.</p>` + von(w => w[5] === 2), 'eng');
    h += G.map((g, gi) => { const n = W.filter(w => w[1] === gi).length; return teil(`<h3>${esc(g[1])} · ${n0(n)}</h3>${g[3] ? `<p>${esc(g[3])}</p>` : ''}` + von(w => w[1] === gi), 'eng'); }).join('');
    h += teil(`<h3>Rechte · ${n0(z.rechte)} Zeilen</h3><p>Wer was sieht und schreibt, steht in diesen Listen der App. Sie gelten so, wie sie eingestellt sind.</p><div class="etab e2"><div class="eth"><span>Liste</span><span>Zeilen</span></div>${Z.rechte.map(r => `<div class="etr"><span>${esc(r[0])}</span><span>${n0(r[1])}</span></div>`).join('')}</div><p class="kleinp">${n0(z.technik)} weitere Werte schalten Funktionen der App ein oder aus. Sie ändern hier keine Regel.</p>`, 'eng');
    return h;
  }
  /* ----- kurz, für den Überblick ----- */
  function kurz() {
    const z = zahlen(), max = Math.max(...z.je, 1);
    return teil(`<h3>Betriebswerte · ${n0(z.n)}</h3><p>Dazu kommen <b>${n0(z.n)} Betriebswerte</b> der App: Damit rechnet und erinnert sie. ${n0(z.gleich)} stehen auf dem Standard.${z.auff ? ` <b style="color:${C.gelb}">${n0(z.auff)} sind auffällig</b>: Mit ihnen prüft die App nie ein Bett.` : ''}</p>`
      + ZU.map((t, i) => (z.je[i] ? balken(t, z.je[i], max, FARBE[i]) : '')).join('')
      + (anders.length ? `<p class="kleinp">${P.app ? `Die Probe rechnet gerade mit den Werten der App (Bett ab ${bettApp()}).` : `Die Probe rechnet mit dem Standard der App (Bett ab ${bettStd()}), damit alles läuft. In der App steht ${bettApp()}.`}</p>` : '')
      + `<div class="paar eng">${kn('eTab:6', 'Betriebswerte ansehen', 'next', 'neben')}</div>`, 'eng');
  }
  /* ----- je Gebäude ----- */
  const jeHaus = h => W.filter(w => G[w[1]][2] === h).length;
  const haus = h => { const n = jeHaus(h); return n ? teil(`<h3>Betriebswerte · ${n0(n)}</h3><p>Damit rechnet und erinnert die App in diesem Bereich.</p>` + von(w => G[w[1]][2] === h) + (W.some(w => G[w[1]][2] === h && w[5] === 3) ? regel() : ''), 'eng') : ''; };

  /* ----- Befehle ----- */
  ACT.bAuf = n => { st.offen = st.offen === 'b' + n ? '' : 'b' + n; tafelR(); };
  ACT.bApp = () => { if (!darf() || !anders.length) return; P.app = P.app ? 0 : 1; PROT.neu({ art: 'annahme', titel: P.app ? `Probe rechnet mit den Betriebswerten der App: Bett ab ${bettApp()}` : `Probe rechnet wieder mit dem Standard der App: Bett ab ${bettStd()}`, wer: 'du' }); AN.geaendert(); tafelR(); toast(P.app ? 'Die Probe rechnet jetzt mit den Werten der App. Nichts ist gespeichert.' : 'Die Probe rechnet wieder mit dem Standard der App.'); };
  const leer = () => { if (!P.app) return false; P.app = 0; AN.geaendert(); return true; };
  if (typeof LEGX !== 'undefined') LEGX.push(({ pk }) => `<h3 class="grp">Betriebswerte</h3><div class="lg">${pk(C.mint, 'Standard', 'Der Wert der App gilt von allein.')}${pk(C.blau, 'Eigener Wert', 'Der Betrieb hat ihn selbst gesetzt.')}${pk(C.gelb, 'Auffällig', 'Weit vom Standard: Die Prüfung läuft so nicht.')}${pk(C.rot, 'Kein Wert', 'Nur der Betrieb kennt ihn. Die Rechnung sagt „fehlt“.')}</div>`);
  return { da: true, detail, form: f => { FORM = f; }, Z, n: W.length, st, P, zahlen, tab, kurz, haus, jeHaus, wert, bett, bettSatz, mitApp: () => !!P.app, leer, anders };
})();
