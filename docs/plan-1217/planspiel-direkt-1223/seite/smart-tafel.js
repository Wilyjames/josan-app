/* ---------- Smart und Wily gleich beim Öffnen der Stadt (LOTS-VILLE, 25.12.2026 ; Chef: „Warum sehe ich Smart und Wily nicht im Zwilling?“) ----------
   Rechts am Schreibtisch, im Blatt unten am Telefon: dieselbe Liste wie der Reiter Smart, die drei nächsten Fälle mit ihrer besten Lösung, darunter Wily mit seinem Feld. Seine Antwort steht in dieser Tafel.
   Die Liste kommt fertig aus der App (SMART-1, Kanal josan-planspiel): dossier-liste-lesen → dossier-liste { nr, stand, noch, titel, neben, dann, faelle: [{ id, titel, ort, sonst, dossier }], fertig }. Die Seite zählt nichts selbst und streicht nichts selbst.
   Antwortet die App nicht (Schalter zwilling:dossier_1225 aus, ältere App), bleibt der Überblick, wie er war.
   Der Knopf ist derselbe wie überall (loesen.js) ; ein Tipp auf den Fall öffnet sein ganzes Dossier (dossier.js). Zugeklappt steht nur die Kopfzeile, darunter der Überblick ; das gilt bis zum Schließen des Reiters.
     SMARTTAFEL.faelle()   die Fälle in der Folge der Tafel: [{ id, titel, dinge }]      SMARTTAFEL.gewaehlt()   der offene Fall oder null      Ereignis „smart-tafel“: etwas hat sich geändert
     #smartMotoren: der Platz am Ende der Tafel (JUMEAU-1) ; es bleibt dasselbe Element, auch wenn die Tafel neu gezeichnet wird */
const SMARTTAFEL = (() => {
  const KANAL = 'josan-planspiel', FACH = 'josan-smart-tafel-zu', VORN = 3, L = x => (Array.isArray(x) ? x : []), rein = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  let ZU = false; try { ZU = sessionStorage.getItem(FACH) === '1'; } catch (e) { /* ohne Fach: offen */ }
  const M = () => S.smart || null, faelle = () => L((M() || {}).faelle), GEZEIGT = new Map(), OFFEN = new Set(); let TEXT = '';   /* S.smA: die Antwort von Wily in dieser Tafel, { h, z } ; sie reist mit jeder neuen Lesung mit */
  const MOT = document.createElement('div'); MOT.id = 'smartMotoren';
  const app = () => { try { return window.parent !== window && window.parent.location.origin === location.origin; } catch (e) { return false; } };
  const lesen = () => { if (!app()) return; if (M()) M().nr = 0; parent.postMessage({ kanal: KANAL, v: 1, art: 'dossier-liste-lesen' }, location.origin); };
  /* Die Liste gehört dem angemeldeten Profil. Wer die Stadt mit den Augen eines anderen ansieht, sieht dessen Überblick. */
  const meins = () => !WERICH || !(ZUSATZ.profil && ZUSATZ.profil.ich) || !!WERICH(), da = () => !!M() && meins(), hier = () => da() && S.modus === 0 && S.ueb && !S.haus && !S.live && !S.folgen && !S.einst && !S.auto && !S.tour && !S.bezug && !S.dos;
  /* ---------- Ein Fall ---------- */
  const teile = d => { const l = [], roh = []; L(d.dinge).filter(x => x.gewaehlt !== false).forEach(({ gewaehlt, ...x }) => { const n = DOSSIER.nrVon(x.id); if (n >= 0) { if (!l.includes(n)) l.push(n); } else roh.push(x); }); return { l, roh }; };
  /* Ein Schritt ohne eigenen Knopf der App: Führt die Stadt denselben Fall mit demselben Titel, trägt er deren Knopf (FONCTIONS-2, 25.12.2026) */
  const stadtF = f => { const t = String(f.titel).replace(/\.$/, ''); return hatFall() && FALL.find(q => { try { return String(KLAR.titel(q)).replace(/\.$/, '') === t; } catch (e) { return false; } }) || null; };
  const zone = f => { if (!f.dossier) { const q = stadtF(f); return q ? ZAHLEN.loesFall(q) : ''; } const { l, roh } = teile(f.dossier); return LOESEN.zone(f.ursache || f.dossier.art, l, null, roh); };
  const frist = d => { const x = d && d.frist && new Date(d.frist.am); if (!x || isNaN(x) || x < new Date()) return ''; const o = { timeZone: 'Europe/Berlin' }, tag = q => q.toLocaleDateString('sv-SE', o), u = x.toLocaleTimeString('de-DE', { ...o, hour: '2-digit', minute: '2-digit' }), h = tag(new Date()), m = tag(new Date(Date.now() + 864e5)); return `bis ${tag(x) === h ? 'heute' : tag(x) === m ? 'morgen' : x.toLocaleDateString('de-DE', { ...o, weekday: 'short', day: '2-digit', month: '2-digit' }).replace('.,', '').replace(',', '')} ${u}`; };
  function fallT(f, i, eng) {
    const d = f.dossier, z = eng ? '' : zone(f), wo = [f.ort && rein(f.ort), frist(d) && `<em>${frist(d)}</em>`].filter(Boolean).join(' · '), kopf = `<i>${i + 1}</i><span><strong>${rein(f.titel)}</strong>${wo ? `<small>${wo}</small>` : ''}</span>`, k = rein(f.id);
    return `<article class="sm-fall${OFFEN.has(f.id) ? ' auf' : ''}" data-smart="${k}">${d ? `<button class="sm-kopf" data-do="smartAuf:${i}">${kopf}${ico('next')}</button>` : `<div class="sm-kopf">${kopf}</div>`}${z}${z && d ? `<button class="sm-andere" data-do="smartAndere:${i}" aria-expanded="${OFFEN.has(f.id)}">${OFFEN.has(f.id) ? 'Weniger zeigen' : 'Andere Lösung'}</button>` : ''}</article>`;
  }
  /* Was hier gerade geregelt wurde, ist in der Liste der App schon weg. Sein Ergebnis und „Rückgängig“ bleiben zwei Minuten stehen (LOESEN.bleibt). */
  const getan = () => { const jetzt = new Set(faelle().flatMap(f => L(f.dossier && f.dossier.dinge).map(x => x.id))), weg = [...GEZEIGT.values()].flat().filter(id => !jetzt.has(id)); return weg.length ? LOESEN.bleibt(weg, []) : ''; };
  /* ---------- Wily ---------- */
  /* Sprechen (FONCTIONS-2, stimme.js, zwilling:stadt_stimme_1225): der Text kommt ins Feld und geht denselben Weg wie „Senden“ ; die Antwort wird nur gesagt, wenn gesprochen wurde. Ohne stimme.js das Mikrofon der Suche */
  const STI = () => (typeof STIMME !== 'undefined' && STIMME.hoert ? STIMME : null), sagT = t => { const e = document.querySelector('.sm-wily #josanSagt'); if (e) e.textContent = t || ''; };
  const mikro = () => (STI() ? STI().hoere({ feld: () => $('smartFrage'), sagt: sagT, fertig: fragWily }) : ACT.ruheMikro && ACT.ruheMikro());
  const fragen = () => { const f = faelle().find(x => x.ort && x.ort.length < 32 && !/ und | weitere/.test(x.ort) && !Object.values(HAUS).some(h => h.n === x.ort));   /* ein Ort, kein Dienst */ return [f ? `Was fehlt für ${f.ort}?` : 'Was fehlt heute noch?', 'Welche Schichten sind unbesetzt?', 'Was brennt gerade?']; };
  const wily = () => { const ANTW = antw(); if (S.smA && S.smA.z) JOSANHIER.stelle(S.smA.z, platz); const mik = typeof STIMME !== 'undefined' && STIMME.an ? STI() : window.SpeechRecognition || window.webkitSpeechRecognition || ACT.smartMikro !== mikro; return `<section class="sm-wily" aria-label="Wily"><h3>${ico('chat')}Wily</h3><div class="sm-fragen"${ANTW ? ' hidden' : ''}>${fragen().map((t, i) => `<button data-do="smartFrage:${i}">${rein(t)}</button>`).join('')}</div><div id="smartAntwort"${ANTW ? '' : ' hidden'}>${ANTW}</div><p id="josanSagt" role="status"></p></section><div class="sm-feld"><span aria-hidden="true">${ico('chat')}</span><input id="smartFrage" type="text" maxlength="300" placeholder="Frag Wily …" aria-label="Frage oder Auftrag an Wily" autocomplete="off" enterkeyhint="send" value="${rein(TEXT)}">${mik ? `<button class="sm-mik wmik" data-do="smartMikro" aria-label="Sprechen">${ico('mikro')}</button>` : ''}<button class="sm-los" data-do="smartFrag" aria-label="Senden">${ico('next')}</button></div>`; };
  const antw = () => (S.smA ? `<button class="rund" data-do="smartAntwZu" aria-label="Antwort schließen">${ico('close')}</button>${S.smA.h}` : ''), platz = { da: () => !!$('smartAntwort'), schreib };
  function schreib(h) { S.smA = h ? { h, z: JOSANHIER.stand } : null; const ANTW = antw(); const e = $('smartAntwort'); if (!e) return false; e.innerHTML = geh(ANTW); e.hidden = !ANTW; if (typeof STIMME !== 'undefined' && STIMME.an) STIMME.antwortet(e, S.smA && S.smA.z); const q = document.querySelector('.sm-fragen'); if (q) q.hidden = !!ANTW; if (ANTW) e.closest('.sm-wily').scrollIntoView({ block: 'start', behavior: S.ruhig ? 'auto' : 'smooth' }); return true; }
  function fragWily(t) { t = String(t || '').trim(); if (!t) { const e = $('smartFrage'); if (e) e.focus(); return; } TEXT = ''; const e = $('smartFrage'); if (e) e.value = ''; JOSANHIER.hierher(platz); JOSAN.schicken(t); }
  /* ---------- Die Tafel ---------- */
  const nochT = () => { const m = M(); return m.stand === 'laedt' && !m.titel ? 'Deine Liste wird gelesen …' : m.stand === 'nicht_gelesen' && !m.titel ? 'Deine Liste ist gerade nicht gelesen.' : m.titel; };
  const kopfT = () => { const m = M(), n = Number.isFinite(m.noch) ? m.noch : null; return `<button class="sm-tafelkopf" data-do="smartZu" aria-expanded="${!ZU}" aria-label="Smart ${ZU ? 'aufklappen' : 'zuklappen'}"><span><b>Smart</b>${ZU && n ? `<small>${n} offen</small>` : ''}</span>${ico('next')}</button>${ZU ? '' : `<h2>${rein(nochT())}</h2>${m.neben ? `<p class="sm-neben">${rein(m.neben)}</p>` : ''}`}`; };
  function tafel() {
    if (ZU) return `<section class="smart zu" aria-label="Smart">${kopfT()}</section>${pJetzt()}`;
    const m = M(), l = faelle(), vorn = l.slice(0, VORN), rest = l.slice(VORN); vorn.forEach(f => { if (f.dossier) GEZEIGT.set(f.id, L(f.dossier.dinge).map(x => x.id)); });
    return `<section class="smart" aria-label="Smart und Wily">${kopfT()}${getan()}${vorn.map((f, i) => fallT(f, i)).join('')}${l.length ? '' : L(m.dann).map(t => `<p class="sm-dann">${rein(t)}</p>`).join('')}${m.stand === 'nicht_gelesen' ? kn('smartNeu', 'Neu lesen', 'live', 'neben') : ''}${rest.length ? `<button class="sm-mehr" data-do="smartMehr" aria-expanded="${!!S.smartM}">${S.smartM ? 'Weniger zeigen' : `${zahl(rest.length, 'weiterer Fall', 'weitere Fälle')}`}${ico('next')}</button>${S.smartM ? rest.map((f, i) => fallT(f, i + VORN, true)).join('') : ''}` : ''}${wily()}<div class="sm-platz"></div><button class="sm-mehr sm-ganz" data-do="smartZu">Ganzer Überblick${ico('next')}</button></section>`;
  }
  /* In einem Haus: die Fälle genau dieses Hauses stehen oben in seiner Tafel */
  function imHaus(h) {
    const n = HAUS[h] && HAUS[h].n, da = new Set(); try { STAU.haus(h).u.forEach(q => q.l.forEach(x => da.add(x))); } catch (e) { /* ein Haus ohne Liste */ }
    return faelle().map((f, i) => [f, i]).filter(([f]) => f.dossier && ((n && f.ort === n) || L(f.dossier.dinge).some(x => { const k = DOSSIER.nrVon(x.id); return k >= 0 && da.has(k); }))).slice(0, VORN);
  }
  function hausT() { const t = $('tafelR'), a = t.querySelector('.smart.hier'); if (a) a.remove(); if (!da() || ZU || !S.haus || S.modus !== 0 || S.dos || S.ding || S.tour || S.live || S.einst || S.auto) return; const l = imHaus(S.haus); if (!l.length) return; t.insertAdjacentHTML('afterbegin', geh(`<section class="smart hier" aria-label="Smart in diesem Haus"><h3>Smart <small>${l.length === 1 ? 'ein Fall hier' : l.length + ' Fälle hier'}</small></h3>${l.map(([f, i]) => fallT(f, i)).join('')}</section>`)); }
  const danach = () => { const p = document.querySelector('#tafelR .sm-platz'); if (p) p.replaceWith(MOT); hausT(); };
  /* Wer gerade etwas ausfüllt oder drückt, dem baut niemand die Tafel um */
  let WART = 0; function neu() { clearTimeout(WART); if (!window.FERTIG || !LOESEN.ruht() || (window.STIMME && window.STIMME.laeuft) || document.activeElement === $('smartFrage')) { WART = setTimeout(neu, 700); return; } if (!S.dos && S.modus === 0) tafelR(); dispatchEvent(new Event('smart-tafel')); }
  function nimm(m) { const alt = M(); if (alt && alt.nr && !(m.nr > alt.nr)) return; S.smart = { nr: +m.nr || 0, stand: String(m.stand || ''), noch: Number.isFinite(m.noch) ? m.noch : null, titel: String(m.titel || ''), neben: String(m.neben || ''), dann: L(m.dann).slice(0, 3).map(String), faelle: L(m.faelle).filter(f => f && f.id && f.titel).slice(0, 40), fertig: L(m.fertig) }; neu(); }
  addEventListener('message', e => { const m = e.data; if (e.origin === location.origin && e.source === window.parent && m && m.kanal === KANAL && m.art === 'dossier-liste') nimm(m); });
  Object.assign(ACT, {
    smartZu: () => { ZU = !ZU; try { sessionStorage.setItem(FACH, ZU ? '1' : ''); } catch (e) { /* gilt dann bis zum Neuladen */ } tafelR(true); dispatchEvent(new Event('smart-tafel')); const b = document.querySelector('.sm-tafelkopf'); if (b) b.focus({ preventScroll: true }); },
    smartMehr: () => { S.smartM = S.smartM ? 0 : 1; tafelR(); }, smartNeu: lesen,
    smartAndere: n => { const f = faelle()[n]; if (!f) return; if (OFFEN.has(f.id)) OFFEN.delete(f.id); else OFFEN.add(f.id); tafelR(); },
    smartAuf: n => { const f = faelle()[n]; if (f && f.dossier) { DOSSIER.auf({ ...f.dossier, titel: f.titel || f.dossier.titel, ort: f.ort || f.dossier.ort, hier: f.id }); dispatchEvent(new Event('smart-tafel')); } },
    smartFrag: () => fragWily(($('smartFrage') || {}).value), smartFrage: n => fragWily(fragen()[n]), smartAntwZu: () => { schreib(''); },
  });
  if (!ACT.smartMikro) ACT.smartMikro = mikro;
  document.addEventListener('input', e => { if (e.target.id === 'smartFrage') TEXT = e.target.value; });
  document.addEventListener('keydown', e => { if (e.target.id === 'smartFrage' && e.key === 'Enter' && !e.isComposing) { e.preventDefault(); e.stopPropagation(); fragWily(e.target.value); } }, true);
  BEW.push(() => { TAFEL.push([hier, tafel]); const t0 = tafelR; tafelR = o => { const r = t0(o); danach(); return r; }; lesen(); });
  /** Was Wily zuerst sagt, solange diese Tafel offen ist: ihr erster Fall mit seinem Knopf, nie ein anderer als der, der darüber steht (FONCTIONS-2, 25.12.2026) */
  const erste = () => { if (!hier() || ZU) return null; const m = M(), f = faelle()[0], punkt = t => (/[.!?…]$/.test(t) ? t : t + '.'); if (m.stand !== 'da') return null;
    if (!f) return { titel: [m.titel, m.neben, ...L(m.dann)].filter(Boolean).map(punkt).join(' '), quelle: 'deine Liste in Smart' };
    const wo = f.ort ? f.ort.split(' · ').filter(x => !f.titel.includes(x)).join(' · ') : '', was = punkt(f.titel + (wo ? ', ' + wo : '')), hilfe = /helfen/.test(m.titel);
    return { titel: hilfe ? `${m.neben ? punkt(m.neben) + ' ' : ''}${m.titel}: ${was}` : `${punkt(m.titel)} Zuerst: ${was}${m.neben ? ' ' + punkt(m.neben) : ''}`, zone: zone(f), tun: f.dossier ? 'smartAuf:0' : stadtF(f) ? 'fallId:' + stadtF(f).id : '', wort: 'Fall ansehen', quelle: 'deine Liste in Smart' }; };
  return { erste, faelle: () => faelle().map(f => ({ id: f.id, titel: f.titel, dinge: L(f.dossier && f.dossier.dinge).map(x => ({ id: x.id, tag: x.tag })) })), gewaehlt: () => (S.dos && S.dos.hier) || null, da, offen: () => hier() && !ZU, lesen };
})();
window.SMARTTAFEL = SMARTTAFEL;
