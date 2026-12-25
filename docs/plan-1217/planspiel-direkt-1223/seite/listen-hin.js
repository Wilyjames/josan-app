/* ---------- Eine Zeile, ein Tipp: das Haus und sein Problem (JUMEAU-3, 25.12.2026) ----------
   „Alle Signale“, „Alle Abläufe“ und die Module dazu sind Listen: Ein Tipp öffnete nur eine Karte mit Zahlen, und das Problem lag zwei Häuser weiter.
   Jetzt öffnet er das Haus, in dem die Sache liegt, im Raum der Sache, mit dem Problem und seinem Knopf.
     Signal mit offenen Fällen   das Haus des Signals und seine Ursache (App: teile/signale.js, REGEL_URSACHE)
     laufender Ablauf            das Haus des Schritts, der dran ist
     Empfänger                   das Haus des Profils
   Wo nichts offen ist (stilles Signal, Ablauf aus dem Verzeichnis), bleibt die Karte wie bisher. S.ursW merkt die Ursache für loesHaus (c1-haus.js), S.listeW den Weg zurück. */
const HIN = (() => {
  const L = x => (Array.isArray(x) ? x : []), GRUPPE = /^(g\d|bed\.|mod\.|ort\.|netz$|kat$|bs$)/, haeuser = () => Object.keys(HAUS).filter(h => !GRUPPE.test(h) && !/^(bs|ma)\./.test(h));
  const hatU = (h, u) => !!HAUS[h] && (STAU.haus(h) || { u: [] }).u.find(q => q.u === u && q.kl !== 'hinweis' && q.kl !== 'termin'), offen = h => !!HAUS[h] && (STAU.haus(h) || { u: [] }).u.some(q => /^(steht|wartet|meldung)$/.test(q.kl));
  const vonOrt = o => (HAUS[o] ? o : (HAUSVON[o] || HAUSVON['prof.' + o] || [''])[0]);
  /* „Wartet auf eine Prüfung“, „ein Ja“, „eine Antwort“ sagt jedes Haus auf seine Art. Diese Wörter gibt es überall: Sie führen nie in ein fremdes Haus */
  const NAH = { pruefen: ['antwort', 'ja'], ja: ['antwort', 'pruefen'], antwort: ['ja', 'pruefen'], ablauf: ['todo'], todo: ['ablauf'] };
  /* Sonst die Sache selbst: Die App kennt sie unter der Regel des Signals („…kompass:<Regel>:…“) */
  const genau = regeln => { const i = (ZUSATZ.loesen || {}).i || {}; if (!regeln.length) return null; for (const k in i) if ([].concat(i[k]).some(x => { const m = /(?:^|:)kompass:([a-z_]+)/.exec(x); return m && regeln.includes(m[1]); })) { const w = WOLIEGT.get(+k), v = STAU.von(+k); if (w && v && !GRUPPE.test(w[0]) && v.kl !== 'hinweis') return { h: w[0], u: v.u, d: +k }; } return null; };
  /** Ding der Liste → { h, u } oder null */
  function ziel(d) {
    const o = OBJ[d]; if (!o) return null;
    if (o.si != null && SI) { const q = SI.l[o.si]; if (!q[8]) return null; const h = vonOrt(q[12]), u = q[13] || '', hier = h && [u, ...(NAH[u] || [])].find(x => x && hatU(h, x)); if (hier) return { h, u: hier };
      const x = u && !NAH[u] && haeuser().find(k => hatU(k, u)); return x ? { h: x, u } : genau(L(q[14])) || (!u && h && offen(h) ? { h, u: '' } : null); }   /* die Ursache ist bekannt und liegt nirgends offen: lieber die Karte als ein fremdes Problem */
    if (o.prc) { const h = vonOrt((Object.entries(P).find(q => q[0] === o.prc) || [])[1] || o.prc); return h && offen(h) ? { h, u: '' } : null; }
    const i = LAUF30.indexOf(d); if (i >= 0) { const s = L(AB.l[i][7]), j = s.find(x => x[2] === 'jetzt') || s[s.length - 1], h = j && vonOrt(P[j[1]] || j[1]); return h && offen(h) ? { h, u: hatU(h, 'ablauf') ? 'ablauf' : '' } : null; }
    if (/^mod\.(ablaeufe|ketten)$/.test(S.haus) && /^[xw]$/.test(o.z)) { const w = WOLIEGT.get(d), q = STAU.von(d); if (w && q && !GRUPPE.test(w[0]) && hatU(w[0], q.u)) return { h: w[0], u: q.u }; }
    return null;
  }
  function geh(z) { const her = [S.haus, S.raum], q = z.u && hatU(z.h, z.u), r = q ? HAUS[z.h].r.findIndex(x => (z.d != null ? [z.d] : q.l).some(d => x[3].includes(d))) : -1; S.ursW = q ? z.h + ':' + z.u : ''; S.raumW = r >= 0 ? z.h + ':' + r : ''; S.listeW = z.h + '|' + her.join('|'); oeffnen(z.h, r >= 0 ? r : undefined); $('seite').scrollTop = 0; }
  const zu = () => { const [h, a, r] = String(S.listeW || '').split('|'); return h && h === S.haus && HAUS[a] ? { a, r: +r } : null; };
  ACT.listeZurueck = () => { const z = zu(); if (!z) return; S.listeW = S.ursW = S.raumW = ''; oeffnen(z.a, z.r); };
  document.addEventListener('click', e => { const g = S.haus && !S.tour && e.target.closest && e.target.closest('[data-ding]'); if (!g) return; const [i, k] = g.dataset.ding.split(':').map(Number), r = HAUS[S.haus].r[i], z = r && ziel(r[3][k]); if (!z || z.h === S.haus) return; e.stopPropagation(); e.preventDefault(); geh(z); }, true);
  /** „Zurück zur Liste“ über dem Haus, solange man aus einer Liste kommt */
  const knopf = () => { const z = zu(); return z ? `<button class="mini" data-do="listeZurueck">${ico('back')}Zurück zu „${HAUS[z.a].n}“</button>` : ''; };
  return { ziel, geh, knopf };
})();
window.HIN = HIN;
