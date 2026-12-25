/* Die Gesten der App: ein kurzes Zeichen je Sorte. L.geste(c, art, { x, y, q, … }) ; q = 0 … 1 Anteil der Geste, gleiche Eingabe → gleiches Bild.
   Gemeldet = voller Rand. Laut Plan = gestrichelter Rand und blasser. Eine Geste erscheint nur, wenn eine Zeile der App sie belegt (L.gestenAus in leben-rechner.js). */
LEBENTEIL(L => {
  const { klemm, sanft, misch } = L, P2 = new Map(), MINT = '#6fe0b0', GOLD = '#d9b36a', ROT = '#ff8f7a', HELL = '#eaf1f4', BLAU = '#9cc8ea', GELB = '#f2c14e';
  const pfad = d => { let p = P2.get(d); if (!p) P2.set(d, p = new Path2D(d)); return p; };
  /* zeichnet einen Strich von Anfang an: m = 0 … 1 ; lang = Länge in Einheiten */
  const zug = (c, d, m, lang = 40) => { if (m <= 0) return; if (m < 1) c.setLineDash([lang * m, 999]); c.stroke(pfad(d)); if (m < 1) c.setLineDash([]); };
  const teil = (q, a, b) => sanft((q - a) / (b - a)), bei = (c, x, y, f) => { c.save(); c.translate(x, y); f(); c.restore(); }, haken = (c, q, a = .5, b = .68) => { c.strokeStyle = MINT; zug(c, 'M8.5 12.6l2.6 2.6 5-5.6', teil(q, a, b), 12); };
  const PERSON = 'M12 6.2a2.3 2.3 0 1 1-.01 0M7.6 18.4c0-3.6 1.8-5.6 4.4-5.6s4.4 2 4.4 5.6', AUTO = 'M4.5 15.6v-3.2l2.4-.8 1.8-3h5.2l2.6 3 3 .8v3.2zM8 15.6a1.5 1.5 0 1 0 .01 0M16 15.6a1.5 1.5 0 1 0 .01 0', BLATT = 'M7.5 5h6.4l2.9 2.9V19H7.5zM13.8 5v3h3', KISTE = 'M6.5 9.4L12 7l5.5 2.4v6L12 18l-5.5-2.6zM6.5 9.4L12 12l5.5-2.6M12 12v6', BETT = 'M4.8 7.6v10M4.8 15.4h14.4v2.2M19.2 15.4v-2.6c0-1.2-.8-2-2-2H10v4.6M7.2 10.6a1.3 1.3 0 1 0 .01 0';
  /* w = das Wort der App ; f = Farbe des Randes ; m(c, q) malt in einem Feld von 24 × 24 */
  const G = {
    checkin: { w: 'Check-in', f: MINT, m(c, q) { zug(c, 'M13.5 5.5h4.8v13h-4.8', 1); const u = teil(q, .1, .45); bei(c, misch(-5, 0, u), 0, () => zug(c, 'M5 12h8.4M10.4 8.8l3.2 3.2-3.2 3.2', 1)); } },
    checkout: { w: 'Check-out', f: HELL, m(c, q) { zug(c, 'M10.5 5.5H5.7v13h4.8', 1); const u = teil(q, .15, .5); bei(c, misch(-3, 1, u), 0, () => zug(c, 'M10 12h8.4M15.4 8.8l3.2 3.2-3.2 3.2', 1)); } },
    krank: { w: 'Krankmeldung', f: ROT, m(c, q) { zug(c, PERSON, 1, 40); bei(c, 17.6, 7, () => { const s = teil(q, .2, .4) * (1 + .12 * Math.sin(q * 30) * (1 - q)); c.scale(s, s); c.fillStyle = ROT; c.fillRect(-1.1, -3.4, 2.2, 6.8); c.fillRect(-3.4, -1.1, 6.8, 2.2); }); } },
    krank_bestaetigt: { w: 'Krankmeldung bestätigt', f: MINT, m(c, q) { zug(c, PERSON, 1, 40); bei(c, 5.5, -4.5, () => haken(c, q, .2, .45)); } },
    ersatz: { w: 'Ersatz eingesetzt', f: GOLD, m(c, q) { const u = teil(q, .15, .55); bei(c, misch(0, -6, u), 0, () => { c.globalAlpha *= 1 - .75 * u; zug(c, PERSON, 1); }); bei(c, misch(8, 0, u), 0, () => { c.globalAlpha *= u; c.strokeStyle = GOLD; zug(c, PERSON, 1); }); } },
    fahrt_start: { w: 'Fahrt startet', f: BLAU, m(c, q) { const u = teil(q, .2, .7); bei(c, u * u * 9 - 1, 0, () => zug(c, AUTO, 1)); c.globalAlpha *= teil(q, .2, .35) * .8; zug(c, 'M2.8 10h3M2 13h2.6', 1); } },
    fahrt_an: { w: 'Fahrt kommt an', f: BLAU, m(c, q) { const u = 1 - teil(q, .05, .5); bei(c, -u * u * 14 - 1.5, 2, () => zug(c, AUTO, 1)); c.strokeStyle = MINT; zug(c, 'M18.6 12V4.6l-4 1.7 4 1.8', teil(q, .45, .65), 18); } },
    werkstatt: { w: 'Fahrzeug in die Werkstatt', f: GELB, m(c, q) { bei(c, 12, 12, () => { c.rotate(Math.sin(teil(q, .1, .7) * Math.PI * 3) * .45); c.translate(-12, -12); zug(c, 'M15.8 5.4a4 4 0 0 0-4.9 5.1L5.6 15.8a1.8 1.8 0 0 0 2.6 2.6l5.3-5.3a4 4 0 0 0 5.1-4.9l-2.4 2.4-2.4-.6-.6-2.4z', 1); }); } },
    schaden: { w: 'Schaden gemeldet', f: ROT, m(c, q) { bei(c, Math.sin(q * 60) * 1.1 * (1 - teil(q, .15, .45)), 0, () => { c.strokeStyle = ROT; zug(c, 'M12 5.2l7.4 13H4.6z', teil(q, .04, .3), 46); zug(c, 'M12 10v3.8M12 16.1v.1', teil(q, .3, .45), 8); }); } },
    bett_gebucht: { w: 'Bett gebucht', f: MINT, m(c, q) { zug(c, BETT, teil(q, .02, .3), 40); const u = teil(q, .35, .65); c.fillStyle = MINT; c.globalAlpha *= .75; c.fillRect(10.6, 11.6, 8 * u, 3.2); } },
    bett_frei: { w: 'Bett frei', f: HELL, m(c, q) { zug(c, BETT, 1); const u = 1 - teil(q, .25, .6); c.fillStyle = HELL; c.globalAlpha *= .6; c.fillRect(10.6, 11.6, 8 * u, 3.2); } },
    material_aus: { w: 'Material ausgegeben', f: BLAU, m(c, q) { const u = teil(q, .2, .6); bei(c, u * 2.5 - 1.5, 1.5, () => zug(c, KISTE, 1)); c.strokeStyle = BLAU; zug(c, 'M9 4.6h6.5M13.4 2.6l2.2 2-2.2 2', teil(q, .3, .55), 13); } },
    material_zurueck: { w: 'Material zurück', f: MINT, m(c, q) { const u = 1 - teil(q, .1, .5); bei(c, 0, 1.5 - u * u * 11, () => zug(c, KISTE, 1)); c.strokeStyle = MINT; zug(c, 'M5 20h14', teil(q, .45, .6), 14); } },
    tanken: { w: 'Tankbeleg', f: GELB, m(c, q) { zug(c, 'M6.5 19V6.5c0-.8.7-1.5 1.5-1.5h4.5c.8 0 1.5.7 1.5 1.5V19M5.3 19h9.9M14 11h1.8c.8 0 1.2.5 1.2 1.2v3.3a1.3 1.3 0 0 0 2.6 0V9.2L17.2 7', 1); const u = teil(q, .15, .65); c.fillStyle = GELB; c.globalAlpha *= .85; c.fillRect(8, 17.4 - 9.9 * u, 4.5, 9.9 * u); } },
    ln_geschickt: { w: 'LN geschickt', f: BLAU, m(c, q) { const u = teil(q, .25, .7); bei(c, u * u * 4 - 1, -u * u * 3, () => { zug(c, BLATT, 1); zug(c, 'M9.6 11h5M9.6 13.5h5M9.6 16h3', teil(q, .05, .25), 14); }); c.globalAlpha *= u; zug(c, 'M3.5 15h2.5M2.8 18h3', 1); } },
    ln_angenommen: { w: 'LN angenommen', f: MINT, m(c, q) { zug(c, BLATT, 1); bei(c, .2, 1, () => haken(c, q, .2, .45)); } },
    ln_unterschrieben: { w: 'LN unterschrieben', f: MINT, m(c, q) { zug(c, BLATT, 1); zug(c, 'M9.6 10.5h5', 1); c.strokeStyle = MINT; zug(c, 'M9.3 16.2c1-2.6 2-2.6 1.9-.8s1.1 1 1.5-.2 1.2-.6 1.4.4 1 .2 1.6-.3', teil(q, .15, .6), 14); } },
    antrag: { w: 'Antrag gestellt', f: GELB, m(c, q) { zug(c, BLATT, teil(q, .02, .3), 44); c.strokeStyle = GELB; zug(c, 'M10.3 11.6a1.9 1.9 0 1 1 2.7 1.7c-.6.3-.9.7-.9 1.3M12.1 16.5v.1', teil(q, .3, .55), 12); } },
    antrag_abgelehnt: { w: 'Antrag abgelehnt', f: ROT, m(c, q) { zug(c, BLATT, 1); c.strokeStyle = ROT; zug(c, 'M9.8 11.6l4.8 4.8M14.6 11.6l-4.8 4.8', teil(q, .2, .45), 14); } },
    antrag_genehmigt: { w: 'Antrag genehmigt', f: MINT, m(c, q) { zug(c, BLATT, 1); bei(c, .2, 1, () => haken(c, q, .2, .45)); } },
    aufgabe: { w: 'Aufgabe gegeben', f: BLAU, m(c, q) { zug(c, 'M7 6h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z', teil(q, .05, .45), 48); zug(c, 'M12 9.5v5M9.5 12h5', teil(q, .4, .6), 6); } },
    aufgabe_erledigt: { w: 'Aufgabe erledigt', f: MINT, m(c, q) { zug(c, 'M7 6h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z', 1); haken(c, q, .15, .45); } },
    nachricht: { w: 'Nachricht', f: BLAU, m(c, q) { zug(c, 'M5 6.5h14v9H11l-3.6 3v-3H5z', teil(q, .02, .3), 52); c.fillStyle = HELL; [9, 12, 15].forEach((x, i) => { const u = teil(q, .28 + i * .09, .4 + i * .09); if (u > 0) { c.beginPath(); c.arc(x, 11 + 1.5 * (1 - u), 1 * u, 0, 7); c.fill(); } }); } },
    auftrag: { w: 'Auftrag des Zwillings', f: GOLD, m(c, q) { c.strokeStyle = GOLD; const u = teil(q, .05, .5); c.beginPath(); c.arc(misch(6, 9.8, u), 12, 4.6, 0, 6.29); c.stroke(); c.beginPath(); c.arc(misch(18, 14.2, u), 12, 4.6, 0, 6.29); c.stroke(); c.fillStyle = GOLD; c.globalAlpha *= teil(q, .5, .65); c.beginPath(); c.arc(12, 12, 1.3, 0, 7); c.fill(); } },
  };
  /* Das erste Wort in einer Schrift fragt im Browser bei der Seite nach: darum alle Wörter einmal am Anfang */
  L.schriften = c => { c.save(); c.globalAlpha = .004; for (const f of ['600 12px', '500 10.5px', '700 10px']) { c.font = f + ' Inter,"Segoe UI",system-ui,sans-serif'; for (const t of [...Object.values(G).map(g => g.w), 'laut Plan', '· 0123456789']) c.fillText(t, 20, 20); } c.restore(); };
  G.feierabend = { ...G.checkout, w: 'Feierabend' }; G.unterwegs = { ...G.fahrt_start, w: 'Unterwegs' };
  G.schutz = { w: 'Schutzausrüstung bestätigt', f: MINT, m(c, q) { bei(c, 0, -5 * (1 - teil(q, .05, .4)), () => { zug(c, 'M5.4 14.2a6.6 6.6 0 0 1 13.2 0M10 7.9v3.4M14 7.9v3.4', 1); zug(c, 'M4 14.3h16v1.9H4z', 1); }); c.strokeStyle = MINT; zug(c, 'M9.4 19.4l1.9 1.6 3.6-3.4', teil(q, .45, .65), 9); } };
  L.GESTEN = Object.fromEntries(Object.entries(G).map(([k, g]) => [k, g.w]));
  /* z: x, y auf der Karte (Fuß der Geste) ; q ; k = Schirmpunkte je Karteneinheit (ohne Gerätedichte) ; plan ; zahl = wie viele zugleich ; reihe = die wievielte an diesem Ort ; wort = Wort daneben zeigen */
  L.geste = (c, art, z) => {
    const g = G[art]; if (!g || !(z.q >= 0 && z.q <= 1)) return; const { q } = z, auf = teil(q, 0, .1), zu = teil(q, .88, 1), a = auf * (1 - zu) * (z.plan ? .72 : 1); if (a <= .004) return; const s = klemm(.95 + z.k * .1, 1, 1.15) * misch(.7, 1, auf) / z.k;
    c.save(); c.translate(z.x, z.y); c.scale(1 / z.k, 1 / z.k); /* der Ring am Boden: hier ist es */ const r = teil(q, .02, .5); c.globalAlpha *= (1 - r) * .8 * a; c.strokeStyle = g.f; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, 0, 8 + 26 * r, 4 + 13 * r, 0, 0, 6.29); c.stroke(); c.restore();
    c.save(); c.globalAlpha *= a; c.translate(z.x, z.y); c.scale(s, s); c.translate((z.reihe || 0) * 33, -35 - 5 * zu); if (!z.reihe) { c.strokeStyle = g.f; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 16); c.lineTo(0, 31); c.stroke(); }
    const wort = z.wort ? g.w + (z.zahl > 1 ? ' · ' + z.zahl : '') : ''; c.font = '600 12px Inter,"Segoe UI",system-ui,sans-serif'; c.textBaseline = 'middle';
    c.shadowColor = 'rgba(2,8,14,.45)'; c.shadowBlur = 6 * z.k * s; c.fillStyle = 'rgba(13,25,36,.94)'; c.beginPath(); if (wort) { const b = c.measureText(wort).width, p = z.plan ? c.measureText('laut Plan').width : 0; c.roundRect(-15, -15, 36 + Math.max(b, p) + 9, 30, 15); } else c.arc(0, 0, 15, 0, 6.29); c.fill(); c.shadowBlur = 0; c.shadowColor = 'transparent';
    c.strokeStyle = g.f; c.lineWidth = 1.4; if (z.plan) c.setLineDash([3, 3]); c.stroke(); c.setLineDash([]);
    if (wort) { c.fillStyle = HELL; c.textAlign = 'left'; if (z.plan) { c.fillText(wort, 20, -5.5); c.font = '500 10.5px Inter,"Segoe UI",system-ui,sans-serif'; c.globalAlpha *= .8; c.fillText('laut Plan', 20, 7); c.globalAlpha /= .8; } else c.fillText(wort, 20, .5); }
    c.save(); c.beginPath(); c.arc(0, 0, 13.6, 0, 6.29); c.clip(); c.scale(.92, .92); c.translate(-12, -12); c.lineWidth = 1.55; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = HELL; g.m(c, q); c.restore();
    if (!wort && z.zahl > 1) { c.fillStyle = g.f; c.beginPath(); c.arc(11.5, -11, 7.5, 0, 6.29); c.fill(); c.fillStyle = '#0d1924'; c.textAlign = 'center'; c.font = '700 10px Inter,"Segoe UI",system-ui,sans-serif'; c.fillText(z.zahl > 99 ? '99' : z.zahl, 11.5, -10.5); } c.restore();
  };
  /* « Noch nicht gemeldet » an der Baustelle sagt die Gruppe (film-gruppen.js), nicht das Bild */
});
