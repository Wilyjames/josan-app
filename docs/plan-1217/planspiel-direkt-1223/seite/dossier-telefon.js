/* ---------- Das Dossier am Telefon (JUMEAU-3, 25.12.2026 ; Chef: „ok fait le concept“, DOSSIER-SMART-1225.md) ----------
   Schalter zwilling:dossier_1225: Die App schickt ZUSATZ.dossier1225 === true mit jeder Lesung. Ohne ihn, und über 760 Punkten, ändert diese Datei nichts.
   Ein einziges Blatt: Oben stehen Ort, Tag und Ansicht, solange ein Fall offen ist, auch beim Rollen, in jeder Höhe, in jedem Haus und in jedem Fenster darüber.
   Wily öffnet sich im selben Blatt. Schließen gibt das Dossier zurück, wie es war. Was die Stadt nicht weiß, führt nie von selbst aus dem Dossier hinaus ; wer in die App geht, findet es danach wieder.
   Das Dossier in der Hand liegt in EINEM Fach (app: src/lib/zwilling/dossierSpeicher1225.js) ; hier wird es nur gelesen, geschrieben wird es von dort und von dossier.js.
   Der Inhalt gehört dossier.js (LOTS-VILLE): .do-ort, .do-tag und .do-modus werden gelesen, wenn es sie gibt. Aussehen: stil-zzd-dossier-telefon.css. */
const DOST = (() => {
  const Z = typeof ZUSATZ !== 'undefined' && ZUSATZ ? ZUSATZ : {}, Q = matchMedia('(max-width:760px)'), an = () => Z.dossier1225 === true && Q.matches;
  if (Z.dossier1225 !== true) return { an: () => false };
  const R = $('rahmen'), s = $('seite'), rein = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  /* Offen ist das Dossier, sobald ein Fall geöffnet ist und niemand zum Überblick zurückging. Ein Haus oder die Simulation gehört dann noch dazu */
  const offen = () => an() && ((hatFall() && !!FALLE(S.fall) && !S.ueb) || !!$('dossier')) && !S.live && !S.tour && !S.folgen && !S.auto && !S.einst;
  /* ---------- Ort, Tag, Ansicht: aus den Schichten des Falls, sonst aus seinem Titel und seiner Frist ---------- */
  const WT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'], tagT = k => `${WT[new Date(k + 'T12:00:00Z').getUTCDay()]} ${k.slice(8)}.${k.slice(5, 7)}.`, tagAus = t => { const m = /(\d\d)\.(\d\d)\.(\d{4})/.exec(t || ''); return m ? `${m[3]}-${m[2]}-${m[1]}` : ''; };
  const wort = k => { const e = $('dossier') && $('dossier').querySelector('.do-' + k); return e ? e.textContent.trim() : ''; };
  /* { drole, id, d } aus dem Fach: Ort, Tage und Ansicht, wenn das Blatt es zeigt und kein Fall der Stadt dahinter steht */
  const hand = () => { try { const r = JSON.parse(sessionStorage.getItem('josan-dossier-1225') || 'null'); return r && r.d && Array.isArray(r.d.dinge) ? r.d : null; } catch (e) { return null; } };
  const vonBis = l => (l.length > 1 ? `${tagT(l[0])} bis ${tagT(l[l.length - 1])}` : l.length ? tagT(l[0]) : '');
  function was() {
    const D = $('dossier') && typeof DOSSIER !== 'undefined' ? DOSSIER.jetzt() || hand() : null, h = D && Array.isArray(D.dinge) ? D : null, f = (!$('dossier') && FALLE(S.fall)) || { f: { ob: [], bis: '' } },   /* im Dossier nie der Ort oder der Tag des Falls, der vorher offen war */
      l = (f.f.ob || []).map(d => OBJ[d]).filter(o => o && o.a === 'schicht'), orte = [...new Set(l.map(o => o.n))], ti = f.id ? String(KLAR.titel(f)).replace(/<[^>]+>/g, '') : '', vorn = /^([^:]{2,60}):\s/.exec(ti);
    const tage = [...new Set(h && h.dinge.some(x => x.tag) ? h.dinge.filter(x => x.gewaehlt !== false && x.tag).map(x => x.tag) : l.map(o => tagAus(o.u)).filter(Boolean))].sort(), kommt = tage.filter(t => t >= TAGH), T = kommt.length ? kommt : tage.slice(-1), bis = tagAus(f.f.bis);
    return {
      ort: wort('ort') || (h && (h.ort || (h.titel && !/^(Fall|Dossier)$/.test(h.titel) && h.titel) || (h.dinge.find(x => x.name) || {}).name)) || (vorn ? vorn[1] : orte.length === 1 ? orte[0] : orte.length ? `${orte.length} Orte` : ti),
      tag: wort('tag') || (T.length ? vonBis(T) : bis ? `bis ${tagT(bis)}` : tagT(TAGH)),
      wo: $('dossier') && !wort('ort') && !(h && h.ort) ? 'Hier' : '', modus: MODI[S.modus][0], farbe: MODI[S.modus][2], haus: S.haus && HAUS[S.haus] ? HAUS[S.haus].n : '',
    };
  }
  /* ---------- Die Zeile oben im Blatt ---------- */
  const B = document.createElement('div'); B.id = 'dosTel'; B.hidden = true; ($('ruheSuche') || $('griff')).insertAdjacentElement('afterend', B);
  const worte = w => `<b>${rein(w.ort)}</b><small><span>${rein(w.tag)}</span><i style="color:${w.farbe}">${w.modus}</i></small>`;
  /* Kommt das Dossier von einem Bildschirm, steht der Pfeil zurück vor dem Ort und „schließen“ ganz rechts: alles in einer Zeile (CSS-BUERO, 25.12.), der Name des Bildschirms wird vorgelesen */
  const da = d => $('dossier') && $('dossier').querySelector(`[data-do="${d}"]`), kreuz = () => (da('dosZu') ? `<button type="button" class="dtX" data-do="dosZu" aria-label="Fall schließen">${ico('close')}</button>` : ''), heim = () => { const z = da('dosZurueck'); return z ? `<button type="button" class="dtX dtB" data-do="dosZurueck" aria-label="${rein(z.textContent.trim())}">${ico('back')}</button>` : ''; };
  let war = ''; function zeile() {
    const auf = offen(); R.classList.toggle('dostel', auf); B.hidden = !auf; if (!auf) { war = ''; return; }
    const w = was(), weg = !!(w.haus || S.modus) && !$('dossier'), h = `${heim()}<button type="button" class="dtO" data-do="dosHin" aria-label="${rein(`${weg ? 'Zurück zum Dossier' : 'Dossier'}: ${w.ort}, ${w.tag}, ${w.modus}`)}">${weg ? ico('prev') : ''}<span>${worte(w)}</span></button><button type="button" class="dtW" data-do="dosWily">${ico('chat')}Wily</button>${kreuz()}`;
    if (h !== war) { war = h; B.innerHTML = h; }
  }
  { const alt = tafelR; tafelR = function (...x) { const o = alt(...x); zeile(); zurueck(); return o; }; }
  { const alt = kopf; kopf = function (...x) { const o = alt(...x); zeile(); return o; }; }
  Q.addEventListener('change', zeile);
  /* ---------- Der volle Knopf ist beim Öffnen zu sehen (CSS-BUERO): Liegt er unter dem Rand, steht er im Fuß des Blattes ; ist er selbst zu sehen, geht der Fuß weg ----------
     Es ist derselbe Knopf: Der Fuß drückt ihn und bringt die Stelle mit der Antwort ins Bild. */
  const FU = document.createElement('div'); FU.id = 'dosFuss'; FU.hidden = true; FU.innerHTML = '<button type="button" class="haupt" tabindex="-1" aria-hidden="true"></button>'; $('tafelR').insertAdjacentElement('afterend', FU);
  const voll = () => [...$('tafelR').querySelectorAll('.loes-ja:not([data-do="loesungJa"])')].find(e => e.getClientRects().length); let bald = 0;
  const fuss = () => { bald = 0; const e = offen() && voll(), r = e && e.getBoundingClientRect(), zu = !e || r.top < s.getBoundingClientRect().bottom - (r.height + 10), k = FU.firstChild; if (FU.hidden !== zu) FU.hidden = zu; if (zu) return; if (k.textContent !== e.textContent) k.textContent = e.textContent; k.toggleAttribute('aria-busy', e.hasAttribute('aria-busy')); };
  /* Nach dem Druck aus dem Fuß steht die Antwort ganz da, nicht halb unter der Zeile oben */
  let folgt = 0, gesehen = 0; const antwortZeigen = () => { if (Date.now() > folgt) return; const a = $('tafelR').querySelector('.loes.fertig'); if (!a) return; if (!gesehen) { gesehen = 1; folgt = Date.now() + 8000; setTimeout(antwortZeigen, 1200); setTimeout(antwortZeigen, 4000); }   /* der Nachweis kommt einen Moment später und schiebt */
    const o = a.getBoundingClientRect().top - B.getBoundingClientRect().bottom - 12, ue = a.getBoundingClientRect().bottom - s.getBoundingClientRect().bottom + 12; if (o < 0) s.scrollTop += o; else if (ue > 0) s.scrollTop += Math.min(ue, o); };
  const gleich = () => { if (!bald) bald = requestAnimationFrame(fuss); };
  FU.firstChild.addEventListener('click', ev => { ev.stopPropagation(); const e = voll(); if (!e || e.hasAttribute('aria-busy')) return; e.scrollIntoView({ block: 'center', behavior: 'auto' }); folgt = Date.now() + 30000; gesehen = 0; e.click(); });
  for (const e of ['pointerdown', 'wheel']) s.addEventListener(e, ev => { if (!FU.contains(ev.target)) folgt = 0; }, { passive: true });   /* wer selbst rollt, behält seine Stelle */
  s.addEventListener('scroll', gleich, { passive: true }); addEventListener('resize', gleich); new ResizeObserver(gleich).observe(s); new MutationObserver(() => { gleich(); requestAnimationFrame(antwortZeigen); }).observe($('tafelR'), { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-busy', 'hidden'] });
  /* Dieselbe Zeile in jedem Fenster. Es deckt das Blatt ganz zu: Es ist dasselbe Blatt mit anderem Inhalt, nie zwei übereinander */
  { const alt = fenster; fenster = function (...x) { const o = alt(...x); const F = $('fenster'); F.classList.toggle('dtF', offen()); if (offen()) { F.style.setProperty('--dtH', Math.round(innerHeight - s.getBoundingClientRect().top) + 'px'); const k = F.querySelector('.fkopf'); if (k && !k.querySelector('.dosf')) k.insertAdjacentHTML('beforeend', `<div class="dosf">${worte(was())}</div>`); } return o; }; }
  /* Ein Tipp auf den Ort: aus dem Haus oder der Simulation zurück zum Fall, mit allem, was gewählt war ; im Fall selbst nach oben */
  ACT.dosHin = () => { zuF(); if (!$('dossier') && (S.haus || S.modus)) { const id = S.fall; act('modus:0'); if (S.fall !== id && FALLE(id)) act('fallId:' + id); S.ueb = 0; } s.scrollTo({ top: 0, behavior: S.ruhig ? 'auto' : 'smooth' }); };
  /* ---------- Wily im selben Blatt ---------- */
  const hoert = STIMME.an ? STIMME.hoert : window.SpeechRecognition || window.webkitSpeechRecognition;   /* stimme.js: Das Feld hat dann sein eigenes Mikrofon, die Zeile „Sprechen“ bleibt im selben Blatt */
  const feld = () => `<div class="josan-feld"><input id="josanText" type="text" maxlength="300" placeholder="Frage oder Auftrag …" aria-label="Frage an Wily" autocomplete="off" enterkeyhint="send"><button data-do="josanFrage:eigen">${ico('chat')}Fragen</button></div><p id="josanSagt" role="status"></p>`;
  let FR = []; const amTisch = ACT.dosWily;   /* am Schreibtisch gehört die Geste dossier.js */
  ACT.dosWily = (...x) => {
    if (!an()) return amTisch && amTisch(...x);
    const w = was(), D = imDossier(), f = FALLE(S.fall), schicht = (D ? D.map(q => q.nr) : f ? f.f.ob || [] : []).some(d => OBJ[d] && OBJ[d].a === 'schicht'); FR = [w.wo ? 'Was fehlt hier noch?' : `Was fehlt für ${w.ort}?`, ...(schicht ? ['Wer kann einspringen?'] : []), 'Was brennt gerade?'];
    fenster('Wily', `<div class="dtWily"><div class="pl">${FR.map((t, i) => `<button data-do="dosFrage:${i}">${sym('chat', C.mint)}<span>${rein(t)}</span>${ico('next')}</button>`).join('')}</div>${feld()}<div class="pl">${hoert && typeof ACT.ruheMikro === 'function' ? `<button data-do="${STIMME.hoert ? 'wilyMikro' : 'ruheMikro'}">${sym('mikro', C.mint)}<span>Sprechen</span>${ico('next')}</button>` : ''}<button data-do="suche">${sym('search', C.mint)}<span>Ort, Person oder Fall suchen</span>${ico('next')}</button></div></div>`);
  };
  ACT.dosFrage = n => { if (FR[n]) JOSAN.schicken(FR[n]); };
  /* „Was fehlt für …?“ antwortet der Fall selbst: die Bedingungen, die in dieser Lesung nicht erfüllt sind */
  /* Im Dossier antwortet das Dossier: jede gewählte Sache und was an ihr offen ist, dazu die Machbarkeit, wie sie in der Tafel steht. Nie der Fall, der vorher in der Stadt offen war */
  const imDossier = () => { const D = $('dossier') && typeof DOSSIER !== 'undefined' && DOSSIER.jetzt(); return D && Array.isArray(D.dinge) ? D.dinge.filter(x => x.gewaehlt !== false).map(x => ({ x, nr: DOSSIER.nrVon(x.id) })) : null; };
  /* Was Smart oder Wily mitbringt, kennt die Stadt oft nicht als Ding (nr -1): Das Dossier zeigt es mit Namen und Grund, also zählt es hier genauso. Ist es gerade geregelt oder nachgelesen, zählt es nicht mehr */
  const geregelt = id => { const D = DOSSIER.jetzt() || {}; return (Array.isArray(D.beweis) ? D.beweis : []).some(b => b.ding === id && b.stand === 'geprueft') || LOESEN.raus().some(z => z.fertig && z.fertig.ok && !z.fertig.zurueckgenommen && z.ids.includes(id) && !(z.fertig.nicht || []).some(q => (Array.isArray(q) ? q[0] : q && q.id || q) === id)); };
  function fehltImDossier(w, da) {
    const l = [], gab = new Map(); for (const { x, nr } of da) { const u = nr >= 0 && OBJ[nr] && STAU.von(nr); const b = u ? [OBJ[nr].n + (x.tag ? `, ${tagT(x.tag)}` : ''), STAU.U[u.u][0]] : nr < 0 && x.name && !geregelt(x.id) ? [rein(x.name) + (x.tag && !String(x.name).includes(tagT(x.tag)) ? `, ${tagT(x.tag)}` : ''), x.grund ? rein(x.grund) : 'Steht im offenen Dossier'] : null; if (!b) continue; const k = b.join('|'), alt = nr < 0 && gab.get(k); if (alt) { alt[2]++; continue; } if (gab.has(k)) continue; b[2] = 1; gab.set(k, b); l.push(b); }   /* dieselbe Zeile steht einmal da */
    const fort = da.filter(q => q.nr < 0 && !q.x.name).length, m = $('dossier').querySelector('.do-mach'), mw = m && m.querySelector('b'), mt = m && m.querySelector('.kleinp'), n = l.reduce((a, b) => a + b[2], 0);   /* dieselbe Zahl wie im Dossier: zweimal dieselbe Zeile sind zwei Sachen */
    return { titel: n ? `${w.wo} ${n === 1 ? 'ist noch ein Punkt offen' : `sind noch ${n} Punkte offen`}.` : fort ? `Ob ${/^Hier$/.test(w.wo) ? 'hier' : w.wo.replace(/^Für/, 'für')} noch etwas offen ist, weiß die Stadt nicht.` : `${w.wo} steht in dieser Lesung nichts Offenes.`,
      html: `<div class="jol">${l.map(b => `<p><b>${b[0]}</b><small>${b[1]}${b[2] > 1 ? ` · ${b[2]}-mal` : ''}</small></p>`).join('')}${mw ? `<p><b>Machbarkeit: ${rein(mw.textContent)}</b>${mt ? `<small>${rein(mt.textContent)}</small>` : ''}</p>` : ''}</div>` + (fort ? `<p class="kleinp">${fort === 1 ? 'Eine Sache steht' : `${fort} Sachen stehen`} nicht bei den offenen Sachen der Stadt.</p>` : ''), quelle: 'das offene Dossier dieser Stadt' };
  }
  function fehltHier(n) {
    const da = imDossier(); if (!da && (!offen() || !FALLE(S.fall))) return null; const w = was(), f = FALLE(S.fall), rest = n.replace(/^was fehlt( mir| uns| noch| hier)*/, '').trim(), o = JOSANHIER.flach(w.ort);
    if (rest && !/^(fur |bei |in |an )?(diesen|diesem|den|dem|dieses|das)? ?(fall|dossier|ort|baustelle)?$/.test(rest) && !rest.includes(o)) return null;
    if (da) return fehltImDossier({ ...w, wo: w.wo || `Für ${w.ort}` }, da);
    const ti = String(KLAR.titel(f)).replace(/^[^:]{2,60}:\s*/, ''), eins = [[ti.charAt(0).toUpperCase() + ti.slice(1), KLAR.satz(f)]];   /* zuerst der Fall selbst, dann, was daran noch nicht steht */
    const l = [...eins, ...(f.f.bed || []).filter(b => /^[xwf]$/.test(b[2]))], ng = (f.f.bed || []).filter(b => /nicht gelesen/.test(b[1]));
    return { titel: `Für ${w.ort} ${l.length === 1 ? 'ist noch ein Punkt offen' : `sind noch ${l.length} Punkte offen`}.`,
      html: `<div class="jol">${l.map(b => `<p><b>${KLAR.fkt(b[0])}</b><small>${KLAR.fkt(b[1])}</small></p>`).join('')}</div>` + (ng.length ? `<p class="kleinp">Nicht gelesen: ${ng.map(b => KLAR.fkt(b[0])).join(', ')}.</p>` : ''), quelle: 'das offene Dossier dieser Stadt' };
  }
  JOSANHIER.dazu(/^was fehlt\b/, fehltHier);
  /* Weiß es die Stadt nicht, bleibt das Blatt offen und sagt es. In die App geht nur, wer dort weiterfragen will */
  const nichtHier = t => fenster('Wily', `<div class="dtWily"><p class="jofr">${rein(t)}</p><div class="sprich" role="status">${ico('chat')}<span>Das weiß ich aus der Stadt allein nicht. In der App kann ich mehr nachsehen.</span></div><div class="paar">${kn('dosApp', 'In der App fragen', 'chat')}${kn('dosWily', 'Andere Frage', 'prev', 'neben')}</div></div>`);
  let OFF = ''; { const n0 = JOSANHIER.nimm; JOSANHIER.nimm = (t, dazu, weiter) => { if (!offen()) return n0(t, dazu, weiter); OFF = String(t); if (!n0(t, dazu, () => nichtHier(t))) nichtHier(t); return true; }; }
  /* ---------- Hinaus in die App und zurück ---------- */
  const ORT = 'josan-dossier-zurueck', HALT = 18e5;
  const merken = () => { try { sessionStorage.setItem(ORT, JSON.stringify({ fall: S.fall, modus: S.modus, haus: S.haus, raum: S.raum, bl: S.bl, t: S.t, y: s.scrollTop, profil: S.profil, am: Date.now() })); } catch (e) { /* ohne Speicher: die Stadt öffnet sich wie sonst */ } };
  ACT.dosApp = () => { merken(); JOSAN.app(OFF); };
  { const alt = ACT.josanApp; ACT.josanApp = (...x) => { if (!offen()) return alt(...x); merken(); JOSAN.app((JOSANHIER.stand || {}).frage || OFF); }; }
  let W = null; try { W = JSON.parse(sessionStorage.getItem(ORT) || 'null'); if (W && (Date.now() - W.am > HALT || !an())) W = null; } catch (e) { W = null; }
  function zurueck() {
    if (!W || !window.FERTIG) return; const w = W; if (w.profil !== S.profil) { W = null; return vergiss(); } if (!FALLE(w.fall)) { if (!BALD) { W = null; vergiss(); } return; }   /* die Fälle kommen beim Öffnen mit dem zweiten Teil */
    W = null; vergiss(); act('fallId:' + w.fall); S.ueb = 0; if (w.modus) act('modus:' + w.modus); if (w.haus && HAUS[w.haus]) oeffnen(w.haus, w.raum); S.t = w.t; if (BLATT.an()) BLATT.setze(w.bl); let ruht = 1; const los = () => { ruht = 0; }; for (const e of ['pointerdown', 'wheel', 'keydown']) s.addEventListener(e, los, { once: true, passive: true });
    for (const ms of [0, 400, 1500, 3500]) setTimeout(() => { if (ruht && S.fall === w.fall && !S.ueb) s.scrollTop = w.y; }, ms);   /* die Knöpfe des Falls kommen einen Moment später und schieben ; wer selbst rollt, behält seine Stelle */
  }
  const vergiss = () => { try { sessionStorage.removeItem(ORT); } catch (e) { /* nichts zu tun */ } };
  { const n = setInterval(() => { if (!W) return clearInterval(n); zurueck(); }, 300); setTimeout(() => clearInterval(n), 60000); }
  zeile(); return { an, offen, was };
})();
