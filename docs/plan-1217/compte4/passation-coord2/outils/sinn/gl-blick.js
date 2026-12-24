async () => {
  const aus = {}; S.spielt = false; S.ruhig = true;
  for (const a of ['signal', 'rechnung', 'blatt', 'beleg', 'brief', 'uhr', 'plan']) {
    const l = OBJ.map((o, i) => i).filter(i => OBJ[i].a === a && OBJ[i].g && WOLIEGT.has(i)); const j = l.slice(0, 3).concat(l.slice(-2)); aus[a] = l.length + ': ';
    for (const d of j) { const alt = OBJ[d].gl; OBJ[d].gl = Array.from({ length: 12 }, (_, k) => ['Probe-Sache ' + (k + 1), 'Grund', '']); let w = ''; try { zumDing(d); await new Promise(r => setTimeout(r, 250)); const e = document.querySelector('.dkarte'), k = document.querySelector('.dkarte .dk'); w = (e ? 'karte' : 'keine') + (k ? '+dk' : '') + (k && /Dahinter/.test(k.innerText) ? '+dahinter' : '') + ' (' + (WOLIEGT.get(d) || [])[0].replace(/\..*/, '') + ', html ' + (DK.html(d) ? (/Dahinter/.test(DK.html(d)) ? 'mit' : 'ohne') : 'leer') + ')'; } catch (x) { w = 'Fehler ' + String(x.message).slice(0, 60); } aus[a] += w + ' ; '; if (alt) OBJ[d].gl = alt; else delete OBJ[d].gl; }
  }
  return aus;
}
