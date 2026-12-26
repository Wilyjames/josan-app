/* ---------- PISTEN: die Stadt als Funktion der Zeit (ZEITFILM-1225, Vertrag 1 ; JUMEAU-2) ----------
   Aus den Daten der App wird je Person, Fahrzeug, Baustelle, Fahrgemeinschaft, Bett und Material EINE Spur ohne Loch: s = [{ de, bis, zustand, ort | weg, stand, quelle, mit?, bei?, text? }], Minuten seit 1970 (UTC), wie kern.jetzt.
   Rein: kein Bildschirm, keine Uhr. Gleiche Eingabe, gleiche Ausgabe.
   NICHTS ERFUNDEN (Chef, 25.12.2026):
     quelle = { art, id, zeit } : die Zeile der App, aus der das Stück kommt (zeit in Minuten, null = die App hat keine festgehalten). Ohne Quelle keine Bewegung ; fehler() wird sonst rot.
     stand  = 'gemeldet'       jemand hat es in der App eingetragen (Vor-Ort-Meldung, Check-in, Ist-Zeit, eine geschriebene Geste)
              'geplant'        steht im Plan. Auch jeder Weg: Die App hat kein GPS, wo jemand unterwegs ist, ist gerechnet
              'nicht_gemeldet' hätte laut Plan schon begonnen, aber niemand hat etwas gemeldet. zustand heißt dann auch 'nicht_gemeldet': Die Person steht NICHT bei der Arbeit, bei = 'bs.N' nennt die Baustelle, und die Baustelle zeigt es
              'fehlt'          die Angabe fehlt oder das Profil darf sie nicht lesen ; zustand 'unbekannt' mit einem Satz
   PISTEN.bauen({ kern, naechste, fakten, stadt, kmh, puffer, jetzt, verlauf }) → [Spur], nach id geordnet
     stadt   : { ma: MA, bs: BS, fz: DATEN.fz mit n, haus } : nur für Namen und Plätze (ma.N, bs.N, fz.K)
     jetzt   : Minute von jetzt, sonst kern.jetzt. Was davor nicht gemeldet ist, ist nicht gemeldet ; was danach kommt, ist geplant. Alle paar Minuten neu bauen.
     verlauf : PISTEN.ausVerlauf({ FAKT, EVT, RE, HORT, MA, gesten: ZUSATZ.kern.film.gesten }) : jede Geste der App (event_log) als Bewegung zu ihrer Minute ; fehlt es, sind diese Bewegungen einfach nicht da
     fakten  : was die App festgehalten hat (kern.film), alles darf fehlen
       fahrten   [{ tag, b, beginn, ab, fzi | fz, fahrer, mit: [N], durch?, quelle }]   ab = Abfahrt laut Fahrgemeinschaft ; durch = als durchgeführt gemeldet ; fzi = Platz des Fahrzeugs im Fuhrpark (OBJ), fz = K
       ist       [{ p, b, von, bis, pausen?: [[von, bis]], quelle }]           geprüfte Arbeitszeit
       meldungen [{ p, b, id: Schicht, ab, da, ende, anwesend?, quelle }] | null    unterwegs, vor Ort, Feierabend ; null = nicht zu lesen
       vorgaenge [{ id, art, name, quelle, schritte: [{ ab, zustand, ort | weg, text }] }]   Leistungsnachweis (ln), Nachricht, Aufgabe, Anforderung, Auftrag des Zwillings ; faden? = der Chat, den dieses Profil öffnen darf (team-oeffnen), steht dann auch an der Spur. Vor dem ersten Schritt: 'nicht_da', die Figur ist nicht zu sehen
     offen: 1 an einem Stück 'arbeitet' : vor Ort gemeldet und noch kein Feierabend gemeldet (offener Check-in)
   Regeln: Abwesenheit geht vor Plan. Gemeldet geht vor Plan. Wer nicht eingeteilt ist, heißt 'frei' an seinem Platz (im gebuchten Bett oder am eigenen Platz) ; ob er schläft, weiß die App nicht, also sagt es niemand.
     Fahrzeit = Abfahrt der Fahrgemeinschaft ; sonst Entfernung der App durch ihr Tempo ; sonst fehlt sie. Der Rückweg dauert so lange wie der Hinweg. */
const PISTEN = (() => {
  const L = x => (Array.isArray(x) ? x : []), TAG = 1440, KURZ = 240, klein = x => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().toLowerCase();
  /* Berliner Zeit ↔ Minuten, mit Sommerzeit ; je Tag einmal gerechnet */
  const F = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }), VER = new Map(), TV = new Map();
  const versatzR = m => { const q = Object.fromEntries(F.formatToParts(m * 6e4).map(p => [p.type, p.value])); return Math.round(Date.UTC(+q.year, q.month - 1, +q.day, +q.hour, +q.minute) / 6e4 - m); };
  /* Der Versatz ändert sich nur zur vollen Stunde: je Stunde einmal gefragt (vorher bei jeder Minute: ein Viertel der ganzen Rechnung) */
  const VH = new Map(), versatz = m => { const k = Math.floor(m / 60); let v = VH.get(k); if (v === undefined) VH.set(k, v = versatzR(k * 60)); return v; };
  const PV = new Map(), plus = (tag, n) => { const k = tag + n; let v = PV.get(k); if (v === undefined) { const [y, m, d] = tag.split('-').map(Number); PV.set(k, v = new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10)); } return v; };
  const um = (tag, h) => { const k = tag + h; if (!VER.has(k)) { const [y, m, d] = tag.split('-').map(Number), u = Date.UTC(y, m - 1, d, h) / 6e4; let t = u - versatz(u); t = u - versatz(t); VER.set(k, t); } return VER.get(k); };
  const tagVon = m => { const k = Math.floor(m); if (!TV.has(k)) TV.set(k, new Date((k + versatz(k)) * 6e4).toISOString().slice(0, 10)); return TV.get(k); };
  const montag = tag => { const [y, m, d] = tag.split('-').map(Number), w = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; return plus(tag, -w); };
  const uhr = m => { const v = Math.round(m) + versatz(Math.round(m)), t = ((v % TAG) + TAG) % TAG; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };

  /* Zeiten, die sich berühren oder überlappen, zusammen */
  const eins = l => { const aus = []; for (const [a, b] of [...l].sort((x, y) => x[0] - y[0] || x[1] - y[1])) { const z = aus[aus.length - 1]; if (z && a <= z[1]) z[1] = Math.max(z[1], b); else aus.push([a, b]); } return aus; };
  /* die Teile von [a, b), die in keinem dieser Zeiträume liegen */
  const ohne = (a, b, l) => { const aus = []; let t = a; for (const [x, y] of l) { if (y <= t || x >= b) continue; if (x > t) aus.push([t, x]); t = Math.max(t, y); } if (t < b) aus.push([t, b]); return aus; };
  /* Eine Spur, die nur hinten wächst: nichts Leeres, kein Loch, gleiche Nachbarn werden ein Stück */
  function band(von) { const s = []; let t = von; const zu = (bis, x) => { if (!(bis > t)) return; const v = s[s.length - 1], g = q => JSON.stringify([q.zustand, q.ort, q.weg, q.stand, q.quelle, q.mit, q.bei, q.text]); const n = { de: t, bis, ...x }; for (const k of ['mit', 'bei', 'text']) if (n[k] == null || n[k] === '') delete n[k]; if (v && v.zustand === n.zustand && v.stand === n.stand && (v.ort || '') === (n.ort || '') && (v.text || '') === (n.text || '') && g(v) === g(n)) v.bis = bis; else s.push(n); t = bis; }; return { s, zu, get t() { return t; } }; }

  const Q = (art, id, zeit) => ({ art, id: String(id), zeit: Number.isFinite(zeit) ? zeit : null });

  function lesen({ kern, naechste, fakten, stadt, kmh, puffer }) {
    const S = stadt || {}, K = [kern, naechste].filter(k => k && k.welt), B = new Map(L(S.bs).map((b, i) => [klein(b.n), i])), FZ = new Map(L(S.fz).map(q => [q.i, q.k])), KM = new Map(), alle = new Map();
    const pers = new Map(), eng = new Map(), fz = new Map(), halter = new Map(), betten = [], raeume = [], mat = new Map(), res = new Map();
    const P = i => { if (!pers.has(i)) pers.set(i, { i, name: ((L(S.ma)[i]) || {}).n || '', schicht: new Map(), weg: [] }); return pers.get(i); };
    for (const k of K) {
      const W = k.welt, pi = id => { const n = L(k.p)[+String(id).slice(1)]; return n == null ? -1 : n; }, fi = id => { const n = FZ.get(L(k.f)[+String(id).slice(1)]); return n == null ? -1 : n; };
      const orte = new Map(L(W.engagements).map(e => [e.engagementId, e]));
      for (const e of orte.values()) { const b = B.get(klein(e.baustelle)); eng.set(e.segment.von + '|' + e.segment.bis + '|' + klein(e.baustelle), { id: e.engagementId, von: e.segment.von, bis: e.segment.bis, b: b == null ? -1 : b, n: e.baustelle }); }
      for (const r of L((W.personal || {}).ressourcen)) { const i = pi(r.id); if (i < 0) continue; P(i).weg.push(...L((r.eigenschaften || {}).sperren).map(z => [z.von, z.bis])); }
      for (const z of L((W.personal || {}).zuteilungen)) { const i = pi(z.ressourceId), e = orte.get(z.engagementId); if (i < 0) continue; const n = e ? e.baustelle : '', b = e ? B.get(klein(n)) : null, key = z.segment.von + '|' + z.segment.bis + '|' + klein(n); if (!e && [...P(i).schicht.keys()].some(x => x.startsWith(z.segment.von + '|' + z.segment.bis))) continue; if (e) P(i).schicht.delete(z.segment.von + '|' + z.segment.bis + '|'); P(i).schicht.set(key, { von: z.segment.von, bis: z.segment.bis, b: b == null ? -1 : b, n, id: z.engagementId }); }
      for (const f of L((W.fahrzeug || {}).fahrzeuge)) { const n = fi(f.id); if (n >= 0 && !fz.has(n)) fz.set(n, { k: n, name: (f.eigenschaften || {}).kennzeichen || '', werk: (f.eigenschaften || {}).status === 'werkstatt', sperre: (f.eigenschaften || {}).sperre || '' }); }
      for (const q of L((W.fahrzeug || {}).belegt)) { const n = fi(q.ressourceId), i = q.personId ? pi(q.personId) : -1; if (n < 0 || i < 0 || q.rolle !== 'zuordnung') continue; const l = halter.get(n) || halter.set(n, []).get(n); if (!l.some(x => x.p === i && x.von === q.segment.von)) l.push({ p: i, von: q.segment.von, bis: q.segment.bis, id: q.engagementId || '' }); }
      for (const [liste, art] of [[k.km, 'eigen'], [k.kmMatrix, 'gemessen']]) for (const [id, b, km] of L(liste)) { const s = pi(id) + '|' + b; if (!KM.has(s)) KM.set(s, { km, art }); if (art === 'eigen') { if (!alle.has(b)) alle.set(b, []); alle.get(b).push(km); } }
      if (!raeume.length) for (const u of L((W.betten || {}).unterkuenfte)) L(u.betten).forEach((n, i) => raeume.push({ id: `lit:${u.id}:${i}`, haus: u.name || '', bett: String(n), bel: L(u.belegungen).filter(b => String(b.bett || '') === String(n) && b.von).map(b => ({ id: b.id || `${u.id}|${n}|${b.von}`, p: b.maId ? pi(b.maId) : -1, name: b.name || '', von: String(b.von).slice(0, 10), bis: b.bis ? String(b.bis).slice(0, 10) : '' })) }));
      for (const a of L((W.material || {}).artikel)) if (!mat.has(a.id)) mat.set(a.id, a);
      for (const z of L((W.material || {}).reservierungen)) { const b = B.get(klein(z.baustelle)); if (b != null) res.set([z.artikelId, b, z.segment.von, z.segment.bis].join('|'), { a: z.artikelId, id: z.id || z.engagementId || z.artikelId, b, von: z.segment.von, bis: z.segment.bis, n: Number(z.menge) || 0 }); }
      if (!betten.length) for (const u of L((W.betten || {}).unterkuenfte)) for (const b of L(u.belegungen)) { const i = b.maId ? pi(b.maId) : -1; if (i >= 0 && b.von) betten.push({ id: b.id || `${u.id}|${b.bett || ''}|${b.von}`, p: i, von: String(b.von).slice(0, 10), bis: b.bis ? String(b.bis).slice(0, 10) : '', haus: u.name || '', b: B.get(klein(u.baustelle)), km: u.entfernungKm == null || u.entfernungKm === '' ? null : Number(u.entfernungKm) }); }
    }
    const med = l => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
    const entf = (i, b) => KM.get(i + '|' + b) || (alle.has(b) ? { km: med(alle.get(b)), art: 'geschaetzt' } : null), min = km => (kmh > 0 && km != null && Number.isFinite(km) ? Math.max(1, Math.round(km / kmh * 60)) : null);
    return { pers, eng: [...eng.values()], fz, halter, betten, raeume, mat, res: [...res.values()], B, entf, min, puffer: puffer > 0 ? puffer : 0, fk: { ...(fakten || {}), fahrten: L((fakten || {}).fahrten).map(f => ({ ...f, fz: f.fzi == null ? f.fz : FZ.get(f.fzi) ?? -1, tag: f.tag || (f.beginn != null ? tagVon(f.beginn) : f.ab != null ? tagVon(f.ab) : '') })) } };
  }

  /* In kleinen Stücken: Wer sichtbar etwas anderes zeigt, macht dazwischen Platz. bauen() tut dasselbe in einem Zug. */
  function bauen(ein) { const g = stuecke(ein); let q = g.next(); while (!q.done) q = g.next(); return q.value; }
  function* stuecke(ein) {
    const { kern } = ein, naechste = ein.naechste && ein.naechste.welt ? ein.naechste : null; if (!kern || !kern.welt) return [];
    const jetzt = Number.isFinite(ein.jetzt) ? ein.jetzt : kern.jetzt, D = lesen({ ...ein, naechste, fakten: ein.fakten || kern.film }), mo = montag(kern.heute), VON0 = um(mo, 0), BIS0 = um(plus(mo, naechste ? 14 : 7), 0), VON = um(plus(mo, -2), 0), BIS = um(plus(mo, naechste ? 15 : 8), 0),   /* gerechnet wird über den Rand hinaus: der Rückweg von Sonntagnacht gehört in den Montag ; am Ende wird abgeschnitten */
      bn = b => ((L((ein.stadt || {}).bs)[b]) || {}).n || 'Baustelle', aus = [], je = new Map();
    /* wo jemand die Nacht nach diesem Tag verbringt */
    const HV = new Map(), heimR = (i, tag) => { const b = D.betten.find(x => x.p === i && x.von <= tag && (!x.bis || tag < x.bis)); return b ? { ort: 'prof.unterkunft', haus: b.haus, bett: b, tag } : { ort: 'ma.' + i, haus: '', bett: null, tag }; };
    const heim = (i, tag) => { const k = i + '|' + tag; let v = HV.get(k); if (!v) HV.set(k, v = heimR(i, tag)); return v; };
    const werk = k => D.fz.get(k) && D.fz.get(k).werk, meins = (i, t) => { for (const [k, l] of D.halter) if (!werk(k) && l.some(x => x.p === i && x.von <= t && t < x.bis)) return k; return -1; };
    const fahrtVon = (i, s) => D.fk.fahrten.find(f => f.b === s.b && f.tag === tagVon(s.planVon) && (f.fahrer === i || L(f.mit).includes(i))) || null;
    const strecke = (i, b, h) => (b < 0 ? null : h.bett ? (h.bett.b === b && h.bett.km != null ? { km: h.bett.km, art: 'haus' } : null) : D.entf(i, b));
    const MELD = Array.isArray(D.fk.meldungen) ? new Map(D.fk.meldungen.map(m => [m.id + '|' + m.p, m])) : null, qSchicht = s => Q('Schicht', s.id || 'ohne', s.planVon), echt = s => s.art === 'arbeit' && s.b >= 0 && !s.offen;
    /* der Weg zu einer Schicht: { ab, an, min, fz, fuhr, text, stand, quelle } ; min null = die Fahrzeit fehlt */
    function anreise(i, s, h) {
      const f = fahrtVon(i, s), fahrer = !f || f.fahrer === i, eig = f && f.fz >= 0 && f.fz != null ? f.fz : f ? (f.fahrer != null && f.fahrer >= 0 ? meins(f.fahrer, s.von) : -1) : meins(i, s.von), k = eig != null && eig >= 0 && !werk(eig) ? eig : -1;
      /* in einem Auto gilt für alle der Weg der Person, die fährt */
      const e = !fahrer && f.fahrer >= 0 ? strecke(f.fahrer, s.b, heim(f.fahrer, h.tag)) : strecke(i, s.b, h), m = e ? D.min(e.km) : null, vom = !fahrer && MELD && !s.zurueck ? MELD.get(s.id + '|' + f.fahrer) : null, da = s.da != null ? s.da : vom && vom.da != null && vom.da <= s.von ? vom.da : null, ziel = da != null ? da : s.von, los = s.ab != null ? s.ab : vom && vom.ab != null ? vom.ab : f && f.ab != null ? f.ab : null, o = { fz: k, fahrer, f, stand: 'geplant', quelle: s.ab != null || s.da != null ? s.qm : vom && (vom.da != null || vom.ab != null) ? vom.quelle : f ? f.quelle || Q('Fahrgemeinschaft', `${f.tag}|${f.b}|${f.fahrer}`, f.ab) : qSchicht(s) };
      if (s.zurueck) { const hin = m != null ? m : f && f.ab != null && f.ab < s.planVon ? s.planVon - f.ab : null; return { ...o, min: hin, text: hin == null ? `Die Fahrzeit von ${bn(s.b)} fehlt` : 'laut Plan' }; }
      const kam = s.da != null ? `, vor Ort gemeldet um ${uhr(s.da)}` : da != null ? `, das Auto kam um ${uhr(da)} an` : '';
      if (los != null && los < ziel) { const an = da != null ? da : m != null ? Math.min(los + m, ziel) : ziel; return { ...o, ab: los, an, min: an - los, text: `Abfahrt ${uhr(los)} ${(s.ab != null && !s.durch) || (vom && vom.ab != null) ? 'gemeldet, Weg laut Plan' : 'laut Fahrgemeinschaft'}${f && f.durch ? ', als durchgeführt gemeldet' : ''}${kam || (m == null ? ', Ankunft spätestens zum Beginn' : '')}` }; }
      if (m == null) return { ...o, min: null, text: s.b < 0 ? 'Die Baustelle ist nicht gelesen, die Fahrt fehlt' : `Die Fahrzeit nach ${bn(s.b)} fehlt` + (f && f.ab != null ? `. Die eingetragene Abfahrt ${uhr(f.ab)} liegt nicht vor dem Beginn` : '') };
      const an = da != null ? da : s.von - D.puffer; return { ...o, ab: an - m, an, min: m, text: 'laut Plan' + kam + (e.art === 'geschaetzt' ? ', geschätzt nach den Fahrten der Kollegen' : '') };
    }
    const mitFz = r => (r.fz >= 0 ? ['fz.' + r.fz] : undefined), qHeim = (h, d) => (h.bett ? Q('Buchung', h.bett.id, um(h.bett.von, 0)) : Q('Wochenplan', montag(d < tagVon(VON0) ? tagVon(VON0) : d), null));
    /* nicht eingeteilt, von q.t bis b ; kommt = kommt aus der Arbeit, geht = muss danach los */
    function daheim(q, i, b, kommt, geht) {
      while (q.t < b) {
        const d = tagVon(q.t), ende = Math.min(b, um(plus(d, 1), 0)), h = heim(i, d), v = heim(i, plus(d, -1)), selbst = kommt && tagVon(kommt - 1) === d ? h : geht && ende === b ? v : v.ort === h.ort && v.haus === h.haus ? h : null;
        if (selbst) q.zu(ende, { zustand: 'frei', ort: selbst.ort, stand: 'geplant', quelle: qHeim(selbst, d), text: selbst.haus ? `nicht eingeteilt, Bett in ${selbst.haus} gebucht` : 'nicht eingeteilt' });
        else q.zu(ende, { zustand: 'unbekannt', ort: v.ort, stand: 'fehlt', quelle: qHeim(h.bett ? h : v, d), text: h.haus ? `Zieht heute in ${h.haus} ein, die Uhrzeit fehlt` : `Zieht heute aus ${v.haus} aus, die Uhrzeit fehlt` });
      }
    }
    /* fehlt die Fahrzeit, ist nur der Tag der Schicht unklar, nicht die Tage davor und danach */
    const sicherVor = (a, b) => Math.max(a, um(tagVon(b - .001), 0)), sicherNach = (a, b) => Math.min(b, um(plus(tagVon(a - .001), 1), 0));

    yield; let nrP = 0;
    for (const p of [...D.pers.values()].sort((a, b) => a.i - b.i)) {
      if (++nrP % 4 === 0) yield;
      const i = p.i, weg = eins(p.weg), ist = L(D.fk.ist).filter(x => x.p === i), q = band(VON); let l = [];
      for (const s of p.schicht.values()) {
        if (s.bis <= VON - TAG || s.von >= BIS) continue; const m = ist.find(x => x.b === s.b && x.von < s.bis && x.bis > s.von), r = MELD && MELD.get(s.id + '|' + i), x = { ...s, planVon: s.von, planBis: s.bis, ab: r ? r.ab : null, da: r ? r.da : null, qm: r ? r.quelle : null }; const f = fahrtVon(i, x); if (x.ab == null && f && f.durch && f.ab != null) { x.ab = f.ab; x.durch = 1; x.qm = x.qm || f.quelle; }
        if (m) l.push({ ...x, von: m.von, bis: m.bis, fest: 1, quelle: m.quelle || Q('Ist-Zeit', s.id || 'ohne', m.bis), pausen: L(m.pausen), wie: 'Ist-Zeit geprüft', da: x.da != null && x.da <= m.von ? x.da : null });
        else if (r && (r.da != null || r.ende != null || r.anwesend)) { const von = r.da != null && r.da < s.bis ? Math.max(r.da, s.von) : s.von, bis = r.ende != null && r.ende > von ? r.ende : s.bis; l.push({ ...x, da: r.da != null && r.da < s.bis ? r.da : null, von, bis, fest: 1, offenesEnde: r.ende == null, quelle: r.quelle, wie: r.da != null ? `vor Ort gemeldet um ${uhr(r.da)}` : 'anwesend gemeldet, Uhrzeit laut Plan' }); }
        else l.push({ ...x, offen: s.von <= jetzt ? (MELD ? 'nicht_gemeldet' : 'fehlt') : '' });
      }
      for (const x of ist) if (![...p.schicht.values()].some(s => s.b === x.b && x.von < s.bis && x.bis > s.von) && x.bis > VON && x.von < BIS) l.push({ von: x.von, bis: x.bis, planVon: x.von, planBis: x.bis, b: x.b, n: bn(x.b), fest: 1, quelle: x.quelle || Q('Ist-Zeit', `${i}|${x.b}|${x.von}`, x.bis), pausen: L(x.pausen), wie: 'Ist-Zeit geprüft' });
      /* Gemeldet bleibt auch an einem Tag, der als abwesend eingetragen ist ; der Plan nicht. Zwei Schichten zur gleichen Zeit: die erste gilt, die andere wird genannt. */
      l = l.flatMap(s => (s.fest ? [s] : ohne(s.von, s.bis, weg).map(([von, bis]) => ({ ...s, von, bis })))).sort((a, b) => a.von - b.von || (a.fest ? 0 : 1) - (b.fest ? 0 : 1) || a.b - b.b);
      const fest = []; for (const s of l) { const v = fest[fest.length - 1]; if (v && s.von < v.bis) { if (s.fest && !v.fest) { if (s.b !== v.b) (s.auch = s.auch || []).push(v.n || bn(v.b)); v.bis = s.von; fest.push({ ...s }); continue; } if (s.b !== v.b) (v.auch = v.auch || []).push(s.n || bn(s.b)); if (s.bis > v.bis) fest.push({ ...s, von: v.bis }); continue; } fest.push({ ...s }); }
      const ab = eins(weg.flatMap(([a, b]) => fest.filter(s => s.fest).reduce((r, s) => r.flatMap(([x, y]) => ohne(x, y, [[s.von, s.bis]])), [[a, b]])));
      /* die festen Blöcke in ihrer Reihenfolge: Arbeit und Abwesenheit */
      const bl = [...fest.map(s => ({ ...s, art: 'arbeit' })), ...ab.map(([von, bis]) => ({ von, bis, art: 'weg' }))].filter(x => x.bis > x.von).sort((a, b) => a.von - b.von);
      const arbeit = s => {
        let t = Math.max(q.t, s.von); const nm = s.n || bn(s.b), ort = s.b >= 0 ? 'bs.' + s.b : 'ma.' + i, qu = s.quelle || qSchicht(s), auch = s.auch ? `. Zur gleichen Zeit auch eingeteilt: ${s.auch.join(', ')}` : ''; if (s.b < 0) { q.zu(s.bis, { zustand: 'unbekannt', ort, stand: 'fehlt', quelle: qu, text: 'Eingeteilt, die Baustelle ist nicht gelesen' }); return; }
        /* laut Plan hätte es begonnen, gemeldet ist nichts: Niemand wird bei der Arbeit gezeigt */
        if (s.offen) { const wo = s.ab != null ? ort : heim(i, tagVon(s.von)).ort; q.zu(s.bis, s.offen === 'fehlt' ? { zustand: 'unbekannt', ort: wo, stand: 'fehlt', quelle: qu, bei: ort, text: `Eingeteilt in ${nm}. Wer vor Ort ist, darf dein Profil nicht lesen` + auch } : { zustand: 'nicht_gemeldet', ort: wo, stand: 'nicht_gemeldet', quelle: qu, bei: ort, text: `${s.ab != null ? `${s.durch ? 'Fahrt als durchgeführt gemeldet' : `Unterwegs gemeldet um ${uhr(s.ab)}`}, vor Ort in ${nm}` : `Eingeteilt in ${nm} ab ${uhr(s.planVon)},`} noch nicht gemeldet` + auch }); return; }
        const gem = !!s.fest, o = { ort, quelle: qu }, noch = gem && s.offenesEnde && s.da != null ? { offen: 1 } : {}, tut = (bis, z, text) => { if (gem && s.offenesEnde && q.t < jetzt && bis > jetzt) { q.zu(jetzt, { zustand: z, ...o, ...noch, stand: 'gemeldet', text }); q.zu(bis, { zustand: z, ...o, stand: 'geplant', quelle: qSchicht(s), text: `arbeitet in ${nm} bis ${uhr(s.bis)}, laut Plan` + auch }); } else q.zu(bis, gem && s.offenesEnde && q.t >= jetzt ? { zustand: z, ...o, stand: 'geplant', quelle: qSchicht(s), text: `arbeitet in ${nm}, laut Plan` + auch } : { zustand: z, ...o, ...noch, stand: gem ? 'gemeldet' : 'geplant', text }); };
        const txt = `arbeitet in ${nm}, ${gem ? s.wie : 'laut Plan'}` + (s.offenesEnde && s.bis <= jetzt ? ', Feierabend nicht gemeldet' : '') + auch; for (const [a, b] of eins(L(s.pausen))) { if (b <= t || a >= s.bis) continue; tut(Math.max(t, a), 'arbeitet', txt); q.zu(Math.min(b, s.bis), { zustand: 'pause', ...o, stand: 'gemeldet', text: 'Pause, gemeldet' }); t = q.t; } tut(s.bis, 'arbeitet', txt);
      };
      const luecke = (A, Z) => {   /* von q.t bis zum nächsten Block */
        const b = Z ? Z.von : BIS; if (b <= q.t) return; const a = q.t, vonBs = A && echt(A), nachBs = Z && (echt(Z) || (Z.offen && Z.b >= 0 && Z.ab != null));
        if (vonBs && nachBs && A.b === Z.b && b - a <= KURZ) { q.zu(b, { zustand: 'steht', ort: 'bs.' + A.b, stand: 'geplant', quelle: qSchicht(Z), text: `zwischen zwei Schichten in ${bn(A.b)}` }); return; }
        const hz = nachBs ? heim(i, plus(tagVon(b), -1)) : null, hin = nachBs ? anreise(i, Z, hz) : null, ha = vonBs ? heim(i, tagVon(a - .001)) : null, zur = vonBs ? anreise(i, { ...A, ab: null, da: null, zurueck: 1 }, ha) : null, rb = zur && zur.min != null ? a + zur.min : null, qr = vonBs ? (A.fest ? A.quelle : qSchicht(A)) : null;
        const abf = hin && hin.min != null ? hin.ab : null;
        if ((rb != null && rb > b) || (abf != null && abf < a) || (rb != null && abf != null && rb > abf)) { q.zu(b, { zustand: 'unbekannt', ort: vonBs ? 'bs.' + A.b : 'ma.' + i, stand: 'fehlt', quelle: vonBs ? qr : qSchicht(Z), text: vonBs && nachBs ? `Zwischen ${bn(A.b)} und ${bn(Z.b)} reicht die Zeit laut Plan nicht für den Weg nach Hause` : 'Die Fahrzeit passt laut Plan nicht in diese Zeit' }); return; }
        let kommt = 0;
        if (zur) { kommt = a; const w = { von: 'bs.' + A.b, nach: ha.ort }, ende = A.fest && !A.offenesEnde ? `Ende um ${uhr(a)} gemeldet, Weg laut Plan` : 'laut Plan'; if (rb != null) { q.zu(rb, { zustand: 'faehrt', weg: w, stand: 'geplant', quelle: qr, mit: mitFz(zur), _f: zur.fahrer, fg: zur.f, text: (ha.haus ? `fährt in die Unterkunft ${ha.haus}, ` : 'fährt nach Hause, ') + ende }); } else q.zu(Math.min(sicherNach(a, b), abf != null ? abf : b), { zustand: 'unbekannt', ort: w.von, stand: 'fehlt', quelle: qr, mit: mitFz(zur), _f: zur.fahrer, fg: zur.f, text: `Rückweg: ${zur.text}` }); }
        if (!hin) { daheim(q, i, b, kommt, !!(Z && Z.offen)); return; }
        if (abf != null) { daheim(q, i, Math.max(q.t, abf), kommt, true); q.zu(Math.min(hin.an, b), { zustand: 'faehrt', weg: { von: hz.ort, nach: 'bs.' + Z.b }, stand: 'geplant', quelle: hin.quelle, mit: mitFz(hin), _f: hin.fahrer, fg: hin.f, text: `fährt nach ${bn(Z.b)}, ${hin.text}` });
          q.zu(b, Z.da != null ? { zustand: 'steht', ort: 'bs.' + Z.b, stand: 'gemeldet', quelle: Z.qm, text: `in ${bn(Z.b)}, vor Ort gemeldet um ${uhr(Z.da)}, Beginn ${uhr(b)}` } : Z.offen ? { zustand: 'nicht_gemeldet', ort: 'bs.' + Z.b, stand: 'nicht_gemeldet', quelle: hin.quelle, bei: 'bs.' + Z.b, text: 'Ankunft noch nicht gemeldet' } : { zustand: 'steht', ort: 'bs.' + Z.b, stand: 'geplant', quelle: hin.quelle, text: `wartet in ${bn(Z.b)} auf den Beginn, laut Plan` }); return; }
        const da = Z.da != null && Z.da < b ? Z.da : b; daheim(q, i, Math.min(da, sicherVor(q.t, da)), kommt, true); q.zu(da, { zustand: 'unbekannt', ort: hz.ort, stand: 'fehlt', quelle: hin.quelle, mit: mitFz(hin), _f: hin.fahrer, fg: hin.f, text: `Hinweg: ${hin.text}` }); q.zu(b, { zustand: 'steht', ort: 'bs.' + Z.b, stand: 'gemeldet', quelle: Z.qm, text: `in ${bn(Z.b)}, vor Ort gemeldet um ${uhr(da)}, Beginn ${uhr(b)}` });
      };
      let A = null; for (const Z of bl) { if (Z.bis <= VON) { A = Z; continue; } if (Z.von >= BIS) break; luecke(A, Z); if (Z.art === 'weg') q.zu(Math.min(Z.bis, BIS), { zustand: 'abwesend', ort: 'ma.' + i, stand: 'gemeldet', quelle: Q('Abwesenheit', `ma.${i}|${Z.von}`, Z.von), text: 'als abwesend eingetragen' }); else arbeit({ ...Z, bis: Math.min(Z.bis, BIS) }); A = Z; }
      if (q.t < BIS) luecke(A, null); const spur = { id: 'ma.' + i, art: 'person', name: p.name, s: q.s }; aus.push(spur); je.set(i, spur);
    }

    yield;
    /* ---------- Fahrzeuge: sie bewegen sich mit der Person, die fährt ---------- */
    /* _f = die Person fährt selbst (Mitfahrende tragen dieselbe Zeit und zählen nicht doppelt) ; am Ende fällt das Zeichen weg */
    for (const f of [...D.fz.values()].sort((a, b) => a.k - b.k)) {
      const id = 'fz.' + f.k, q = band(VON), H = L(D.halter.get(f.k)).slice().sort((a, b) => a.von - b.von), halt = t => H.find(x => x.von <= t && t < x.bis), hat = t => { const h = halt(t); return h ? h.p : -1; }, qF = t => { const h = halt(t); return h ? Q('Fahrzeugzuordnung', h.id || `${id}|${h.p}`, h.von) : Q('Fahrzeug', f.name || id, null); };
      if (f.werk) { q.zu(BIS, { zustand: 'werkstatt', ort: id, stand: 'gemeldet', quelle: Q('Fahrzeug', f.name || id, null), text: 'in der Werkstatt, laut Fuhrpark' }); aus.push({ id, art: 'fahrzeug', name: f.name, s: q.s }); continue; }
      /* alle Fahrten mit diesem Fahrzeug, je Person, die es fährt ; Mitfahrende tragen dieselbe Zeit und zählen nicht doppelt */
      const ev = []; for (const [i, sp] of je) for (const s of sp.s) if (L(s.mit).includes(id) && s._f) ev.push({ de: s.de, bis: s.bis, i, s }); ev.sort((a, b) => a.de - b.de || a.i - b.i);
      const sitzt = (s, i) => L([...je].filter(([, sp]) => sp.s.some(x => x.de < s.bis && x.bis > s.de && L(x.mit).includes(id) && x.zustand === s.zustand)).map(([n]) => 'ma.' + n)), daheimOrt = t => { const h = hat(t); if (h < 0) return id; const sp = je.get(h), s = sp && bei(sp, t); return s && s.ort && !s.ort.startsWith('bs.') ? s.ort : 'ma.' + h; };
      let wo = null, qw = null; const stehen = bis => { while (q.t < bis) { const t = q.t, h = hat(t), wechsel = Math.min(bis, ...H.flatMap(x => [x.von, x.bis]).filter(x => x > t)), ort = wo || daheimOrt(t); q.zu(wechsel, { zustand: 'steht', ort, stand: 'geplant', quelle: ort.startsWith('bs.') && qw ? qw : qF(t), text: ort === id ? 'im Fuhrpark, niemandem zugeordnet' : ort.startsWith('bs.') ? `steht in ${bn(+ort.slice(3))}, laut Plan` : `zugeordnet: ${(D.pers.get(h) || {}).name || 'die Person, die es fährt'}` }); if (hat(wechsel) !== h) wo = null; } };
      for (const e of ev) { if (e.bis <= q.t) continue; if (e.de > q.t) stehen(e.de); const frei = hat(e.de) < 0, w = e.s.weg ? { von: frei && !e.s.weg.von.startsWith('bs.') ? id : e.s.weg.von, nach: frei && !e.s.weg.nach.startsWith('bs.') ? id : e.s.weg.nach } : null, nm = (D.pers.get(e.i) || {}).name || '';
        if (w) { q.zu(e.bis, { zustand: 'faehrt', weg: w, stand: e.s.stand, quelle: e.s.quelle, mit: sitzt(e.s, e.i), text: `${nm} ${e.s.text}` }); wo = w.nach; qw = e.s.quelle; } else { q.zu(e.bis, { zustand: 'unbekannt', ort: e.s.ort.startsWith('bs.') || !frei ? e.s.ort : id, stand: 'fehlt', quelle: e.s.quelle, mit: sitzt(e.s, e.i), text: `${nm} fährt damit, ${e.s.text}` }); const n = bei(je.get(e.i), e.bis); wo = n ? (n.ort || (n.weg || {}).von) : null; if (frei && wo && !wo.startsWith('bs.')) wo = id; } }
      stehen(BIS); aus.push({ id, art: 'fahrzeug', name: f.name, s: q.s });
    }

    yield;
    /* ---------- Baustellen: es wird gearbeitet, solange jemand dort arbeitet oder eingeteilt sein müsste ---------- */
    const orte = new Map(), zuB = (b, x) => { if (!orte.has(b)) orte.set(b, []); orte.get(b).push(x); }; for (const e of D.eng) if (e.b >= 0) zuB(e.b, { de: e.von, bis: e.bis, q: Q('Schicht', e.id, e.von), n: [...D.pers.values()].filter(p => [...p.schicht.values()].some(s => s.b === e.b && s.von === e.von && s.bis === e.bis)).length });
    for (const [i, sp] of je) for (const s of sp.s) if (s.zustand === 'arbeitet' && s.ort.startsWith('bs.')) zuB(+s.ort.slice(3), { de: s.de, bis: s.bis, q: s.quelle, wer: 'ma.' + i, st: s.stand }); else if (s.zustand === 'pause') zuB(+s.ort.slice(3), { de: s.de, bis: s.bis, q: s.quelle, ruht: 'ma.' + i, st: s.stand }); else if (s.bei) zuB(+s.bei.slice(3), { de: s.de, bis: s.bis, q: s.quelle, offen: 'ma.' + i, st: s.stand });
    L((ein.stadt || {}).bs).forEach((_, b) => { if (!orte.has(b)) orte.set(b, []); });
    for (const [b, l] of [...orte].sort((x, y) => x[0] - y[0])) {
      const q = band(VON), ort = 'bs.' + b, t = [...new Set([VON, BIS, jetzt, ...l.flatMap(x => [x.de, x.bis])])].filter(x => x >= VON && x <= BIS).sort((x, y) => x - y), P = n => (n === 1 ? 'eine Person' : `${n} Personen`), gross = x => x.charAt(0).toUpperCase() + x.slice(1);
      for (let k = 0; k < t.length - 1; k++) {
        const hier = l.filter(x => x.de <= t[k] && x.bis > t[k]), gem = hier.filter(x => x.wer && x.st === 'gemeldet'), da = gem.length ? gem : hier.filter(x => x.wer), wer = [...new Set(da.map(x => x.wer))], off = [...new Set(hier.filter(x => x.offen && x.st === 'nicht_gemeldet').map(x => x.offen))], zu = hier.filter(x => x.offen && x.st === 'fehlt');
        if (wer.length) q.zu(t[k + 1], { zustand: 'arbeitet', ort, stand: gem.length ? 'gemeldet' : 'geplant', quelle: da[0].q, mit: wer, text: `${P(wer.length)} ${wer.length === 1 ? 'arbeitet' : 'arbeiten'} hier, ${gem.length ? 'gemeldet' : 'laut Plan'}${off.length ? `. Bei ${off.length === 1 ? 'einer Person' : off.length + ' Personen'} noch nicht gemeldet` : ''}` });
        else if (off.length) q.zu(t[k + 1], { zustand: 'nicht_gemeldet', ort, stand: 'nicht_gemeldet', quelle: hier.find(x => x.offen).q, text: `${gross(P(off.length))} eingeteilt, noch nicht gemeldet` });
        else if (zu.length) q.zu(t[k + 1], { zustand: 'unbekannt', ort, stand: 'fehlt', quelle: zu[0].q, text: 'Schicht laut Plan. Wer vor Ort ist, darf dein Profil nicht lesen' });
        else if (hier.some(x => x.ruht)) q.zu(t[k + 1], { zustand: 'pause', ort, stand: 'gemeldet', quelle: hier.find(x => x.ruht).q, mit: [...new Set(hier.map(x => x.ruht).filter(Boolean))], text: 'Pause, gemeldet' });
        else if (hier.length) { const n = Math.max(...hier.map(x => x.n || 0)); q.zu(t[k + 1], n && t[k] < jetzt && MELD ? { zustand: 'nicht_gemeldet', ort, stand: 'nicht_gemeldet', quelle: hier[0].q, text: 'Schicht laut Plan, in dieser Zeit ist niemand vor Ort gemeldet' } : { zustand: 'unbekannt', ort, stand: 'fehlt', quelle: hier[0].q, text: n ? 'Schicht laut Plan, wer eingeteilt ist, fehlt gerade' : 'Schicht geplant, niemand ist eingeteilt' }); }
        else q.zu(t[k + 1], { zustand: 'frei', ort, stand: 'geplant', quelle: Q('Wochenplan', montag(tagVon(Math.max(t[k], VON0))), null), text: 'keine Schicht' });
      }
      aus.push({ id: 'bs.' + b, art: 'baustelle', name: bn(b), s: q.s });
    }
    yield;
    /* ---------- Fahrgemeinschaft: die Fahrt des Autos, mit allen, die drin sitzen ---------- */
    for (const f of D.fk.fahrten) {
      if (!(f.fahrer >= 0) || !f.tag) continue; const ziel = 'bs.' + f.b, sp = je.get(f.fahrer), q = band(VON), wer = [f.fahrer, ...L(f.mit)].map(i => 'ma.' + i), nm = (D.pers.get(f.fahrer) || {}).name || 'jemand'; if (!sp) continue;
      const qf = f.quelle || Q('Fahrgemeinschaft', `${f.tag}|${f.b}|${f.fahrer}`, f.ab), ruht = bis => q.zu(bis, { zustand: 'frei', ort: ziel, stand: 'geplant', quelle: qf, text: 'keine Fahrt' }), l = sp.s.filter(s => s._f && s.fg === f), rest = wer.length - 1, mitW = rest < 1 ? '' : rest === 1 ? ' mit einer Person' : ` mit ${rest} Personen`; for (const s of l) { ruht(s.de); const o = { stand: s.stand, quelle: s.quelle, mit: wer, text: `${nm}${mitW}: ${s.text}` }; q.zu(s.bis, s.weg ? { zustand: 'faehrt', weg: s.weg, ...o } : { zustand: 'unbekannt', ort: s.ort, ...o }); }
      if (!l.length) { const s = [...D.pers.get(f.fahrer).schicht.values()].find(x => x.b === f.b && tagVon(x.von) === f.tag), am = `${f.tag.slice(8)}.${f.tag.slice(5, 7)}.`; if (s) { ruht(Math.max(VON, f.ab ?? um(f.tag, 0))); q.zu(Math.min(BIS, s.von), !MELD ? { zustand: 'unbekannt', ort: ziel, stand: 'fehlt', quelle: qf, mit: wer, text: `Fahrt am ${am}. Ob sie gefahren sind, darf dein Profil nicht lesen` } : { zustand: 'nicht_gemeldet', ort: ziel, stand: 'nicht_gemeldet', quelle: qf, mit: wer, text: `Fahrt am ${am}, noch nicht gemeldet` }); } else q.zu(BIS, { zustand: 'unbekannt', ort: ziel, stand: 'fehlt', quelle: qf, mit: wer, text: `Fahrgemeinschaft am ${am}, aber ${nm} ist an dem Tag dort nicht eingeteilt` }); }
      ruht(BIS); aus.push({ id: `fg:${f.tag}:${f.b}:${f.fahrer}`, art: 'gruppe', name: `${bn(f.b)}, ${nm}`, s: q.s });
    }
    yield;
    /* ---------- Betten: gebucht oder nicht. Ob jemand darin liegt, weiß die App nicht ---------- */
    for (const r of D.raeume) {
      const q = band(VON), ort = 'prof.unterkunft', leer = bis => q.zu(Math.min(bis, BIS), { zustand: 'frei', ort, stand: 'geplant', quelle: Q('Unterkunft', r.id.slice(4), null), text: 'nicht gebucht' });
      for (const b of r.bel.sort((x, y) => (x.von < y.von ? -1 : 1))) { const von = um(b.von, 0), bis = b.bis ? um(b.bis, 0) : BIS, wer = b.p >= 0 ? ['ma.' + b.p] : undefined, nm = b.name || (D.pers.get(b.p) || {}).name || 'jemand'; if (bis <= q.t) continue; leer(von); q.zu(Math.min(bis, BIS), { zustand: 'steht', ort, stand: 'gemeldet', quelle: Q('Buchung', b.id, von), mit: wer, text: `gebucht für ${nm}` }); }
      leer(BIS); aus.push({ id: r.id, art: 'bett', name: `${r.haus}, ${r.bett}`, s: q.s });
    }
    yield;
    /* ---------- Material: was laut Lager draußen ist, was für einen Tag reserviert ist ---------- */
    for (const [id, a] of D.mat) {
      const orteM = new Map(); for (const [n, m] of Object.entries(a.jeBaustelle || {})) { const b = D.B.get(klein(n)); if (b != null && Number(m) > 0) orteM.set(b, { n: Number(m), zu: L(a.rueckkehr).filter(x => klein(x.von) === klein(n)).map(x => x.ab)[0] ?? BIS }); }
      for (const z of D.res) if (z.a === id && !orteM.has(z.b)) orteM.set(z.b, null);
      for (const [b, da] of [...orteM].sort((x, y) => x[0] - y[0])) {
        const q = band(VON), ort = 'bs.' + b, l = D.res.filter(z => z.a === id && z.b === b).sort((x, y) => x.von - y.von), stk = n => `${n} Stück`, qA = Q('Material', id, jetzt), lager = bis => q.zu(Math.min(bis, BIS), { zustand: 'frei', ort: 'prof.material', stand: 'geplant', quelle: Q('Material', id, null), text: 'im Lager' });
        if (da) { q.zu(Math.min(jetzt, BIS), { zustand: 'unbekannt', ort, stand: 'fehlt', quelle: qA, text: `Seit wann es in ${bn(b)} ist, ist nicht gelesen` }); q.zu(Math.min(Math.max(da.zu, jetzt), BIS), { zustand: 'steht', ort, stand: 'gemeldet', quelle: qA, text: `${stk(da.n)} in ${bn(b)}, laut Material` }); }
        for (const z of l) { lager(z.von); const qR = Q('Reservierung', z.id, z.von), was = `${stk(z.n)} für ${bn(b)} reserviert`; q.zu(Math.min(z.bis, BIS), z.von <= jetzt ? { zustand: 'nicht_gemeldet', ort: 'prof.material', stand: 'nicht_gemeldet', quelle: qR, bei: ort, text: was + ', Ausgabe nicht gemeldet' } : { zustand: 'steht', ort, stand: 'geplant', quelle: qR, text: was + ', laut Plan' }); }
        lager(BIS); aus.push({ id: `mat:${id}:${b}`, art: 'material', name: `${a.name || 'Material'}, ${bn(b)}`, s: q.s });
      }
    }
    yield;
    /* ---------- Leistungsnachweise, Nachrichten, Aufgaben, Aufträge des Zwillings: jeder Schritt mit der Uhrzeit, die in der App steht ; der letzte gilt bis heute und bleibt so stehen ---------- */
    const gezeigt = new Map(), merke = (art, t) => { const k = art + '|' + Math.floor(t); gezeigt.set(k, 1); };
    for (const v of L(D.fk.vorgaenge)) {
      const l = L(v && v.schritte).filter(x => x && Number.isFinite(x.ab) && !x.ort !== !x.weg).sort((x, y) => x.ab - y.ab); if (!l.length || l[0].ab >= BIS) continue; const q = band(VON), wo = x => (x.weg ? { weg: x.weg } : { ort: x.ort }), qv = t => Q((v.quelle || {}).art || v.art, (v.quelle || {}).id || v.id, t);
      l.forEach(x => merke(v.art, x.ab)); q.zu(Math.min(l[0].ab, BIS), { zustand: 'nicht_da', ort: l[0].ort || l[0].weg.von, stand: 'gemeldet', quelle: qv(l[0].ab), text: 'gibt es noch nicht' });
      l.forEach((x, k) => q.zu(Math.min(k + 1 < l.length ? l[k + 1].ab : BIS, BIS), { zustand: x.zustand, ...wo(x), stand: x.zustand === 'unbekannt' ? 'fehlt' : 'gemeldet', quelle: qv(x.ab), text: x.text || (x.zustand === 'unbekannt' ? 'Die Uhrzeit fehlt' : '') })); aus.push({ id: v.id, art: v.art, name: v.name || '', ...(v.faden ? { faden: v.faden } : {}), s: q.s });
    }
    yield;
    /* ---------- Jede Geste der App: ein Blatt geht zu ihrer Minute von dem, der sie gemacht hat, dorthin, wo sie gilt (event_log). Eine Spur je Weg ; zwei Gesten in derselben Minute auf demselben Weg liegen nebeneinander, dreißig gleiche sind ein Blatt mit ihrer Zahl ---------- */
    const wege = new Map(), schonK = new Set(); for (const e of L(ein.verlauf)) {
      if (!e || !Number.isFinite(e.zeit) || !e.von || !e.nach || e.zeit < VON0 || e.zeit >= BIS0 || (e.id && schonK.has(e.id))) continue; if (e.id) schonK.add(e.id); const k0 = SCHON.find(([re]) => re.test(e.art)), t = Math.floor(e.zeit); if (k0 && [t - 1, t, t + 1].some(x => gezeigt.has(k0[1] + '|' + x))) continue;   /* dieselbe Geste hat schon ihre eigene Figur */
      const art = GATTUNG(e.art), k = `${art}:${e.von}:${e.nach}`, w = wege.get(k) || wege.set(k, { art, l: [] }).get(k), g = w.l.find(x => x.min === t && x.a === e.art); if (g) { g.n++; continue; } w.l.push({ min: t, t: e.zeit, a: e.art, n: 1, e });
    }
    for (const [k, w] of [...wege].sort((x, y) => (x[0] < y[0] ? -1 : 1))) {
      const bahn = []; for (const x of w.l.sort((x, y) => x.t - y.t || (x.a < y.a ? -1 : 1))) { let q = bahn.find(b => b.t <= x.t); if (!q) bahn.push(q = band(VON)); const e = x.e, o = { stand: 'gemeldet', quelle: e.quelle || Q('Verlauf', e.id || `${e.art}|${e.zeit}`, e.zeit), text: x.n > 1 ? `${e.text || w.art} · und ${x.n - 1} gleiche` : e.text || '' }; q.zu(x.t, { zustand: 'nicht_da', ort: e.von, stand: 'gemeldet', quelle: Q('Verlauf', k, null), text: 'keine Geste' }); q.zu(x.t + 1, e.von === e.nach ? { zustand: 'geschrieben', ort: e.nach, ...o } : { zustand: 'unterwegs', weg: { von: e.von, nach: e.nach }, ...o }); }
      bahn.forEach((q, n) => { q.zu(BIS, { zustand: 'nicht_da', ort: w.l[0].e.von, stand: 'gemeldet', quelle: Q('Verlauf', k, null), text: 'keine Geste' }); aus.push({ id: `geste:${k}:${n}`, art: w.art, name: NAMEN[w.art], s: q.s }); });
    }
    for (const p of aus) p.s = p.s.filter(x => x.bis > VON0 && x.de < BIS0).map(({ _f, fg, ...x }) => ({ ...x, de: Math.max(x.de, VON0), bis: Math.min(x.bis, BIS0) }));
    return aus.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  }
  /* Was für eine Geste: Antrag, Ausgabe oder Rückgabe, Tankbeleg, Schaden, Buchung ; alles andere heißt Geste */
  const ARTEN = [['schaden', /schaden|panne|defekt|verlust|problem_|beschaedigt/], ['tankbeleg', /tankbeleg|doppelbeleg|^beleg_|belegverlust/], ['ausgabe', /ausgabe|psa_|ausgegeben|rueckgabe|transfer|^bewegung|schluessel_|material_nicht_erhalten/], ['buchung', /belegung|^belegt$|^gebucht$|^freigegeben$|aufenthalt|unterkunft_/], ['nachricht', /geschrieben$/], ['antrag', /antrag|anfrage|urlaub|tausch_|au_nachgereicht|nachmeldung/]];
  const NAMEN = { nachricht: 'Nachricht', schaden: 'Schaden', tankbeleg: 'Tankbeleg', ausgabe: 'Ausgabe oder Rückgabe', buchung: 'Buchung', antrag: 'Antrag', geste: 'Geste' }, GM = new Map(), GATTUNG = a => { if (!GM.has(a)) GM.set(a, (ARTEN.find(([, re]) => re.test(a)) || ['geste'])[0]); return GM.get(a); };
  /* Gesten, die als Leistungsnachweis, Aufgabe, Nachricht oder Auftrag schon eine eigene Spur haben */
  const SCHON = [[/^ln_|^leistungsnachweis/, 'ln'], [/^aufgabe_/, 'aufgabe'], [/^nachricht_|^chat_|^dispo_chat/, 'nachricht'], [/^zwilling_|^auftrag_/, 'auftrag']];
  /* der Verlauf, wie echt.js ihn hält, für bauen({ verlauf }) : nur diese und die letzte Woche ; wer eine Person ist, geht von ihrem eigenen Platz los */
  function ausVerlauf({ FAKT, EVT, RE, HORT, MA, gesten }) {
    const mehr = L(gesten).map(g => ({ ...g, von: platz(g.von), nach: platz(g.nach) })); function platz(h) { return /^(ma|bs|prof)\./.test(h) ? h : HORT(h); }   /* was das Journal nicht hält: Schutzkleidung, Gruppe, an alle */
    const [f0 = 0, ...ids] = L(RE && RE.fi), KEN = new Map(ids.map((id, n) => [L(RE.e)[f0 + n], id])) /* EVT lässt Zeilen aus, die Zeile selbst bleibt dieselbe */, N = new Map(L(MA).map((m, i) => [klein(m.n), i])), aus = []; if (!RE || !Number.isFinite(RE.t0)) return mehr;
    for (let i = L(FAKT).length - 1; i >= 0; i--) { const f = FAKT[i]; if (f.leer) continue; const zeit = (RE.t0 + EVT[i][0] * 1000) / 6e4; if (aus.length && zeit < aus[0].zeit - 15 * TAG) break; const wer = N.get(klein(f.wer)); aus.push({ id: KEN.get(EVT[i]) || '', zeit, art: f.a, text: f.l, von: wer != null ? 'ma.' + wer : f.von === 'baustelle' && f.b >= 0 ? 'bs.' + f.b : HORT(f.von), nach: f.nach === 'baustelle' && f.b >= 0 ? 'bs.' + f.b : HORT(f.nach) }); }
    return [...aus.reverse(), ...mehr];
  }
  const STAND = new Set(['gemeldet', 'geplant', 'nicht_gemeldet', 'fehlt']), bewegt = s => !!s.weg || s.zustand === 'arbeitet' || s.zustand === 'geschrieben';
  /* Der Beweis: wie viele Bewegungen, je Art und Stand, und welche keine Quelle hat (muss leer sein) */
  function beweis(pisten) { const z = {}, ohneQ = []; let n = 0; for (const p of pisten) for (const s of p.s) if (bewegt(s)) { n++; const k = p.art + ' ' + s.stand; z[k] = (z[k] || 0) + 1; if (!s.quelle || !s.quelle.art || !s.quelle.id) ohneQ.push(p.id + ' ' + uhr(s.de)); } return { n, je: z, ohneQuelle: ohneQ }; }
  /* das Stück einer Spur zur Zeit t ; davor das erste, danach das letzte */
  function bei(p, t) { const s = p.s; if (!s.length) return null; let a = 0, b = s.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (s[m].de <= t) a = m; else b = m - 1; } return s[a]; }
  /* was an einer Spur falsch wäre: Loch, Überlappung, Zeit rückwärts, weder Ort noch Weg */
  function fehler(pisten) { const l = []; for (const p of pisten) p.s.forEach((x, i) => { if (!(x.bis > x.de)) l.push(p.id + ' ' + i + ' leer'); if (i && p.s[i - 1].bis !== x.de) l.push(p.id + ' ' + i + ' Loch'); if (!x.ort === !x.weg) l.push(p.id + ' ' + i + ' Ort'); if (x.zustand === 'unbekannt' && (x.stand !== 'fehlt' || !x.text)) l.push(p.id + ' ' + i + ' Grund'); if (!STAND.has(x.stand)) l.push(p.id + ' ' + i + ' Stand'); if (!x.quelle || !x.quelle.art || !x.quelle.id) l.push(p.id + ' ' + i + ' ohne Quelle'); if (x.stand === 'nicht_gemeldet' && bewegt(x)) l.push(p.id + ' ' + i + ' bewegt sich, obwohl nichts gemeldet ist'); }); return l; }
  return { bauen, stuecke, ausVerlauf, bei, fehler, beweis, um, tagVon, uhr };
})();
if (typeof module !== 'undefined') module.exports = PISTEN;
