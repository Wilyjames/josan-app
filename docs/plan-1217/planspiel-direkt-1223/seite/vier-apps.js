/* ---------- VIER APPS, die Seite der Stadt (JUMEAU-2, 26.12.2026 ; Vertrag: VIER-APPS-TABELLE-1226.md von SMART-3) ----------
   Schalter zwilling:vier_apps_1226: Die Seite fragt die App, wohin dieses Profil mit so einer Sache darf ; ist er aus, antwortet sie „nirgends“, und diese Datei ändert nichts.
   SACHE = { art: person|schicht|baustelle|kunde|fahrzeug|nachweis|beleg|aufgabe, id?, name, tag? (JJJJ-MM-TT), ursache?, dinge? }
   Ankommen:  App → Seite  { art: 'josan-ziel', ziel: { sache, haus, von? } }. Die Karte dieser Sache geht auf, am genannten Tag ; darüber steht, woher man kommt, und der Weg zurück.
   Dürfen: Seite → App { kanal: 'josan-planspiel', v: 1, art: 'weiter-darf', nr, sache } → { art: 'weiter-darf', nr, apps }
   Weitergehen: Seite → App { kanal: 'josan-planspiel', v: 1, art: 'weiter-oeffnen', nr, app, sache } · Zurück: { …, art: 'weiter-zurueck', nr }
   App → Seite: { von: 'josan-app', art: 'weiter-antwort', nr, ok }. Hier wird nichts geschrieben und nichts verschickt. */
const VIER = window.VIER = (() => {
  const L = x => (Array.isArray(x) ? x : []), WORT = { smart: 'Smart', team: 'Team', wily: 'Wily' }, BILD = { smart: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>', team: '<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/>', wily: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>' }, bild = a => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${BILD[a]}</svg>`;   /* dieselben Zeichen wie in Weiter.jsx (LinienIcon.jsx) */
 
  const klar = t => { const e = document.createElement('textarea'); e.innerHTML = String(t == null ? '' : t).replace(/<[^>]*>/g, ''); return e.value.replace(/\s+/g, ' ').trim().slice(0, 200); }, rein = t => klar(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), klein = t => klar(t).toLowerCase();
  const da = () => { try { return !S.live && !S.tour && window.parent !== window && window.parent.location.origin === location.origin; } catch (e) { return false; } };
  /* ---- Welche Sache steht hinter einer Karte ? Die Nummer der App, sonst nur der Name ; nie eine erfundene Nummer ---- */
  const VOR = [[/^(mitarbeiter|person):/, 'person'], [/^(schicht|ohne-sakra|sakra):/, 'schicht'], [/^baustelle:/, 'baustelle'], [/^fahrzeug:/, 'fahrzeug'], [/^(ln|ausweis|nachweis|schein|dokument):/, 'nachweis'], [/^(anfrage|beleg|tank):/, 'beleg'], [/^(aufgabe|todo):/, 'aufgabe']], ZEICHEN = { mensch: 'person', helm: 'person', schicht: 'schicht', bau: 'baustelle', wagen: 'fahrzeug', blatt: 'nachweis', ausweis: 'nachweis', beleg: 'beleg' };
  const Q = () => (typeof ZUSATZ !== 'undefined' && ZUSATZ && ZUSATZ.loesen) || {}, ids = d => { const q = Q(), i = (q.i || {})[d] != null ? q.i[d] : (q.v || {})[d]; return i == null ? [] : Array.isArray(i) ? i : [i]; };
  const TAG = /^\d{4}-\d\d-\d\d$/, vonF = f => { const m = /^(\d\d)\.(\d\d)\.(\d{4})$/.exec(String(f || '')); return m ? `${m[3]}-${m[2]}-${m[1]}` : ''; };
  const tagVon = (d, art) => (Q().t || {})[d] || (art === 'schicht' ? vonF(OBJ[d].f) : art === 'nachweis' ? vonF((/(\d\d\.\d\d\.\d{4})\s*$/.exec(OBJ[d].u || '') || [])[1]) : '');
  const sache = d => { const o = OBJ[d]; if (!o || !klar(o.n)) return null; const l = ids(d), art = (l.length && (VOR.find(([r]) => r.test(l[0])) || [])[1]) || ZEICHEN[o.a]; if (!art) return null; const tag = tagVon(d, art), u = typeof STAU !== 'undefined' && STAU.von(d); return { art, ...(l.length === 1 ? { id: String(l[0]) } : {}), name: klar(o.n), ...(TAG.test(tag) ? { tag } : {}), ...(u && u.u ? { ursache: u.u, dinge: L((LOESEN.dingeU || LOESEN.dinge)(d, u.u)).filter(x => !/^zeile:/.test(x.id)).slice(0, 50) } : {}) }; };
  /* Die Karte, die gerade offen ist: Nummer des Dings, oder -1 */
  const offen = () => { if (S.karte >= 0) return S.karte; if (!S.ding) return -1; const [i, k] = String(S.ding).split(':').map(Number), q = (((HAUS[S.haus] || {}).r || [])[i] || [])[3]; return q && q[k] != null ? q[k] : -1; };
  const vomHaus = h => { const m = /^(ma|bs)\.(\d+)$/.exec(h || ''), x = m && (m[1] === 'ma' ? MA : BS)[+m[2]]; return x ? { art: m[1] === 'ma' ? 'person' : 'baustelle', name: klar(x.n) } : null; };
  /* ---- Weitergehen ---- */
  const SA = [], NRV = new Map(); let NR = 0, WART = 0;
  /* Wohin darf dieses Profil ? Einmal je Sorte gefragt ; bis die App antwortet, steht nichts da */
  const DARF = new Map(), FRAGT = new Map(), darf = s => { if (DARF.has(s.art)) return DARF.get(s.art); DARF.set(s.art, []); const nr = 'd' + Date.now().toString(36) + (++NR); FRAGT.set(nr, s.art); parent.postMessage({ kanal: 'josan-planspiel', v: 1, art: 'weiter-darf', nr, sache: s }, location.origin); return []; };
  const reihe = (s, ohneTeam) => { if (!s || !da()) return ''; const D = darf(s); if (!D.length) return ''; const k = JSON.stringify(s); let n = NRV.get(k); if (n == null) { n = SA.push(s) - 1; NRV.set(k, n); } const l = ['smart', 'team', 'wily'].filter(a => D.includes(a) && !(a === 'team' && ohneTeam)); return l.length ? `<div class="vier" role="group" aria-label="Mit ${rein(s.name)} weiter in"><span>Weiter in</span>${l.map(a => `<button type="button" class="vier-k" data-do="vier:${n}:${a}">${bild(a)}${WORT[a]}</button>`).join('')}</div>` : ''; };
  const senden = (art, mehr, nicht) => { const nr = 'v' + Date.now().toString(36) + (++NR); clearTimeout(WART); WART = setTimeout(() => toast(nicht, null, 'w'), 4000); senden.nr = nr; senden.nicht = nicht; parent.postMessage({ kanal: 'josan-planspiel', v: 1, art, nr, ...mehr }, location.origin); return true; };
  /* In der Stadt bleibt der Chat neben der Stadt, wo es ihn dafür schon gibt (team-stadt.js) */
  const inTeam = s => typeof TEAMS !== 'undefined' && TEAMS.da() && /^(person|baustelle)$/.test(s.art) && TEAMS.senden({ art: s.art, name: s.name });
  Object.assign(ACT, {
    vier: (n, v, app) => { const s = SA[n]; if (!s || !WORT[app] || !(DARF.get(s.art) || []).includes(app)) return; if (app === 'team' && inTeam(s)) return; senden('weiter-oeffnen', { app, sache: s }, `${WORT[app]} ließ sich nicht öffnen.`); },
    vierZu: () => { if (AN) senden('weiter-zurueck', {}, 'Der Weg zurück ließ sich nicht öffnen.'); }, vierWeg: () => { merk(null); malen(); }, vierTag: () => { const s = AN && tagSchicht(); if (s >= 0) act('dingX:' + s); },
  });
  addEventListener('message', e => { const d = e.data; if (e.source !== parent || e.origin !== location.origin || !d || d.von !== 'josan-app') return; if (d.art === 'weiter-darf' && FRAGT.has(d.nr)) { const a = FRAGT.get(d.nr), l = L(d.apps).filter(x => WORT[x]); FRAGT.delete(d.nr); DARF.set(a, l); if (l.length && (S.haus || S.karte >= 0)) malen(); return; } if (d.art !== 'weiter-antwort' || d.nr !== senden.nr) return; clearTimeout(WART); if (d.ok !== true) toast(senden.nicht, null, 'w'); });
  /* ---- Ankommen ---- */
  const FACH = 'josan-vier-1226', VON = WORT, ART_DA = /^(person|schicht|baustelle|kunde|fahrzeug|nachweis|beleg|aufgabe)$/; let AN = null, SUCHT = 0;
  const merk = x => { AN = x; try { if (x) sessionStorage.setItem(FACH, JSON.stringify(x)); else sessionStorage.removeItem(FACH); } catch (e) { /* ohne Fach: bis zur nächsten Lesung */ } };
  const ART = d => (sache(d) || {}).art;
  /* Zuerst die Nummer. Ohne Nummer nur, was mit diesem Namen (und Tag) genau einmal da ist: lieber nichts als die falsche Person */
  function finde(s) {
    const alle = OBJ.map((o, d) => d); if (s.id) { const l = alle.filter(d => ids(d).map(String).includes(s.id)); if (l.length) return { d: l[0] }; if (/^mitarbeiter:|^baustelle:/.test(s.id) && !s.name) return null; }
    const n = klein(s.name); if (!n) return null;
    if (s.art === 'person' || s.art === 'baustelle') { const q = (s.art === 'person' ? MA : BS).map((x, i) => (klein(x.n) === n ? i : -1)).filter(i => i >= 0); if (q.length === 1 && HAUS[(s.art === 'person' ? 'ma.' : 'bs.') + q[0]]) return { h: (s.art === 'person' ? 'ma.' : 'bs.') + q[0] }; if (q.length > 1) return { viele: q.length }; }
    const l = alle.filter(d => klein(OBJ[d].n) === n && ART(d) === s.art && (!s.tag || !/^(schicht|nachweis)$/.test(s.art) || tagVon(d, s.art) === s.tag)); if (s.art === 'fahrzeug' && l.length > 1) return { d: l.find(d => s.tag && vonF(OBJ[d].f) === s.tag) ?? l.find(d => OBJ[d].z === 'x') ?? l[0] };   /* ein Kennzeichen gibt es nur einmal ; es steht je Fahrt einmal da */
    return l.length === 1 ? { d: l[0] } : l.length ? { viele: l.length } : null;
  }
  /* Die Schicht dieser Person oder Baustelle an dem Tag, mit dem man kommt */
  const tagSchicht = () => { const s = AN && AN.sache; if (!s || !s.tag || s.art === 'schicht') return -1; const n = klein(s.name), f = finde(s) || {}, von = f.d >= 0 ? L(OBJ[f.d].l).filter(Number.isInteger) : f.h ? OBJ.map((o, d) => d).filter(d => L(OBJ[d].l).includes(f.h) || (s.art === 'baustelle' && klein(OBJ[d].n) === n)) : []; const l = [...new Set(von)].filter(d => OBJ[d] && OBJ[d].a === 'schicht' && vonF(OBJ[d].f) === s.tag); return l.length && l.every(d => klein(OBJ[d].n) === klein(OBJ[l[0]].n)) ? (l.find(d => ids(d).length) ?? l.find(d => OBJ[d].u) ?? l[0]) : -1; };
  const tagT = t => { const d = new Date(t + 'T12:00:00Z'); return `${['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][d.getUTCDay()]} ${t.slice(8)}.${t.slice(5, 7)}.`; };
  const zeile = () => { if (!AN || !da() || (!VON[AN.von] && !AN.fehlt)) return ''; /* wer nur in die Stadt zurückkommt, braucht keinen Hinweis: seine Karte ist offen */ const s = AN.sache, t = tagSchicht(), hier = t >= 0 && offen() !== t; return `<div class="vier-an" id="vierAn"><p><b>${rein(s.name)}</b><small>${[s.tag ? tagT(s.tag) : '', AN.fehlt ? rein(AN.fehlt) : `${VON[AN.von] ? 'aus ' + VON[AN.von] : ''}`].filter(Boolean).join(' · ')}</small></p>${hier ? `<button type="button" class="vier-k" data-do="vierTag">Schicht am ${tagT(s.tag)}</button>` : ''}${VON[AN.von] ? `<button type="button" class="vier-k" data-do="vierZu">${ico('back')}Zurück zu ${VON[AN.von]}</button>` : ''}<button type="button" class="vier-x" data-do="vierWeg" aria-label="Hinweis schließen">${ico('close')}</button></div>`; };
  function auf(z) {
    const s = z.sache; if (!s || typeof s !== 'object' || !klar(s.name || s.id) || !ART_DA.test(s.art)) return; clearInterval(SUCHT); if (typeof zuF === 'function') zuF(); if (S.modus !== 0) { S.haus = ''; modus(0); }
    merk({ von: VON[z.von] ? z.von : '', haus: String(z.haus || ''), sache: { art: String(s.art || ''), ...(s.id ? { id: String(s.id).slice(0, 200) } : {}), name: klar(s.name), ...(TAG.test(s.tag || '') ? { tag: s.tag } : {}) } }); let mal = 0;
    const geh = () => { const f = finde(AN.sache), voll = !(typeof UNGELESEN !== 'undefined' && UNGELESEN.size) || ++mal > 60; if (!f && !voll) return false; clearInterval(SUCHT); if (!f || f.viele) merk({ ...AN, fehlt: f ? `gibt es hier ${f.viele} Mal. Wähle über die Suche.` : 'ist in der Stadt gerade nicht zu sehen' }), HAUS[AN.haus] && oeffnen(AN.haus, null); else if (f.h) oeffnen(f.h, null); else act('dingX:' + f.d); malen({ alles: true, oben: true }); return true; };
    if (!geh()) SUCHT = setInterval(geh, 400);
  }
  addEventListener('ps-app', e => { const d = e.detail; if (!d || d.art !== 'josan-ziel' || !d.ziel || !d.ziel.sache) return; if (window.FERTIG) auf(d.ziel); else setTimeout(() => auf(d.ziel), 500); });
  try { const a = JSON.parse(sessionStorage.getItem(FACH) || 'null'); if (a && a.sache && ART_DA.test(a.sache.art)) AN = a; } catch (e) { /* nichts gemerkt */ }
  /* ---- Wo es steht: auf der Karte einer Sache vor den geschlossenen Gruppen ; bei einer Person oder Baustelle unter ihrem Namen ; die Ankunft ganz oben ---- */
  { const alt = karteDing; karteDing = (d, wo) => { const h = alt(d, wo), r = reihe(sache(d), h.includes('teamk')); if (!r) return h; const i = ['<div class="dkgr">', '<button class="dkmehr"'].map(q => h.indexOf(q)).filter(q => q >= 0).sort((a, b) => a - b)[0]; return i == null ? h + r : h.slice(0, i) + r + h.slice(i); }; }
  { const alt = pHaus; pHaus = () => { const t = alt(), s = vomHaus(S.haus), r = s && offen() < 0 ? reihe(s, t.includes('teamk')) : ''; if (!r) return t; const i = t.indexOf('class="teamr"'), j = i >= 0 ? t.indexOf('</div>', i) + 6 : t.indexOf('</h2>') + 5; return j < 6 ? t : t.slice(0, j) + r + t.slice(j); }; }
  { const alt = tafelR; tafelR = (...a) => { const r = alt(...a), t = document.getElementById('tafelR'), e = document.getElementById('vierAn'), h = zeile(); if (e) e.remove(); if (h && t) t.insertAdjacentHTML('afterbegin', h); return r; }; }
  return { an: true, offen, sache, finde, auf, get da() { return AN; } };
})();
