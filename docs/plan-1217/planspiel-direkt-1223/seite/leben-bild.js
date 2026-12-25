/* LEBEN.bild: ein ganzes Bild. liste = [{ art, x, y, blick, … }] ; kamera = { x, y, k } wie #welt (translate x y, scale k). Reihenfolge: Licht am Boden, dann alles von hinten nach vorn. */
LEBENTEIL(L => {
  const VOR = { x: 0, y: 0, blick: 0, meter: 0, tempo: 0, schub: 0, bremst: 0, lenk: 0, zeit: 0, haltung: 'steht', tuer: 0, keim: 0, deck: 1, sz: 1, k: 1, weit: 12, misch: 1 };
  const TAG = { nacht: 0, warm: 0, sx: -.7, sy: .7, ss: .3 };
  L.zeichne = (c, art, z, licht = TAG) => {
    z = Object.assign({}, VOR, z, { art }); if (z.deck <= 0) return; c.save(); c.globalAlpha *= z.deck;
    if (z.ruhig) { z.zeit = 0; if (z.haltung === 'geht') z.tempo = 0; }
    if (art === 'mensch' || art === 'helm') L.mensch(c, z, licht, art === 'helm'); else if (art === 'gleis') L.gleis(c, z, licht); else if (art === 'mast') L.mast(c, z, licht); else if (art === 'bagger') L.bagger(c, z, licht); else L.wagen(c, z, licht); c.restore();
  };
  /* Wie groß: in der Nähe wie gebaut ; von weit weg wächst alles so, dass es noch zu erkennen ist, ein Mensch mehr als ein Fahrzeug */
  L.groesse = (k, art = 'mensch') => art === 'mensch' || art === 'helm' ? L.klemm(1.05 / k, 1, 3) : L.klemm(.85 / k, 1, 2);
  /* c gehört den Figuren allein (eine durchsichtige Fläche über der Karte): Vor einem Haus wird sein Umriss freigeschnitten, dann ist die Karte darunter wieder zu sehen. */
  L.bild = (c, kamera, licht, liste, br, ho) => {
    const { x, y, k, dichte = 1 } = kamera, rand = 70 * k * 2, D = liste.filter(z => { const X = x + z.x * k, Y = y + z.y * k; return z.deck !== 0 && X > -rand && Y > -rand && X < br + rand && Y < ho + rand; }).sort((a, b) => (b.art === 'gleis') - (a.art === 'gleis') || a.y - b.y || a.keim - b.keim).map(z => Object.assign({ k }, VOR, { k }, z));
    for (const z of D) z.fern = !z.nah && L.fernGut(z, L.MASS[z.art] * z.sz * k / dichte);
    const haeuser = L.verdeckt(D); c.save(); c.translate(x, y); c.scale(k, k); let h = 0;
    /* alle Häuser zwischen zwei Figuren in einem Zug ; nur, wo wirklich jemand dahinter ist */
    const breit = z => (z.art === 'mensch' || z.art === 'helm' ? 9 : 25) * z.sz, turm = bis => { let n = 0; for (; h < haeuser.length && haeuser[h].y < bis; h++) { const { x: X, y: Y, a, h: H } = haeuser[h]; let da = false; for (const z of D) { if (z.y > Y + a) break; if (Math.abs(z.x - X) < a + breit(z) && z.y > Y - H - a / 2 - 3) { da = true; break; } } if (!da) continue; if (!n++) { c.save(); c.globalAlpha = 1; c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.beginPath(); } c.moveTo(X - a, Y); c.lineTo(X, Y + a / 2); c.lineTo(X + a, Y); c.lineTo(X + a, Y - H); c.lineTo(X, Y - H - a / 2); c.lineTo(X - a, Y - H); c.closePath(); } if (n) { c.fill(); c.restore(); } };
    /* Der Ring am Boden: voll = gemeldet, gestrichelt = laut Plan. Mint, wer arbeitet */
    for (const z of D) if (z.zustand && (z.art === 'mensch' || z.art === 'helm')) { const r = 4.2 * z.sz; c.globalAlpha = z.deck * (z.plan ? .7 : .95); c.strokeStyle = z.zustand === 'arbeitet' || !z.plan ? '#6fe0b0' : '#cfe0ea'; c.lineWidth = 1.3 * dichte / k; if (z.plan) c.setLineDash([2.6 * dichte / k, 2.6 * dichte / k]); c.beginPath(); c.ellipse(z.x, z.y, r, r / 2, 0, 0, 6.29); c.stroke(); if (z.plan) c.setLineDash([]); } c.globalAlpha = 1;
    const M = licht.nacht > .03 ? D.filter(z => z.art === 'mast') : []; for (const z of M) L.mastlicht(c, z, licht);
    /* wer im Licht eines Mastes steht, ist heller */
    const hier = z => { let e = 0; for (const m of M) e = Math.max(e, 1 - Math.hypot(z.x - m.x, (z.y - m.y) * 2) / ((m.weit || 12) * L.MASS.mast)); return e > 0 ? Object.assign({}, licht, { nacht: licht.nacht * (1 - .62 * L.sanft(e * 1.4)) }) : licht; };
    if (licht.nacht > .03) for (const z of D) if (z.art === 'wagen' || z.art === 'bus') { c.save(); c.globalAlpha = z.deck; L.scheinwerfer(c, z, licht); c.restore(); }
    L.fernSchatten(c, D.filter(z => z.fern && z.deck > .5), licht);
    for (const z of D) { if (z.art !== 'gleis') turm(z.y); const Li = M.length ? hier(z) : licht; if (z.fern) { c.globalAlpha = z.deck; L.fern(c, z, Li, k); c.globalAlpha = 1; } else L.zeichne(c, z.art, z, Li); } turm(1e9); c.restore(); return D.length;
  };
  /* was liegt unter dem Finger? Das Vorderste zuerst ; (x, y) in Karteneinheiten, luft = zusätzlicher Rand */
  L.treffer = (liste, x, y, luft = 0) => liste.filter(z => { const s = z.sz || 1, f = z.art === 'wagen' || z.art === 'bus' || z.art === 'bagger' ? [21, 21, 9] : [5, 18, 3]; return z.deck !== 0 && Math.abs(x - z.x) < f[0] * s + luft && y > z.y - f[1] * s - luft && y < z.y + f[2] * s + luft; }).sort((a, b) => b.y - a.y)[0] || null;
});
