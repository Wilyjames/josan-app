/* ---------- Ein offenes Haus deckt die Stadt zu (LOTS-VILLE, 26.12.2026) ----------
   Gemessen am Telefon (Rechner viermal langsamer): Ein Haus zu öffnen hielt die Seite 360 bis 880 ms an, die Hälfte davon für die Schilder der Stadt, die darunter niemand sieht.
   Darum ruhen Boden, Schilder und Figuren der Stadt, solange ein Haus offen ist. Geht es zu, zeichnet sich die Stadt einmal neu, bevor man sie sieht. */
{ let ruht = false; const deckt = () => !!window.FERTIG && !!HAUS[S.haus];   /* auch schon beim Öffnen: Das Haus steht im selben Bild davor */
  const b0 = boden, l0 = lage, a0 = akteure, i0 = innen;
  boden = (...a) => { if (deckt()) { ruht = true; return undefined; } return b0(...a); };
  lage = (...a) => { if (deckt()) { ruht = true; return undefined; } return l0(...a); };
  akteure = (...a) => { if (deckt()) { ruht = true; return undefined; } return a0(...a); };
  innen = (...a) => { const r = i0(...a); if (ruht && !S.haus) { ruht = false; karteBald(); } return r; }; }
/* ---------- Ein Druck: zuerst die Antwort, dann das Drumherum ----------
   Die Zahlen oben und die Zeitleiste kommen nach einem Druck je ein Bild später als Tafel und Haus (gemessen: bis 150 ms für die Zahlen, im selben Bild wie die Antwort). Ruft jemand sie ohne Druck, zeichnen sie sofort. */
{ const wartet = new Map(); let laeuft = false; const eins = () => { const [k, f] = wartet.entries().next().value || []; if (!f) { laeuft = false; return; } wartet.delete(k); f(); naechst(); }, naechst = () => { laeuft = true; requestAnimationFrame(() => setTimeout(eins, 0)); };
  const spaeter = (k, f) => (...a) => { if (TIPP && window.FERTIG) { wartet.set(k, () => f(...a)); if (!laeuft) naechst(); return undefined; } wartet.delete(k); return f(...a); };
  const w0 = werte; werte = spaeter('werte', (...a) => { const r = w0(...a); if (S.bezug) BEZUG.zahlen(); return r; });   /* im Probetag gelten oben die Zahlen der Probe: Kommen sie später, darf der Vorschlag sie nicht überschreiben (26.12.) */
  zeitleiste = spaeter('zeit', zeitleiste); }
