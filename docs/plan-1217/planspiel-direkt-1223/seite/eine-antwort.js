/* ---------- EINE ANTWORT: der Raum „Probe“ im Zwilling und „Der beste Plan“ sagen dasselbe (C2-SIM-FREI, 23.12.2026) ----------
   Vorher standen im Raum die Pläne, die die App beim Bauen mitgeschickt hat (RE.m.plan) ; „Der beste Plan“ rechnet neu, zählt fehlende Fahrzeuge mit und zieht die Anfahrt ab. Zwei Rechnungen, zwei Zahlen.
   Jetzt lesen die drei Zeilen im Moment des Ansehens KOMB(), dieselbe Liste wie „Der beste Plan“, mit denselben Annahmen. */
const EINEANTWORT = (() => {
  const auf = () => !!window.FERTIG, plan = i => { try { return KOMB()[i] || null; } catch (e) { return null; } }, liest = () => { const w = R.woche(); return !w ? 'Wird gerechnet …' : !w.gelesen ? w.grund : 'Es gibt keinen weiteren Plan.'; };
  const l = ((HAUS.zwilling || {}).r || [])[5] ? HAUS.zwilling.r[5][3].filter(d => OBJ[d] && /^Vorschlag [A-F] für die Woche$/.test(OBJ[d].n)) : [];
  l.forEach((d, i) => {
    const o = OBJ[d], live = (k, f, leer) => Object.defineProperty(o, k, { configurable: true, enumerable: true, get: () => { if (!auf()) return leer; const p = plan(i); return p ? f(p) : k === 'u' ? liest() : leer; }, set: () => {} });
    o.n = 'Plan ' + 'ABCDEF'[i] + ' für die Woche'; o.k = 'Plan ' + 'ABCDEF'[i];
    live('u', p => p.n, 'Dieselbe Rechnung wie „Die Planempfehlung“'); live('s', p => p.std, null);
    live('g', p => `${std(p.std)} lassen sich retten, ${std(p.of)} bleiben offen. ${p.si > .04 ? 'Davon sicher: ' + std(p.si) + '.' : 'Die Zusagen fehlen noch.'} Gezählt ab jetzt, mit fehlenden Personen und Fahrzeugen, ${AN.zahl() ? 'mit deinen Annahmen' : 'nach der Anfahrt'}.`, '');
  });
  /* Was die App selbst durchgespielt hat, zählt anders: Das sagt es dazu. */
  (((HAUS.zwilling || {}).r || [])[5] || [0, 0, 0, []])[3].forEach(d => { const o = OBJ[d]; if (o && /^Probe: /.test(o.n) && /Std\./.test(o.g || '')) o.g = o.g.replace(/\.\.$/, '.') + ' Hier zählen nur fehlende Personen laut Wochenplan, ohne fehlende Fahrzeuge.'; });
  return { l };
})();
