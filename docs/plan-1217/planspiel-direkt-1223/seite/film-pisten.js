/* ---------- PISTEN: die Stadt als Funktion der Zeit (ZEITFILM-1225, Vertrag 1 ; JUMEAU-2) ----------
   Aus den Daten der App wird je Person, Fahrzeug, Baustelle, Fahrgemeinschaft, Bett und Material EINE Spur ohne Loch: s = [{ de, bis, zustand, ort | weg, quelle, mit?, text? }], Minuten seit 1970 (UTC), wie kern.jetzt.
   Rein: kein Bildschirm, keine Uhr. Gleiche Eingabe, gleiche Ausgabe.
   PISTEN.bauen({ kern, naechste, fakten, stadt, kmh, puffer }) → [Spur], nach id geordnet
     stadt  : { ma: MA, bs: BS, fz: DATEN.fz mit n, haus } : nur für Namen und Plätze (ma.N, bs.N, fz.K)
     fakten : was die App festgehalten hat (kern.film), alles darf fehlen
       fahrten [{ tag, b, beginn, ab, fzi | fz, fahrer, mit: [N] }]   ab = Abfahrt laut Fahrgemeinschaft ; fzi = Platz des Fahrzeugs im Fuhrpark (OBJ), fz = K
       ist     [{ p, b, von, bis, pausen?: [[von, bis]] }]           gemessene Arbeitszeit
       vorgaenge [{ id, art, name, schritte: [{ ab, zustand, ort | weg, text }] }]   Leistungsnachweis (ln), Nachricht, Aufgabe, Auftrag des Zwillings. Vor dem ersten Schritt: 'nicht_da', die Figur ist nicht zu sehen
   Regeln: Abwesenheit geht vor Plan. Gemessen geht vor Plan. Was niemand eingetragen hat, heißt 'unbekannt' mit quelle 'fehlt' und einem Satz ; nichts wird geraten.
     Nacht = 23 bis 6 Uhr (die Nachtzeit des Arbeitszeitgesetzes): wer dann nicht eingeteilt ist, schläft, im Bett der Unterkunft oder zu Hause.
     Fahrzeit = Abfahrt der Fahrgemeinschaft ; sonst Entfernung der App durch ihr Tempo ; sonst fehlt sie. Der Rückweg dauert so lange wie der Hinweg. */
const PISTEN = (() => {
  const L = x => (Array.isArray(x) ? x : []), TAG = 1440, NACHT0 = 23, NACHT1 = 6, KURZ = 240, klein = x => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().toLowerCase();
  /* Berliner Zeit ↔ Minuten, mit Sommerzeit ; je Tag einmal gerechnet */
  const F = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }), VER = new Map(), TV = new Map();
  const versatz = m => { const q = Object.fromEntries(F.formatToParts(m * 6e4).map(p => [p.type, p.value])); return Math.round(Date.UTC(+q.year, q.month - 1, +q.day, +q.hour, +q.minute) / 6e4 - m); };
  const plus = (tag, n) => { const [y, m, d] = tag.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
  const um = (tag, h) => { const k = tag + h; if (!VER.has(k)) { const [y, m, d] = tag.split('-').map(Number), u = Date.UTC(y, m - 1, d, h) / 6e4; let t = u - versatz(u); t = u - versatz(t); VER.set(k, t); } return VER.get(k); };
  const tagVon = m => { const k = Math.floor(m); if (!TV.has(k)) TV.set(k, new Date((k + versatz(k)) * 6e4).toISOString().slice(0, 10)); return TV.get(k); };
  const montag = tag => { const [y, m, d] = tag.split('-').map(Number), w = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; return plus(tag, -w); };
  const uhr = m => { const v = Math.round(m) + versatz(Math.round(m)), t = ((v % TAG) + TAG) % TAG; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };

  /* Zeiten, die sich berühren oder überlappen, zusammen */
  const eins = l => { const aus = []; for (const [a, b] of [...l].sort((x, y) => x[0] - y[0] || x[1] - y[1])) { const z = aus[aus.length - 1]; if (z && a <= z[1]) z[1] = Math.max(z[1], b); else aus.push([a, b]); } return aus; };
  /* die Teile von [a, b), die in keinem dieser Zeiträume liegen */
  const ohne = (a, b, l) => { const aus = []; let t = a; for (const [x, y] of l) { if (y <= t || x >= b) continue; if (x > t) aus.push([t, x]); t = Math.max(t, y); } if (t < b) aus.push([t, b]); return aus; };
  /* Eine Spur, die nur hinten wächst: nichts Leeres, kein Loch, gleiche Nachbarn werden ein Stück */
  function band(von) { const s = []; let t = von; const zu = (bis, x) => { if (!(bis > t)) return; const v = s[s.length - 1], g = q => JSON.stringify([q.zustand, q.ort, q.weg, q.quelle, q.mit, q.text]); const n = { de: t, bis, ...x }; for (const k of ['mit', 'text']) if (n[k] == null || n[k] === '') delete n[k]; if (v && g(v) === g(n)) v.bis = bis; else s.push(n); t = bis; }; return { s, zu, get t() { return t; } }; }

  function lesen({ kern, naechste, fakten, stadt, kmh, puffer }) {
    const S = stadt || {}, K = [kern, naechste].filter(k => k && k.welt), B = new Map(L(S.bs).map((b, i) => [klein(b.n), i])), FZ = new Map(L(S.fz).map(q => [q.i, q.k])), KM = new Map(), alle = new Map();
    const pers = new Map(), eng = new Map(), fz = new Map(), halter = new Map(), betten = [], raeume = [], mat = new Map(), res = new Map();
    const P = i => { if (!pers.has(i)) pers.set(i, { i, name: ((L(S.ma)[i]) || {}).n || '', schicht: new Map(), weg: [] }); return pers.get(i); };
    for (const k of K) {
      const W = k.welt, pi = id => { const n = L(k.p)[+String(id).slice(1)]; return n == null ? -1 : n; }, fi = id => { const n = FZ.get(L(k.f)[+String(id).slice(1)]); return n == null ? -1 : n; };
      const orte = new Map(L(W.engagements).map(e => [e.engagementId, e]));
      for (const e of orte.values()) { const b = B.get(klein(e.baustelle)); eng.set(e.segment.von + '|' + e.segment.bis + '|' + klein(e.baustelle), { von: e.segment.von, bis: e.segment.bis, b: b == null ? -1 : b, n: e.baustelle }); }
      for (const r of L((W.personal || {}).ressourcen)) { const i = pi(r.id); if (i < 0) continue; P(i).weg.push(...L((r.eigenschaften || {}).sperren).map(z => [z.von, z.bis])); }
      for (const z of L((W.personal || {}).zuteilungen)) { const i = pi(z.ressourceId), e = orte.get(z.engagementId); if (i < 0) continue; const n = e ? e.baustelle : '', b = e ? B.get(klein(n)) : null, key = z.segment.von + '|' + z.segment.bis + '|' + klein(n); if (!e && [...P(i).schicht.keys()].some(x => x.startsWith(z.segment.von + '|' + z.segment.bis))) continue; if (e) P(i).schicht.delete(z.segment.von + '|' + z.segment.bis + '|'); P(i).schicht.set(key, { von: z.segment.von, bis: z.segment.bis, b: b == null ? -1 : b, n, quelle: 'plan' }); }
      for (const f of L((W.fahrzeug || {}).fahrzeuge)) { const n = fi(f.id); if (n >= 0 && !fz.has(n)) fz.set(n, { k: n, name: (f.eigenschaften || {}).kennzeichen || '', werk: (f.eigenschaften || {}).status === 'werkstatt', sperre: (f.eigenschaften || {}).sperre || '' }); }
      for (const q of L((W.fahrzeug || {}).belegt)) { const n = fi(q.ressourceId), i = q.personId ? pi(q.personId) : -1; if (n < 0 || i < 0 || q.rolle !== 'zuordnung') continue; const l = halter.get(n) || halter.set(n, []).get(n); if (!l.some(x => x.p === i && x.von === q.segment.von)) l.push({ p: i, von: q.segment.von, bis: q.segment.bis }); }
      for (const [liste, art] of [[k.km, 'eigen'], [k.kmMatrix, 'gemessen']]) for (const [id, b, km] of L(liste)) { const s = pi(id) + '|' + b; if (!KM.has(s)) KM.set(s, { km, art }); if (art === 'eigen') { if (!alle.has(b)) alle.set(b, []); alle.get(b).push(km); } }
      if (!raeume.length) for (const u of L((W.betten || {}).unterkuenfte)) L(u.betten).forEach((n, i) => raeume.push({ id: `lit:${u.id}:${i}`, haus: u.name || '', bett: String(n), bel: L(u.belegungen).filter(b => String(b.bett || '') === String(n) && b.von).map(b => ({ p: b.maId ? pi(b.maId) : -1, name: b.name || '', von: String(b.von).slice(0, 10), bis: b.bis ? String(b.bis).slice(0, 10) : '' })) }));
      for (const a of L((W.material || {}).artikel)) if (!mat.has(a.id)) mat.set(a.id, a);
      for (const z of L((W.material || {}).reservierungen)) { const b = B.get(klein(z.baustelle)); if (b != null) res.set([z.artikelId, b, z.segment.von, z.segment.bis].join('|'), { a: z.artikelId, b, von: z.segment.von, bis: z.segment.bis, n: Number(z.menge) || 0 }); }
      if (!betten.length) for (const u of L((W.betten || {}).unterkuenfte)) for (const b of L(u.belegungen)) { const i = b.maId ? pi(b.maId) : -1; if (i >= 0 && b.von) betten.push({ p: i, von: String(b.von).slice(0, 10), bis: b.bis ? String(b.bis).slice(0, 10) : '', haus: u.name || '', b: B.get(klein(u.baustelle)), km: u.entfernungKm == null || u.entfernungKm === '' ? null : Number(u.entfernungKm) }); }
    }
    const med = l => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
    const entf = (i, b) => KM.get(i + '|' + b) || (alle.has(b) ? { km: med(alle.get(b)), art: 'geschaetzt' } : null), min = km => (kmh > 0 && km != null && Number.isFinite(km) ? Math.max(1, Math.round(km / kmh * 60)) : null);
    return { pers, eng: [...eng.values()], fz, halter, betten, raeume, mat, res: [...res.values()], B, entf, min, puffer: puffer > 0 ? puffer : 0, fk: { ...(fakten || {}), fahrten: L((fakten || {}).fahrten).map(f => ({ ...f, fz: f.fzi == null ? f.fz : FZ.get(f.fzi) ?? -1, tag: f.tag || (f.beginn != null ? tagVon(f.beginn) : f.ab != null ? tagVon(f.ab) : '') })) } };
  }

  function bauen(ein) {
    const { kern } = ein, naechste = ein.naechste && ein.naechste.welt ? ein.naechste : null; if (!kern || !kern.welt) return [];
    const D = lesen({ ...ein, naechste, fakten: ein.fakten || kern.film }), mo = montag(kern.heute), VON0 = um(mo, 0), BIS0 = um(plus(mo, naechste ? 14 : 7), 0), VON = um(plus(mo, -2), 0), BIS = um(plus(mo, naechste ? 15 : 8), 0),   /* gerechnet wird über den Rand hinaus: der Rückweg von Sonntagnacht gehört in den Montag ; am Ende wird abgeschnitten */
      bn = b => ((L((ein.stadt || {}).bs)[b]) || {}).n || 'Baustelle', aus = [], je = new Map();
    /* wo jemand die Nacht nach diesem Tag verbringt */
    const heim = (i, tag) => { const b = D.betten.find(x => x.p === i && x.von <= tag && (!x.bis || tag < x.bis)); return b ? { ort: 'prof.unterkunft', haus: b.haus, bett: b, tag } : { ort: 'ma.' + i, haus: '', bett: null, tag }; };
    const werk = k => D.fz.get(k) && D.fz.get(k).werk, meins = (i, t) => { for (const [k, l] of D.halter) if (!werk(k) && l.some(x => x.p === i && x.von <= t && t < x.bis)) return k; return -1; };
    const fahrtVon = (i, s) => D.fk.fahrten.find(f => f.b === s.b && f.tag === tagVon(s.planVon) && (f.fahrer === i || L(f.mit).includes(i))) || null;
    const strecke = (i, b, h) => (b < 0 ? null : h.bett ? (h.bett.b === b && h.bett.km != null ? { km: h.bett.km, art: 'haus' } : null) : D.entf(i, b));
    /* der Weg zu einer Schicht: { ab, an, min, fz, fuhr, text } ; min null = die Fahrzeit fehlt */
    function anreise(i, s, h) {
      const f = fahrtVon(i, s), fahrer = !f || f.fahrer === i, eig = f && f.fz >= 0 && f.fz != null ? f.fz : f ? (f.fahrer != null && f.fahrer >= 0 ? meins(f.fahrer, s.von) : -1) : meins(i, s.von), k = eig != null && eig >= 0 && !werk(eig) ? eig : -1;
      /* in einem Auto gilt für alle der Weg der Person, die fährt */
      const e = !fahrer && f.fahrer >= 0 ? strecke(f.fahrer, s.b, heim(f.fahrer, h.tag)) : strecke(i, s.b, h), m = e ? D.min(e.km) : null;
      if (f && f.ab != null && f.ab < s.von) { const an = m != null ? Math.min(f.ab + m, s.von) : s.von; return { ab: f.ab, an, min: an - f.ab, fz: k, fahrer, f, text: `Abfahrt ${uhr(f.ab)} laut Fahrgemeinschaft` + (m == null ? ', Ankunft spätestens zum Beginn' : '') }; }
      if (m == null) return { min: null, fz: k, fahrer, f, text: s.b < 0 ? 'Die Baustelle ist nicht gelesen, die Fahrt fehlt' : `Die Fahrzeit nach ${bn(s.b)} fehlt` + (f && f.ab != null ? `. Die eingetragene Abfahrt ${uhr(f.ab)} liegt nicht vor dem Beginn` : '') };
      return { ab: s.von - m - D.puffer, an: s.von - D.puffer, min: m, fz: k, fahrer, f, text: 'laut Plan' + (e.art === 'geschaetzt' ? ', geschätzt nach den Fahrten der Kollegen' : '') };
    }
    const mitFz = r => (r.fz >= 0 ? ['fz.' + r.fz] : undefined);
    /* zu Hause oder in der Unterkunft, von a bis b ; kommt = kommt aus der Arbeit, geht = muss danach los */
    function daheim(q, i, b, kommt, geht) {
      while (q.t < b) {
        const t = q.t, d = tagVon(t), n0 = um(d, NACHT1), n1 = um(d, NACHT0), nacht = t < n0 || t >= n1, ende = Math.min(b, t < n0 ? n0 : t < n1 ? n1 : um(plus(d, 1), NACHT1)), h = heim(i, nacht && t < n0 ? plus(d, -1) : d), wo = h.haus ? `in der Unterkunft ${h.haus}` : 'zu Hause';
        if (nacht) { q.zu(ende, { zustand: 'schlaeft', ort: h.ort, quelle: 'plan', text: `Nachtruhe ${wo}, nicht eingeteilt` }); continue; }
        const v = heim(i, plus(d, -1)), selbst = kommt && tagVon(kommt - 1) === d ? h : geht && ende === b ? v : v.ort === h.ort && v.haus === h.haus ? h : null;
        if (selbst) q.zu(ende, { zustand: 'frei', ort: selbst.ort, quelle: 'plan', text: selbst.haus ? `frei, Unterkunft ${selbst.haus}` : 'frei' });
        else q.zu(ende, { zustand: 'unbekannt', ort: v.ort, quelle: 'fehlt', text: h.haus ? `Zieht heute in ${h.haus} ein, die Uhrzeit fehlt` : `Zieht heute aus ${v.haus} aus, die Uhrzeit fehlt` });
      }
    }
    /* der letzte Zeitpunkt vor b, an dem der Ort sicher ist, wenn die Fahrzeit fehlt: das Ende der Nacht ; beginnt die Schicht in der Nacht, ihr Anfang */
    const sicherVor = (a, b) => { const d = tagVon(b), n0 = um(d, NACHT1), x = b > n0 && b <= um(d, NACHT0) ? n0 : b <= n0 ? um(plus(d, -1), NACHT0) : um(d, NACHT0); return Math.max(a, Math.min(b, x)); };
    const sicherNach = (a, b) => { const d = tagVon(a), n1 = um(d, NACHT0), x = a < um(d, NACHT1) ? um(d, NACHT1) : a < n1 ? n1 : um(plus(d, 1), NACHT1); return Math.min(b, x); };

    for (const p of [...D.pers.values()].sort((a, b) => a.i - b.i)) {
      const i = p.i, weg = eins(p.weg), ist = L(D.fk.ist).filter(x => x.p === i), q = band(VON); let l = [];
      for (const s of p.schicht.values()) { if (s.bis <= VON - TAG || s.von >= BIS) continue; const m = ist.find(x => x.b === s.b && x.von < s.bis && x.bis > s.von); l.push({ ...s, planVon: s.von, ...(m ? { von: m.von, bis: m.bis, quelle: 'gemessen', pausen: L(m.pausen) } : {}) }); }
      for (const x of ist) if (![...p.schicht.values()].some(s => s.b === x.b && x.von < s.bis && x.bis > s.von) && x.bis > VON && x.von < BIS) l.push({ von: x.von, bis: x.bis, planVon: x.von, b: x.b, n: bn(x.b), quelle: 'gemessen', pausen: L(x.pausen) });
      /* Gemessen bleibt auch an einem Tag, der als abwesend eingetragen ist ; der Plan nicht. Zwei Schichten zur gleichen Zeit: die erste gilt, die andere wird genannt. */
      l = l.flatMap(s => (s.quelle === 'gemessen' ? [s] : ohne(s.von, s.bis, weg).map(([von, bis]) => ({ ...s, von, bis })))).sort((a, b) => a.von - b.von || (a.quelle === 'gemessen' ? 0 : 1) - (b.quelle === 'gemessen' ? 0 : 1) || a.b - b.b);
      const fest = []; for (const s of l) { const v = fest[fest.length - 1]; if (v && s.von < v.bis) { if (s.b !== v.b) (v.auch = v.auch || []).push(s.n || bn(s.b)); if (s.bis > v.bis) fest.push({ ...s, von: v.bis }); continue; } fest.push({ ...s }); }
      const ab = eins(weg.flatMap(([a, b]) => fest.filter(s => s.quelle === 'gemessen').reduce((r, s) => r.flatMap(([x, y]) => ohne(x, y, [[s.von, s.bis]])), [[a, b]])));
      /* die festen Blöcke in ihrer Reihenfolge: Arbeit und Abwesenheit */
      const bl = [...fest.map(s => ({ ...s, art: 'arbeit' })), ...ab.map(([von, bis]) => ({ von, bis, art: 'weg' }))].filter(x => x.bis > x.von).sort((a, b) => a.von - b.von);
      const arbeit = s => { let t = Math.max(q.t, s.von); const nm = s.n || bn(s.b), o = { ort: s.b >= 0 ? 'bs.' + s.b : 'ma.' + i, quelle: s.b >= 0 || s.quelle === 'gemessen' ? s.quelle : 'fehlt' }; if (s.b < 0) { q.zu(s.bis, { zustand: 'unbekannt', ...o, text: 'Eingeteilt, die Baustelle ist nicht gelesen' }); return; }
        const txt = `arbeitet in ${nm}, ${s.quelle === 'gemessen' ? 'gemeldet' : 'laut Plan'}` + (s.auch ? `. Zur gleichen Zeit auch eingeteilt: ${s.auch.join(', ')}` : ''); for (const [a, b] of eins(L(s.pausen))) { if (b <= t || a >= s.bis) continue; q.zu(Math.max(t, a), { zustand: 'arbeitet', ...o, text: txt }); q.zu(Math.min(b, s.bis), { zustand: 'pause', ...o, text: 'Pause, gemeldet' }); t = q.t; } q.zu(s.bis, { zustand: 'arbeitet', ...o, text: txt }); };
      const luecke = (A, Z) => {   /* von q.t bis zum nächsten Block */
        const b = Z ? Z.von : BIS; if (b <= q.t) return; const a = q.t, vonBs = A && A.art === 'arbeit' && A.b >= 0, nachBs = Z && Z.art === 'arbeit' && Z.b >= 0;
        if (vonBs && nachBs && A.b === Z.b && b - a <= KURZ) { q.zu(b, { zustand: 'steht', ort: 'bs.' + A.b, quelle: 'plan', text: `zwischen zwei Schichten in ${bn(A.b)}` }); return; }
        const hz = nachBs ? heim(i, b < um(tagVon(b), NACHT1) || b <= um(tagVon(b), NACHT0) ? plus(tagVon(b), -1) : tagVon(b)) : null, hin = nachBs ? anreise(i, Z, hz) : null, ha = vonBs ? heim(i, a < um(tagVon(a), NACHT1) ? plus(tagVon(a), -1) : tagVon(a)) : null, zur = vonBs ? anreise(i, A, ha) : null, rb = zur && zur.min != null ? a + zur.min : null;
        const abf = hin && hin.min != null ? hin.ab : null;
        if ((rb != null && rb > b) || (abf != null && abf < a) || (rb != null && abf != null && rb > abf)) { q.zu(b, { zustand: 'unbekannt', ort: vonBs ? 'bs.' + A.b : 'ma.' + i, quelle: 'fehlt', text: vonBs && nachBs ? `Zwischen ${bn(A.b)} und ${bn(Z.b)} reicht die Zeit laut Plan nicht für den Weg nach Hause` : 'Die Fahrzeit passt laut Plan nicht in diese Zeit' }); return; }
        let kommt = 0;
        if (zur) { kommt = a; const w = { von: 'bs.' + A.b, nach: ha.ort }; if (rb != null) { q.zu(rb, { zustand: 'faehrt', weg: w, quelle: 'plan', mit: mitFz(zur), _f: zur.fahrer, fg: zur.f, text: ha.haus ? `fährt in die Unterkunft ${ha.haus}, laut Plan` : 'fährt nach Hause, laut Plan' }); } else q.zu(Math.min(sicherNach(a, b), abf != null ? abf : b), { zustand: 'unbekannt', ort: w.von, quelle: 'fehlt', mit: mitFz(zur), _f: zur.fahrer, fg: zur.f, text: `Rückweg: ${zur.text}` }); }
        if (!hin) { daheim(q, i, b, kommt, false); return; }
        if (abf != null) { daheim(q, i, Math.max(q.t, abf), kommt, true); q.zu(hin.an, { zustand: 'faehrt', weg: { von: hz.ort, nach: 'bs.' + Z.b }, quelle: 'plan', mit: mitFz(hin), _f: hin.fahrer, fg: hin.f, text: `fährt nach ${bn(Z.b)}, ${hin.text}` }); q.zu(b, { zustand: 'steht', ort: 'bs.' + Z.b, quelle: 'plan', text: `wartet in ${bn(Z.b)} auf den Beginn` }); return; }
        daheim(q, i, sicherVor(q.t, b), kommt, true); q.zu(b, { zustand: 'unbekannt', ort: hz.ort, quelle: 'fehlt', mit: mitFz(hin), _f: hin.fahrer, fg: hin.f, text: `Hinweg: ${hin.text}` });
      };
      let A = null; for (const Z of bl) { if (Z.bis <= VON) { A = Z; continue; } if (Z.von >= BIS) break; luecke(A, Z); if (Z.art === 'weg') q.zu(Math.min(Z.bis, BIS), { zustand: 'abwesend', ort: 'ma.' + i, quelle: 'plan', text: 'abwesend' }); else arbeit({ ...Z, bis: Math.min(Z.bis, BIS) }); A = Z; }
      if (q.t < BIS) luecke(A, null); const spur = { id: 'ma.' + i, art: 'person', name: p.name, s: q.s }; aus.push(spur); je.set(i, spur);
    }

    /* ---------- Fahrzeuge: sie bewegen sich mit der Person, die fährt ---------- */
    /* _f = die Person fährt selbst (Mitfahrende tragen dieselbe Zeit und zählen nicht doppelt) ; am Ende fällt das Zeichen weg */
    for (const f of [...D.fz.values()].sort((a, b) => a.k - b.k)) {
      const id = 'fz.' + f.k, q = band(VON), H = L(D.halter.get(f.k)).slice().sort((a, b) => a.von - b.von), hat = t => { const h = H.find(x => x.von <= t && t < x.bis); return h ? h.p : -1; };
      if (f.werk) { q.zu(BIS, { zustand: 'werkstatt', ort: id, quelle: 'plan', text: 'in der Werkstatt, laut Fuhrpark' }); aus.push({ id, art: 'fahrzeug', name: f.name, s: q.s }); continue; }
      /* alle Fahrten mit diesem Fahrzeug, je Person, die es fährt ; Mitfahrende tragen dieselbe Zeit und zählen nicht doppelt */
      const ev = []; for (const [i, sp] of je) for (const s of sp.s) if (L(s.mit).includes(id) && s._f) ev.push({ de: s.de, bis: s.bis, i, s }); ev.sort((a, b) => a.de - b.de || a.i - b.i);
      const sitzt = (s, i) => L([...je].filter(([, sp]) => sp.s.some(x => x.de < s.bis && x.bis > s.de && L(x.mit).includes(id) && x.zustand === s.zustand)).map(([n]) => 'ma.' + n)), daheimOrt = t => { const h = hat(t); if (h < 0) return id; const sp = je.get(h), s = sp && bei(sp, t); return s && s.ort && !s.ort.startsWith('bs.') ? s.ort : 'ma.' + h; };
      let wo = null; const stehen = bis => { while (q.t < bis) { const t = q.t, h = hat(t), wechsel = Math.min(bis, ...H.flatMap(x => [x.von, x.bis]).filter(x => x > t)), ort = wo || daheimOrt(t); q.zu(wechsel, { zustand: 'steht', ort, quelle: 'plan', text: ort === id ? 'steht im Fuhrpark, niemandem zugeordnet' : ort.startsWith('bs.') ? `steht in ${bn(+ort.slice(3))}` : `steht bei ${(D.pers.get(h) || {}).name || 'der Person, die es fährt'}` }); if (hat(wechsel) !== h) wo = null; } };
      for (const e of ev) { if (e.bis <= q.t) continue; if (e.de > q.t) stehen(e.de); const frei = hat(e.de) < 0, w = e.s.weg ? { von: frei && !e.s.weg.von.startsWith('bs.') ? id : e.s.weg.von, nach: frei && !e.s.weg.nach.startsWith('bs.') ? id : e.s.weg.nach } : null, nm = (D.pers.get(e.i) || {}).name || '';
        if (w) { q.zu(e.bis, { zustand: 'faehrt', weg: w, quelle: e.s.quelle, mit: sitzt(e.s, e.i), text: `${nm} fährt, laut Plan` }); wo = w.nach; } else { q.zu(e.bis, { zustand: 'unbekannt', ort: e.s.ort.startsWith('bs.') || !frei ? e.s.ort : id, quelle: 'fehlt', mit: sitzt(e.s, e.i), text: `${nm} fährt damit, ${e.s.text}` }); const n = bei(je.get(e.i), e.bis); wo = n ? (n.ort || (n.weg || {}).von) : null; if (frei && wo && !wo.startsWith('bs.')) wo = id; } }
      stehen(BIS); aus.push({ id, art: 'fahrzeug', name: f.name, s: q.s });
    }

    /* ---------- Baustellen: es wird gearbeitet, solange jemand dort arbeitet oder eingeteilt sein müsste ---------- */
    const orte = new Map(); for (const e of D.eng) if (e.b >= 0) orte.set(e.b, [...(orte.get(e.b) || []), [e.von, e.bis]]);
    for (const [i, sp] of je) for (const s of sp.s) if (s.zustand === 'arbeitet' && s.ort.startsWith('bs.')) { const b = +s.ort.slice(3); if (!orte.has(b)) orte.set(b, []); orte.get(b).push([s.de, s.bis, 'ma.' + i, s.quelle]); }
    L((ein.stadt || {}).bs).forEach((_, b) => { if (!orte.has(b)) orte.set(b, []); });
    for (const [b, l] of [...orte].sort((x, y) => x[0] - y[0])) {
      const q = band(VON), t = [...new Set([VON, BIS, ...l.flatMap(x => [x[0], x[1]])])].filter(x => x >= VON && x <= BIS).sort((x, y) => x - y);
      for (let k = 0; k < t.length - 1; k++) { const da = l.filter(x => x[0] <= t[k] && x[1] > t[k]), wer = [...new Set(da.map(x => x[2]).filter(Boolean))], ort = 'bs.' + b; if (wer.length) q.zu(t[k + 1], { zustand: 'arbeitet', ort, quelle: da.some(x => x[3] === 'gemessen') ? 'gemessen' : 'plan', mit: wer, text: wer.length === 1 ? 'eine Person arbeitet hier' : `${wer.length} Personen arbeiten hier` }); else if (da.length) q.zu(t[k + 1], { zustand: 'unbekannt', ort, quelle: 'fehlt', text: 'Schicht geplant, niemand ist da' }); else q.zu(t[k + 1], { zustand: 'frei', ort, quelle: 'plan', text: 'keine Schicht' }); }
      aus.push({ id: 'bs.' + b, art: 'baustelle', name: bn(b), s: q.s });
    }
    /* ---------- Fahrgemeinschaft: die Fahrt des Autos, mit allen, die drin sitzen ---------- */
    for (const f of D.fk.fahrten) {
      if (!(f.fahrer >= 0) || !f.tag) continue; const ziel = 'bs.' + f.b, sp = je.get(f.fahrer), q = band(VON), wer = [f.fahrer, ...L(f.mit)].map(i => 'ma.' + i), nm = (D.pers.get(f.fahrer) || {}).name || 'jemand'; if (!sp) continue;
      const l = sp.s.filter(s => s._f && s.fg === f); for (const s of l) { q.zu(s.de, { zustand: 'frei', ort: ziel, quelle: 'plan', text: 'keine Fahrt' }); const o = { quelle: s.quelle, mit: wer, text: `${nm} mit ${wer.length === 2 ? 'einer Person' : wer.length - 1 + ' Personen'}: ${s.text}` }; q.zu(s.bis, s.weg ? { zustand: 'faehrt', weg: s.weg, ...o } : { zustand: 'unbekannt', ort: s.ort, ...o }); }
      if (!l.length) q.zu(BIS, { zustand: 'unbekannt', ort: ziel, quelle: 'fehlt', mit: wer, text: `Fahrgemeinschaft am ${f.tag.slice(8)}.${f.tag.slice(5, 7)}., aber ${nm} ist an dem Tag dort nicht eingeteilt` }); q.zu(BIS, { zustand: 'frei', ort: ziel, quelle: 'plan', text: 'keine Fahrt' }); aus.push({ id: `fg:${f.tag}:${f.b}:${f.fahrer}`, art: 'gruppe', name: `${bn(f.b)}, ${nm}`, s: q.s });
    }
    /* ---------- Betten: frei, belegt, jemand schläft darin ---------- */
    for (const r of D.raeume) {
      const q = band(VON), ort = 'prof.unterkunft'; for (const b of r.bel.sort((x, y) => (x.von < y.von ? -1 : 1))) {
        const von = um(b.von, 12), bis = b.bis ? um(b.bis, 12) : BIS, sp = je.get(b.p), wer = b.p >= 0 ? ['ma.' + b.p] : undefined, nm = b.name || (D.pers.get(b.p) || {}).name || 'jemand'; if (bis <= q.t) continue; q.zu(Math.min(von, BIS), { zustand: 'frei', ort, quelle: 'plan', text: 'frei' });
        while (q.t < Math.min(bis, BIS)) { const s = sp && bei(sp, q.t), e = Math.min(bis, BIS, s ? s.bis : BIS), da = s && s.zustand === 'schlaeft' && s.ort === ort; q.zu(e, { zustand: da ? 'schlaeft' : 'steht', ort, quelle: 'plan', mit: wer, text: da ? `${nm} schläft hier, laut Plan` : `belegt von ${nm}` }); }
      }
      q.zu(BIS, { zustand: 'frei', ort, quelle: 'plan', text: 'frei' }); aus.push({ id: r.id, art: 'bett', name: `${r.haus}, ${r.bett}`, s: q.s });
    }
    /* ---------- Material: was laut Lager draußen ist, was für einen Tag reserviert ist ---------- */
    for (const [id, a] of D.mat) {
      const orteM = new Map(); for (const [n, m] of Object.entries(a.jeBaustelle || {})) { const b = D.B.get(klein(n)); if (b != null && Number(m) > 0) orteM.set(b, { n: Number(m), zu: L(a.rueckkehr).filter(x => klein(x.von) === klein(n)).map(x => x.ab)[0] ?? BIS }); }
      for (const z of D.res) if (z.a === id && !orteM.has(z.b)) orteM.set(z.b, null);
      for (const [b, da] of [...orteM].sort((x, y) => x[0] - y[0])) {
        const q = band(VON), ort = 'bs.' + b, l = D.res.filter(z => z.a === id && z.b === b).sort((x, y) => x.von - y.von), stk = n => `${n} Stück`; if (da) { q.zu(Math.min(kern.jetzt, BIS), { zustand: 'unbekannt', ort, quelle: 'fehlt', text: `Seit wann es in ${bn(b)} ist, ist nicht gelesen` }); q.zu(Math.min(Math.max(da.zu, kern.jetzt), BIS), { zustand: 'steht', ort, quelle: 'gemessen', text: `${stk(da.n)} in ${bn(b)}, laut Material` }); }
        for (const z of l) { q.zu(Math.min(z.von, BIS), { zustand: 'frei', ort: 'prof.material', quelle: 'plan', text: 'im Lager' }); q.zu(Math.min(z.bis, BIS), { zustand: 'steht', ort, quelle: 'plan', text: `${stk(z.n)} für ${bn(b)} reserviert` }); } q.zu(BIS, { zustand: 'frei', ort: 'prof.material', quelle: 'plan', text: 'im Lager' }); aus.push({ id: `mat:${id}:${b}`, art: 'material', name: `${a.name || 'Material'}, ${bn(b)}`, s: q.s });
      }
    }
    /* ---------- Leistungsnachweise, Nachrichten, Aufgaben, Aufträge des Zwillings: jeder Schritt mit der Uhrzeit, die in der App steht ; der letzte gilt bis heute und bleibt so stehen ---------- */
    for (const v of L(D.fk.vorgaenge)) {
      const l = L(v && v.schritte).filter(x => x && Number.isFinite(x.ab) && !x.ort !== !x.weg).sort((x, y) => x.ab - y.ab); if (!l.length || l[0].ab >= BIS) continue; const q = band(VON), wo = x => (x.weg ? { weg: x.weg } : { ort: x.ort });
      q.zu(Math.min(l[0].ab, BIS), { zustand: 'nicht_da', ort: l[0].ort || l[0].weg.von, quelle: 'gemessen', text: 'gibt es noch nicht' });
      l.forEach((x, k) => q.zu(Math.min(k + 1 < l.length ? l[k + 1].ab : BIS, BIS), { zustand: x.zustand, ...wo(x), quelle: x.zustand === 'unbekannt' ? 'fehlt' : 'gemessen', text: x.text || (x.zustand === 'unbekannt' ? 'Die Uhrzeit fehlt' : '') })); aus.push({ id: v.id, art: v.art, name: v.name || '', s: q.s });
    }
    for (const p of aus) p.s = p.s.filter(x => x.bis > VON0 && x.de < BIS0).map(({ _f, fg, ...x }) => ({ ...x, de: Math.max(x.de, VON0), bis: Math.min(x.bis, BIS0) }));
    return aus.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  }
  /* das Stück einer Spur zur Zeit t ; davor das erste, danach das letzte */
  function bei(p, t) { const s = p.s; if (!s.length) return null; let a = 0, b = s.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (s[m].de <= t) a = m; else b = m - 1; } return s[a]; }
  /* was an einer Spur falsch wäre: Loch, Überlappung, Zeit rückwärts, weder Ort noch Weg */
  function fehler(pisten) { const l = []; for (const p of pisten) p.s.forEach((x, i) => { if (!(x.bis > x.de)) l.push(p.id + ' ' + i + ' leer'); if (i && p.s[i - 1].bis !== x.de) l.push(p.id + ' ' + i + ' Loch'); if (!x.ort === !x.weg) l.push(p.id + ' ' + i + ' Ort'); if (x.zustand === 'unbekannt' && (x.quelle !== 'fehlt' || !x.text)) l.push(p.id + ' ' + i + ' Grund'); }); return l; }
  return { bauen, bei, fehler, um, tagVon, uhr };
})();
if (typeof module !== 'undefined') module.exports = PISTEN;
