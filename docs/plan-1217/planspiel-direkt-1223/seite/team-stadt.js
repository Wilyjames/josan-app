/* ---------- Team in der Stadt (JUMEAU-2, 25.12.2026 ; Chef: „intégrer Team dans le Zwilling“) ----------
   Schalter zwilling:team_1225: Die App schickt ZUSATZ.team1225 === true mit jeder Lesung. Ohne ihn ändert diese Datei nichts.
   Eine Person, eine Baustelle, ein Haus, ein Problem: Ein Druck öffnet den echten Chat aus „Team“ neben der Stadt. Hier steht nur, WEM geschrieben wird ;
   welcher Chat das ist, wer ihn lesen darf und was darin steht, weiß allein die App (josan-app: src/modules/planspielFassung/team/, Vertrag in ziel.js).
     Seite → App: { kanal, v: 1, art: 'team-oeffnen', nr, ziel }   App → Seite: { art: 'team-stand', nr, offen }
     ziel = { art: 'person', name } · { art: 'baustelle', name } · { art: 'dienst', id: Profil der App, name } · { art: 'problem', id: '<Ursache>:<Ding der App>', name } · { art: 'faden', id }
   TEAMS.faden(id): für ein Zeichen im Film, dessen Chat dieses Profil lesen darf (Spur.faden). data-do: teamAuf:<Nr> */
const TEAMS = (() => {
  const L = x => (Array.isArray(x) ? x : []), Z = typeof ZUSATZ !== 'undefined' && ZUSATZ ? ZUSATZ : {}, klar = t => { const e = document.createElement('textarea'); e.innerHTML = String(t == null ? '' : t).replace(/<[^>]*>/g, ''); return e.value.replace(/\s+/g, ' ').trim().slice(0, 120); };
  const da = () => { try { return Z.team1225 === true && !S.live && window.parent !== window && window.parent.location.origin === location.origin; } catch (e) { return false; } };
  const ZIEL = [], NRV = new Map(); let NR = 0;
  const senden = ziel => { if (!da()) return false; parent.postMessage({ kanal: 'josan-planspiel', v: 1, art: 'team-oeffnen', nr: 't' + Date.now().toString(36) + (++NR), ziel }, location.origin); return true; };
  const knopf = (ziel, wort, klasse = '') => { const s = JSON.stringify(ziel); let n = NRV.get(s); if (n == null) { n = ZIEL.push(ziel) - 1; NRV.set(s, n); } return `<button class="mini teamk${klasse}" data-do="teamAuf:${n}">${ico('chat')}${wort}</button>`; };
  ACT.teamAuf = n => { if (S.tour) S.tour.halt = true; if (ZIEL[n]) senden(ZIEL[n]); };
  if (Z.team1225 !== true) return { da: () => false, faden: () => false };
  /* Eine Person oder eine Baustelle */
  const wen = ref => { const [a, n] = String(ref).split('.'), x = (a === 'ma' ? MA : a === 'bs' ? BS : [])[+n]; return x ? knopf(a === 'ma' ? { art: 'person', name: klar(x.n) } : { art: 'baustelle', name: klar(x.n) }, a === 'ma' ? 'Schreiben' : 'Baustellen-Chat') : ''; };
  const dazu = (h, k) => (k && h.includes('<div class="dkgr">') ? h.replace('<div class="dkgr">', () => k + '<div class="dkgr">') : h);
  /* die Karte einer Sache, die selbst eine Person ist: vor den geschlossenen Gruppen */
  const person = d => { const o = OBJ[d]; if (!o || !/^(mensch|helm)$/.test(o.a)) return ''; const l = L(MA).map((m, i) => (m.n === o.n ? i : -1)).filter(i => i >= 0); return l.length === 1 ? wen('ma.' + l[0]) : ''; };
  { const alt = karteDing; karteDing = (d, wo) => { const h = alt(d, wo); return da() ? dazu(h, person(d)) : h; }; }
  /* Ein Haus: wer es verantwortet, dem schreibt man ; der Knopf steht gleich unter dem Namen */
  const PROFILE = new Map(Object.entries(PKEY).map(([k, v]) => [PN[v], k]));
  const haus = () => { const h = S.haus; if (!h) return ''; if (/^(ma|bs)\.\d+$/.test(h)) { const k = wen(h); return k && `<div class="teamr">${k}</div>`; } const l = L(RAUML.traeger(h)).filter(n => PROFILE.has(n)).slice(0, 3); return l.length ? `<div class="teamr">${l.map(n => knopf({ art: 'dienst', id: PROFILE.get(n), name: klar(n) }, l.length > 1 ? n : 'Schreiben')).join('')}</div>` : ''; };
  { const alt = pHaus; pHaus = () => { const t = alt(); if (!da()) return t; const k = haus(), q = k ? t.indexOf('</h2>') : -1; return q < 0 ? t : t.slice(0, q + 5) + k + t.slice(q + 5); }; }
  /* Wer beim Problem dabei ist: die Dienste, in deren Gebäude es liegt */
  const rolle = H => (/^prof\.([a-z_]+)$/.exec(H.o || '') || [])[1] || '', dienste = l => [...new Set(Object.values(HAUS).filter(H => !H.modul && PKEY[rolle(H)] && !/^(mitarbeiter|sakra)$/.test(rolle(H)) && H.r.some(r => r[3].some(d => l.includes(d)))).map(rolle))];
  /* Ein Problem hat sein eigenes Gespräch: Schlüssel sind die Ursache und das erste Ding, genau wie beim Lösen ; darum schreibt die App die gewählte Lösung dort hinein */
  { const alt = LOESEN.zone; LOESEN.zone = (u, l, fall, roh) => { const h = alt(u, l, fall, roh); if (!h || !da()) return h; const D = L(l).flatMap(d => LOESEN.dinge(d)).concat(L(roh)), x = D.find(q => q && q.id && !/^zeile:/.test(q.id)); if (!x) return h; const n = klar(x.name) || klar(STAU.titel(u)); return h + knopf({ art: 'problem', id: `${u}:${x.id}`, name: [...new Set([klar(STAU.titel(u)), D.length > 1 ? `${n} und ${D.length - 1} weitere` : n])].join(': ').slice(0, 80), dienste: dienste(L(l)) }, 'Im Team besprechen', ' teamp'); }; }
  return { da, senden, faden: id => senden({ art: 'faden', id: String(id || '') }) };
})();
window.TEAMS = TEAMS;
