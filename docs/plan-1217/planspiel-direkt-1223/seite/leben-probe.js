/* Probe für LEBEN: eine erfundene Minute auf dem echten Stadtbild. welt(t) → liste ; nichts wird gemerkt, der Schieber darf vor und zurück.
   60 Menschen, 25 Fahrzeuge, eine Baustelle: ankommen, Tür auf, aussteigen, arbeiten, Pause, weiterarbeiten. */
const PROBE = (() => {
  const L = LEBEN, { klemm, sanft, zufall } = L, FELD = { x: 1606, y: 950 }, MEM = new Map(), merk = (k, f) => { if (!MEM.has(k)) MEM.set(k, f()); return MEM.get(k); };   /* nur gerechnete Wege, kein Zustand */
  const ORTE = [[884, 780], [1066, 942], [1820, 1050], [1300, 1130], [1860, 700], [700, 1100], [1040, 1300], [1700, 1300], [2100, 980], [560, 860], [980, 620], [1480, 1400], [1940, 1240], [820, 1380]].map(([x, y]) => ({ x, y }));
  const weg = (a, b, art, k) => merk(art + k, () => { const p = Wege.route(a, b).pts; return L.bahn(p.length > 3 ? p.slice(1, -1) : p, art); });
  const fuss = (P, k) => merk('f' + k, () => L.bahn(P, 'mensch', { quer: 0 }));
  /* Plätze auf der Baustelle: [x, y, blick, Arbeit] */
  const PLATZ = [[-34, -14, .9, 'schaufel'], [-20, -7, 1.2, 'schaufel'], [2, -4, 2.2, 'schrauber'], [20, 5, 2.2, 'schrauber'], [46, 6, 2.6, 'fahne'], [-42, 8, -.3, 'tablet'], [-2, 13, -1.6, 'schaufel']], BANK = [0, 1, 2, 3, 4, 5, 6].map(i => [2 + i * 9, -32 + i * 4.5]);
  /* Anfangszahlen der 24 Fahrzeuge, so gewählt, dass in der Vorführung keine zwei ineinander fahren */
  const SAAT = [106, 402, 705, 1002, 1308, 1600, 1911, 2209, 2586, 2932, 3170, 3646, 3882, 4152, 4418, 4678, 4939, 5212, 5727, 5844, 6139, 6467, 6781, 7297];
  const HALT = { x: FELD.x - 20, y: FELD.y + 38 };
  const ANK = merk('ank', () => { const p = Wege.route({ x: 1066, y: 942 }, HALT).pts.slice(1, -1), z = p.pop(); return L.bahn([...p, [z[0] - 34, z[1] + 17]], 'bus'); });
  const einer = (art, k) => { const a = Math.floor(zufall(k, 1) * 14), A = ORTE[a], B0 = ORTE[(a + 1 + Math.floor(zufall(k, 2) * 13)) % 14]; return [weg(A, B0, art, k + 'h'), weg(B0, A, art, k + 'z')]; }, quert = b => b.R.some(p => { const q = L.karte(p[0], p[1]); return Math.abs(q[0] - FELD.x) < 95 && Math.abs(q[1] - FELD.y) < 55; });
  /* die Brücken sind im Stadtbild nicht zu sehen: in der Vorführung bleibt jeder auf seiner Seite des Flusses */
  const nass = b => b.R.some(p => { const [x, y] = L.karte(p[0], p[1]), u = (x - 1300) / 26, v = (y - 130) / 13, i = (u + v) / 2, j = (v - u) / 2; return (i >= 19.7 && i < 23.3 && j >= 19.7) || (j >= 19.7 && j < 23.3 && i >= 19.7); });
  const ringsum = () => merk('ringsum' + SAAT, () => { const Z = SAAT.map((k, i) => { const art = i % 4 === 3 ? 'bus' : 'wagen'; return [i, art, k, ...einer(art, k)]; }); for (let k = 3000; Z.length < 76; k++) { const w = einer('mensch', k); if (!w.some(quert) && !w.some(nass)) Z.push([Z.length, 'mensch', k, ...w]); } return Z; });
  function welt(t, sz = 1, sf = 1) {
    const D = [{ art: 'gleis', x: FELD.x + 6, y: FELD.y - 4, blick: 0, lang: 17, keim: 0 }], q0 = klemm((t + 5) / ANK.dauer), da = ANK.dauer - 5, b = L.bei(ANK, q0), mk = (bahn, art, s) => s / L.MASS[art];
    const tuer = sanft((t - da - .4) / 1.1) * (1 - sanft((t - da - 9.5) / 1.1)); D.push({ ...b, art: 'bus', keim: 1, meter: mk(ANK, 'bus', b.strecke), tuer, zeit: t, licht: 1 - .75 * sanft((t - da - 1) / 1) });
    const R = L.rahmen(b.x, b.y, L.bei(ANK, 1).blick, L.MASS.bus), T0 = R.p(.7, 1.15, 0), T1 = R.p(.7, 2.3, 0), sitz = L.bei(ANK, 1);
    PLATZ.forEach(([x, y, bl, w], i) => {
      const s = da + 1.6 + i * 1.05, ziel = [FELD.x + x, FELD.y + y], bank = [FELD.x + BANK[i][0], FELD.y + BANK[i][1]], hin = fuss([[sitz.x + T0[0] - b.x, sitz.y + T0[1] - b.y], [sitz.x + T1[0] - b.x, sitz.y + T1[1] - b.y], ziel], 'h' + i), zur = fuss([ziel, bank], 'p' + i), rueck = fuss([bank, ziel], 'r' + i), P0 = s + hin.dauer + 9 + i * .6, P1 = P0 + .5 + zur.dauer, P2 = P1 + 9 - i * .3, P3 = P2 + .5 + rueck.dauer, z = { art: 'helm', keim: 20 + i, zeit: t, werkzeug: w, sz };
      if (t < s) return; const geh = (bahn, t0) => { const q = L.bei(bahn, (t - t0) / bahn.dauer); return { ...q, meter: q.strecke / L.MASS.mensch / sz, haltung: 'geht' }; }, dreh = (a, c, m) => { let d = c - a; d = Math.atan2(Math.sin(d), Math.cos(d)); return a + d * sanft(m); };
      const ende = q => L.bei(q, 1).blick, anf = q => L.bei(q, 0).blick;
      if (t < s + hin.dauer) Object.assign(z, geh(hin, s), { deck: sanft((t - s) / .3) }); else if (t < P0) { const m = (t - s - hin.dauer) / .6; Object.assign(z, { x: ziel[0], y: ziel[1], blick: dreh(ende(hin), bl, m), haltung: 'arbeitet', vorher: 'steht', misch: m }); }
      else if (t < P0 + .5) { const m = (t - P0) / .5; Object.assign(z, { x: ziel[0], y: ziel[1], blick: dreh(bl, anf(zur), m), haltung: 'steht', vorher: 'arbeitet', misch: m }); } else if (t < P1) Object.assign(z, geh(zur, P0 + .5));
      else if (t < P2) { const m = (t - P1) / .8; Object.assign(z, { x: bank[0], y: bank[1], blick: dreh(ende(zur), 1.5, m), haltung: 'sitzt', vorher: 'steht', misch: m }); } else if (t < P2 + .5) { const m = (t - P2) / .5; Object.assign(z, { x: bank[0], y: bank[1], blick: dreh(1.5, anf(rueck), m), haltung: 'steht', vorher: 'sitzt', misch: m }); }
      else if (t < P3) Object.assign(z, geh(rueck, P2 + .5)); else { const m = (t - P3) / .6; Object.assign(z, { x: ziel[0], y: ziel[1], blick: dreh(ende(rueck), bl, m), haltung: 'arbeitet', vorher: 'steht', misch: m }); } D.push(z);
    });
    D.push({ art: 'bagger', x: FELD.x - 28, y: FELD.y + 38, blick: -1.1, haltung: 'arbeitet', zeit: t, keim: 3 });
    D.push({ art: 'mast', x: FELD.x + 62, y: FELD.y - 2, blick: 2.4, keim: 4, weit: 13 }, { art: 'mast', x: FELD.x + 34, y: FELD.y + 27, blick: -2.6, keim: 5, weit: 14 });
    /* Verkehr und Fußgänger ringsum: jeder fährt seinen Weg hin, wartet, fährt ihn zurück ; niemand quert die Baustelle */
    for (const [i, art, k, hin, her] of ringsum()) { const W = 4, G = hin.dauer + her.dauer + 2 * W, u = (t + zufall(k, 3) * G) % G, h = u < hin.dauer + W, bahn = h ? hin : her, x = h ? u : u - hin.dauer - W, q = klemm(x / bahn.dauer), p = L.bei(bahn, q), aus = sanft(x / .8) * (1 - sanft((x - bahn.dauer - 1) / 1.2));
      D.push({ ...p, art: art === 'mensch' && i % 3 === 0 ? 'helm' : art, keim: k, zeit: t, meter: p.strecke / L.MASS[art] / (art === 'mensch' ? sz : 1), haltung: q > 0 && q < 1 ? 'geht' : 'steht', deck: aus, sz: art === 'mensch' ? sz : sf }); }
    return D;
  }
  return { welt, FELD, quert, nass, einer, da: ANK.dauer - 5 };
})();
