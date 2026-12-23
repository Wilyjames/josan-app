/* ---------- Einstellungen in der App übernehmen (L1): von der Probe zum wahren Wert ----------
   Die Seite schreibt nichts. Sie nennt der App nur Schlüssel, Wert und Grund; die App liest Wert und Recht neu, zeigt alt und neu, und ein Mensch sagt dort Ja.
   Der neue Wert kommt mit dem nächsten Durchgang der echten Daten zurück. „Rückgängig“ steht in der App.
   Vertrag beider Seiten: src/modules/planspielFassung/regeln/vertrag.js (josan-app). Ohne die Marke der App (Schalter aus) gibt es den Knopf nicht. */
const EINAPP = (() => {
  const KANAL = 'josan-planspiel', MARKE = 'josan-planspiel-einstellen-an', ABLAGE = 'josan-planspiel-einstellen', MAX = 40, MITGRUND = /^(ablauf|netz)\./;   /* nur bei diesen hält die App einen Grund fest; sonst wird keiner gefragt */
  let L = null, uhr = 0;   /* L = die letzte Frage an die App: { ruf, fp, weg, stand, satz } */
  const imRahmen = () => { try { return window.parent !== window && window.parent.location.origin === location.origin; } catch (e) { return false; } };
  const rein = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;'), roh = t => String(t).replace(/&lt;/g, '<').replace(/&amp;/g, '&');
  /* Die Einsatzleitung bekommt die ganze Liste nicht immer (ZUSATZ.einst fehlt dann). Die Zeile im Haus nennt ihre Kennung darum selbst, im Feld 18, sobald die App sie mitgibt. */
  const mitId = () => Object.values(RE.ei.g || {}).some(h => (h.l || []).some(q => q[18])), idVon = (q, haus) => q[18] || (EINST.da ? schluessel(q[0], q[4], haus) : '');
  const geht = () => { try { return (EINST.da || mitId()) && RECHTP.ein() && /^https?:$/.test(location.protocol) && sessionStorage.getItem(MARKE) === '1'; } catch (e) { return false; } };
  /* Eine Zeile aus dem Haus kennt ihren Schlüssel nicht: über den Namen, und nur wenn er eindeutig ist. */
  const schluessel = (name, heute, haus) => {
    const n = roh(name), l = EINST.Z.r.filter(r => roh(r[3]) === n), e = l.length > 1 ? l.filter(r => r[6] === heute && r[18] === haus) : l; if (e.length) return e.length === 1 ? e[0][0] : '';
    const m = /^„(.*)“: (wie viel allein|wer bekommt es)\?$/.exec(n), k = m ? EINST.Z.kat.filter(x => roh(x[1]) === m[1] && (m[2] !== 'wie viel allein' || x[4] === heute)) : []; return k.length === 1 ? (m[2] === 'wie viel allein' ? 'autonomie.' : 'verteilung.') + k[0][0] : '';
  };
  const ausAllen = () => Object.keys(EINST.P.w).map(id => { const r = EINST.rid(id); return r && { id, wert: EINST.P.w[id], vorher: r[6], text: roh(EINST.wertText(r, EINST.P.w[id])), name: r[3] }; }).filter(Boolean);
  const ausHaus = () => { const q = EIN(S.einst).l, e = S.ein[S.einst] || {}; return Object.keys(e).map(i => { const y = q[i], x = e[i], o = y[10].find(z => z[0] === x); return { id: idVon(y, EINK(S.einst)), wert: x, vorher: y[4], text: roh(o ? o[1] : komma(x) + (y[6] ? ' ' + y[6] : '')), name: y[0] }; }); };
  const abdruck = (woher, l) => woher + JSON.stringify(l.map(x => [x.id, x.wert]));
  function senden(woher) {
    const alle = woher === 'haus' ? ausHaus() : ausAllen(), l = alle.filter(x => x.id), e = $('einGrund'), haus = S.einst; if (!l.length) return; if (l.length > MAX) return toast(`Höchstens ${MAX} Einstellungen auf einmal.`);
    const m = { kanal: KANAL, v: 1, art: 'einstellen', ruf: 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), grund: e ? e.value.trim().slice(0, 300) : '', werte: l.map(({ id, wert, vorher, text }) => ({ id, wert, vorher, text })) };
    if (!imRahmen()) { try { sessionStorage.setItem(ABLAGE, JSON.stringify({ am: Date.now(), geste: m })); } catch (x) { return toast('Die Einstellungen konnten nicht an die App gegeben werden.'); } location.href = '/?ort=%2Fmein_zwilling'; return; }
    L = { ruf: m.ruf, fp: abdruck(woher, alle), stand: 'fragt', satz: 'Die App wird gefragt …', weg: () => { if (woher === 'haus') { const h = S.ein[haus] || {}, q = EIN(haus).l; for (const i of Object.keys(h)) if (l.some(x => x.name === q[i][0])) delete h[i]; } else for (const x of l) if (EINST.P.w[x.id] === x.wert) delete EINST.P.w[x.id]; } };
    clearTimeout(uhr); uhr = setTimeout(() => { if (L && L.ruf === m.ruf && L.stand === 'fragt') { L.stand = 'still'; L.satz = 'Die App antwortet nicht. Es ist nichts gespeichert.'; zeigen(); } }, 5000);
    parent.postMessage(m, location.origin); zeigen(true);
  }
  const satz = () => (L ? ico('info') + rein(L.satz) : '');
  function zeigen(leise) { const e = document.querySelector('[data-einapp]'); if (e) e.innerHTML = satz(); if (!leise && L) toast(rein(L.satz)); }
  window.addEventListener('message', e => {
    const d = e.data; if (e.origin !== location.origin || e.source !== window.parent || !d || d.kanal !== KANAL || d.art !== 'stand' || !L || d.ruf !== L.ruf) return;
    L.stand = String(d.stand); L.satz = String(d.satz || ''); clearTimeout(uhr);
    if (L.stand === 'ganz') { L.weg(); zuF(); tafelR(); }   /* gespeichert: keine Probe mehr, die neuen Daten dürfen kommen */
    zeigen(); if (['ganz', 'teilweise', 'zurueck'].includes(L.stand)) PROT.neu({ art: L.stand === 'zurueck' ? 'zurueck' : 'ausfuehrung', titel: 'In der App: ' + rein(L.satz), wer: 'du' });
  });
  /* Der Block für die beiden Fenster „übernehmen?“ ; woher: 'alle' (Alle Einstellungen) oder 'haus' (Einstellen im Gebäude) */
  function knopf(woher) {
    if (!geht()) return ''; const l = woher === 'haus' ? ausHaus() : ausAllen(), ohne = l.filter(x => !x.id), n = l.length - ohne.length; if (!l.length) return '';
    return `<div class="einapp">${l.some(x => MITGRUND.test(x.id)) ? '<label class="feld">Grund<input id="einGrund" maxlength="300" placeholder="Warum änderst du das?" autocomplete="off"></label>' : ''}${ohne.length ? `<p class="kleinp">Nur in der App selbst einstellbar: ${ohne.map(x => x.name).join(', ')}.</p>` : ''}`
      + (n > MAX ? `<p class="kleinp">Höchstens ${MAX} auf einmal. Du hast ${n} geändert.</p>` : n ? `<div class="paar">${kn('einApp:' + woher, 'In der App übernehmen', 'next')}</div>` : '')
      + `<p class="kleinp" data-einapp role="status">${L && L.fp === abdruck(woher, l) ? satz() : 'Die App zeigt den alten und den neuen Wert. Erst dein Ja dort speichert.'}</p></div>`;
  }
  ACT.einApp = (n, v) => senden(v);
  return { geht, knopf, schluessel, idVon, ausAllen, ausHaus, get letzte() { return L; } };
})();
