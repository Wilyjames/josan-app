/* ---------- F-KOM · Wiedergabe, bestätigter Stand, Vorhersage · Vorhersage gegen Ist (Motor 6) ----------
   Drei Zustände der Zeit, überall mit demselben Wort und demselben Zeichen:
     Wiedergabe  = Vergangenes läuft noch einmal ab            (blau, durchgezogen, Zeichen „noch einmal“)
     Bestätigter Stand = so stand es in der Kopie von 14:03 Uhr (grün, durchgezogen, voller Punkt ; „Bestätigt“ allein heißt schon Bahnhof 3)
     Vorhersage  = gerechnet, noch nicht passiert               (gelb, gepunktet, offener Ring ; die Uhr steht)
   Der Entwurf ist nicht verbunden. „Live“ steht nirgends ; nur die Tafel der Wiedergabe sagt einmal, wann die App dieses Wort zeigt.
   Daten: ZUSATZ.kom (echt/bau/zusatz-kom.json: nur Zähler, Daten, Uhrzeiten). Gerechnet wird im Entwurf selbst, mit dem Rechenkern der App (KERN). */
const KOM = (typeof ZUSATZ !== 'undefined' && ZUSATZ && ZUSATZ.kom) || null;
Object.assign(S, { vk: 0, vkw: -1, vka: 0, vkh: 0, vm: 0, vr: 0, vrh: -1, vra: -1, vz: -1, vzb: 0, vza: -1, gm: 0 });   // Vorschau: Reiter, gewählte Woche der Rückschau, Wissen (0 Wochen davor, 1 damals), Frist der Tabelle ; vm = „Mehr zur Vorhersage“ offen, vr/vrh = gewähltes Risiko und sein Zeitraum, vra = Zeitraum, in dem alle Risiken stehen ; vz/vzb/vza = Verlauf: offene Gruppe, „Büro und App“ offen, Tag, an dem alle Zeilen stehen ; gm = „Mehr“ im Gelernten
const deT = t => t ? t.slice(8, 10) + '.' + t.slice(5, 7) + '.' + t.slice(0, 4) : '', deK = t => t ? t.slice(8, 10) + '.' + t.slice(5, 7) + '.' : '', deM = t => t ? deT(t) + ', ' + t.slice(11, 16) + ' Uhr' : '';
const plusT = (t, n) => { const d = new Date(t + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const kwNr = t => { const d = new Date(t + 'T12:00:00Z'), w = new Date(d); w.setUTCDate(d.getUTCDate() + 3 - ((d.getUTCDay() + 6) % 7)); const j = new Date(Date.UTC(w.getUTCFullYear(), 0, 4)); return 1 + Math.round(((w - j) / 864e5 - 3 + ((j.getUTCDay() + 6) % 7)) / 7); };
const vz = v => (v > 0 ? '+' : v < 0 ? '−' : '±') + komma(Math.abs(v)), mitte = l => l.length ? Math.round(l.reduce((s, x) => s + x, 0) / l.length * 10) / 10 : null;
const tagZeit = i => zeitF(FAKT[i]), KOPIE = () => AN.stand + ' Uhr', HKURZ = ['+1 Std.', 'Heute', '7 Tage', '30 Tage', '90 Tage'];
/* Fristen und Schichten zählen Kalendertage ab heute: „30 Tage“ reicht genau 30 Tage weit, der letzte Tag steht immer dabei. Stunden schätzt die Regel nur für ganze Wochen: Das sagt FRIST weiter unten. */
const HBIS = i => { const h = i > 1 ? RE.m.kommt.k.h[i] : null; return h && /^\d\d\.\d\d\.\d{4}$/.test(h.bis || '') ? h.bis : ''; };

/* ---------- Die drei Zustände: ein Wort, ein Zeichen, eine Farbe ---------- */
const ZST = { best: 'Bestätigter Stand', wdg: WDG, vor: 'Vorhersage', aus: 'Letzte empfangene Angabe', probe: 'Probe' };
const zico = k => k === 'best' ? '<i class="pkt"></i>' : k === 'vor' ? '<svg class="ico zring" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/></svg>' : ico(k === 'wdg' ? 'undo' : k === 'aus' ? 'warn' : 'sim');
const zchip = (k, t = '', cl = '') => `<span class="zchip k-${k}${cl ? ' ' + cl : ''}">${zico(k)}<b>${ZST[k]}</b>${t ? `<span>${t}</span>` : ''}</span>`;
/* Was die ganze Ansicht gerade zeigt */
function zustand() {
  const L = S.live; if (L) return L.aus ? { k: 'aus', t: tagZeit(L.aus.bei) } : { k: 'wdg', t: tagZeit(L.i) };
  if (S.modus === 1) return { k: 'wdg', t: tagZeit(S.vf) };
  if (S.modus === 3) { const h = RE.m.kommt.k.h[S.hor]; return { k: 'vor', t: HKURZ[S.hor] + (h.k === '1h' || h.k === 'heute' ? '' : ', bis ' + h.bis) }; }
  if (S.modus === 2) return { k: 'probe', t: 'rechnet mit dem Stand von ' + UM + ' Uhr' };
  return { k: 'best', t: UM + ' Uhr' };
}
/* Was die Zahlen oben links sind: In der Vorschau stehen dort gelesene Fristen, also der bestätigte Stand. */
const zahlenZustand = () => S.modus === 3 && !S.live ? { k: 'best', t: UM + ' Uhr' } : zustand();

/* ---------- Zustandszeile über der Karte: Verbindung, Datum der Kopie, was man sieht ---------- */
/* EINE Zeile sagt, was du siehst (oben im Kopf). „Jetzt“: Verbindung und Uhrzeit ; sonst nur der Name der Ansicht. n, t, kn: das Wort, die Zeit und das kurze Wort fürs Telefon. */
const ANSICHTW = () => S.live ? ['Wiedergabe', '', 'wdg'] : S.modus === 1 ? ['Aufzeichnung', '', 'wdg'] : S.modus === 2 ? ['Probe', 'nichts wird geändert', 'probe'] : S.modus === 3 ? ['Vorhersage', 'noch nicht passiert', 'vor'] : null;
const zeile = (z, n, t, kn, titel, tat, punkt) => { const a = ANSICHTW(), k = a ? a[2] : z.k; return `<button class="zb1" data-do="${tat}" title="${titel}"><span class="zchip k-${k}">${a ? zico(k) : punkt || zico(k)}<b>${a ? a[0] : `<i class="lw">${n}</i><i class="kw">${kn}</i>`}</b>${a ? (a[1] ? `<span class="lw">${a[1]}</span>` : '') : `<span>${t}</span>`}</span></button>`; };
const seitText = s => 'seit ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' Min.';
function zband() {
  const b = $('zband'); if (!b) return; const L = S.live, a = L && L.aus, z = zustand(); let h, cl = '';
  if (a && !a.da) { cl = 'aus'; h = `<span class="zb1">${ico('warn')}<b>Verbindung zur App unterbrochen</b><em class="zprobe">Probe</em></span><span class="zb2">Letzte empfangene Angabe: <b id="zbLetzt">${tagZeit(a.bei)}</b> <i>·</i> <span id="zbSeit" aria-hidden="true">${seitText(a.s || 0)}</span> <i>·</i> Neueres kann fehlen</span><button class="zbk" data-do="verbinden">${ico('radio')}Wieder verbinden</button>`; }
  else if (a) { const n = a.echt - a.bei; cl = 'da'; h = `<span class="zb1">${ico('check')}<b>Wieder verbunden</b><em class="zprobe">Probe</em></span><span class="zb2">Es gibt Neueres: <b id="zbNeu">${zahl(n, 'Eintrag', 'Einträge')}</b> bis ${tagZeit(a.echt)} <i>·</i> Die Stadt zeigt noch <b id="zbLetzt">${tagZeit(a.bei)}</b></span><button class="zbk" data-do="nachholen">${ico('next')}${zahl(n, 'Eintrag', 'Einträge')} nachholen</button>`; }
  else h = zeile(z, 'Nicht verbunden', '<i class="lw">Kopie vom </i>' + KOPIE().replace(/^(\d\d\.\d\d\.)(\d{4})/, '$1<i class="lw">$2</i>').replace(/ Uhr$/, '<i class="lw"> Uhr</i>'), 'Kopie', 'Woher kommen die Daten, und welche Zeit sehe ich?', 'zstand', '<i class="zoff"></i>');
  if (b._h !== h) { b.innerHTML = h; b._h = h; } b.className = cl;
}

/* ---------- Karte in der Vorschau: gelbe gepunktete Spur, die Uhr steht bei 46 % des Weges ---------- */
const UHR_BEI = .46, uhrMass = () => Math.min(1.8, Math.max(1.05, .5 / (S.scale || 1)));
function komKarte() {
  const g = $('komK'); if (!g) return; let h = '', sz = 1;
  if (S.modus === 3 && !S.live) { const Z = szene(); sz = uhrMass();
    h = Z.w.map(w => { const d = Wege.pfad(w.r); if (!d) return ''; const [x, y] = Wege.bei(w.r, UHR_BEI); return `<path class="zmess" d="${d}" fill="none" stroke="none"/>` + (S.eb.wege ? `<path d="${d}" stroke="${w.c}" stroke-width="16" stroke-opacity=".12" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path class="zweg" d="${d}" stroke="${w.c}" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="1 15"/>` : '') + `<g class="zuhr" data-bei="${UHR_BEI}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sz.toFixed(3)})"><ellipse rx="19" ry="9" fill="#07121d" fill-opacity=".6" stroke="${w.c}" stroke-width="2.4" stroke-dasharray="3 4.5"/>${Figur('uhr', w.c)}</g>`; }).join(''); }
  g._sz = sz.toFixed(3); if (g._h === h) return; g.innerHTML = h; g._h = h;
  /* genau auf der gezeichneten Spur, bei 46 % ihrer Länge (die Spur hat runde Ecken und ist etwas kürzer als der gerade Weg) */
  const mess = g.querySelectorAll('.zmess'), uhr = g.querySelectorAll('.zuhr');
  /* erst alle Spuren messen, dann alle Uhren setzen: abwechselnd rechnete der Browser das Bild für jede Spur neu */
  if (mess.length) requestAnimationFrame(() => { if (g._h !== h) return;
  [...mess].map(p => { try { const L = p.getTotalLength(); return L > 0 ? p.getPointAtLength(L * UHR_BEI) : null; } catch (e) { return null; /* alter Browser: die Uhr bleibt auf dem geraden Weg */ } }).forEach((q, k) => { if (q && uhr[k]) uhr[k].setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) scale(${sz.toFixed(3)})`); }); });
}
/* Beim Zoomen bleibt die Uhr gleich groß auf dem Bildschirm ; beim bloßen Verschieben der Karte wird nichts neu gerechnet */
let KOMK = 0; const komKarteBald = () => { if (!KOMK && S.modus === 3 && !S.live) KOMK = requestAnimationFrame(() => { KOMK = 0; const g = $('komK'); if (g && g._sz !== uhrMass().toFixed(3)) komKarte(); }); };

/* ---------- Bei jedem Neuzeichnen: Zustandszeile, Reiter über den Zahlen, Klassen, Karte ---------- */
function komSig() {
  const L = S.live, a = L && L.aus; if (a && L.i > a.bei) L.i = a.bei;   // was nicht empfangen wurde, kann man auch nicht ansehen
  const vor = S.modus === 3 && !L, R0 = $('rahmen'), zz = zahlenZustand();
  R0.classList.toggle('zvor', vor); R0.classList.toggle('zwdg', !!L); R0.classList.toggle('getrennt', !!a); $('zeit').classList.toggle('zvor', vor);
  zband(); const t = $('zst'); if (t) { const h = zchip(zz.k, zz.t); if (t._h !== h) { t.innerHTML = h; t._h = h; t.dataset.k = zz.k; } }
  komKarte();
  return ['K', S.vk, S.vkw, S.vka, S.vkh, S.vm, S.vrh === S.hor ? S.vr : 0, S.vra, S.vz, S.vzb, S.vza, S.gm, a ? (a.da ? 'd' : 'a') + a.bei : '', L ? 'L' : ''].join(',');
}
/* Solange der Datenstrom unterbrochen ist, läuft die Quelle weiter: Es kommt nur nichts mehr an. */
function komTakt(dt, frei) {
  const L = S.live, a = L && L.aus; if (!a || a.da) return false;
  if (frei && a.echt < NF - 1) { a.ph += dt * S.tempo; if (a.ph >= 2.8) { a.echt++; a.ph = 0; } }
  const s = Math.floor((performance.now() - a.t0) / 1000); if (s !== a.s) { a.s = s; document.querySelectorAll('#zbSeit,.zSeit').forEach(e => { e.textContent = seitText(s); }); }
  return true;
}
/* einen zugeklappten Teil (klapp in b9-sim.js) offen zeigen */
const zauf = k => { S.dt = [...new Set([...String(S.dt || '').split(',').filter(Boolean), k])].join(','); };
const zwischen = (x, von, bis) => bis < von ? 0 : ZK[x][bis] - (von > 0 ? ZK[x][von - 1] : 0);
const KOMACT = {
  trennen() { const L = S.live; if (!L || L.aus) return; L.aus = { bei: L.i, echt: L.i, ph: L.ph, t0: performance.now(), s: 0, hielt: L.halt, da: false }; L.halt = true; L.nach = null; malen({ alles: true, oben: true }); },
  verbinden() { const L = S.live, a = L && L.aus; if (!a || a.da) return; if (a.echt === a.bei) { L.halt = a.hielt; L.aus = null; malen({ alles: true, oben: true }); return toast('Wieder verbunden. In der Zwischenzeit ist nichts angekommen.'); } a.da = true; malen({ alles: true, oben: true }); },
  nachholen() { const L = S.live, a = L && L.aus; if (!a || !a.da) return; const von = a.bei + 1, bis = a.echt, n = bis - von + 1, zu = zwischen('zu', von, bis), ab = zwischen('ab', von, bis), pl = zwischen('pl', von, bis), be = zwischen('be', von, bis);
    L.nach = { von, bis, n, zu, ab, pl, be, so: Math.max(0, n - zu - ab - pl - be), alt: a.bei }; L.i = bis; L.ph = 0; L.halt = a.hielt; L.aus = null; malen({ alles: true, oben: true });
    toast(`Nachgeholt: ${zahl(n, 'Eintrag', 'Einträge')} bis ${tagZeit(bis)}. Die Stadt zeigt wieder den neuesten Stand.`); },
  livehalt() { const L = S.live; if (!L) return; if (L.aus) return toast(L.aus.da ? 'Es gibt Neueres. Tippe auf „nachholen“, dann läuft die Wiedergabe weiter.' : 'Die Verbindung zur App ist unterbrochen (Probe). Tippe auf „Wieder verbinden“.'); L.halt = !L.halt; tafelR(); takt(); return wecken(); },
  zstand() { const z = zustand(); return fenster('Welche Zeit sehe ich?', `<p>Diese Seite ist <b>nicht verbunden</b>. Sie zeigt eine Kopie der App vom <b>${KOPIE()}</b>. Alles, was du siehst, gehört zu einem von drei Zuständen. Sie sehen überall gleich aus.</p><div class="zerkl">${[['best', UM + ' Uhr', 'So stand es in der Kopie. Linie durchgezogen, voller Punkt.'], ['wdg', 'Vergangenes', 'Echte Einträge der Kopie laufen noch einmal ab. Es passiert nichts Neues.'], ['vor', 'noch nicht passiert', 'Gerechnet aus Plan, Fristen und gemessenen Wochen. Linie gepunktet, die Uhr steht.']].map(([k, t, x]) => `<div>${zchip(k, t)}<p>${x}</p></div>`).join('')}</div><p>Gerade siehst du: ${zchip(z.k, z.t)}</p><p class="hinw">${ico('info')}<span>Reißt die Verbindung zur App ab, bleibt die letzte empfangene Angabe stehen und wird so genannt. Eine Probe ist lila und ändert nichts.</span></p><div class="paar" style="margin-top:14px">${kn('legende', 'Ganze Legende', 'info', 'neben')}${kn('zu', 'Schließen', 'check')}</div>`); },
  vk(n) { S.vk = n === 2 ? 2 : n ? 1 : 0; return malen({ oben: true }); }, vkw(n) { S.vkw = n; return tafelR(); }, vka(n) { S.vka = n ? 1 : 0; return tafelR(); }, vkh(n) { S.vkh = n; return tafelR(); }, vreg(n) { return fensterReg(n); }, vkost() { S.vk = 1; zauf('ist-kosten'); if (S.modus !== 3) modus(3); else malen({ oben: true }); setTimeout(() => { const e = document.querySelector('#tafelR details[data-dt="ist-kosten"]'); if (e) e.scrollIntoView({ block: 'start' }); }, 60); },
  /* erste Ansicht: „Mehr“ auf und zu, ein anderes Risiko desselben Zeitraums ansehen, alle Risiken zeigen */
  vmehr() { S.vm = S.vm ? 0 : 1; return tafelR(); },
  /* die vier Ansichten der Vorschau, offen oben: Überblick, Einzeln, Trifft sie zu?, Kosten */
  vsicht(n) { if (n === 3) return act('vkost'); S.vk = n === 4 ? 2 : n === 2 ? 1 : 0; S.vm = n === 1 ? 1 : 0; malen({ oben: true }); if (n === 1) { const e = document.querySelector('#tafelR .vmehrT'); if (e) e.scrollIntoView({ block: 'start' }); } }, vri(n) { S.vr = n; S.vrh = S.hor; return malen({ alles: true, oben: true }); }, vralle() { S.vra = S.hor; return tafelR(); },
  /* ein Tag im Verlauf beginnt mit seiner ersten Änderung auf einer Baustelle, nicht mit dem ersten Klick des Tages */
  tag(n) { S.tag = n; S.verl = 0; S.vf = VERLAUFK.erste(n); S.ph = 0; S.spielt = false; return malen({ oben: true }); },
  vzalle() { S.vza = S.verl === 1 ? 99 : S.zr ? 98 : S.tag; return tafelR(); },
  vgr(n) { S.vz = S.vz === n ? -1 : n; return act('fakt:' + n); }, vbuero() { S.vzb = S.vzb ? 0 : 1; return tafelR(); }, gmehr() { S.gm = S.gm || S.gv ? 0 : 1; if (!S.gm) S.gv = 0; return tafelR(); },
  vwarn() { return fensterWarn(); }, vmeld() { return fensterMeld(); }, vfest() { return fensterFest(); },
  /* „Wege ansehen“: derselbe Fall in der Simulation (dieselbe Tür wie im Autopilot). Führt das Profil den Fall nicht selbst, zeigt ihn die Geschäftsführung. */
  /* „Im besten Plan ansehen“: der Plan der ganzen Woche in der Simulation (Plan A), derselbe Rechner und dieselben Annahmen */
  vplan() { zuF(); S.sim = 3; S.wert = 0; S.ph = 0; return S.modus === 2 ? malen({ alles: true, oben: true }) : modus(2); },
  vfall(n, v) { if (!FALLE(v)) return; if (typeof ACT.gedFall === 'function') return ACT.gedFall(n, v); zuF(); if (!faelle().some(f => f.id === v)) S.profil = 'gf'; fallSetzen(v, null, false); S.sim = 0; kopf(); modus(2); },
};

/* ---------- Eigene Zeitleiste der Vorschau: fünf Zeiträume, gepunktet, links der bestätigte Stand ---------- */
const ZEIT3 = {
  leiste() { const H = RE.m.kommt.k.h, max = H.length - 1, z = $('zug'), jz = $('jetztM'); z.min = 0; z.max = max; z.step = 1;
    $('marken').innerHTML = H.map((v, i) => `<button data-do="hor:${i}" class="${i === S.hor ? 'an' : ''}${i === 0 ? ' li' : i === max ? ' re' : ''}" style="left:${i / max * 100}%" title="${v.t}${HBIS(i) ? ', bis ' + HBIS(i) : ''}: ${VORAUSK.titel(i).replace(/"/g, '')}">${HKURZ[i]}${HBIS(i) ? `<small> bis ${HBIS(i).slice(0, 6)}</small>` : ''}</button>`).join('');
    jz.hidden = false; jz.style.left = '0%'; jz.dataset.t = 'Stand ' + UM; ZEIT3.takt(); },
  takt() { const max = RE.m.kommt.k.h.length - 1, z = $('zug'); z.value = S.hor; z.setAttribute('aria-valuetext', 'Vorhersage: ' + HKURZ[S.hor] + (HBIS(S.hor) ? ', bis ' + HBIS(S.hor) : '')); $('gleis').style.setProperty('--pz', S.hor / max * 100 + '%'); $('uhrT').textContent = ZST.vor; $('uhrZ').textContent = HKURZ[S.hor];
    $('los').innerHTML = ico('next'); $('los').setAttribute('aria-label', 'Nächster Zeitraum'); $('tempo').hidden = true; $('rahmen').classList.remove('steht'); },
};

/* ---------- Motor 6: rechnen mit dem Rechenkern der App ---------- */
const KETTE = KOM ? KOM.kette.map(([montag, glied, stunden]) => ({ montag, glied, stunden })) : [], KWOCHEN = [...new Set(KETTE.map(z => z.montag))].sort();
const kernDa = () => typeof KERN !== 'undefined' && KERN && typeof KERN.prognoseJeGare === 'function', BHFN = i => RE.sh.b[i] ? RE.sh.b[i].n : 'Bahnhof ' + (i + 1), vorh = t => String(t || '').replace(/Prognose/g, 'Vorhersage');
let JEHEUTE = null; const jeHeute = () => JEHEUTE || (JEHEUTE = kernDa() && KOM ? KERN.prognoseJeGare(KETTE, { heute: KOM.heute }) : null);
/* Die Wochen so, wie sie zum Zeitpunkt T festgehalten waren: später Nachgetragenes fehlt, spätere Berichtigungen sind zurückgenommen. */
function ketteDamals(T) { return KOM.kette.filter(([m]) => KOM.erst[m] <= T).map(([montag, glied, h]) => { const k = KOM.korr.filter(q => q[0] === montag && q[1] === glied); let v = k.length ? k[0][2] : h; for (const q of k) if (q[4] <= T) v = q[3]; return { montag, glied, stunden: v }; }); }
/* Rückschau: die Woche ab `montag` noch einmal vorhersagen. Der Rechenkern sieht nur Wochen davor (heute = dieser Montag). */
function rueck(montag, damals) {
  if (!kernDa() || !KOM) return null; const T = montag + 'T23:59', Z = damals ? ketteDamals(T) : KETTE, lauf = montag >= KOM.montagHeute, r = KERN.prognoseJeGare(Z, { heute: montag });
  const g = [1, 2, 3, 4, 5, 6, 7].map(nr => { const G = r.gares[nr - 1] || {}, p = (G.horizonte || [])[0] || null, zl = KETTE.find(z => z.montag === montag && z.glied === nr), ist = lauf || !zl ? undefined : zl.stunden, w = p ? p.wert : null;
    const dav = Z.filter(z => z.glied === nr && z.montag < montag && z.stunden != null).sort((x, y) => x.montag < y.montag ? -1 : 1).pop(), sp = p && p.spanne ? p.spanne : null;
    return { nr, w, sp, ist, abw: w != null && ist != null ? Math.round((ist - w) * 10) / 10 : null, einf: w != null && ist != null && dav ? Math.round((ist - dav.stunden) * 10) / 10 : null, lage: w != null && ist != null && sp ? (ist > sp.bis ? 1 : ist < sp.von ? -1 : 0) : null, satz: vorh(p ? p.satz : G.satz), gelesen: G.wochen || 0 }; });
  const paar = g.filter(q => q.abw != null);
  return { montag, kw: kwNr(montag), lauf, damals: !!damals, regel: r.regel, vor: [...new Set(Z.filter(z => z.montag < montag).map(z => z.montag))].sort(), spaeterDa: KWOCHEN.filter(m => m < montag && KOM.erst[m] > T), berichtigt: KOM.korr.filter(q => q[0] < montag && q[4] > T), g, n: paar.length, mittel: mitte(paar.map(q => Math.abs(q.abw))), einfach: mitte(paar.filter(q => q.einf != null).map(q => Math.abs(q.einf))), ausser: paar.filter(q => q.lage).length };
}
/* ---------- Motor 6 · Register der Vorhersagen (Audit vom 23.12., Kontrolle 4 ; Revue 05, Seite 9) ----------
   Das Fenster: immer ganze Wochen ab einem Montag, so wie der Wochenplan. Der Name sagt, was gerechnet wird: 1, 4 und 13 Wochen (7, 28 und 91 Tage), nie „30“ oder „90 Tage“.
   Vier Zahlen, nie gemischt:
     abgegeben    = Die App hat die Vorhersage VORHER geschrieben: ihre Wochenvorhersage (ZUSATZ.kom.fest) und ihr datiertes Register (ZUSATZ.kom.dat: einmal je Woche für
                    1, 4 und 13 Wochen, mit Grundlage und Annahmen). Sie wird nie geändert und bleibt auch nach ihrem Ende stehen.
     abgelaufen   = davon ist die ganze Zeit der Vorhersage vorbei.
     vergleichbar = davon ist auch das Ergebnis vollständig gemessen. NUR das misst die Genauigkeit ; ohne einen solchen Fall heißt sie „nicht gemessen“.
     Übung        = heute nachgerechnet: Die Regel der App (KERN.prognoseJeGare) sagt einen vergangenen Montag noch einmal vorher, nur mit den Wochen davor. Damals hat diese Zahl niemand gesehen.
   Arten der Einträge: fest = abgegeben · rueck = Übung, und die Wochen davor standen an dem Montag schon so in der App (Grundlage gesichert) ·
     probe = Übung, aber die Wochen davor kamen erst später in die App oder wurden danach geändert · heute = was dieselbe Regel jetzt ansagt (das Planspiel speichert es nicht).
   Eine Übung zählt nie als Vergleich, auch die gesicherte nicht.
   Messreihen (ZUSATZ.zeit, gebaut von kern/zeit/zeit-bauen.py, nur Zähler und Indizes):
     plan = geplante Stunden je Woche (Wochenplan der Kopie, an den Wochen der App geprüft) · ist = gemeldete Ist-Stunden je Woche
     tank = freigegebene Tankanfragen je Woche (Beträge: nur für die Geschäftsführung) · bhf1…7 = die Wochen, die die App selbst festgehalten hat
   Gibt es für ein Fenster keinen vergleichbaren Fall, steht „0“ da, mit dem Grund und dem Tag des ersten möglichen Vergleichs. Nie eine erfundene Zahl. */
const ZEITD = (typeof ZUSATZ !== 'undefined' && ZUSATZ && ZUSATZ.zeit) || null;
/* Jede Messreihe darf fehlen (null). Der Grund steht in ZUSATZ.zeit.nichtGelesen: „nicht gelesen“ oder „für dein Profil nicht sichtbar“. Nie eine 0 dafür. */
const zfehltT = k => (ZEITD && ZEITD.nichtGelesen && ZEITD.nichtGelesen[k]) || 'nicht gelesen';
const FRIST = [{ key: '7t', n: 1, t: '1 Woche' }, { key: '30t', n: 4, t: '4 Wochen' }, { key: '90t', n: 13, t: '13 Wochen' }], REGEL_MIN = 3, IST_AB = .8, TANK_AB = 10;
/* erst ab so vielen verglichenen Wochen sagt die Seite eine Genauigkeit (dieselbe Zahl wie die Karte der App: MIN_VERGLEICHE) */
const GENAU_AB = 5;
/** Das Fenster mit seinen Tagen: vom Montag bis zum Sonntag der letzten Woche ; fällig am Montag danach. Ohne Angabe: die Woche der Lesung. */
const zfen = (j, T = KOM ? KOM.montagHeute : '') => (T ? { von: T, bis: plusT(T, 7 * FRIST[j].n - 1), faellig: plusT(T, 7 * FRIST[j].n) } : { von: '', bis: '', faellig: '' });
const zvb = (a, b) => deT(a) + ' bis ' + deT(b), zvbK = (a, b) => deK(a) + ' bis ' + deK(b), znoetig = j => REGEL_MIN + FRIST[j].n;
/** Schreibt die App ihr datiertes Register? an · aus (sie schreibt es nicht) · ng (nicht gelesen) */
const zdatStand = () => (!KOM ? 'ng' : KOM.dat && Array.isArray(KOM.dat.horizonte) ? 'an' : (KOM.nichtGelesen || {}).dat ? 'ng' : 'aus');
const zr1 = v => Math.round(v * 10) / 10, zr2 = v => Math.round(v * 100) / 100, montagVon = t => plusT(t, -((new Date(t + 'T12:00:00Z').getUTCDay() + 6) % 7));
/* Wissen von damals: Wie viele Zeilen der Woche W wurden am oder nach dem Montag T noch angelegt oder geändert? null = nicht belegbar. */
const znach = (M, W, T) => { const a = M && M[W]; if (!a) return null; const k = Math.round((new Date(T + 'T12:00:00Z') - new Date(W + 'T12:00:00Z')) / 6048e5); return k < 1 || k > a.length ? null : a[k - 1]; };
const zmittel = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : null, zmed = l => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
/* Kraftstoff je Woche: Summe der freigegebenen Beträge nach dem Tag der Anfrage. Die Reihe beginnt mit der ersten Woche mit mindestens TANK_AB Anfragen. */
function tankWochen() {
  const m = new Map(); for (const q of ZEITD.tank.zeilen) { const w = montagVon(q[0]), e = m.get(w) || { n: 0, f: 0, offen: 0 }; e.n++; if (q[6][2] != null) e.f += q[6][2]; else e.offen++; m.set(w, e); }
  const alle = [...m.keys()].sort(), start = alle.find(w => m.get(w).n >= TANK_AB) || null, l = [];
  if (start) for (let w = start; w < KOM.montagHeute; w = plusT(w, 7)) { const e = m.get(w) || { n: 0, f: 0, offen: 0 }; l.push([w, zr2(e.f), e.n, e.offen]); }
  return { l, start, davor: alle.filter(w => start && w < start).reduce((n, w) => n + m.get(w).n, 0), laufend: m.get(KOM.montagHeute) || { n: 0, f: 0, offen: 0 } };
}
/* Eine Reihe mit der Regel der App nachrechnen: für jeden Montag T die Vorhersage aus den Wochen vor T, daneben das, was danach eingetroffen ist. */
function reiheRechnen(r) {
  const zeilen = r.wochen.map(([montag, v]) => ({ montag, glied: 1, stunden: v })), wert = new Map(r.wochen), mh = KOM.montagHeute, l = [];
  const voll = KERN.prognoseJeGare(zeilen, { heute: KOM.heute }), G = voll && voll.gelesen ? voll.gares[0] : null;
  if (r.wochen.length) for (let T = r.wochen[0][0]; T <= mh; T = plusT(T, 7)) {
    const K = KERN.prognoseJeGare(zeilen.filter(z => z.montag < T), { heute: T }), g = K && K.gelesen ? K.gares[0] : null; if (!g) continue;
    const basis = r.wochen.filter(q => q[0] < T).slice(-8).map(q => q[0]);
    /* die Grundlage am Vorhersagetag: Zeilen dieser Wochen, die erst am oder nach T angelegt oder geändert wurden. 0 = gesichert. null = nicht belegbar. */
    const sp = r.nach ? basis.map(W => r.nach(W, T)) : null, belegt = !!sp && sp.every(v => v != null), spaet = belegt ? sp.reduce((a, b) => a + b, 0) : null, gesichert = belegt && spaet === 0;
    const zeilenB = r.zeilenN ? basis.reduce((n, W) => n + (r.zeilenN(W) || 0), 0) : null, spaetW = belegt ? sp.filter(v => v > 0).length : null;
    if (gesichert && T < mh && !r.gesichertAb) r.gesichertAb = T;
    FRIST.forEach((F, j) => {
      const p = (g.horizonte || [])[j]; if (!p || p.wert == null) return;
      const ws = Array.from({ length: F.n }, (_, k) => plusT(T, 7 * k)), faellig = plusT(T, 7 * F.n), w = ws.map(m => wert.get(m)), vorbei = faellig <= mh, da = vorbei && w.every(v => v != null), ist = da ? zr1(w.reduce((a, b) => a + b, 0)) : null;
      l.push({ art: T === mh ? 'heute' : gesichert ? 'rueck' : 'probe', gesichert, spaet, spaetW, zeilen: zeilenB, reihe: r.id, tag: T, j, basis, angesagt: p.wert, spanne: p.spanne, von: T, bis: ws[F.n - 1], faellig, ist, abw: ist == null ? null : zr1(ist - p.wert), stand: da ? 'verglichen' : vorbei ? 'luecke' : 'offen' });
    });
  }
  r.l = l; r.regel = (voll && voll.regel) || ''; r.seit = r.wochen.length ? r.wochen[0][0] : null; r.bis = r.wochen.length ? r.wochen[r.wochen.length - 1][0] : null;
  r.luecken = 0; if (r.seit) for (let T = r.seit; T < mh; T = plusT(T, 7)) if (!wert.has(T)) r.luecken++;   // abgeschlossene Wochen ohne Wert: Die Regel überspringt sie, erfunden wird nichts
  r.sum = FRIST.map((F, j) => {
    const alle = l.filter(e => e.j === j && e.art !== 'heute'), vg = alle.filter(e => e.stand === 'verglichen'), ges = vg.filter(e => e.art === 'rueck'), k = G ? (G.horizonte || [])[j] : null, off = alle.filter(e => e.stand === 'offen' && e.art === 'rueck');
    /* n, mittel … = nur Rückrechnungen mit gesicherter Grundlage. probe = alle nachgerechneten Fälle am letzten Stand der Daten (so zählt auch der Rechenkern). */
    return Object.assign(zstat(ges), { probe: Object.assign(zstat(vg), { ungesichert: vg.length - ges.length, einfach: k ? k.fehlerEinfach : null, besser: k ? k.besser : null, offen: alle.filter(e => e.stand === 'offen' && e.art === 'probe').length }),
      kernN: k ? k.geprueft : 0, kernFehler: k ? k.fehler : null, erster: k && !k.geprueft ? k.ersterVergleich : null, offen: off.length, offenAb: off.length ? off.map(e => e.faellig).sort()[0] : null,
      luecke: alle.filter(e => e.stand === 'luecke' && e.art === 'rueck').length, heute: l.find(e => e.j === j && e.art === 'heute') || null });
  });
  return r;
}
/* Kennzahlen einer Liste verglichener Einträge: Anzahl, mittlere und größte Abweichung, in der Einheit und in Prozent der Ansage */
function zstat(v) {
  const a = v.map(e => Math.abs(e.abw)), gr = v.reduce((m, e) => !m || Math.abs(e.abw) > Math.abs(m.abw) ? e : m, null), mi = zmittel(v.map(e => e.angesagt));
  return { n: v.length, mittel: a.length ? zr1(zmittel(a)) : null, max: gr ? zr1(Math.abs(gr.abw)) : null, maxTag: gr ? gr.tag : null, richtung: v.length ? zr1(zmittel(v.map(e => e.abw))) : null, pct: a.length && mi ? zr1(zmittel(a) / mi * 100) : null, maxPct: gr && gr.angesagt ? zr1(Math.abs(gr.abw) / gr.angesagt * 100) : null };
}
let ZREIHEN = null;
function zreihen() {
  if (ZREIHEN) return ZREIHEN; if (!KOM || !kernDa()) return (ZREIHEN = []); const ZD = ZEITD || {};   // ohne Messreihen bleiben die Wochen, die die App selbst festgehalten hat
  const mh = KOM.montagHeute, l = [], P = ZD.plan && ZD.plan.wochen.filter(q => q[0] < mh), I = P && ZD.ist && ZD.ist.wochen.filter(q => q[0] < mh && q[5] && q[2] / q[5] >= IST_AB), TK = ZD.tank && tankWochen();   // ohne Wochenplan ist nicht messbar, ob genug Ist-Zeiten da sind
  const beleg = (M, N, was) => M ? { nach: (W, T) => znach(M, W, T), zeilenN: W => (N || {})[W] || 0, was, spaetVoll: Object.keys(M).filter(W => W < mh && (N || {})[W] && M[W][0] === N[W]).length } : { was };
  if (P) l.push(Object.assign({ id: 'plan', n: 'Geplante Stunden', q: 'Wochenplan der Kopie: Personen mal Dauer der Schicht', e: 'Std.', geld: false, wochen: P.map(q => [q[0], q[1]]) }, beleg(ZEITD.plan.nach, ZEITD.plan.zeilen, ['Schicht', 'Schichten'])));
  if (I) l.push(Object.assign({ id: 'ist', n: 'Gemeldete Ist-Stunden', q: 'Ist-Zeiten der Mitarbeiter, von Beginn bis Ende, ohne Pause', e: 'Std.', geld: false, wochen: I.map(q => [q[0], q[1]]) }, beleg(ZEITD.ist.nach, ZEITD.ist.zeilen, ['Meldung', 'Meldungen'])));
  if (TK) l.push(Object.assign({ id: 'tank', n: 'Kraftstoff', q: 'freigegebene Tankanfragen je Woche', e: '€', geld: true, wochen: TK.l.map(q => [q[0], q[1]]), tank: TK }, beleg(ZEITD.tank.nach, ZEITD.tank.zeilenJeWoche, ['Anfrage', 'Anfragen'])));
  for (let nr = 1; nr <= 7; nr++) { const w = KETTE.filter(z => z.glied === nr && z.stunden != null && z.montag < mh).map(z => [z.montag, z.stunden]).sort((a, b) => a[0] < b[0] ? -1 : 1); if (w.length) l.push({ id: 'bhf' + nr, n: nr + ' ' + BHFN(nr - 1), q: 'Wochen, die die App selbst festgehalten hat', e: 'Std.', geld: false, app: nr, wochen: w, was: ['Woche', 'Wochen'], zeilenN: () => 1,
      /* die Woche W war am Montag T bekannt, wenn die App sie bis dahin geschrieben und danach nicht berichtigt hat (dieselbe Regel wie ketteDamals) */
      nach: (W, T) => (KOM.erst[W] > T + 'T23:59' ? 1 : 0) + KOM.korr.filter(q => q[0] === W && q[1] === nr && q[4] > T + 'T23:59').length }); }
  l.forEach(reiheRechnen); return (ZREIHEN = l);
}
/* Von der App VORHER geschrieben: jede Zeile mit ihrem Tag, aus der Wochenvorhersage und aus dem datierten Register. Das Ergebnis kommt erst dazu, wenn die ganze Zeit vorbei und
   gemessen ist. Die Vorhersage selbst bleibt danach stehen. Haben beide Quellen dieselbe Zeit und denselben Bahnhof, zählt nur die ältere (doppelt = 1). „ohne“ = keine Zahl möglich. */
function zfest() {
  if (!KOM) return []; const mh = KOM.montagHeute, tage = (a, b) => Math.round((new Date(b + 'T12:00:00Z') - new Date(a.slice(0, 10) + 'T12:00:00Z')) / 864e5), D = zdatStand() === 'an' ? KOM.dat.horizonte : [];
  const w = KOM.fest.map(([montag, glied, stunden, am]) => { const z = KETTE.find(q => q.montag === montag && q.glied === glied), vorbei = montag < mh, ist = vorbei && z && z.stunden != null ? z.stunden : null;
    return { art: 'fest', q: 'woche', reihe: 'bhf' + glied, glied, tag: am.slice(0, 10), am, j: 0, vorlauf: tage(am, montag), angesagt: stunden, spanne: null, von: montag, bis: montag, ende: plusT(montag, 6), faellig: plusT(montag, 7), ist, abw: ist == null || stunden == null ? null : zr1(ist - stunden),
      gemessen: ist == null ? 0 : 1, annahmen: null, berichtigt: vorbei ? KOM.korr.filter(q => q[0] === montag && q[1] === glied).length : 0, stand: stunden == null ? 'ohne' : ist != null ? 'verglichen' : vorbei ? 'luecke' : 'offen' }; });
  const r = D.flatMap(h => { const j = FRIST.findIndex(F => F.n === h.wochen); return j < 0 ? [] : (h.aufnahmen || []).flatMap(a => (a.zeilen || []).map(z => { const f = z.vergleichAb || plusT(a.bis, 1);
    return { art: 'fest', q: 'register', reihe: 'bhf' + z.glied, glied: z.glied, tag: a.am, am: a.am, j, vorlauf: tage(a.am, a.von), angesagt: z.stunden, spanne: z.von == null || z.bis == null ? null : { von: z.von, bis: z.bis }, von: a.von, bis: plusT(a.von, 7 * (h.wochen - 1)), ende: a.bis, faellig: f, ist: z.ist, abw: z.abw,
      gemessen: z.gemessen || 0, annahmen: z.annahmen || [], berichtigt: f <= mh ? z.berichtigt || 0 : 0, stand: z.stunden == null ? 'ohne' : z.ist != null ? 'verglichen' : f <= mh ? 'luecke' : 'offen' }; })); });
  const da = new Set(), l = [...w, ...r].sort((a, b) => (a.am < b.am ? -1 : a.am > b.am ? 1 : a.glied - b.glied));
  for (const e of l) { const k = e.j + '|' + e.glied + '|' + e.von; e.doppelt = e.angesagt != null && da.has(k) ? 1 : 0; if (e.angesagt != null) da.add(k); } return l;
}
/* Ab wann lässt sich eine VORHER geschriebene Vorhersage dieser Länge zum ersten Mal vergleichen? { tag, da: steht sie schon da?, von } ; tag null = die App schreibt dafür nichts (oder: nicht gelesen) */
function zerster(j, l) {
  const off = l.filter(e => e.stand === 'offen').map(e => e.faellig).sort(); if (off.length) return { tag: off[0], da: 1, von: null }; if (!KOM || zdatStand() !== 'an') return { tag: null, da: 0, von: null };
  const von = plusT(KOM.montagHeute, 7); return { tag: plusT(von, 7 * FRIST[j].n), da: 0, von };
}
/* Zusammenfassung eines Fensters (j = 0, 1, 2): abgegeben, abgelaufen, vergleichbar ; und getrennt davon die Übungen je Reihe. Die Bahnhöfe der App stehen zusammen in einer Zeile. */
function zfrist(j) {
  const R = zreihen(), F = FRIST[j], abL = zfest().filter(e => e.j === j && !e.doppelt), fest = abL.filter(e => e.stand !== 'ohne'), fv = fest.filter(e => e.stand === 'verglichen'), app = R.filter(r => r.app), ae = app.flatMap(r => r.l.filter(e => e.j === j && e.art !== 'heute')), av = ae.filter(e => e.stand === 'verglichen'), ag = av.filter(e => e.art === 'rueck'), ao = ae.filter(e => e.stand === 'offen' && e.art === 'rueck');
  const einzel = R.filter(r => !r.app).map(r => Object.assign({ id: r.id, name: r.n, quelle: r.q, e: r.e, geld: r.geld, wochen: r.wochen.length, seit: r.seit, bis: r.bis, luecken: r.luecken || 0, gesichertAb: r.gesichertAb || null, spaetVoll: r.spaetVoll || 0, was: r.was }, r.sum[j]));
  const mitV = app.filter(r => r.wochen.length >= REGEL_MIN), gruppe = app.length ? Object.assign({ id: 'app', name: 'Bahnhöfe der App' + (mitV.length ? ' (' + mitV.map(r => r.app).join(', ') + ')' : ''), quelle: 'Wochen, die die App selbst festgehalten hat', e: 'Std.', geld: false, luecken: 0, wochen: Math.max(...app.map(r => r.wochen.length)), seit: app[0].seit, bis: app[0].bis, was: ['Woche', 'Wochen'],
    gesichertAb: app.map(r => r.gesichertAb).filter(Boolean).sort()[0] || null, spaetVoll: 0 }, zstat(ag), { probe: Object.assign(zstat(av), { ungesichert: av.length - ag.length, einfach: null, besser: null, offen: ae.filter(e => e.stand === 'offen' && e.art === 'probe').length }), kernN: app.reduce((n, r) => n + r.sum[j].kernN, 0),
    erster: av.length ? null : app.map(r => r.sum[j].erster).filter(Boolean).sort()[0] || null, offen: ao.length, offenAb: ao.length ? ao.map(e => e.faellig).sort()[0] : null, luecke: ae.filter(e => e.stand === 'luecke' && e.art === 'rueck').length }) : null;
  const zeilen = [...einzel, ...(gruppe ? [gruppe] : [])], su = (l, f) => l.reduce((n, q) => n + f(q), 0);
  const vorbei = fest.filter(e => e.stand !== 'offen'), wochen = new Set(fv.map(e => e.von)).size, uN = su(zeilen, q => q.probe.n), uS = su(zeilen, q => q.n);
  return { j, frist: F, fen: zfen(j), rueck: zeilen, abL,
    /* von der App vorher geschrieben */
    ab: { n: fest.length, abgelaufen: vorbei.length, vergleichbar: fv.length, luecke: vorbei.length - fv.length, ohne: abL.length - fest.length, wochen, erster: zerster(j, fest), genau: wochen >= GENAU_AB ? zstat(fv) : null },
    /* heute nachgerechnet: n = mit Ergebnis ; gesichert = die Wochen davor standen am Vorhersagetag schon so in der App ; spaet = sie kamen später oder wurden geändert (oder es ist nicht belegbar) */
    uebung: { n: uN, gesichert: uS, spaet: uN - uS }, vergleiche: fv.length };
}
/** Die Genauigkeit in einem Satz: k = nicht (kein vergleichbarer Fall) · wenig (unter 5 Wochen) · gemessen. Nur „gemessen“ nennt eine Zahl. */
function zgenau(Z) {
  const A = Z.ab, F = Z.frist, E = A.erster; if (A.genau) return { k: 'gemessen', wort: `im Mittel ${std(A.genau.mittel)} daneben`, satz: `Das sind ${zpct(A.genau.pct)} der Ansage, gemessen an ${zahl(A.vergleichbar, 'Fall', 'Fällen')} aus ${zahl(A.wochen, 'Woche', 'Wochen')}. Größte Abweichung: ${std(A.genau.max)}.` };
  if (A.vergleichbar) return { k: 'wenig', wort: 'noch keine Aussage', satz: `Verglichen ${A.wochen === 1 ? 'ist erst 1' : `sind erst ${A.wochen}`} von ${GENAU_AB} nötigen Wochen. Die Abweichungen stehen bei den abgegebenen Vorhersagen.` };
  const wann = E.tag ? (E.da ? `Erster Vergleich ab ${deT(E.tag)}.` : `Die erste Vorhersage der App für ${F.t} beginnt frühestens am ${deT(E.von)}: Vergleich ab ${deT(E.tag)}.`) : zdatStand() === 'ng' ? 'Das Register der App ist nicht gelesen.' : `Die App schreibt für ${F.t} noch keine Vorhersage: Darum gibt es noch keinen Tag für den ersten Vergleich.`;
  return { k: 'nicht', wort: 'nicht gemessen', satz: `${A.luecke ? `${zahl(A.luecke, 'Frist ist', 'Fristen sind')} abgelaufen, aber das Ergebnis ist noch nicht vollständig gemessen. ` : ''}Nötig sind ${znoetig(Z.j)} gemessene Wochen: ${REGEL_MIN} vor der Vorhersage und ${F.n} danach. ${wann}` };
}
/* Warum eine Reihe für dieses Fenster keine Übung mit Ergebnis hat, oder warum ihre Übungen nicht gesichert sind. */
function zgrund(q, j) {
  const F = FRIST[j], P = q.probe || { n: 0, ungesichert: 0 }, t = [];
  if (!P.n) t.push(`${zahl(q.wochen, 'gemessene Woche', 'gemessene Wochen')}, nötig sind ${REGEL_MIN + F.n} (${REGEL_MIN} davor, ${F.n} danach)`);
  else if (P.ungesichert) t.push(`${P.n === 1 ? 'Die Daten' : P.ungesichert === P.n ? 'Bei allen ' + P.n + ' kamen Daten' : `Bei ${P.ungesichert} von ${P.n} kamen Daten`} der Wochen davor ${P.n === 1 ? 'kamen ' : ''}erst nach dem Vorhersagetag in die App oder wurden danach geändert`);
  if (q.luecke) t.push(`${zahl(q.luecke, 'Übung hat', 'Übungen haben')} eine gesicherte Grundlage, aber kein Ergebnis: Für die Zielwoche fehlen die Meldungen`);
  if (q.offen) t.push(`${zahl(q.offen, 'Übung', 'Übungen')} mit gesicherter Grundlage ${q.offen === 1 ? 'läuft' : 'laufen'} noch bis ${deT(q.offenAb)}`);
  return t.join('. ');
}
/* Alle Einträge des Registers, neueste zuerst: abgegeben, Übungen, heute. */
function zregister() { const R = zreihen(); return [...zfest(), ...R.flatMap(r => r.l)].sort((a, b) => a.tag < b.tag ? 1 : a.tag > b.tag ? -1 : a.j - b.j); }
const zreihe = id => zreihen().find(r => r.id === id) || null;

/* ---------- Motor 7 · Kosten: Schätzung gegen Ist, an denselben Fahrten ----------
   Ist = der freigegebene Betrag der Tankanfrage (den Betrag auf dem Beleg hält die App nicht als Zahl fest).
   A  Schätzung der App: der Vorschlag, der in der Anfrage steht.
   B  Schätzung des Entwurfs mit den Kilometern derselben Anfrage: einfache Strecke × 2 × Tarif (dieselbe Formel wie KOSTEN.von).
   C  Schätzung wie in den Wegen der Simulation, aber ehrlich nach der Zeit: Entfernung nur aus FRÜHEREN Anfragen
      (eigene Fahrten zur selben Baustelle, sonst die Mitte der Kollegen, sonst fehlt sie). */
let ZKOST = null;
function kostenVergleich() {
  if (ZKOST) return ZKOST; if (!ZEITD || !ZEITD.tank || typeof KOSTEN === 'undefined' || !KOSTEN.T) return null;
  const T = KOSTEN.T, tarifDa = [T.preis, T.verbrauch, T.toleranz].every(Number.isFinite),   /* ohne Preis (nicht gelesen oder fürs Profil verdeckt) keine eigene Schätzung: nie mit 0 gerechnet */
    bet = km => zr2(km * (1 + T.toleranz / 100) * T.verbrauch / 100 * T.preis), Z = ZEITD.tank.zeilen, hat = (m, k) => { if (!m.has(k)) m.set(k, []); return m.get(k); };
  const A = Z.filter(q => q[6][1] != null && q[6][2] != null).map(q => ({ tag: q[0], est: q[6][1], ist: q[6][2] }));
  const B = Z.filter(q => tarifDa && q[3] > 0 && q[6][2] != null).map(q => ({ tag: q[0], est: bet(q[3] * 2), ist: q[6][2] }));
  const eigen = new Map(), je = new Map(), Cl = []; let ohneKm = 0, ohneOrt = 0;
  if (tarifDa) for (const tag of [...new Set(Z.map(q => q[0]))].sort()) {                                    // Tag für Tag: Geschätzt wird nur mit dem, was an den Tagen davor da war
    const heute = Z.filter(q => q[0] === tag);
    for (const q of heute) { if (q[6][2] == null) continue; if (q[2] < 0) { ohneOrt++; continue; } const e = eigen.get(q[1] + '|' + q[2]), k = je.get(q[2]), w = e ? { km: zmed(e), art: 'eigen' } : k ? { km: zmed(k), art: 'geschaetzt' } : null; if (!w) { ohneKm++; continue; } Cl.push({ tag, est: bet(w.km * 2), ist: q[6][2], art: w.art }); }
    for (const q of heute) if (q[3] > 0 && q[2] >= 0) { hat(eigen, q[1] + '|' + q[2]).push(q[3]); hat(je, q[2]).push(q[3]); }
  }
  const sum = l => { const a = l.map(x => Math.abs(x.ist - x.est)), si = l.reduce((n, x) => n + x.ist, 0), se = l.reduce((n, x) => n + x.est, 0), gr = l.reduce((m, x) => !m || Math.abs(x.ist - x.est) > Math.abs(m.ist - m.est) ? x : m, null), rel = l.filter(x => x.est > 0).map(x => Math.abs(x.ist - x.est) / x.est * 100);
    return { n: l.length, mittel: l.length ? zr2(zmittel(a)) : null, pct: l.length && se ? zr1(a.reduce((x, y) => x + y, 0) / se * 100) : null, mitte: rel.length ? zr1(zmed(rel)) : null, max: gr ? zr2(Math.abs(gr.ist - gr.est)) : null, maxPct: gr && gr.est ? zr1((gr.ist - gr.est) / gr.est * 100) : null, maxTag: gr ? gr.tag : null,
      richtung: l.length && se ? zr1((si - se) / se * 100) : null, nah: l.filter(x => Math.abs(x.ist - x.est) <= Math.max(1, x.est * .05)).length, est: zr2(se), ist: zr2(si), von: l.length ? l[0].tag : null, bis: l.length ? l[l.length - 1].tag : null }; };
  const mitIst = Z.filter(q => q[6][2] != null).length;
  return (ZKOST = { A: sum(A), B: sum(B), C: Object.assign(sum(Cl), { eigen: Cl.filter(x => x.art === 'eigen').length, geschaetzt: Cl.filter(x => x.art === 'geschaetzt').length, ohneKm, ohneOrt }), alle: ZEITD.tank.alle, mitBetrag: Z.length, mitIst, ohneIst: Z.length - mitIst,
    ohneKmB: Z.filter(q => q[6][2] != null && !(q[3] > 0)).length, belege: ZEITD.tank.belege, belegeMitZahl: ZEITD.tank.belegeMitZahl, bett: ZEITD.bett, tarif: T, tarifDa, von: Z.length ? Z[0][0] : null, bis: Z.length ? Z[Z.length - 1][0] : null });
}
/* Die Annahmen der Probe (geteilter Stand, stand.js). R.kette() rechnet die laufende Woche mit dem Rechenkern der App und den Annahmen:
   je Bahnhof die Minuten, die durch die Annahmen wegfallen, dazu die Lage der Woche vorher (v, Ausgangsplan) und danach (d). null = es wird gerechnet. */
function annahmen() {
  const n = typeof AN !== 'undefined' && AN.zahl ? AN.zahl() : 0, art = n ? 'an' : 'plan', text = n === 1 ? 'mit deiner Annahme' : n ? 'mit deinen ' + n + ' Annahmen' : 'Wochenplan der App';
  if (typeof R === 'undefined' || !R || typeof R.kette !== 'function') return { art, n, text, da: false };
  let k; try { k = R.kette(); } catch (e) { k = undefined; }
  if (k === null) { let w = null; try { w = typeof R.woche === 'function' ? R.woche() : null; } catch (e) { w = null; } return w && w.gelesen === false ? { art, n, text, da: false, grund: w.grund || '' } : { art: 'rechnet', n, text }; }
  if (!k || !Array.isArray(k.kette)) return { art, n, text, da: false };
  const L = k.lage || {};
  return { art, n, text, da: true, g: k.kette.map(g => ({ nr: g.nr, min: +g.min || 0 })), v: L.v || null, d: L.d || null };
}

/* ---------- „+1 Std.“: eine rote Zeile der Vorschau der App und der gerechnete Fall dazu ----------
   Die App nennt je Zeile eine Schicht (ein Objekt). Regel: Die Zeile gehört zu dem gerechneten Fall, dessen Umfang im Rechenkern
   (ZUSATZ.kern.faelle[id].ids, über ZUSATZ.kern.eo zum Objekt) genau diese Schicht enthält. Dann kommen die Stunden „ohne Handeln“ und der früheste Beginn
   aus R.fall(id): dieselbe Rechnung wie in der Simulation, mit denselben Annahmen (AN). Es zählt der Schritt des Weges für diese Schicht (Minuten, Beginn).
   Gibt es keinen solchen Fall, bleibt der Text der App und heißt „laut Vorschau der App, auf derselben Kopie gerechnet“ (kern/kommt-neu.mjs: zur Uhr der Kopie, mit dem berichtigten Rechner). null von R = es wird gerechnet: nie eine alte Zahl. */
const APP_SATZ = / ?Ohne Handeln gehen ab /;   // so beginnt in der App der Satz mit den Stunden einer Schicht ohne vollständiges Team
let KFALL = null;
function kfall(oi) {
  if (!KFALL) { KFALL = new Map(); const K = (typeof ZUSATZ !== 'undefined' && ZUSATZ && ZUSATZ.kern) || {}, eo = K.eo || {};
    for (const f of FALL) { const sp = (K.faelle || {})[f.id]; for (const id of (sp && Array.isArray(sp.ids) ? sp.ids : [])) { const o = eo[id]; if (o == null) continue; if (!KFALL.has(o)) KFALL.set(o, []); KFALL.get(o).push(f.id); } } }
  const l = KFALL.get(oi) || []; if (!l.length) return null; const mein = faelle().map(f => f.id); return l.find(id => mein.includes(id)) || l[0];   // zuerst ein Fall, den das Profil selbst führt
}
const uhrK = m => KERN.berlinTeile(m).uhr;
/* der Weg, den die Simulation für diesen Fall zuerst zeigt (wie rat() in a2-szene.js, hier für jede Kennung) */
const ratVon = id => { const i = ratIn(ALT(R.fall(id)), R.gegen(id)); return typeof GED !== 'undefined' && GED.rat ? GED.rat(id, i) : i; };
/* Die Schicht in einer Rechnung des Falls. Sind die Wege für diese Schicht gleich (Minuten und Beginn), gilt diese Zahl ; sonst der empfohlene Weg. */
function schichtIn(r, oi, rat) {
  if (!r) return { art: 'rechnet' }; if (!r.gelesen) return { art: 'ungelesen', text: r.grund || '' };
  const mit = ALT(r).map((o, i) => ({ i, w: ANFAHRT.alle(o.x).find(w => w.o === oi) })).filter(x => x.w);
  if (!mit.length) return { art: r.st > 0 || r.opt.length ? 'keinweg' : 'nichts', text: r.ohne && r.ohne.text ? r.ohne.text : '', wege: r.opt.length };
  let x = mit[0]; const je = mit.some(y => y.w.min !== x.w.min || y.w.beginn !== x.w.beginn);
  if (je && rat) { const e = rat(); x = mit.find(y => y.i === e) || x; }
  return { art: 'weg', w: x.w, i: x.i, je, wege: r.opt.length };
}
const schichtGleich = (a, b) => a.art === b.art && (a.art !== 'weg' || (a.w.min === b.w.min && a.w.beginn === b.w.beginn));
/* q = eine rote Zeile der App: [Titel, Text, Beginn der Schicht, was zu tun ist, Stunden, [Haus, Raum, Objekt]] */
function stundeZeile(q) {
  const oi = q[5] ? q[5][2] : null, id = oi != null && APP_SATZ.test(q[1] || '') && typeof R !== 'undefined' && R && typeof R.fall === 'function' ? kfall(oi) : null;
  if (!id) return { art: 'app', oi };
  const n = AN.zahl(), g = typeof NEHMEN !== 'undefined' && NEHMEN.von ? NEHMEN.von(id) : null, kz = { id, oi, n, mein: faelle().some(f => f.id === id), grund: String(q[1]).split(APP_SATZ)[0].trim() };
  /* in der Probe übernommen: Es gilt der übernommene Weg, bis er zurückgenommen oder verfallen ist */
  const gw = g && !g.verfallen && g.o && g.o.x ? g.o.x.wahl.find(w => w.o === oi && !(g.weg || []).includes(w.id)) : null;
  if (gw) return { ...kz, art: 'genommen', w: gw, g, sicher: typeof NEHMEN.sicherIds === 'function' && NEHMEN.sicherIds().has(gw.id), zugesagt: (g.per || []).every(q => !(q.ids || []).includes(gw.id) || q.stand === 'ja') };
  const z = schichtIn(R.fall(id), oi, () => ratVon(id)); let vor = null;
  /* mit Annahmen: dieselbe Schicht im Ausgangsplan, nur wenn sie dort anders steht */
  if (n && z.art !== 'rechnet' && z.art !== 'ungelesen') { const z0 = schichtIn(R.basis({ art: 'fall', id }), oi, null); if (z0.art !== 'rechnet' && z0.art !== 'ungelesen' && !schichtGleich(z, z0)) vor = z0; }
  return { ...kz, ...z, vor };
}
/* Zeile ohne eigenen Fall: Steht ihre Schicht im besten Plan der Woche? Dieselbe Rechnung wie „Der beste Plan“ in der Simulation (Plan A), mit denselben Annahmen.
   → null (steht nicht darin, oder nicht lesbar) | { art: 'rechnet' } (wird gerade gerechnet) | { art: 'weg', w } */
function planSchritt(oi) {
  if (oi == null || typeof R === 'undefined' || !R || typeof R.woche !== 'function') return null;
  const r = R.woche(); if (r === null) return { art: 'rechnet' }; if (!r.gelesen || !r.opt.length) return null;
  const w = r.opt[0].wahl.find(x => x.o === oi); return w && !ANFAHRT.zuSpaet(w) ? { art: 'weg', w } : null;
}
/* was zu tun ist, mit den Worten der App, aus dem gerechneten Schritt */
const stundeTun = w => [w.bes.length ? 'Ersatz einteilen (' + w.bes.map(b => b.fn).join(', ') + ')' : '', w.fz && ['uebergabe', 'neu'].includes(w.fz.art) ? w.fz.text : '', w.bes.some(b => b.uk && ['frei', 'suchen'].includes(b.uk.art)) ? 'Bett klären' : ''].filter(Boolean).join('; ');
/* Fahrzeit nicht gelesen: weder von der App noch aus der Entfernung noch von dir (dieselbe Regel wie in der Simulation, anfahrt.js) */
const fahrtOffen = w => ANFAHRT.schicht(w).wartet > 0;

/* ---------- Fenster: alle Arten von Warnungen, alle Arten von Mitteilungen, alle festgehaltenen Aufnahmen ---------- */
const nn = v => v == null ? '<span class="ngl">nicht gemessen</span>' : komma(v), SCHIEB = `<p class="kleinp znurk">${ico('arrow')}Die Tabelle ist breiter als das Telefon: zur Seite schieben.</p>`;
function fensterWarn() { const W = KOM.warn; if (!W) return fenster('Warnungen: Was wurde daraus?', '<p>Für dein Profil nicht sichtbar.</p>'); return fenster('Warnungen: Was wurde daraus?', `<p>${W.n} Warnungen des Zwillings vom ${deT(W.seit)} bis ${deT(W.bis)}. Geschlossen heißt: Es gab eine Folge. Offen nach der Frist heißt: bisher keine Folge.${W.lohnAussen ? ' Lohn bleibt außen und wird hier nicht gezählt.' : ''}</p>${SCHIEB}<div class="breit"><table class="tab ztab"><thead><tr><th>Art der Warnung</th><th>Gemeldet</th><th>Geschlossen</th><th>Std. bis dahin</th><th>Offen</th><th>Offen nach Frist</th><th>Erst nach der Frist gemeldet</th></tr></thead><tbody>${W.regeln.map(q => `<tr><td>${q[0]}</td><td>${q[1]}</td><td style="color:${q[2] ? C.mint : ''}">${q[2]}</td><td>${q[2] ? nn(q[3]) : '–'}</td><td>${q[4]}</td><td style="color:${q[5] ? C.rot : ''}">${q[5]}</td><td style="color:${q[6] ? C.gelb : ''}">${q[6]}</td></tr>`).join('')}</tbody></table></div><p class="kleinp">Std. bis dahin: die Mitte der Zeit von der ersten Meldung bis zum Schließen. „Erst nach der Frist gemeldet“ zählt ab dem ${deT(plusT(W.anlaufBis, 1))}: An den ersten beiden Tagen der Liste waren ${W.anlauf} Sachen schon überfällig, das ist kein Fehler der Vorhersage.</p><p class="kleinp">Geschlossen: ${W.erledigt} erledigt, ${W.still} werden nicht mehr gemeldet (das ist nicht dasselbe wie erledigt), bei ${W.ohneArt} ist die Art nicht festgehalten.</p><div class="paar" style="margin-top:14px">${kn('vmeld', 'Mitteilungen ansehen', 'bell', 'neben')}${kn('zu', 'Schließen', 'check')}</div>`); }
function fensterMeld() { const M = KOM.meld, P = { kritisch: 'dringend', wichtig: 'wichtig', info: 'zur Kenntnis' }; if (!M) return fenster('Mitteilungen: gelesen oder nicht?', '<p>Für dein Profil nicht sichtbar.</p>'); return fenster('Mitteilungen: gelesen oder nicht?', `<p>${M.n && M.von ? `${M.n.toLocaleString('de-DE')} Mitteilungen vom ${deT(M.von)} bis ${deT(M.bis)}` : 'Noch keine Mitteilung in dieser Zeit'}, ohne Unterhaltungen und ohne Lohn. Gezählt wird nur, was eingetragen ist: gelesen, zurückgezogen (nicht mehr nötig) oder keins von beiden.</p>${SCHIEB}<div class="breit"><table class="tab ztab"><thead><tr><th>Art der Mitteilung</th><th>Stufe</th><th>Gesendet</th><th>Gelesen</th><th>Zurückgezogen</th><th>Keins von beiden</th><th>Std. bis gelesen</th></tr></thead><tbody>${M.arten.map(q => `<tr><td>${q[0]}</td><td style="color:${q[1] === 'kritisch' ? C.rot : q[1] === 'wichtig' ? C.gelb : C.soft}">${P[q[1]] || q[1]}</td><td>${q[2].toLocaleString('de-DE')}</td><td>${q[3]}</td><td>${q[4]}</td><td>${q[5].toLocaleString('de-DE')}</td><td>${q[3] ? nn(q[6]) : '–'}</td></tr>`).join('')}</tbody></table></div><p class="kleinp">Bestätigt: ${M.bestaetigt}. Abgelehnt: ${M.abgelehnt}. Mit eigener Frist: ${M.mitFrist}. In der Kopie ist bei keiner Mitteilung eine Bestätigung, eine Ablehnung oder eine Frist eingetragen. Ob jemand ohne Lesezeichen gehandelt hat: nicht gelesen.</p><div class="paar" style="margin-top:14px">${kn('vwarn', 'Warnungen ansehen', 'warn', 'neben')}${kn('zu', 'Schließen', 'check')}</div>`); }
function fensterFest() { const N = KOM.n3, AW = ['sicher abwesend', 'Tage', 'beantragt', 'Tage', 'Schichten betroffen'], AD = ['Bedarf', 'eingeplant', 'Lücke', 'unsicher']; return fenster('Festgehaltene Vorhersagen', `<p>Die App hält jede Vorhersage mit ihrem Datum fest. Eine neue Vorhersage kommt als neue Zeile dazu. Eine alte Zeile wird nie überschrieben und nie gelöscht.</p><p>${N.n} Aufnahmen vom ${deT(N.von)} bis ${deT(N.bis)}, für ${N.wochen} Wochen. Fällig zum Vergleich: ${N.faellig}. Ausgewertet: ${N.auswertbar}.</p>${SCHIEB}${N.reihen.map(([m, kw, art, ab, l]) => `<h3 class="grp">KW ${kw} · Woche ab ${deT(m)} · ${art === 'abwesenheit' ? 'Abwesenheit' : 'Abdeckung'}</h3><div class="breit"><table class="tab ztab"><thead><tr><th>Festgehalten am</th>${(art === 'abwesenheit' ? AW : AD).map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${l.map((q, i) => `<tr><td>${deT(q[0])}</td>${q.slice(1).map((v, j) => `<td class="${i && v !== l[i - 1][j + 1] ? 'zneu' : ''}">${v == null ? 'nicht gelesen' : v}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="kleinp">${ab <= KOM.heute ? 'Die Woche ist vorbei. ' : ''}Vergleich mit dem Ist: ab ${deT(ab)}.${art === 'abdeckung' ? ' Lücke und Bedarf in Schichten.' : ' Personen und Tage.'} Hell markiert: Der Wert hat sich gegenüber dem Tag davor geändert.</p>`).join('')}<p class="hinw">${ico('info')}<span>${N.app.abwesenheit === N.app.abdeckung ? vorh(N.app.abwesenheit) : vorh(N.app.abwesenheit) + ' ' + vorh(N.app.abdeckung)} ${N.app.istFest ? '' : 'Womit später verglichen wird (das Ist), ist in der Kopie noch nicht festgelegt: nicht gelesen.'}</span></p><div class="paar" style="margin-top:14px">${kn('zu', 'Schließen', 'check')}</div>`); }

/* Das Register eines Fensters als Tabelle: jeder Eintrag mit Tag, Art, Zeit, Ansage, Ergebnis, Grundlage. Auch was abgelaufen ist, bleibt hier stehen. Beträge sieht nur die Geschäftsführung.
   Prozent steht nur bei abgegebenen Vorhersagen ; bei Übungen nur, wo der Betrag verdeckt ist (sonst wäre dort gar nichts zu sehen). */
const ARTW = { fest: 'abgegeben', rueck: 'Übung, gesichert', probe: 'Übung', heute: 'heute angesagt' }, zart = k => `<em class="zart a-${k}">${ARTW[k]}</em>`;
const zgeld = v => (typeof KOSTEN !== 'undefined' && KOSTEN.darf() ? KOSTEN.zahlE(v) : '<span class="ngl">Betrag verdeckt</span>'), zwertT = (geld, v) => v == null ? '<span class="ngl">nicht gelesen</span>' : geld ? zgeld(v) : std(v), zpct = v => v == null ? '' : komma(v) + ' %';
const zamT = e => (/T/.test(e.am) ? deM(e.am) : deT(e.am)), zkwT = (a, b) => (kwNr(a) === kwNr(b) ? 'KW ' + kwNr(a) : 'KW ' + kwNr(a) + ' bis KW ' + kwNr(b));
function fensterReg(j) {
  j = Math.max(0, Math.min(2, j | 0)); const F = FRIST[j], fen = zfen(j), R = zreihen(), von = id => R.find(r => r.id === id) || { n: id.slice(3) + ' ' + BHFN(+id.slice(3) - 1), geld: false, e: 'Std.' }, l = zregister().filter(e => e.j === j), gf = typeof KOSTEN !== 'undefined' && KOSTEN.darf(), Z = zfrist(j), G = zgenau(Z);
  const zeile = e => { const r = von(e.reihe), verd = r.geld && !gf, pc = e.abw != null && e.angesagt ? (e.abw > 0 ? '+' : e.abw < 0 ? '−' : '±') + zpct(Math.abs(zr1(e.abw / e.angesagt * 100))) : '', ab = e.art === 'fest';
    const da = e.stand === 'verglichen' ? zwertT(r.geld, e.ist) + (ab && e.berichtigt ? `<br><small>später ${e.berichtigt === 1 ? 'einmal' : e.berichtigt + ' Mal'} berichtigt</small>` : '') : e.stand === 'offen' ? '<span class="ngl">läuft noch</span>' : e.stand === 'ohne' ? '<span class="ngl">–</span>' : ab ? `<span class="ngl">erst ${e.gemessen} von ${zahl(F.n, 'Woche', 'Wochen')} gemessen</span>` : '<span class="ngl">nicht gelesen</span>';
    const grund = ab ? (e.annahmen ? `<small>${e.annahmen.slice(0, 1).map(vorh).join(' ') || 'nicht gelesen'}</small>` : '<span class="ngl">von der App nicht aufgeschrieben</span>') + (e.doppelt ? '<br><small>zählt nicht doppelt: Für dieselbe Zeit steht schon eine ältere da</small>' : '')
      : e.basis.length ? 'KW ' + kwNr(e.basis[0]) + (e.basis.length > 1 ? ' bis ' + kwNr(e.basis[e.basis.length - 1]) : '') + ' · ' + zahl(e.basis.length, 'Woche', 'Wochen') + (e.art === 'heute' ? '' : '<br><small class="zbel" data-spaet="' + (e.spaet == null ? '' : e.spaet) + '">' + (e.gesichert ? 'am Vorhersagetag schon so in der App' : e.spaet == null ? 'nicht belegbar, wann sie in die App kamen' : `${e.spaet} von ${zahl(e.zeilen, (r.was || ['Zeile'])[0], (r.was || ['', 'Zeilen'])[1])} später eingetragen oder geändert`) + '</small>') : '';
    return `<tr data-art="${e.art}" data-stand="${e.stand}" data-reihe="${e.reihe}"${ab ? ` data-q="${e.q}" data-doppelt="${e.doppelt}"` : ''}><td>${/T/.test(e.am || '') ? deT(e.tag) + '<br><small>' + e.am.slice(11, 16) + ' Uhr</small>' : deT(e.tag)}</td><td>${zart(e.art)}<br><small>${r.n}</small></td><td>${zkwT(e.von, e.bis)}<br><small>${zvb(e.von, plusT(e.von, 7 * F.n - 1))}</small><br><small>fällig ${deT(e.faellig)}</small></td><td>${e.angesagt == null ? '<span class="ngl">keine Zahl möglich</span>' : `<span class="zv">${zwertT(r.geld, e.angesagt)}</span>`}</td><td>${da}</td><td>${e.abw == null ? '<span class="ngl">–</span>' : verd ? `<b>${pc}</b>` : `<b>${r.geld ? (e.abw > 0 ? '+' : e.abw < 0 ? '−' : '±') + KOSTEN.zahlE(Math.abs(e.abw)) : vz(e.abw)}</b>${ab ? `<br><small>${pc}</small>` : ''}`}</td><td>${grund}</td></tr>`; };
  const n = k => l.filter(e => e.art === k).length, A = Z.ab, U = l.filter(e => e.art === 'rueck' || e.art === 'probe');
  return fenster('Alle Vorhersagen für ' + F.t, `<p><b>Genauigkeit: ${G.wort}.</b> ${G.satz}</p><p>${zart('fest')} hat die App vorher geschrieben. Sie wird nie geändert und bleibt stehen, auch wenn ihre Zeit vorbei ist. ${zart('probe')} ist heute nachgerechnet, nur mit den Wochen vor dem Vorhersagetag. Damals hat diese Zahl niemand gesehen: Sie zählt nicht. ${zart('rueck')} heißt: Die Wochen davor standen an dem Tag schon so in der App. Auch sie zählt nicht. ${zart('heute')} sagt die Regel jetzt an: Das Planspiel speichert nichts.</p>`
    + `<p class="kleinp" id="zregZahl">${F.t}: ${zdatStand() === 'ng' && !A.n ? 'abgegebene Vorhersagen nicht gelesen' : `${zahl(A.n, 'abgegebene Vorhersage', 'abgegebene Vorhersagen')}, ${zahl(A.abgelaufen, 'abgelaufene Frist', 'abgelaufene Fristen')}, ${zahl(A.vergleichbar, 'vergleichbarer Fall', 'vergleichbare Fälle')}${zdatStand() === 'ng' ? ' (ohne das Register der App: nicht gelesen)' : ''}`} · ${zahl(Z.uebung.n, 'Übung', 'Übungen')} im Rückblick, davon ${Z.uebung.gesichert} mit gesicherter Grundlage${U.length > Z.uebung.n ? ` · ${zahl(U.length - Z.uebung.n, 'weitere Übung', 'weitere Übungen')} ohne Ergebnis` : ''} · ${n('heute')} heute angesagt (${zvb(fen.von, fen.bis)}).</p>`
    + `<p class="kleinp">Regel: ${(R.find(r => r.regel) || {}).regel || 'nicht gelesen'}, mindestens ${REGEL_MIN} Wochen. Annahme der Regel: Die nächsten Wochen laufen wie die Mitte der letzten Wochen. Feiertage, neue Aufträge und Ausfälle rechnet sie nicht ein. Gerechnet wird in ganzen Wochen ab Montag. Gesichert heißt: Keine Zeile der Wochen davor wurde am Vorhersagetag oder später angelegt oder geändert. Einen älteren Stand bewahrt die App nicht auf, gelöschte Zeilen sind nicht zu sehen.</p>${SCHIEB}`
    + `<div class="breit"><table class="tab ztab zregtab" data-j="${j}"><thead><tr><th>Vorhersagetag</th><th>Art und Reihe</th><th>Für</th><th>Angesagt</th><th>Eingetroffen</th><th>Abweichung</th><th>Grundlage</th></tr></thead><tbody>${l.map(zeile).join('')}</tbody></table></div>`
    + `<p class="kleinp">${gf ? '' : 'Beträge sehen nur Geschäftsführung und Administrator: Hier steht die Abweichung in Prozent der Ansage. '}Prozent heißt: gemessen an der Ansage.</p><div class="paar" style="margin-top:12px">${kn('zu', 'Schließen', 'check')}</div>`);
}
/* ---------- Anmelden: erst beim ersten Kopf, weil die Verteiler (ACT, TAFEL, SIGX, TAKTE, LEGX, PRUEF) später im Entwurf stehen ---------- */
let KOMAN = false;
function komStart() {
  if (KOMAN) return; KOMAN = true;
  $('rechts').insertAdjacentHTML('beforebegin', '<div id="zband" role="status"></div>');   /* eine Zeile, ein Stand: oben im Kopf */ $('werte').insertAdjacentHTML('afterend', '<button id="zst" data-do="zstand" title="Welche Zeit zeigen diese Zahlen?"></button>');
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.id = 'komK'; document.querySelector('#welt svg').appendChild(g);
  SIGX.push(komSig); TAKTE.push(komTakt); Object.assign(ACT, KOMACT);
  LEGX.push(({ li, pk }) => `<h3 class="grp">Zeit: Was war, was ist, was kommt?</h3><div class="lg">${li(C.mint, '', ZST.best, 'So stand es in der Kopie von ' + UM + ' Uhr. Linie durchgezogen.')}${li(C.blau, '', ZST.wdg, 'Vergangenes läuft noch einmal ab. Blau, durchgezogen.')}${li(C.gelb, 'stroke-dasharray="1 9"', ZST.vor, 'Gerechnet, noch nicht passiert. Gelb, gepunktet. Die Uhr steht auf dem Weg.')}${pk(C.gelb, ZST.aus, 'Die Verbindung zur App ist unterbrochen. Neueres kann fehlen.')}</div><h3 class="grp">Vorhersage gegen Ist</h3><div class="lg">${pk(C.gelb, ARTW.fest, 'Die App hat die Vorhersage vorher geschrieben, für 1, 4 oder 13 ganze Wochen. Sie wird nie geändert. Nur sie misst die Genauigkeit.')}${pk(C.soft, ARTW.probe, 'Heute nachgerechnet. Die Wochen davor kamen später in die App oder wurden geändert. Zählt nicht.')}${pk(C.blau, ARTW.rueck, 'Heute nachgerechnet, und die Wochen davor standen am Vorhersagetag schon so in der App. Zählt auch nicht.')}${pk(C.gelb, ARTW.heute, 'Das sagt die Regel jetzt. Das Planspiel speichert nichts.')}${pk(C.lila, 'Kosten: Schätzung gegen Ist', 'Dieselbe Fahrt, zwei Zahlen. Beträge sehen nur Geschäftsführung und Administrator.')}</div>`);
  PRUEF.push(['Zeit: Wiedergabe, Stand, Vorhersage', [['Über der Karte: „Nicht verbunden“, Datum der Kopie und was du gerade siehst', () => { profil('gf'); act('zstand'); }], ['Verbindung unterbrechen (Probe): Die letzte empfangene Angabe bleibt stehen', () => { profil('gf'); act('live'); act('trennen'); }], ['Vorschau: +1 Std., heute, 7, 30 und 90 Tage mit ihrem letzten Tag, Stunden für 1, 4 und 13 Wochen, mit Grundlage, Annahmen und Unbekanntem', () => { profil('gf'); S.vk = 0; S.vm = 1; modus(3); }], ['+1 Std.: Stunden und frühester Beginn wie in der Simulation, mit „Vorschläge ansehen“', () => { profil('gf'); S.vk = 0; S.hor = 0; S.vm = 1; modus(3); }], ['Vorhersage gegen Ist: eine gemessene Woche noch einmal vorhersagen (Übung)', () => { profil('gf'); S.vk = 1; zauf('ist-woche'); modus(3); }], ['Vier Zahlen je Fenster (1, 4, 13 Wochen): abgegeben, abgelaufen, vergleichbar, Übungen im Rückblick ; „Genauigkeit: nicht gemessen“, solange nichts vergleichbar ist', () => { profil('gf'); S.vk = 1; S.vkh = 0; modus(3); }], ['Register: jede Vorhersage mit Tag, Frist, Grundlage und Ergebnis', () => { profil('gf'); S.vk = 1; modus(3); act('vreg:0'); }], ['Kosten: Schätzung gegen Ist an denselben Fahrten, und was für Nächte fehlt', () => { profil('gf'); S.vk = 1; modus(3); act('vkost'); }]]]);
  new MutationObserver(komKarteBald).observe($('welt'), { attributes: true, attributeFilter: ['style'] });
}
/* Motor 6 im Fenster „Die neun Motoren“: der Satz von jetzt, mit dem Ergebnis des Nachrechnens */
if (typeof MSATZ !== 'undefined') {
  /* Vier Zahlen, nie gemischt: abgegeben, abgelaufen, vergleichbar, Übungen. Nur vergleichbare Fälle messen die Genauigkeit. */
  MSATZ.kommt = () => { let F = null; try { F = KOM && kernDa() ? [0, 1, 2].map(zfrist) : null; } catch (x) { F = null; }
    if (!F) return RE.m.kommt.satz + ' Vorhersage gegen Ist: nicht gelesen.'; const su = f => F.reduce((n, q) => n + f(q), 0), v = su(q => q.ab.vergleichbar), ng = zdatStand() === 'ng';
    return RE.m.kommt.satz + ` Vergleichbare Fälle: ${F.map(q => (ng && !q.ab.n ? 'nicht gelesen' : q.ab.vergleichbar) + ' für ' + q.frist.t).join(', ')}. Abgegeben: ${su(q => q.ab.n)}, abgelaufen: ${su(q => q.ab.abgelaufen)}${ng ? ' (ohne das Register der App: nicht gelesen)' : ''}, Übungen im Rückblick: ${su(q => q.uebung.n)}.${v ? '' : ' Genauigkeit: nicht gemessen.'}`; };
  /* Motor 7: Schätzung gegen Ist, nur Anzahl und Prozent (Beträge stehen im Bildschirm „Kosten und Erlöse“) */
  if (!MSATZ.kosten) MSATZ.kosten = () => { let K = null; try { K = kostenVergleich(); } catch (x) { K = null; }
    return RE.m.kosten.satz + (K && K.A.n ? ` Schätzung gegen Ist: ${K.A.n} Fahrten verglichen, im Mittel ${komma(K.A.pct)} % daneben. Nächte: 0 Vergleiche.` : ' Schätzung gegen Ist: 0 Vergleiche.'); };
}
const KOMMT = { zustand, zahlenZustand, rueck, jeHeute, annahmen, ketteDamals, UHR_BEI, wochen: KWOCHEN, stundeZeile, kfall, zreihen, zreihe, zfehltT, zfest, zfrist, zgenau, zerster, zdatStand, zfen, zregister, zgrund, kostenVergleich, fensterReg, kern: () => !!KOM && kernDa(), hbis: HBIS, FRIST, GENAU_AB, REGEL_MIN, IST_AB, TANK_AB, zeit: ZEITD }; window.KOMMT = KOMMT;
