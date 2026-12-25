/* ---------- Zeitfilm, vorläufige Pisten (JUMEAU-1, 25.12.2026) : Personen und Fahrzeuge aus dem Wochenplan. Fällt weg, sobald film-pisten.js von JUMEAU-2 da ist ----------
   Rein: kein Bildschirm, keine Uhr. Form: ZEITFILM-1225.md, Vertrag 1. Eine Fahrt gibt es nur, wenn ihre Dauer bekannt ist ; sonst steht im Satz, dass sie fehlt. */
const FILMPISTEN = (() => {
  const L = x => (Array.isArray(x) ? x : []), nr = id => +String(id).slice(1);
  /** kerne: die gelesenen Wochen ; ma, bs, fz: die Listen der Stadt ; reise(ma, bs, km) → Minuten oder null */
  function bauen({ kerne, ma, bs, fz, reise, heute }) {
    const BI = new Map(bs.map((b, i) => [b.n, i])), je = new Map(), fzVon = new Map(), bett = new Map(), aus = [];
    for (const K of kerne.filter(Boolean)) {
      const W = K.welt, wo = new Map(L(W.engagements).map(e => [e.engagementId, BI.get(e.baustelle)]));
      for (const z of L(W.personal && W.personal.zuteilungen)) { const i = K.p[nr(z.ressourceId)], b = wo.get(z.engagementId); if (i == null || i < 0 || b == null || !z.segment || !(z.segment.bis > z.segment.von)) continue; const m = je.get(i) || new Map(); m.set(z.segment.von + '|' + b, { von: z.segment.von, bis: z.segment.bis, b }); je.set(i, m); }
      for (const z of L(W.fahrzeug && W.fahrzeug.belegt)) { const i = K.p[nr(z.personId)], q = fz.find(x => x.i === K.f[nr(z.ressourceId)]); if (i >= 0 && q && z.rolle === 'zuordnung') fzVon.set(i, { k: q.k, von: z.segment.von, bis: z.segment.bis }); }
      for (const u of L(W.betten && W.betten.unterkuenfte)) L(u.belegungen).forEach(x => { const i = ma.findIndex(m => m.n === x.name); if (i >= 0) bett.set(i, { von: x.von, bis: x.bis, km: u.entfernungKm, b: BI.get(u.baustelle), u: u.name }); });
    }
    const tag = t => new Date(t * 60000).toISOString().slice(0, 10), V0 = Math.min(...[...je.values()].flatMap(m => [...m.values()].map(s => s.von))) - 1440, V1 = Math.max(...[...je.values()].flatMap(m => [...m.values()].map(s => s.bis))) + 1440; if (!Number.isFinite(V0)) return aus;
    const wagen = new Map();
    ma.forEach((m, i) => {
      const S = [...(je.get(i) || new Map()).values()].sort((a, b) => a.von - b.von), s = [], zu = 'ma.' + i; let t = V0, wo = zu;
      const hin = (bis, x) => { if (bis > t) { s.push({ de: t, bis, quelle: 'plan', ...x }); t = bis; } }, daheim = d => { const u = bett.get(i); return u && u.von <= d && (!u.bis || u.bis >= d) ? 'prof.unterkunft' : zu; };
      S.forEach((e, n) => {
        if (e.von < t) return;   /* zwei Schichten zur selben Zeit: die erste gilt, nichts überlappt */
        const u = bett.get(i), start = daheim(tag(e.von)), min = reise(i, e.b, start === zu ? null : u.b === e.b ? u.km : null), f = fzVon.get(i), f1 = f && f.von <= e.von && f.bis >= e.bis ? 'fz.' + f.k : '', ziel = 'bs.' + e.b, ab = min ? Math.max(t, e.von - min) : e.von;
        hin(ab, { zustand: 'frei', ort: start, text: 'nicht im Einsatz' }); if (min && ab < e.von) hin(e.von, { zustand: 'faehrt', weg: { von: start, nach: ziel }, text: `fährt nach ${bs[e.b].n}, laut Plan`, ...(f1 ? { mit: [f1] } : {}) });
        hin(e.bis, { zustand: 'arbeitet', ort: ziel, text: `arbeitet in ${bs[e.b].n}, laut Plan`, ...(min ? {} : { ohneFahrt: 1 }) });
        const nx = S[n + 1], back = min ? Math.min(min, nx ? Math.max(0, nx.von - e.bis) : min) : 0, heim = daheim(tag(e.bis)); if (back) hin(e.bis + back, { zustand: 'faehrt', weg: { von: ziel, nach: heim }, text: 'fährt zurück, laut Plan', ...(f1 ? { mit: [f1] } : {}) });
        wo = heim; if (f1 && min) (wagen.get(f1) || wagen.set(f1, []).get(f1)).push({ ab, von: e.von, bis: e.bis, an: e.bis + back, start, ziel, heim, i });
      });
      hin(V1, { zustand: m.st === 'abwesend' && !S.length ? 'abwesend' : 'frei', ort: wo, text: m.st === 'abwesend' ? 'abwesend' : 'nicht im Einsatz' }); aus.push({ id: zu, art: 'person', name: m.n, s });
    });
    fz.forEach(q => { const id = 'fz.' + q.k, F = (wagen.get(id) || []).sort((a, b) => a.ab - b.ab), s = []; let t = V0; const hin = (bis, x) => { if (bis > t) { s.push({ de: t, bis, quelle: 'plan', ...x }); t = bis; } };
      for (const e of F) { if (e.ab < t) continue; hin(e.ab, { zustand: 'steht', ort: s.length ? s[s.length - 1].weg ? s[s.length - 1].weg.nach : e.start : e.start }); hin(e.von, { zustand: 'faehrt', weg: { von: e.start, nach: e.ziel }, mit: ['ma.' + e.i], text: 'unterwegs, laut Plan' }); hin(e.bis, { zustand: 'steht', ort: e.ziel }); hin(e.an, { zustand: 'faehrt', weg: { von: e.ziel, nach: e.heim }, mit: ['ma.' + e.i], text: 'auf dem Rückweg, laut Plan' }); }
      hin(V1, { zustand: 'steht', ort: F.length ? F[F.length - 1].heim : id }); aus.push({ id, art: 'fahrzeug', name: '', s }); });
    return aus;
  }
  return { bauen };
})();
