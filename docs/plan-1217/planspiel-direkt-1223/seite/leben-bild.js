/* LEBEN.bild: ein ganzes Bild. liste = [{ art, x, y, blick, … }] ; kamera = { x, y, k } wie #welt (translate x y, scale k). Reihenfolge: Licht am Boden, dann alles von hinten nach vorn. */
{
  const L = LEBEN, VOR = { x: 0, y: 0, blick: 0, meter: 0, tempo: 0, schub: 0, bremst: 0, lenk: 0, zeit: 0, haltung: 'steht', tuer: 0, keim: 0, deck: 1, sz: 1, k: 1, weit: 12, misch: 1 };
  const TAG = { nacht: 0, warm: 0, sx: -.7, sy: .7, ss: .3 };
  L.zeichne = (c, art, z, licht = TAG) => {
    z = Object.assign({}, VOR, z, { art }); if (z.deck <= 0) return; c.save(); c.globalAlpha *= z.deck;
    if (z.ruhig) { z.zeit = 0; if (z.haltung === 'geht') z.tempo = 0; }
    if (art === 'mensch' || art === 'helm') L.mensch(c, z, licht, art === 'helm'); else if (art === 'gleis') L.gleis(c, z, licht); else if (art === 'mast') L.mast(c, z, licht); else if (art === 'bagger') L.bagger(c, z, licht); else L.wagen(c, z, licht); c.restore();
  };
  /* Wie groß: in der Nähe wie gebaut ; von weit weg wächst alles so, dass es noch zu erkennen ist, ein Mensch mehr als ein Fahrzeug */
  L.groesse = (k, art = 'mensch') => art === 'mensch' || art === 'helm' ? L.klemm(1.05 / k, 1, 3) : L.klemm(.85 / k, 1, 2);
  /* Die Türme der Karte als Körper: wer dahinter geht, verschwindet dahinter. O = Orte der Stadt (x, y = Mitte des Fußes, aa = halbe Breite, hh = Höhe) */
  L.haeuser = O => Object.values(O).filter(o => /^(profil|mensch|organ)$/.test(o.art) && o.hh >= 20 && !/^ma\./.test(o.id || '')).map(o => ({ x: o.x, y: o.y, a: o.aa, h: o.hh })).sort((a, b) => a.y - b.y);
  /* c gehört den Figuren allein (eine durchsichtige Fläche über der Karte): Vor einem Turm wird sein Umriss freigeschnitten, dann ist die Karte darunter wieder zu sehen. */
  L.bild = (c, kamera, licht, liste, br, ho, haeuser = []) => {
    const { x, y, k, dichte = 1 } = kamera, rand = 70 * k * 2, D = liste.filter(z => { const X = x + z.x * k, Y = y + z.y * k; return z.deck !== 0 && X > -rand && Y > -rand && X < br + rand && Y < ho + rand; }).sort((a, b) => (b.art === 'gleis') - (a.art === 'gleis') || a.y - b.y || a.keim - b.keim).map(z => Object.assign({ k }, VOR, { k }, z));
    for (const z of D) z.fern = !z.nah && L.fernGut(z, L.MASS[z.art] * z.sz * k / dichte);
    c.save(); c.translate(x, y); c.scale(k, k); let h = 0;
    const turm = bis => { for (; h < haeuser.length && haeuser[h].y < bis; h++) { const { x: X, y: Y, a, h: H } = haeuser[h]; if (!D.some(z => z.y <= Y + a && Math.abs(z.x - X) < a + 70 && z.y > Y - H - a - 60)) continue; c.save(); c.globalCompositeOperation = 'destination-out'; L.flaeche(c, [[X - a, Y], [X, Y + a / 2], [X + a, Y], [X + a, Y - H], [X, Y - H - a / 2], [X - a, Y - H]], '#000'); c.restore(); } };
    const M = licht.nacht > .03 ? D.filter(z => z.art === 'mast') : []; for (const z of M) L.mastlicht(c, z, licht);
    /* wer im Licht eines Mastes steht, ist heller */
    const hier = z => { let e = 0; for (const m of M) e = Math.max(e, 1 - Math.hypot(z.x - m.x, (z.y - m.y) * 2) / ((m.weit || 12) * L.MASS.mast)); return e > 0 ? Object.assign({}, licht, { nacht: licht.nacht * (1 - .62 * L.sanft(e * 1.4)) }) : licht; };
    if (licht.nacht > .03) for (const z of D) if (z.art === 'wagen' || z.art === 'bus') { c.save(); c.globalAlpha = z.deck; L.scheinwerfer(c, z, licht); c.restore(); }
    L.fernSchatten(c, D.filter(z => z.fern && z.deck > .5), licht);
    for (const z of D) { if (z.art !== 'gleis') turm(z.y); const Li = M.length ? hier(z) : licht; if (z.fern) { c.globalAlpha = z.deck; L.fern(c, z, Li, k); c.globalAlpha = 1; } else L.zeichne(c, z.art, z, Li); } turm(1e9); c.restore(); return D.length;
  };
  /* was liegt unter dem Finger? Das Vorderste zuerst ; (x, y) in Karteneinheiten, luft = zusätzlicher Rand */
  L.treffer = (liste, x, y, luft = 0) => liste.filter(z => { const s = z.sz || 1, f = z.art === 'wagen' || z.art === 'bus' || z.art === 'bagger' ? [21, 21, 9] : [5, 18, 3]; return z.deck !== 0 && Math.abs(x - z.x) < f[0] * s + luft && y > z.y - f[1] * s - luft && y < z.y + f[2] * s + luft; }).sort((a, b) => b.y - a.y)[0] || null;
}
