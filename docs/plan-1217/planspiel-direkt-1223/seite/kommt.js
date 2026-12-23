/* ---------- F-KOM · Wiedergabe, bestätigter Stand, Vorhersage · Vorhersage gegen Ist (Motor 6) ----------
   Drei Zustände der Zeit, überall mit demselben Wort und demselben Zeichen:
     Wiedergabe  = Vergangenes läuft noch einmal ab            (blau, durchgezogen, Zeichen „noch einmal“)
     Bestätigter Stand = so stand es in der Kopie von 14:03 Uhr (grün, durchgezogen, voller Punkt ; „Bestätigt“ allein heißt schon Bahnhof 3)
     Vorhersage  = gerechnet, noch nicht passiert               (gelb, gepunktet, offener Ring ; die Uhr steht)
   Der Entwurf ist nicht verbunden. „Live“ steht nirgends ; nur die Tafel der Wiedergabe sagt einmal, wann die App dieses Wort zeigt.
   Daten: ZUSATZ.kom (echt/bau/zusatz-kom.json: nur Zähler, Daten, Uhrzeiten). Gerechnet wird im Entwurf selbst, mit dem Rechenkern der App (KERN). */
const KOM = (typeof ZUSATZ !== 'undefined' && ZUSATZ && ZUSATZ.kom) || null;
Object.assign(S, { vk: 0, vkw: -1, vka: 0, vkh: 0 });   // Vorschau: Reiter, gewählte Woche der Rückschau, Wissen (0 Wochen davor, 1 damals), Frist der Tabelle
const deT = t => t ? t.slice(8, 10) + '.' + t.slice(5, 7) + '.' + t.slice(0, 4) : '', deK = t => t ? t.slice(8, 10) + '.' + t.slice(5, 7) + '.' : '', deM = t => t ? deT(t) + ', ' + t.slice(11, 16) + ' Uhr' : '';
const plusT = (t, n) => { const d = new Date(t + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const kwNr = t => { const d = new Date(t + 'T12:00:00Z'), w = new Date(d); w.setUTCDate(d.getUTCDate() + 3 - ((d.getUTCDay() + 6) % 7)); const j = new Date(Date.UTC(w.getUTCFullYear(), 0, 4)); return 1 + Math.round(((w - j) / 864e5 - 3 + ((j.getUTCDay() + 6) % 7)) / 7); };
const vz = v => (v > 0 ? '+' : v < 0 ? '−' : '±') + komma(Math.abs(v)), mitte = l => l.length ? Math.round(l.reduce((s, x) => s + x, 0) / l.length * 10) / 10 : null;
const tagZeit = i => zeitF(FAKT[i]), KOPIE = () => AN.stand + ' Uhr', HKURZ = ['+1 Std.', 'Heute', '7 Tage', '30 Tage', '90 Tage'];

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
const seitText = s => 'seit ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' Min.';
function zband() {
  const b = $('zband'); if (!b) return; const L = S.live, a = L && L.aus, z = zustand(); let h, cl = '';
  if (a && !a.da) { cl = 'aus'; h = `<span class="zb1">${ico('warn')}<b>Datenstrom unterbrochen</b><em class="zprobe">Probe</em></span><span class="zb2">Letzte empfangene Angabe: <b id="zbLetzt">${tagZeit(a.bei)}</b> <i>·</i> <span id="zbSeit" aria-hidden="true">${seitText(a.s || 0)}</span> <i>·</i> Neueres kann fehlen</span><button class="zbk" data-do="verbinden">${ico('radio')}Wieder verbinden</button>`; }
  else if (a) { const n = a.echt - a.bei; cl = 'da'; h = `<span class="zb1">${ico('check')}<b>Wieder verbunden</b><em class="zprobe">Probe</em></span><span class="zb2">Es gibt Neueres: <b id="zbNeu">${zahl(n, 'Eintrag', 'Einträge')}</b> bis ${tagZeit(a.echt)} <i>·</i> Die Stadt zeigt noch <b id="zbLetzt">${tagZeit(a.bei)}</b></span><button class="zbk" data-do="nachholen">${ico('next')}${zahl(n, 'Eintrag', 'Einträge')} nachholen</button>`; }
  else h = `<button class="zb1" data-do="zstand" title="Woher kommen die Daten, und welche Zeit sehe ich?"><i class="zoff"></i><b>Nicht verbunden</b><span>Kopie vom ${KOPIE()}</span></button><button class="zb3" data-do="zstand" title="Welche Zeit sehe ich?"><small>Du siehst</small>${zchip(z.k, z.t)}</button>`;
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
  mess.forEach((p, k) => { try { const L = p.getTotalLength(), q = p.getPointAtLength(L * UHR_BEI); if (L > 0 && uhr[k]) uhr[k].setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) scale(${sz.toFixed(3)})`); } catch (e) { /* alter Browser: die Uhr bleibt auf dem geraden Weg */ } });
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
  return ['K', S.vk, S.vkw, S.vka, S.vkh, a ? (a.da ? 'd' : 'a') + a.bei : '', L ? 'L' : ''].join(',');
}
/* Solange der Datenstrom unterbrochen ist, läuft die Quelle weiter: Es kommt nur nichts mehr an. */
function komTakt(dt, frei) {
  const L = S.live, a = L && L.aus; if (!a || a.da) return false;
  if (frei && a.echt < NF - 1) { a.ph += dt * S.tempo; if (a.ph >= 2.8) { a.echt++; a.ph = 0; } }
  const s = Math.floor((performance.now() - a.t0) / 1000); if (s !== a.s) { a.s = s; document.querySelectorAll('#zbSeit,.zSeit').forEach(e => { e.textContent = seitText(s); }); }
  return true;
}
const zwischen = (x, von, bis) => bis < von ? 0 : ZK[x][bis] - (von > 0 ? ZK[x][von - 1] : 0);
const KOMACT = {
  trennen() { const L = S.live; if (!L || L.aus) return; L.aus = { bei: L.i, echt: L.i, ph: L.ph, t0: performance.now(), s: 0, hielt: L.halt, da: false }; L.halt = true; L.nach = null; malen({ alles: true, oben: true }); },
  verbinden() { const L = S.live, a = L && L.aus; if (!a || a.da) return; if (a.echt === a.bei) { L.halt = a.hielt; L.aus = null; malen({ alles: true, oben: true }); return toast('Wieder verbunden. In der Zwischenzeit ist nichts angekommen.'); } a.da = true; malen({ alles: true, oben: true }); },
  nachholen() { const L = S.live, a = L && L.aus; if (!a || !a.da) return; const von = a.bei + 1, bis = a.echt, n = bis - von + 1, zu = zwischen('zu', von, bis), ab = zwischen('ab', von, bis), pl = zwischen('pl', von, bis), be = zwischen('be', von, bis);
    L.nach = { von, bis, n, zu, ab, pl, be, so: Math.max(0, n - zu - ab - pl - be), alt: a.bei }; L.i = bis; L.ph = 0; L.halt = a.hielt; L.aus = null; malen({ alles: true, oben: true });
    toast(`Nachgeholt: ${zahl(n, 'Eintrag', 'Einträge')} bis ${tagZeit(bis)}. Die Stadt zeigt wieder den neuesten Stand.`); },
  livehalt() { const L = S.live; if (!L) return; if (L.aus) return toast(L.aus.da ? 'Es gibt Neueres. Tippe auf „nachholen“, dann läuft die Wiedergabe weiter.' : 'Der Datenstrom ist unterbrochen (Probe). Tippe auf „Wieder verbinden“.'); L.halt = !L.halt; tafelR(); takt(); return wecken(); },
  zstand() { const z = zustand(); return fenster('Welche Zeit sehe ich?', `<p>Dieser Entwurf ist <b>nicht verbunden</b>. Er zeigt eine Kopie der App vom <b>${KOPIE()}</b>. Alles, was du siehst, gehört zu einem von drei Zuständen. Sie sehen überall gleich aus.</p><div class="zerkl">${[['best', UM + ' Uhr', 'So stand es in der Kopie. Linie durchgezogen, voller Punkt.'], ['wdg', 'Vergangenes', 'Echte Einträge der Kopie laufen noch einmal ab. Es passiert nichts Neues.'], ['vor', 'noch nicht passiert', 'Gerechnet aus Plan, Fristen und gemessenen Wochen. Linie gepunktet, die Uhr steht.']].map(([k, t, x]) => `<div>${zchip(k, t)}<p>${x}</p></div>`).join('')}</div><p>Gerade siehst du: ${zchip(z.k, z.t)}</p><p class="hinw">${ico('info')}<span>Reißt der Datenstrom ab, bleibt die letzte empfangene Angabe stehen und wird so genannt. Eine Probe ist lila und ändert nichts.</span></p><div class="paar" style="margin-top:14px">${kn('legende', 'Ganze Legende', 'info', 'neben')}${kn('zu', 'Schließen', 'check')}</div>`); },
  vk(n) { S.vk = n ? 1 : 0; return malen({ oben: true }); }, vkw(n) { S.vkw = n; return tafelR(); }, vka(n) { S.vka = n ? 1 : 0; return tafelR(); }, vkh(n) { S.vkh = n; return tafelR(); },
  vwarn() { return fensterWarn(); }, vmeld() { return fensterMeld(); }, vfest() { return fensterFest(); },
  /* „Wege ansehen“: derselbe Fall in der Simulation (dieselbe Tür wie im Autopilot). Führt das Profil den Fall nicht selbst, zeigt ihn die Geschäftsführung. */
  /* „Im besten Plan ansehen“: der Plan der ganzen Woche in der Simulation (Plan A), derselbe Rechner und dieselben Annahmen */
  vplan() { zuF(); S.sim = 3; S.wert = 0; S.ph = 0; return S.modus === 2 ? malen({ alles: true, oben: true }) : modus(2); },
  vfall(n, v) { if (!FALLE(v)) return; if (typeof ACT.gedFall === 'function') return ACT.gedFall(n, v); zuF(); if (!faelle().some(f => f.id === v)) S.profil = 'gf'; fallSetzen(v, null, false); S.sim = 0; kopf(); modus(2); },
};

/* ---------- Eigene Zeitleiste der Vorschau: fünf Zeiträume, gepunktet, links der bestätigte Stand ---------- */
const ZEIT3 = {
  leiste() { const H = RE.m.kommt.k.h, max = H.length - 1, z = $('zug'), jz = $('jetztM'); z.min = 0; z.max = max; z.step = 1;
    $('marken').innerHTML = H.map((v, i) => `<button data-do="hor:${i}" class="${i === S.hor ? 'an' : ''}${i === 0 ? ' li' : i === max ? ' re' : ''}" style="left:${i / max * 100}%" title="${v.t}: ${v.n} ${v.k === '1h' ? 'sofort nötig' : 'Fristen'}">${HKURZ[i]}</button>`).join('');
    jz.hidden = false; jz.style.left = '0%'; jz.dataset.t = 'Stand ' + UM; ZEIT3.takt(); },
  takt() { const max = RE.m.kommt.k.h.length - 1, z = $('zug'); z.value = S.hor; z.setAttribute('aria-valuetext', 'Vorhersage: ' + HKURZ[S.hor]); $('gleis').style.setProperty('--pz', S.hor / max * 100 + '%'); $('uhrT').textContent = ZST.vor; $('uhrZ').textContent = HKURZ[S.hor];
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
/* Die Annahmen der Probe (geteilter Stand, stand.js). R.kette() rechnet die laufende Woche mit dem Rechenkern der App und den Annahmen:
   je Bahnhof die Minuten, die durch die Annahmen wegfallen, dazu die Lage der Woche vorher (v, Ausgangsplan) und danach (d). null = es wird gerechnet. */
function annahmen() {
  const n = typeof AN !== 'undefined' && AN.zahl ? AN.zahl() : 0, art = n ? 'an' : 'plan', text = n === 1 ? 'mit deiner Annahme' : n ? 'mit deinen ' + n + ' Annahmen' : 'Ausgangsplan';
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
const ratVon = id => { const g = R.gegen(id), i = g && g.gelesen && g.rat ? g.rat - 1 : 0; return typeof GED !== 'undefined' && GED.rat ? GED.rat(id, i) : i; };
/* Die Schicht in einer Rechnung des Falls. Sind die Wege für diese Schicht gleich (Minuten und Beginn), gilt diese Zahl ; sonst der empfohlene Weg. */
function schichtIn(r, oi, rat) {
  if (!r) return { art: 'rechnet' }; if (!r.gelesen) return { art: 'ungelesen', text: r.grund || '' };
  const mit = r.opt.map((o, i) => ({ i, w: o.wahl.find(w => w.o === oi) })).filter(x => x.w);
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
  if (gw) return { ...kz, art: 'genommen', w: gw, g, sicher: typeof NEHMEN.sicherIds === 'function' && NEHMEN.sicherIds().has(gw.id) };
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
  const w = r.opt[0].wahl.find(x => x.o === oi); return w ? { art: 'weg', w } : null;
}
/* was zu tun ist, mit den Worten der App, aus dem gerechneten Schritt */
const stundeTun = w => [w.bes.length ? 'Ersatz einteilen (' + w.bes.map(b => b.fn).join(', ') + ')' : '', w.fz && ['uebergabe', 'neu'].includes(w.fz.art) ? w.fz.text : '', w.bes.some(b => b.uk && ['frei', 'suchen'].includes(b.uk.art)) ? 'Bett klären' : ''].filter(Boolean).join('; ');
const fahrtOffen = w => w.bes.some(b => !b.fahrt || b.fahrt.min == null);

/* ---------- Fenster: alle Arten von Warnungen, alle Arten von Mitteilungen, alle festgehaltenen Aufnahmen ---------- */
const nn = v => v == null ? '<span class="ngl">nicht gemessen</span>' : komma(v), SCHIEB = `<p class="kleinp znurk">${ico('arrow')}Die Tabelle ist breiter als das Telefon: zur Seite schieben.</p>`;
function fensterWarn() { const W = KOM.warn; if (!W) return fenster('Warnungen: Was wurde daraus?', '<p>Für dein Profil nicht sichtbar.</p>'); return fenster('Warnungen: Was wurde daraus?', `<p>${W.n} Warnungen des Zwillings vom ${deT(W.seit)} bis ${deT(W.bis)}. Geschlossen heißt: Es gab eine Folge. Offen nach der Frist heißt: bisher keine Folge.${W.lohnAussen ? ' Lohn bleibt außen und wird hier nicht gezählt.' : ''}</p>${SCHIEB}<div class="breit"><table class="tab ztab"><thead><tr><th>Art der Warnung</th><th>Gemeldet</th><th>Geschlossen</th><th>Std. bis dahin</th><th>Offen</th><th>Offen nach Frist</th><th>Erst nach der Frist gemeldet</th></tr></thead><tbody>${W.regeln.map(q => `<tr><td>${q[0]}</td><td>${q[1]}</td><td style="color:${q[2] ? C.mint : ''}">${q[2]}</td><td>${q[2] ? nn(q[3]) : '–'}</td><td>${q[4]}</td><td style="color:${q[5] ? C.rot : ''}">${q[5]}</td><td style="color:${q[6] ? C.gelb : ''}">${q[6]}</td></tr>`).join('')}</tbody></table></div><p class="kleinp">Std. bis dahin: die Mitte der Zeit von der ersten Meldung bis zum Schließen. „Erst nach der Frist gemeldet“ zählt ab dem ${deT(plusT(W.anlaufBis, 1))}: An den ersten beiden Tagen der Liste waren ${W.anlauf} Sachen schon überfällig, das ist kein Fehler der Vorhersage.</p><p class="kleinp">Geschlossen: ${W.erledigt} erledigt, ${W.still} werden nicht mehr gemeldet (das ist nicht dasselbe wie erledigt), bei ${W.ohneArt} ist die Art nicht festgehalten.</p><div class="paar" style="margin-top:14px">${kn('vmeld', 'Mitteilungen ansehen', 'bell', 'neben')}${kn('zu', 'Schließen', 'check')}</div>`); }
function fensterMeld() { const M = KOM.meld, P = { kritisch: 'dringend', wichtig: 'wichtig', info: 'zur Kenntnis' }; if (!M) return fenster('Mitteilungen: gelesen oder nicht?', '<p>Für dein Profil nicht sichtbar.</p>'); return fenster('Mitteilungen: gelesen oder nicht?', `<p>${M.n.toLocaleString('de-DE')} Mitteilungen vom ${deT(M.von)} bis ${deT(M.bis)}, ohne Unterhaltungen und ohne Lohn. Gezählt wird nur, was eingetragen ist: gelesen, zurückgezogen (nicht mehr nötig) oder keins von beiden.</p>${SCHIEB}<div class="breit"><table class="tab ztab"><thead><tr><th>Art der Mitteilung</th><th>Stufe</th><th>Gesendet</th><th>Gelesen</th><th>Zurückgezogen</th><th>Keins von beiden</th><th>Std. bis gelesen</th></tr></thead><tbody>${M.arten.map(q => `<tr><td>${q[0]}</td><td style="color:${q[1] === 'kritisch' ? C.rot : q[1] === 'wichtig' ? C.gelb : C.soft}">${P[q[1]] || q[1]}</td><td>${q[2].toLocaleString('de-DE')}</td><td>${q[3]}</td><td>${q[4]}</td><td>${q[5].toLocaleString('de-DE')}</td><td>${q[3] ? nn(q[6]) : '–'}</td></tr>`).join('')}</tbody></table></div><p class="kleinp">Bestätigt: ${M.bestaetigt}. Abgelehnt: ${M.abgelehnt}. Mit eigener Frist: ${M.mitFrist}. In der Kopie ist bei keiner Mitteilung eine Bestätigung, eine Ablehnung oder eine Frist eingetragen. Ob jemand ohne Lesezeichen gehandelt hat: nicht gelesen.</p><div class="paar" style="margin-top:14px">${kn('vwarn', 'Warnungen ansehen', 'warn', 'neben')}${kn('zu', 'Schließen', 'check')}</div>`); }
function fensterFest() { const N = KOM.n3, AW = ['sicher abwesend', 'Tage', 'beantragt', 'Tage', 'Schichten betroffen'], AD = ['Bedarf', 'eingeplant', 'Lücke', 'unsicher']; return fenster('Festgehaltene Vorhersagen', `<p>Die App hält jede Vorhersage mit ihrem Datum fest. Eine neue Vorhersage kommt als neue Zeile dazu. Eine alte Zeile wird nie überschrieben und nie gelöscht.</p><p>${N.n} Aufnahmen vom ${deT(N.von)} bis ${deT(N.bis)}, für ${N.wochen} Wochen. Fällig zum Vergleich: ${N.faellig}. Ausgewertet: ${N.auswertbar}.</p>${SCHIEB}${N.reihen.map(([m, kw, art, ab, l]) => `<h3 class="grp">KW ${kw} · Woche ab ${deT(m)} · ${art === 'abwesenheit' ? 'Abwesenheit' : 'Abdeckung'}</h3><div class="breit"><table class="tab ztab"><thead><tr><th>Festgehalten am</th>${(art === 'abwesenheit' ? AW : AD).map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${l.map((q, i) => `<tr><td>${deT(q[0])}</td>${q.slice(1).map((v, j) => `<td class="${i && v !== l[i - 1][j + 1] ? 'zneu' : ''}">${v == null ? 'nicht gelesen' : v}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="kleinp">${ab <= KOM.heute ? 'Die Woche ist vorbei. ' : ''}Vergleich mit dem Ist: ab ${deT(ab)}.${art === 'abdeckung' ? ' Lücke und Bedarf in Schichten.' : ' Personen und Tage.'} Hell markiert: Der Wert hat sich gegenüber dem Tag davor geändert.</p>`).join('')}<p class="hinw">${ico('info')}<span>${N.app.abwesenheit === N.app.abdeckung ? vorh(N.app.abwesenheit) : vorh(N.app.abwesenheit) + ' ' + vorh(N.app.abdeckung)} ${N.app.istFest ? '' : 'Womit später verglichen wird (das Ist), ist in der Kopie noch nicht festgelegt: nicht gelesen.'}</span></p><div class="paar" style="margin-top:14px">${kn('zu', 'Schließen', 'check')}</div>`); }

/* ---------- Anmelden: erst beim ersten Kopf, weil die Verteiler (ACT, TAFEL, SIGX, TAKTE, LEGX, PRUEF) später im Entwurf stehen ---------- */
let KOMAN = false;
function komStart() {
  if (KOMAN) return; KOMAN = true;
  $('flaeche').insertAdjacentHTML('afterbegin', '<div id="zband" role="status"></div>'); $('werte').insertAdjacentHTML('afterend', '<button id="zst" data-do="zstand" title="Welche Zeit zeigen diese Zahlen?"></button>');
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.id = 'komK'; document.querySelector('#welt svg').appendChild(g);
  SIGX.push(komSig); TAKTE.push(komTakt); Object.assign(ACT, KOMACT);
  LEGX.push(({ li, pk }) => `<h3 class="grp">Zeit: Was war, was ist, was kommt?</h3><div class="lg">${li(C.mint, '', ZST.best, 'So stand es in der Kopie von ' + UM + ' Uhr. Linie durchgezogen.')}${li(C.blau, '', ZST.wdg, 'Vergangenes läuft noch einmal ab. Blau, durchgezogen.')}${li(C.gelb, 'stroke-dasharray="1 9"', ZST.vor, 'Gerechnet, noch nicht passiert. Gelb, gepunktet. Die Uhr steht auf dem Weg.')}${pk(C.gelb, ZST.aus, 'Der Datenstrom ist unterbrochen. Neueres kann fehlen.')}</div>`);
  PRUEF.push(['Zeit: Wiedergabe, Stand, Vorhersage', [['Über der Karte: „Nicht verbunden“, Datum der Kopie und was du gerade siehst', () => { profil('gf'); act('zstand'); }], ['Datenstrom unterbrechen (Probe): Die letzte empfangene Angabe bleibt stehen', () => { profil('gf'); act('live'); act('trennen'); }], ['Vorschau: +1 Std., heute, 7, 30, 90 Tage, mit Grundlage, Annahmen und Unbekanntem', () => { profil('gf'); S.vk = 0; modus(3); }], ['+1 Std.: Stunden und frühester Beginn wie in der Simulation, mit „Wege ansehen“', () => { profil('gf'); S.vk = 0; S.hor = 0; modus(3); }], ['Vorhersage gegen Ist: eine gemessene Woche noch einmal vorhersagen', () => { profil('gf'); S.vk = 1; modus(3); }]]]);
  new MutationObserver(komKarteBald).observe($('welt'), { attributes: true, attributeFilter: ['style'] });
}
/* Motor 6 im Fenster „Die neun Motoren“: der Satz von jetzt, mit dem Ergebnis des Nachrechnens */
if (typeof MSATZ !== 'undefined') MSATZ.kommt = () => { const J = jeHeute(), g7 = J ? J.gares.map(g => (g.horizonte || [])[0]).filter(p => p && p.geprueft) : [], n = g7.reduce((m, p) => Math.max(m, p.geprueft), 0); return RE.m.kommt.satz + (!J ? '' : n ? ` Nachgerechnet: ${zahl(n, 'Woche', 'Wochen')}, im Mittel ${std(mitte(g7.map(p => p.fehler)))} daneben. 30 und 90 Tage: noch nie nachgerechnet.` : ' Noch nie nachgerechnet.'); };
const KOMMT = { zustand, zahlenZustand, rueck, jeHeute, annahmen, ketteDamals, UHR_BEI, wochen: KWOCHEN, stundeZeile, kfall }; window.KOMMT = KOMMT;
