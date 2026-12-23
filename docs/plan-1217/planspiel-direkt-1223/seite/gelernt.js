/* ---------- Gedächtnis: was die echten Antworten sagen und was in dieser Probe dazukommt ----------
   Daten: ZUSATZ.ged (echt/bau/zusatz-ged.py) = nur Zähler, Daten und Zustände je MA-Index. Nie ein Grund, nie ein Nachrichtentext.
   Regel: dieselbe wie in der App (zwillingRegler/verhalten/bestaetigungRisiko.js): die letzten 8 Wochen vor dieser Woche,
          „spät“ = mehr als 24 Std. nach dem Versand des Plans.
   Diese Probe: Das Gedächtnis liest das Protokoll (PROT) und den geteilten Stand (AN). Eine Antwort auf eine Anfrage
          (nehmen.js: „Zusage (Probe)“, „Absage (Probe)“) zählt sofort, und so lange, wie die Übernahme besteht.
          Wird sie zurückgenommen, zählt sie nicht mehr ; der Eintrag bleibt im Protokoll.
   GED.erfahrung(i[, bs]) → null oder { n, zu, ab, quote, medianStd, letzte, satz, abzug, gruende, … }      (i = Index in MA)
   GED.warum(i)           → HTML: frühere Fälle (echt) und diese Probe, mit dem Grund jeder Zeile
   GED.empfehlung(fallId) → der empfohlene Weg von jetzt, der Weg des Ausgangsplans, und der Grund, wenn sie sich unterscheiden
   GED.rat(fallId, i)     → für rat(): bei gleichen Stunden und gleicher Wirkung auf die Woche der Weg mit dem kleinsten Abzug
   GED.entscheidungen()   → je Wahl dieser Probe: Weg, Grund, andere Wege, Prüfung, Anfragen, Antworten, Ergebnis, Lehre */
const GED = (() => {
  const Z = (typeof ZUSATZ !== 'undefined' && ZUSATZ && ZUSATZ.ged) || {}, P = Z.p || {}, G = Z.g || {}, DA = !!Z.g, NGT = t => teil(`<h3>${t}</h3><p>Nicht gelesen.</p>`, 'eng fuell'), NI = new Map(), LEER = { n: 0, zu: 0, ab: 0, un: 0, mv: 0, sp: 0, med: null, l: null, g8: [0, 0, 0, 0, 0, 0], dw: [0, 0, 0], abs: [], bs: [], wb: 0, oa: 0, ue: [0, 0] };
  MA.forEach((m, i) => { if (!NI.has(m.n)) NI.set(m.n, i); });
  const de = n => n == null ? 'nicht gelesen' : n.toLocaleString('de-DE'), uhr = e => String(e.um || '').slice(0, 5);
  const dauer = m => m == null ? 'nicht gelesen' : m < 90 ? Math.round(m) + ' Min.' : m < 2880 ? komma(m / 60) + ' Std.' : komma(m / 1440) + ' Tagen';
  const pkt = t => /[.!?…]$/.test(t) ? t : t + '.', letzteW = n => n === 1 ? 'in der letzten Woche' : `in den letzten ${n} Wochen`;
  const bsName = b => BS[b] ? BS[b].n : 'Baustelle nicht gelesen', name = i => MA[i] ? MA[i].n : 'Person nicht gelesen', wegN = k => 'Vorschlag ' + ('ABCDEFGH'[k] || '?');
  const fallNr = v => v == null ? null : v, nehmen = () => { try { return NEHMEN; } catch (x) { return null; } };   // nehmen.js wird nach diesem Modul geladen
  /* echte Antworten der letzten Tage (entschieden.js, wird nach diesem Modul geladen) ; leer, solange sie nicht da sind */
  const echt = (was, i) => { try { return ENT[was](i) || ''; } catch (x) { return ''; } }, KEINE = { n: 0, gruende: [], anSchicht: false }, wortDa = () => { try { return ENT.da(); } catch (x) { return false; } };
  const fallVon = id => FALL.find(f => f.id === id), ger = id => { try { return GERECHNET(id); } catch (x) { return false; } };
  const persVon = o => { if (!o) return []; const a = o.x && o.x.p ? o.x.p : []; return a.length ? a : (o.p || []).map(n => NI.get(n)).filter(i => i != null); };
  const mk = (d, t, i, e = '') => `<button class="mini" data-do="${d}" ${e}>${ico(i)}${t}</button>`, kz = (z, t, c) => `<div class="kz" style="--t:${c}"><b>${z}</b><small>${t}</small></div>`, zl = (t, h) => h ? `<div class="ged-z"><small>${t}</small><span>${h}</span></div>` : '';

  /* ----- das Protokoll lesen: Wahl, Antwort, Ausführung. Wer geantwortet hat, steht im geteilten Stand (AN.genommen), nicht im Text. ----- */
  const istWahl = e => e.art === 'gewaehlt' || (e.art === 'vorschlag' && /^Gewählt/.test(e.titel || '')), istZu = e => e.art === 'zusage' || e.art === 'antwort', istAb = e => e.art === 'absage', istAntwort = e => istZu(e) || istAb(e), istAus = e => e.art === 'ausgefuehrt' || e.art === 'ausfuehrung';
  const BEI = new Map(), GES = new WeakSet(), IST = new WeakMap(), GZU = new WeakSet(), RAUS = new Set();   // BEI: Nummer im Protokoll → { p: Personen, g: Übernahme, … }
  PROT.hoerer.push(() => {
    const e = PROT.l[PROT.l.length - 1]; if (!e) return; const N = nehmen(), fall = fallNr(e.fall), gs = () => AN.genommen.filter(g => fallNr(g.fall) === fall).reverse();
    if (istWahl(e)) { const v = N && N.vorschlag; BEI.set(e.nr, v && v.o && fallNr(v.fall) === fall ? { weg: v.i, kurz: v.kurz, fp: v.fp, n: v.o.n, std: v.o.std, p: persVon(v.o).slice(), g: null } : { weg: e.opt == null ? null : e.opt, kurz: '', fp: '', n: '', std: null, p: (e.personen || []).slice(), g: null }); return; }
    if (istAntwort(e)) {
      if ((e.personen || []).length) { BEI.set(e.nr, { p: e.personen.slice(), g: null }); return; }
      const st = istAb(e) ? 'nein' : 'ja';
      for (const g of gs()) { const q = (g.per || []).find(x => x.stand === st && !GES.has(x)); if (q) { GES.add(q); BEI.set(e.nr, { p: q.p >= 0 ? [q.p] : [], g, rolle: q.p >= 0 ? '' : PN[q.rolle] || 'Das Büro' }); return; } }
      BEI.set(e.nr, { p: [], g: null }); return;
    }
    if (istAus(e)) for (const g of gs()) if ((g.ist || []).length > (IST.get(g) || 0)) { IST.set(g, g.ist.length); BEI.set(e.nr, { g, stufe: g.ist.length - 1 }); return; }
  });
  /* die Wahl im Protokoll mit ihrer Übernahme im geteilten Stand verbinden (die Übernahme entsteht kurz nach dem Eintrag) */
  function verbinden() {
    for (const g of AN.genommen) { if (GZU.has(g)) continue; for (let k = PROT.l.length - 1; k >= 0; k--) { const e = PROT.l[k], b = BEI.get(e.nr); if (b && !b.g && b.fp && istWahl(e) && b.fp === g.fp && fallNr(e.fall) === fallNr(g.fall)) { b.g = g; GZU.add(g); break; } } }
  }
  const pers = e => (BEI.get(e.nr) || {}).p || e.personen || [];
  /* gilt eine Antwort noch ? Ja, solange ihre Übernahme im geteilten Stand steht. */
  function gilt(e) { if (RAUS.has(e.nr)) return false; const b = BEI.get(e.nr) || {}; if (b.g && !AN.genommen.includes(b.g)) { RAUS.add(e.nr); return false; } return true; }
  let merk = { k: '', l: [] };
  function antworten() {
    verbinden(); const k = PROT.l.length + '|' + AN.nr + '|' + AN.genommen.length + '|' + Object.keys(AN.ab).join(',');
    if (merk.k === k) return merk.l;
    const l = [];
    for (const e of PROT.l) {
      if (istAntwort(e)) { if (gilt(e)) l.push(e); continue; }
      if (e.art !== 'zurueck') continue;
      const nr = e.daten && e.daten.zu;                       // ein „zurück“ ohne Übernahme nimmt die Antworten desselben Falls (oder die genannte) wieder heraus
      for (let j = l.length - 1; j >= 0; j--) { const x = l[j]; if ((BEI.get(x.nr) || {}).g) continue; if (nr ? x.nr === nr : e.fall != null ? x.fall === e.fall : (e.personen || []).some(p => pers(x).includes(p))) { RAUS.add(x.nr); l.splice(j, 1); } }
    }
    merk = { k, l }; return l;
  }
  const probe = i => { const l = antworten().filter(e => pers(e).includes(i)), ab = l.filter(istAb); return { ab, zu: l.filter(istZu), an: !!(AN.ab[i] && !ab.length) }; };
  const annahmeUm = i => { const t = 'Annahme gesetzt: ' + AN.text('ab', i); for (let k = PROT.l.length - 1; k >= 0; k--) if (PROT.l[k].art === 'annahme' && PROT.l[k].titel === t) return uhr(PROT.l[k]); return ''; };

  /* Die Regel der App auf die Gewohnheit g = [Wochen, Antworten, abgelehnt, unsicher, gemessen, spät]: Punkte Abzug (dieselben Schwellen wie unten in erf) */
  const abzug8 = g => !g || !g[0] ? 0 : (g[1] >= 4 && g[2] / g[1] >= .25 ? 2 : 0) + (g[4] >= 2 && g[5] / g[4] >= .5 ? 1 : 0) + (g[3] >= 2 ? 1 : 0);
  /* ----- Erfahrung mit einer Person (nurEcht = ohne diese Probe, für den Vergleich mit dem Ausgangsplan) ----- */
  function erf(i, bs, nurEcht) {
    i = +i; const r = P[i], pr = nurEcht ? { ab: [], zu: [], an: false } : probe(i), we = echt('absagen', i) || KEINE;
    if (!r && !pr.ab.length && !pr.zu.length && !pr.an && !we.n) return null;
    const e = r || LEER, g = e.g8, gr = []; let abzug = 0;
    pr.ab.forEach(x => { abzug += 3; gr.push({ punkte: 3, art: 'probe', text: `Hat in dieser Probe um ${uhr(x)} Uhr abgesagt`, nr: x.nr }); });
    if (pr.an) { const um = annahmeUm(i); abzug += 3; gr.push({ punkte: 3, art: 'probe', text: `Annahme in dieser Probe${um ? ' um ' + um + ' Uhr' : ''}: springt in dieser Woche nicht ein` }); }
    const dw = Math.max(e.dw[1], we.n);   // die frischere der beiden Lesungen, nie doppelt gezählt
    if (dw) { abzug += 3; gr.push({ punkte: 3, art: 'woche', text: `Hat diese Woche ${dw === 1 ? 'eine Schicht' : dw + ' Schichten'} abgelehnt${we.gruende.length ? ' (' + we.gruende.join(', ') + ')' : ''}` }); }
    if (g[0]) {
      if (g[1] >= 4 && g[2] / g[1] >= .25) { abzug += 2; gr.push({ punkte: 2, art: 'regel', text: `Hat ${letzteW(g[0])} ${g[2]} von ${g[1]} Schichten abgelehnt` }); }
      if (g[4] >= 2 && g[5] / g[4] >= .5) { abzug += 1; gr.push({ punkte: 1, art: 'regel', text: `Antwortet meist erst nach mehr als 24 Std. (${g[5]} von ${g[4]} Antworten)` }); }
      if (g[3] >= 2) { abzug += 1; gr.push({ punkte: 1, art: 'regel', text: `War ${letzteW(g[0])} ${g[3]}-mal unsicher` }); }
    }
    const hin = [];
    if (we.anSchicht) hin.push('Der Grund lag an der Schicht, nicht an der Person: Eine andere Schicht kann passen');
    pr.zu.forEach(x => hin.push(`Hat in dieser Probe um ${uhr(x)} Uhr zugesagt`));
    if (bs != null && bs >= 0) { const q = (e.bs || []).find(x => x[0] === bs); if (q && q[2]) hin.push(`Auf dieser Baustelle ${q[2]} von ${q[1]} Schichten abgelehnt`); }
    const n = e.n + pr.ab.length + pr.zu.length, zu = e.zu + pr.zu.length, ab = e.ab + pr.ab.length, letztP = [...pr.ab, ...pr.zu].sort((x, y) => y.nr - x.nr)[0];
    const gut = n ? `Hat ${zu} von ${n} Schichten zugesagt${e.med != null ? ', antwortet meist nach ' + dauer(e.med) : ''}` : e.oa ? `Hat auf ${e.oa === 1 ? 'einen Wochenplan' : e.oa + ' Wochenpläne'} nicht geantwortet` : 'Keine Antworten aus früheren Wochen bekannt';
    const satz = pkt(gr.length ? gr[0].text + (gr.length > 1 ? ` (und ${gr.length - 1} ${gr.length === 2 ? 'weiterer Grund' : 'weitere Gründe'})` : '') : pr.zu.length ? hin[0] + '. ' + gut : gut);
    return { n, zu, ab, un: e.un, quote: n ? Math.round(zu / n * 100) / 100 : null, medianStd: e.med == null ? null : Math.round(e.med / 6) / 10, letzte: letztP ? `in dieser Probe um ${uhr(letztP)} Uhr` : e.l, satz, abzug, gruende: gr, hinweise: hin, gut: pkt(gut), wochen: g[0], probe: pr.ab.length + pr.zu.length + (pr.an ? 1 : 0), probeAb: pr.ab.length, probeZu: pr.zu.length, echt: !!r };
  }
  const erfahrung = (i, bs) => { try { return erf(i, bs, false); } catch (x) { return null; } };

  /* ----- die Wege eines Falls: immer die, die der Rechenkern JETZT mit den Annahmen rechnet (wie in der Simulation) ----- */
  function abzugVon(o, bs, nurEcht) { let a = 0; const gr = []; persVon(o).forEach(i => { const e = erf(i, bs, nurEcht); if (e && e.abzug) { a += e.abzug; gr.push({ i, punkte: e.abzug, text: e.gruende[0].text }); } }); return { abzug: a, gruende: gr }; }
  const wegInfo = (o, k, bs, nurEcht) => Object.assign({ k, n: o.n, std: o.std || 0, si: o.si || 0, pers: persVon(o), fz: o.x && o.x.f ? o.x.f : [], fp: o.x && o.x.fp ? o.x.fp : '' }, abzugVon(o, bs, nurEcht));
  /* Die Wirkung auf die ganze Woche (Gegenprobe) kostet Rechenzeit: Sie wird hier nur geholt, wenn sie schon da ist oder der Rechner gerade frei ist. */
  const GM = new Map();
  function gegen(id, sofort) { const k = id + '|' + JSON.stringify(AN.s()); if (GM.has(k)) return GM.get(k); if (!sofort && AN.zahl() && R.laeuft) return null; const g = R.gegen(id); if (g) { if (GM.size > 300) GM.clear(); GM.set(k, g); } return g; }
  const ratRoh = (l, g) => !l.length ? -1 : ratIn(l, g);
  /* bei gleichen Stunden und gleicher Wirkung auf die Woche: der Weg mit dem kleinsten Abzug ; sonst bleibt die Wahl des Rechenkerns */
  function vorzug(l, i, g, bs, nurEcht) {
    if (!(i >= 0) || !l[i]) return i; let ab = abzugVon(l[i], bs, nurEcht).abzug, best = i; if (!ab) return i;
    const st = o => Math.round((o.std || 0) * 10), rest = o => { const q = g && g.gelesen && o.x ? (g.l || []).find(y => y.rang === o.x.rang) : null; return q ? q.rest : null; };
    l.forEach((o, k) => { if (k === i || st(o) !== st(l[i]) || rest(o) !== rest(l[i])) return; const a = abzugVon(o, bs, nurEcht).abzug; if (a < ab) { ab = a; best = k; } });
    return best;
  }
  /* fragt rat() der Hauptfassung das Gedächtnis ? Nur dann darf hier „empfohlen“ etwas anderes heißen als im Fall. */
  const verdrahtet = () => { try { return /GED\s*\.\s*rat/.test(String(rat)); } catch (x) { return false; } };
  function ratMit(id, i) { try { if (!(i >= 0) || !ger(id)) return i; const r = R.fall(id); if (!r || !r.gelesen) return i; const f = fallVon(id); return vorzug(ALT(r), i, gegen(id, true), f ? f.f.b : null, false); } catch (x) { return i; } }
  function empfehlung(id, sofort) {
    const f = fallVon(id); if (!f) return null; const bs = f.f.b, N = nehmen(), gen = N ? N.von(id) : null;
    const aus = { fall: id, gerechnet: ger(id), rechnet: false, vorlaeufig: false, liste: [], ohne: -1, mit: -1, tipp: -1, geaendert: false, grund: '', vorher: null, neu: false, gruende: [], sackgasse: '', uebernommen: !!(gen && !gen.verfallen) };
    if (!aus.gerechnet) { aus.liste = f.f.opt.map((o, k) => wegInfo(o, k, bs)); aus.ohne = aus.mit = aus.tipp = aus.liste.length ? 0 : -1; return aus; }
    const r = R.fall(id); if (!r) { aus.rechnet = true; return aus; }
    const l = ALT(r), g = l.length ? gegen(id, sofort) : null, draht = verdrahtet(); aus.liste = l.map((o, k) => wegInfo(o, k, bs)); aus.vorlaeufig = !!l.length && !g;
    aus.ohne = ratRoh(l, g); aus.tipp = vorzug(l, aus.ohne, g, bs, false); aus.mit = draht ? aus.tipp : aus.ohne; aus.geaendert = aus.mit !== aus.ohne;
    if (aus.tipp !== aus.ohne) { const q = aus.liste[aus.ohne].gruende[0]; aus.grund = q ? name(q.i) + ': ' + q.text : ''; }
    if (!l.length) aus.sackgasse = r.gelesen ? (r.ohne ? r.ohne.text : 'Der Zwilling findet hier keinen Vorschlag.') : r.grund || 'nicht gelesen';
    /* gegen den Ausgangsplan: Was hat diese Probe an der Empfehlung geändert, und warum ? */
    const r0 = R.basis({ art: 'fall', id }), l0 = r0 ? ALT(r0) : [], g0 = l0.length ? R.basis({ art: 'gegen', id }) : null, i0 = draht ? vorzug(l0, ratRoh(l0, g0), g0, bs, true) : ratRoh(l0, g0);
    if (i0 >= 0) {
      const o0 = l0[i0], j = aus.mit >= 0 ? l[aus.mit] : null; aus.vorher = wegInfo(o0, i0, bs, true);
      aus.neu = !aus.uebernommen && (!j || j.x.fp !== o0.x.fp);
      if (aus.neu) {
        persVon(o0).forEach(p => {
          const pr = probe(p);
          if (pr.ab.length) aus.gruende.push({ i: p, art: 'absage', text: `${name(p)} hat in dieser Probe um ${uhr(pr.ab[pr.ab.length - 1])} Uhr abgesagt` });
          else if (AN.ab[p]) { const um = annahmeUm(p); aus.gruende.push({ i: p, art: 'annahme', text: `Annahme in dieser Probe${um ? ' um ' + um + ' Uhr' : ''}: ${name(p)} springt nicht ein` }); }
          else if (AN.aus[p]) aus.gruende.push({ i: p, art: 'aus', text: `Annahme in dieser Probe: ${name(p)} fällt bis Sonntag aus` });
          else { const q = AN.genommen.find(x => !x.verfallen && x.fall !== id && persVon(x.o).includes(p)); if (q) aus.gruende.push({ i: p, art: 'vergeben', text: `${name(p)} ist in dieser Probe schon angefragt, für: ${q.fall != null && fallVon(q.fall) ? fallVon(q.fall).n : q.kurz}` }); }
        });
        ((o0.x && o0.x.f) || []).forEach(x => { if (AN.fz[x]) aus.gruende.push({ i: -1, art: 'fz', text: `Annahme in dieser Probe: ${FZN(x)} fällt aus` }); });
        if (!aus.gruende.length) aus.gruende.push({ i: -1, art: 'rest', text: 'Mit den Annahmen dieser Probe geht der Vorschlag des Ausgangsplans nicht mehr' });
      }
    }
    return aus;
  }
  const wirkung = sofort => FALL.filter(f => ger(f.id)).map(f => empfehlung(f.id, sofort)).filter(Boolean);

  /* ----- Entscheidungen dieser Probe: je Wahl ein Eintrag mit Grund, anderen Wegen, Prüfung, Anfragen, Antworten, Ergebnis, Lehre ----- */
  const FAM = new Set(['vorschlag', 'gewaehlt', 'pruefung', 'anfrage', 'antwort', 'zusage', 'absage', 'ausfuehrung', 'ausgefuehrt', 'zurueck', 'blockiert', 'autopilot', 'korrektur', 'bedingung']);
  const bedT = e => String(e.titel || 'Bedingung').replace(/^Bedingung (geklärt|gescheitert)( \(Probe\))?:?\s*/, '') || String(e.key || 'Bedingung');
  function entscheidungen() {
    verbinden(); const l = [], offen = new Map();
    const neu = (key, e) => { const f = e.fall != null ? fallVon(e.fall) : null, r = { key, fall: fallNr(e.fall), titel: f ? f.n : 'Die ganze Woche', wahl: null, bei: {}, alt: [], grund: '', wer: e.wer || 'du', pers: [], pruef: null, bed: [], gescheitert: 0, anfragen: [], antworten: [], stufen: [], zurueck: null, gesperrt: null, aktionen: [], g: null, weg: false, gilt: true, versuch: 1, absagen: 0, zusagen: 0, lehre: [] }; offen.set(key, r); l.push(r); return r; };
    for (const e of PROT.l) {
      if (!FAM.has(e.art)) continue; const key = e.fall == null ? '*' : e.fall, b = BEI.get(e.nr) || {};
      if (e.fall == null && (e.art === 'autopilot' || e.art === 'korrektur')) continue;        // Zustand des Autopiloten: steht in seinem eigenen Protokoll
      if (e.art === 'vorschlag' && !istWahl(e)) continue;
      if (istWahl(e)) { const alt = offen.get(key), r = alt && !alt.wahl && !alt.gesperrt && !alt.zurueck ? alt : neu(key, e); r.wahl = e; r.bei = b; r.alt = e.alt || []; r.grund = e.grund || ''; r.wer = e.wer || 'du'; r.pers = b.p || e.personen || []; r.g = b.g || null; continue; }
      if (e.art === 'blockiert') { const alt = offen.get(key), r = neu(key, e); r.gesperrt = e; if (alt) offen.set(key, alt); else offen.delete(key); continue; }
      let r = (b.g && l.find(x => x.g === b.g)) || offen.get(key);
      if (!r) { if (e.fall == null) continue; r = neu(key, e); }                               // z. B. ein Schritt des Autopiloten zu einem Fall, zu dem noch nichts gewählt ist
      if (e.art === 'pruefung') r.pruef = e; else if (e.art === 'bedingung') r.bed.push(e); else if (e.art === 'anfrage') r.anfragen.push(e); else if (istAntwort(e)) r.antworten.push(e); else if (istAus(e)) r.stufen.push(e);
      else if (e.art === 'zurueck') { r.zurueck = e; offen.delete(key); } else r.aktionen.push(e);
    }
    const zaehl = {};
    l.forEach(r => {
      if (r.fall != null && r.wahl) { zaehl[r.fall] = (zaehl[r.fall] || 0) + 1; r.versuch = zaehl[r.fall]; }
      r.weg = !!(r.g && !AN.genommen.includes(r.g) && !r.zurueck); r.gilt = !r.zurueck && !r.weg && !r.gesperrt;
      r.absagen = r.antworten.filter(istAb).length; r.zusagen = r.antworten.filter(istZu).length;
      r.gescheitert = r.bed.filter(e => e.ok === false).length;                                   // jede gescheiterte Bedingung ist ein Vorfall, auch wenn sie später geklärt wird
      { const letzt = new Map(); r.bed.forEach(e => letzt.set(e.key || e.titel, e)); r.bedOffen = [...letzt.values()].filter(e => e.ok === false); }
      const le = [];
      r.antworten.forEach(a => { const p = pers(a), wer = p.length ? p.map(name).join(', ') : (BEI.get(a.nr) || {}).rolle || 'Das Büro'; le.push(istAb(a) ? (p.length ? `${wer} hat abgesagt. Alle Fälle sind sofort ohne ${wer} neu gerechnet. Bei der Erfahrung zählt das als Absage dieser Woche: 3 Punkte Abzug.` : `${wer} hat abgesagt: Der Vorschlag ist verfallen.`) : (p.length ? `${wer} hat zugesagt. Die Zusage steht bei der Erfahrung.` : `${wer} hat zugesagt.`)); });
      r.bed.filter(e => e.ok === false).forEach(e => le.push(`Bedingung gescheitert: ${pkt(bedT(e))}${e.grund ? ' Grund: ' + pkt(e.grund) : ''} Das zählt als Vorfall für diesen Vorschlag.`));
      if (r.zurueck || r.weg) le.push('Zurückgenommen: Es gilt wieder der Stand davor. Die Antworten dieses Versuchs zählen nicht mehr. Der Eintrag bleibt.');
      if (r.gesperrt) le.push('Der Vorschlag war veraltet und wurde nicht ausgeführt. Vor jedem Ja rechnet der Zwilling neu: Es ist nichts hinausgegangen.');
      const ende = r.stufen.find(s => (BEI.get(s.nr) || {}).stufe === 4) || (r.stufen.length >= 5 ? r.stufen[4] : null); if (ende) le.push('Vorhersage gegen Ergebnis: ' + String(ende.titel).replace(/^[^:]*:\s*/, ''));
      r.lehre = le;
    });
    return l.reverse();
  }
  /* Vorfälle eines Weges in dieser Probe: gleicher Fall, gleiche Personen */
  function weg(id, k) {
    const e = empfehlung(id); if (!e || !e.liste[k]) return null; const w = e.liste[k], sch = p => p.slice().sort((a, b) => a - b).join(','), key = sch(w.pers), z = { gewaehlt: 0, absage: 0, zusage: 0, zurueck: 0, ausgefuehrt: 0, gescheitert: 0, gruende: [] };
    entscheidungen().forEach(r => { if (r.fall !== id || !r.wahl || sch(r.pers) !== key) return; z.gewaehlt++; z.absage += r.absagen; z.zusage += r.zusagen; if (r.zurueck || r.weg) z.zurueck++; if (r.stufen.length) z.ausgefuehrt++; z.gescheitert += r.gescheitert; r.bed.filter(e => e.ok === false).forEach(e => z.gruende.push(bedT(e) + (e.grund ? ': ' + e.grund : ''))); });
    return Object.assign({ faellt: '', probe: z }, w);
  }
  /* wie oft ist für einen Fall in dieser Probe schon abgesagt worden (nur was noch gilt) */
  const absagenJeFall = () => { const z = {}; entscheidungen().forEach(r => { if (r.fall != null && r.gilt && r.absagen) z[r.fall] = (z[r.fall] || 0) + r.absagen; }); return z; };

  /* ----- Vorhersage von damals gegen das Ergebnis ----- */
  function vorhersage() {
    const V = Z.vor || { prognose: [], ist: [] }, p = V.prognose.find(q => q[1] === 2) || V.prognose[0], plan = RE.sh.wo.stunden, lw = RE.m.kommt.k.lw.filter(q => q[1] != null && q[2] != null);
    return { diese: p ? { woche: p[0], am: p[3], vorhergesagt: p[2], heute: plan, fehler: Math.round(Math.abs(plan - p[2]) * 10) / 10, mehr: plan >= p[2], laeuft: true } : null,
      letzte: lw.map(q => ({ bahnhof: q[0], vorhergesagt: q[1], eingetroffen: q[2], fehler: Math.round(Math.abs(q[2] - q[1]) * 10) / 10, mehr: q[2] >= q[1] })), wochen: V.ist, gemessen: RE.m.gelernt.l.wo, seit: RE.m.kommt.k.seit, korrekturen: V.korrekturen || 0 };
  }

  /* ----- Fenster: Erfahrung mit einer Person, mit dem Grund jeder Zeile ----- */
  const ART = { absage: ['abgesagt', 'rot'], zusage: ['zugesagt', 'mint'], antwort: ['zugesagt', 'mint'], gewaehlt: ['gewählt', 'lila'], vorschlag: ['gewählt', 'lila'] };
  function warum(i) {
    i = +i; const e0 = erf(i, null, false), r = P[i] || LEER, giltNr = new Set(antworten().map(x => x.nr));
    const pr = PROT.l.filter(x => (istAntwort(x) && pers(x).includes(i)) || (istWahl(x) && ((BEI.get(x.nr) || {}).p || x.personen || []).includes(i)));
    if (!e0 && !pr.length) return `<p>Zu ${name(i)} gibt es in der Kopie keine Antwort auf eine Schicht und in dieser Probe kein Ereignis.</p><p class="kleinp">Deshalb wird nichts angenommen: kein Abzug, keine Gewohnheit.</p>` + probeKn(i);
    const e = e0 || { n: 0, zu: 0, ab: 0, un: 0, quote: null, letzte: null, gruende: [], hinweise: [], abzug: 0, gut: 'Keine Antworten aus früheren Wochen bekannt.', probeAb: 0 }, draht = verdrahtet();
    const folge = e.gruende.some(q => q.art === 'probe') ? `In dieser Woche schlägt der Zwilling ${name(i)} in keinem Vorschlag mehr vor: Alle Fälle sind neu gerechnet.` : draht ? `Bei gleichen Stunden wird ein Vorschlag ohne Abzug vor einem Vorschlag mit ${name(i)} empfohlen.` : `Der Abzug steht bei jedem Vorschlag mit ${name(i)}.`;
    return `<div class="kz4">${kz(e.n, 'Antworten', C.blau)}${kz(e.zu, 'zugesagt' + (e.quote != null ? ' · ' + Math.round(e.quote * 100) + ' %' : ''), C.mint)}${kz(e.ab, 'abgelehnt' + (e.probeAb ? ' · davon ' + e.probeAb + ' in dieser Probe' : '') + (e.un ? ' · ' + e.un + ' unsicher' : ''), e.ab ? C.rot : C.soft)}${kz(r.med == null ? 'nicht gelesen' : dauer(r.med), 'Antwortzeit in der Mitte', C.gelb)}</div>`
      + `<p class="kleinp">Letzte Antwort: ${e.letzte || 'nicht gelesen'}. ${r.mv ? `Antwortzeit gemessen bei ${r.mv} ${r.mv === 1 ? 'Antwort' : 'Antworten'} nach dem Versand des Plans.` : 'Antwortzeit: Keine Antwort kam nach einem Versand, deshalb nicht gelesen.'}</p>`
      + `<h3 class="grp">Was daraus für die Empfehlung folgt</h3>` + (e.gruende.length ? e.gruende.map(q => `<div class="ged-g" style="--t:${q.art === 'probe' ? C.lila : C.rot}"><b>${q.punkte}</b><span>${pkt(q.text)}<small>${q.art === 'probe' ? 'aus dieser Probe' : q.art === 'woche' ? 'echte Antwort dieser Woche' : 'Regel der App, letzte 8 Wochen'}</small></span></div>`).join('') + `<p><b>${e.abzug} ${e.abzug === 1 ? 'Punkt' : 'Punkte'} Abzug.</b> ${folge}</p>` : `<p>Kein Abzug. ${e.gut}</p>`) + e.hinweise.map(t => `<p class="kleinp">${pkt(t)}</p>`).join('')
      + echt('person', i) + `<h3 class="grp">In dieser Probe</h3>` + (pr.length ? pr.slice().reverse().map(x => { const a = ART[x.art] || [x.art, 'soft'], raus = istAntwort(x) && !giltNr.has(x.nr), f = x.fall != null ? fallVon(x.fall) : null; return `<div class="log" style="--t:${C[a[1]]}"><time>${uhr(x)}</time><i class="pkt" style="color:${C[a[1]]}"></i><span${raus ? ' class="ged-weg"' : ''}><b>${a[0]}</b>${f ? ' · ' + f.n : ''}${istWahl(x) ? '<br><small>' + String(x.titel || '').replace(/^Gewählt:\s*/, '') + '</small>' : ''}${raus ? '<br><small>zurückgenommen, zählt nicht mehr</small>' : ''}</span></div>`; }).join('') : '<p class="kleinp">Noch kein Ereignis mit dieser Person.</p>') + (AN.ab[i] && !probe(i).ab.length ? `<p class="kleinp">Annahme${annahmeUm(i) ? ' um ' + annahmeUm(i) + ' Uhr' : ''}: springt in dieser Woche nicht ein.</p>` : '')
      + `<h3 class="grp">Frühere Fälle aus der Kopie</h3>` + (r.abs.length ? r.abs.map(q => `<div class="log" style="--t:${q[4] === 'a' ? C.rot : C.gelb}"><time>${(q[0] || '').slice(0, 5)}</time><i class="pkt" style="color:${q[4] === 'a' ? C.rot : C.gelb}"></i><span><b>${q[4] === 'a' ? 'abgelehnt' : 'unsicher'}</b> · Schicht am ${q[1] || 'nicht gelesen'}${q[3] ? ', Nacht' : ''}<br><small>${bsName(q[2])} · geantwortet am ${q[0] || 'nicht gelesen'}</small></span></div>`).join('') + (r.ab + r.un > r.abs.length ? `<p class="kleinp">Gezeigt sind die letzten ${r.abs.length} von ${r.ab + r.un}.</p>` : '') : `<p class="kleinp">${r.n ? 'Keine Absage und keine unsichere Antwort in der Kopie.' : 'Keine Antwort auf eine Schicht in der Kopie.'}</p>`)
      + (r.bs.some(q => q[2]) ? '<h3 class="grp">Je Baustelle</h3>' + r.bs.filter(q => q[2]).map(q => `<div class="balken" style="--p:${Math.round(q[2] / q[1] * 100)}%;--t:${C.rot}"><span>${bsName(q[0])}</span><i></i><span>${q[2]} von ${q[1]}</span></div>`).join('') : '')
      + `<p class="kleinp">${r.wb ? `${r.wb} ${r.wb === 1 ? 'Woche' : 'Wochen'} als ganze bestätigt. ` : ''}${r.oa ? `${r.oa} ${r.oa === 1 ? 'Wochenplan' : 'Wochenpläne'} ohne jede Antwort. ` : ''}${r.ue[0] ? `Unterkunft: ${r.ue[0]} ${r.ue[0] === 1 ? 'Entscheidung' : 'Entscheidungen'}${r.ue[1] ? ', ' + r.ue[1] + ' zurückgenommen' : ''}. ` : ''}${wortDa() ? 'Vom Grund einer Absage steht hier nur die Art, nie der Wortlaut.' : 'Nicht gelesen: der Grund einer Absage.'}</p>` + probeKn(i);
  }
  /* Was wäre, wenn die Person absagt: dieselbe geteilte Annahme wie in der Simulation (AN.setze) */
  const probeKn = i => { const an = !!AN.ab[i], fest = an && AN.fest('ab', i); return `<p class="hinw" style="margin-top:14px">${ico('info')}<span>Was wäre, wenn ${name(i)} absagt? Die Annahme gilt sofort überall: Alle Fälle werden ohne ${name(i)} neu gerechnet. Eine Zusage gibt es nur als Antwort auf eine Anfrage: Übernimm dafür in der Simulation einen Vorschlag. ${ENTW} Es geht keine Nachricht hinaus.</span></p>${fest ? '<p class="kleinp">Diese Absage gehört zu einem übernommenen Vorschlag. Nimm zuerst den Vorschlag zurück.</p>' : ''}<div class="paar" style="margin-top:10px">${an ? kn('gedWeg:' + i, 'Annahme lösen', 'undo', 'neben', fest ? 'disabled' : '') : kn('gedAb:' + i, 'Probe: sagt ab', 'close', 'neben')}${kn('zu', 'Schließen', 'check')}</div>`; };
  const fensterAuf = i => fenster('Erfahrung: ' + name(i), warum(i));
  function spielen(i, an) { i = +i; AN.setze('ab', i, an ? 1 : 0); if ($('fenster').open) fensterAuf(i); }

  /* ----- Gedächtnis auf Dauer (Audit vom 23.12., Motor 8): jede Woche noch einmal, nur mit den Antworten der Wochen davor -----
     Daten: ZUSATZ.zeit.antw (kern/zeit/zeit-bauen.py) = je Person (Index) und Planwoche [Woche, Antworten, abgelehnt, unsicher, gemessen, spät].
     Für jede Woche wird die Gewohnheit der Person aus ihren höchstens 8 Wochen DAVOR gebildet und mit abzug8 bewertet (dieselbe Regel wie heute).
     Dann steht daneben, wie in dieser Woche wirklich geantwortet wurde. „Schlecht“ heißt: abgelehnt oder unsicher.
     ohne Gedächtnis = alle Antworten der Woche · mit Gedächtnis = nur Personen ohne Abzug. Die laufende Woche wird gezeigt, aber nicht mitgezählt. */
  let DAUER = null;
  function aufDauer() {
    if (DAUER) return DAUER; const ZT = typeof ZUSATZ !== 'undefined' && ZUSATZ && ZUSATZ.zeit, A = ZT && ZT.antw; if (!A) return null;
    const W = A.wochen, mh = ZT.montagHeute, leer = () => ({ n: 0, s: 0, p: 0 }), grp = () => ({ mit: leer(), ohne: leer(), neu: leer(), p1: leer(), p2: leer() });
    const wo = W.map((w, k) => ({ w, k, lauf: w >= mh, zaehlt: false, ...grp() })), sum = grp(), jetzt = {};
    /* Wissen von damals: Eine Antwort zählt erst ab dem Montag nach ihrer Entscheidung. Späte Antworten (A.spaet) werden für die Wochen davor herausgerechnet. */
    const SP = A.spaet || {}, damals = (l, x, sp) => { const mV = W[l[x][0]]; return l.slice(0, x).map(q => { const ab = sp.filter(s => s[0] === q[0] && (s[1] == null || s[1] > mV)); if (!ab.length) return q; const r = q.slice(); ab.forEach(s => { for (let j = 1; j <= 5; j++) r[j] -= s[j + 1]; }); return r; }).filter(q => q[1] > 0).slice(-8); };
    for (const [i, l] of Object.entries(A.p)) {
      const sp = SP[i] || [];
      l.forEach((e, x) => { const vor = damals(l, x, sp), g = [vor.length, 0, 0, 0, 0, 0]; vor.forEach(q => { for (let j = 1; j <= 5; j++) g[j] += q[j]; });
        const a = abzug8(g), k = a > 0 ? 'mit' : g[0] ? 'ohne' : 'neu', z = wo[e[0]], add = o => { o.n += e[1]; o.s += e[2] + e[3]; o.p++; };
        add(z[k]); if (a === 1) add(z.p1); else if (a > 1) add(z.p2); });
      const vor = l.filter(q => W[q[0]] < mh).slice(-8), g = [vor.length, 0, 0, 0, 0, 0]; vor.forEach(q => { for (let j = 1; j <= 5; j++) g[j] += q[j]; }); jetzt[i] = g;   // die Gewohnheit von heute: muss g8 des Gedächtnisses genau treffen
    }
    const erste = wo.findIndex(z => z.mit.n + z.ohne.n > 0);                                   // die erste Woche, in der überhaupt jemand eine Vorgeschichte hat
    wo.forEach(z => { z.zaehlt = erste >= 0 && z.k >= erste && !z.lauf; if (z.zaehlt) for (const k of ['mit', 'ohne', 'neu', 'p1', 'p2']) { sum[k].n += z[k].n; sum[k].s += z[k].s; sum[k].p += z[k].p; } });
    const q = o => o.n ? Math.round(o.s / o.n * 1000) / 10 : null, alle = { n: sum.mit.n + sum.ohne.n + sum.neu.n, s: sum.mit.s + sum.ohne.s + sum.neu.s }, frei = { n: sum.ohne.n + sum.neu.n, s: sum.ohne.s + sum.neu.s }, gez = wo.filter(z => z.zaehlt);
    return (DAUER = { wochen: wo, sum, alle, frei, faelle: alle.n, quoteOhne: q(alle), quoteMit: q(frei), quoteAbzug: q(sum.mit), quote1: q(sum.p1), quote2: q(sum.p2), erkannt: alle.s ? Math.round(sum.mit.s / alle.s * 1000) / 10 : null, anteilAbzug: alle.n ? Math.round(sum.mit.n / alle.n * 1000) / 10 : null,
      von: gez.length ? gez[0].w : null, bis: gez.length ? gez[gez.length - 1].w : null, n: gez.length, voll: gez.filter(z => z.k >= 8).length, jetzt, genug: sum.mit.n >= 100 && gez.length >= 13, noetig: 13, spaet: A.spaetN == null ? null : A.spaetN, datiert: !!A.spaet });
  }
  /* ----- die Tafel „Gelernt“ ----- */
  const NAV = ['Überblick', 'Entscheidungen', 'Antworten', 'Vorhersage', 'Auf Dauer'], band = art => { try { return anBand(art); } catch (x) { return ''; } };
  const wegT = w => `${wegN(w.k)} · ${w.pers.length ? w.pers.map(name).join(', ') : w.fz.length ? w.fz.map(FZN).join(', ') : w.n} · ${std(w.std)}`;
  const kennt = () => [...new Set([...Object.keys(P), ...Object.keys(AN.ab), ...antworten().flatMap(pers)].map(Number))];
  const satz = () => { const pe = antworten().length, an = Object.keys(AN.ab).filter(i => !probe(+i).ab.length).length; return (DA ? `${de(G.n)} echte Antworten gelesen, ${de(G.ab)} Absagen. ` : 'Die echten Antworten sind nicht gelesen. ') + (pe || an ? `In dieser Probe dazugelernt: ${pe === 1 ? 'eine Antwort' : pe + ' Antworten'}${an ? ', ' + (an === 1 ? 'eine Annahme' : an + ' Annahmen') + ' „springt nicht ein“' : ''}.` : 'In dieser Probe ist noch nichts dazugekommen.'); };
  function tafel(tabs) {
    const l0 = RE.m.gelernt.l, v = S.gv || 0, zurueck = kn('modus:0', 'Zurück zu Jetzt', 'live');
    if (!v && !S.gm) return tKurz(l0, tabs, zurueck);
    const kopfT = teil(chip('Gedächtnis', C.blau) + `<h2>Was die App gelernt hat</h2><p>${kurzSatz()}</p>` + tabs + gvNav(v) + `<p class="kleinp" style="margin-top:12px">${l0.x}</p><button class="mini vmehr an" data-do="gmehr" aria-expanded="true">Weniger zeigen${ico('close')}</button>`);
    if (v === 1) return kopfT + echt('tafel') + band('neu') + tEntsch(l0) + `<div class="tun"><div class="paar">${kn('sim2gv', 'Zur Simulation', 'sim', 'neben')}${zurueck}</div></div>`;
    if (v === 2) return kopfT + echt('gruende') + band('neu') + tAntw() + `<div class="tun">${zurueck}</div>`;
    if (v === 3) return kopfT + band('echt') + tVor() + `<div class="tun"><div class="paar">${kn('modus:3', 'Je Bahnhof', 'future', 'neben')}${zurueck}</div></div>`;
    if (v === 4) return kopfT + band('echt') + tDauer() + `<div class="tun"><div class="paar">${kn('gv:2', 'Wer gerade Abzug hat', 'memo', 'neben')}${zurueck}</div></div>`;
    return kopfT + band('neu') + teil(`<div class="kz4">${kz(l0.vo ?? '–', 'Vorschläge', C.blau)}${kz(l0.en ?? '–', 'entschieden', C.soft)}${kz(l0.au ?? '–', 'selbst ausgeführt', C.soft)}${kz(l0.ge[0] ?? '–', 'Störungen gelöst', C.mint)}</div>${[l0.vo, l0.en, l0.au].some(v => v == null) ? '<p class="kleinp">„–“: nicht gelesen oder für dein Profil nicht sichtbar.</p>' : ''}<p>${l0.et}</p>`, 'eng')
      + tWirkung()
      + teil('<h3>Lehren aus den echten Antworten</h3>' + lehren().map(t => `<div class="log oz" style="--t:${C.blau}"><i class="pkt" style="color:${C.blau}"></i><span>${t}</span></div>`).join(''), 'eng')
      + teil(`<h3>Was gelöst wurde${l0.ge[1] == null ? '' : `, im Mittel nach ${l0.ge[1]} Tagen`}</h3>` + (l0.ge[2].length ? '' : `<p class="kleinp">${typeof UNGELESEN !== 'undefined' && UNGELESEN.has('motor gelernt') ? 'Nicht gelesen.' : 'Bis jetzt noch keine gelöste Störung.'}</p>`) + l0.ge[2].map(([n, z]) => `<div class="balken" style="--p:${Math.round(z / l0.ge[2][0][1] * 100)}%;--t:${C.mint}"><span>${n}</span><i></i><span>${z}</span></div>`).join(''), 'eng')
      + teil('<h3>So lernt der Zwilling, Stufe für Stufe</h3>' + l0.st.map(q => `<div class="log" style="--t:${C.blau}"><time>${q[0]}</time><i class="pkt" style="color:${C.blau}"></i><span><b>${q[1]}</b><br><small>${q[2]}</small></span></div>`).join(''), 'eng fuell') + `<div class="tun"><div class="paar">${kn('sim2gv', 'Zur Simulation', 'sim', 'neben')}${zurueck}</div></div>`;
  }
  /* ---------- Erste Ansicht: was die App weiß und was das an ihren Vorschlägen ändert. Alles andere hinter „Mehr“ ---------- */
  const mitAbzugL = () => kennt().filter(i => (erfahrung(i) || {}).abzug > 0);
  /** die Antwort in einem Satz */
  const kurzSatz = () => { if (!DA) return 'Die echten Antworten sind nicht gelesen: Aus ihnen folgt hier noch nichts.'; if (!G.n) return 'Noch nichts: Es gibt noch keine echte Antwort auf eine Schicht.'; const a = mitAbzugL().length;
    return a ? `${a === 1 ? 'Eine Person hat' : a + ' Personen haben'} zuletzt oft abgesagt, spät geantwortet oder ${a === 1 ? 'war' : 'waren'} unsicher. Gibt es einen gleich guten Vorschlag mit jemand anderem, schlägt die App den vor.` : 'Die App weiß, wer oft absagt und wie schnell geantwortet wird. Im Moment bekommt deshalb niemand einen Abzug.'; };
  const gvNav = v => funktionen('Was die App gelernt hat', [['verl:0', 'Was ist passiert?', false, 'back']].concat(NAV.map((n, i) => ['gv:' + i, n, v === i, ['memo', 'check', 'chat', 'future', 'cal'][i]])));
  function tKurz(l0, tabs, zurueck) {
    const W = DA ? wirkung() : [], rech = W.some(q => q.rechnet), ge = W.filter(q => !q.rechnet && (q.neu || q.geaendert)), anders = W.filter(q => !q.rechnet && q.ohne != null && q.ohne >= 0 && q.mit >= 0 && q.ohne !== q.mit), D = (() => { try { return aufDauer(); } catch (e) { return null; } })(), pz = v => komma(v) + ' %';
    const z = (t, c = C.blau, k = '') => `<div class="vc2" style="--t:${c}"><i class="pkt"></i><span>${t}${k ? `<small>${k}</small>` : ''}</span></div>`;
    const weiss = !DA || !G.n ? '' : [
      z(`Von ${de(G.n)} Antworten auf Schichten waren ${de(G.ab)} eine Absage.`, C.rot, `Das sind ${pz(Math.round(G.ab / G.n * 1000) / 10)}. ${G.un} waren unsicher.`),
      z(`Die Hälfte der Antworten auf den Wochenplan kommt in den ersten ${pkt(dauer(G.med)).replace(/\.$/, '')}.`, C.blau, `${de(G.sp)} von ${de(G.mv)} kamen später als nach einem Tag.`),
      z(`Nach einer Absage blieb der Platz ${de(G.bliebOffen)} Mal leer.`, C.gelb, `${de(G.dannBesetzt)} Mal fand sich ein Ersatz.`)].join('');
    const aendert = !DA || !G.n ? '' : [
      ge.length ? z(`${ge.length === 1 ? 'Ein Vorschlag ist' : ge.length + ' Vorschläge sind'} dadurch jetzt anders.`, C.gelb, ge.map(q => fallVon(q.fall).n).slice(0, 3).join(', ')) : z(rech ? 'Die Vorschläge werden gerade neu gerechnet …' : 'Im Moment ändert sich dadurch kein Vorschlag.', C.soft, rech ? '' : 'In den besten Vorschlägen von heute steckt niemand, der einen Abzug hat.'),
      D && D.quoteAbzug != null && D.quoteOhne != null ? z(D.quoteAbzug > D.quoteOhne ? `Die Regel stimmt bisher: Wer einen Abzug hatte, sagte danach in ${pz(D.quoteAbzug)} der Fälle ab.` : 'Die Regel ist noch nicht belegt: Wer einen Abzug hatte, sagte danach nicht öfter ab.', D.quoteAbzug > D.quoteOhne ? C.mint : C.gelb, `Bei allen waren es ${pz(D.quoteOhne)}.${D.genug ? '' : ' Für ein festes Urteil sind es noch zu wenige Wochen.'}`) : ''].join('');
    return teil(chip('Gedächtnis', C.blau) + `<h2>Was die App gelernt hat</h2><p>${kurzSatz()}</p>` + tabs + gvNav(0)) + (weiss ? teil(`<h3>Das weiß sie</h3><div class="vlern">${weiss}</div>`, 'eng') : '') + (aendert ? teil(`<h3>Das ändert es</h3><div class="vlern">${aendert}</div>`, 'eng') : '')
      + `<div class="teil eng fuell vmehrT"><button class="mini vmehr" data-do="gmehr" aria-expanded="false">Alle Zahlen zeigen${ico('next')}</button></div><div class="tun">${zurueck}</div>`;
  }
  /* Was diese Probe und die echten Antworten an den Empfehlungen ändern: Weg des Ausgangsplans, Weg von jetzt, Grund */
  function tWirkung() {
    const W = wirkung(), rech = W.filter(q => q.rechnet).length, ge = W.filter(q => !q.rechnet && (q.neu || q.geaendert)), hin = W.filter(q => !q.rechnet && !q.neu && !q.geaendert && q.tipp !== q.mit), abF = absagenJeFall(), draht = verdrahtet();
    const mitAbzug = kennt().filter(i => (erfahrung(i) || {}).abzug > 0).length, pe = antworten().length + Object.keys(AN.ab).filter(i => !probe(+i).ab.length).length;
    const zeile = q => { const f = fallVon(q.fall), j = q.mit >= 0 ? q.liste[q.mit] : null, pp = [...new Set(q.gruende.filter(x => x.i >= 0).map(x => x.i))].slice(0, 2), n = abF[q.fall] || 0;
      return `<div class="wahl ged-e"><div class="split"><b>${f.n}</b>${chip(!j ? 'kein Vorschlag mehr' : q.neu ? 'neu gerechnet' : 'Erfahrung entscheidet', !j ? C.rot : q.neu ? C.gelb : C.lila)}</div>`
        + (q.neu ? zl('Vorher', q.vorher ? wegT(q.vorher) : '') : zl('Ohne Erfahrung', wegT(q.liste[q.ohne])))
        + zl('Jetzt', j ? `<b style="color:${C.mint}">${wegT(j)}</b>` : `<b style="color:${C.rot}">${pkt(q.sackgasse || 'Es gibt keinen Vorschlag mehr')}</b>`)
        + zl('Grund', (q.neu ? q.gruende.map(x => pkt(x.text)) : [pkt(q.grund)]).join('<br>'))
        + (n >= 2 ? zl('Abgesagt', werAb(q.fall).join('<br>')) + `<p class="kleinp" style="color:${C.rot}">Für diesen Fall ist in dieser Probe schon ${n}-mal abgesagt worden.</p>` : '')
        + (q.vorlaeufig && j ? '<p class="kleinp">Die Wirkung auf die ganze Woche wird noch gerechnet. Bis dahin steht hier der erste Vorschlag des Rechners.</p>' : '')
        + `<div class="ap-kz">${mk('gedFall:' + q.fall, 'Fall ansehen', 'sim')}${pp.map(i => mk('ged:' + i, 'Erfahrung: ' + name(i), 'memo')).join('')}</div></div>`; };
    const E = entscheidungen(), werAb = id => E.filter(r => r.fall === id && r.gilt).flatMap(r => r.antworten.filter(istAb)).sort((a, b) => a.nr - b.nr).map(a => { const p = pers(a); return `${uhr(a)} Uhr · ${p.length ? p.map(name).join(', ') : (BEI.get(a.nr) || {}).rolle || 'Das Büro'}`; });
    const jetztT = id => { const q = W.find(x => x.fall === id), N = nehmen(), g = N ? N.von(id) : null; if (g && !g.verfallen) return `${g.kurz} ist übernommen: ${g.wort()}`; if (!q || q.rechnet) return 'wird neu gerechnet …'; return q.mit >= 0 ? 'Empfohlen: ' + wegT(q.liste[q.mit]) : `<b style="color:${C.rot}">${pkt(q.sackgasse || 'Es gibt keinen Vorschlag mehr')}</b>`; };
    const mehr = Object.keys(abF).filter(id => abF[id] >= 2 && !ge.some(q => q.fall === id)).map(id => `<div class="wahl ged-e ged-mehr"><div class="split"><b>${fallVon(id).n}</b>${chip(abF[id] + '-mal abgesagt', C.rot)}</div>${zl('Abgesagt', werAb(id).join('<br>'))}${zl('Jetzt', jetztT(id))}<p class="kleinp" style="color:${C.rot}">Für diesen Fall ist in dieser Probe schon ${abF[id]}-mal abgesagt worden. Die Versuche stehen bei den Entscheidungen.</p><div class="ap-kz">${mk('gedFall:' + id, 'Fall ansehen', 'sim')}${mk('gv:1', 'Entscheidungen', 'memo')}</div></div>`).join('');
    const geS = ge.slice().sort((a, b) => (abF[b.fall] || 0) - (abF[a.fall] || 0));   // was am öftesten abgesagt wurde, steht oben
    /* gescheiterte Bedingungen dieser Probe: Jede ist ein Vorfall für ihren Weg, mit ihrem Grund. Sie bleibt stehen, auch wenn der Weg zurückgenommen wird. */
    const geschT = E.filter(r => r.gescheitert > 0).map(r => `<div class="wahl ged-e ged-gesch" data-n="${r.gescheitert}"><div class="split"><b>${r.titel}</b>${chip(r.gescheitert === 1 ? 'Bedingung gescheitert' : r.gescheitert + ' Bedingungen gescheitert', C.rot)}</div>${zl('Vorschlag', r.wahl ? String(r.wahl.titel || '').replace(/^Gewählt:\s*/, '') : '')}${zl('Grund', r.bed.filter(e => e.ok === false).map(e => pkt(bedT(e)) + (e.grund ? ' ' + pkt(e.grund) : '')).join('<br>'))}<p class="kleinp" style="color:${C.rot}">Das zählt als Vorfall für diesen Vorschlag${r.zurueck || r.weg ? ', auch nach dem Zurücknehmen' : ''}.</p><div class="ap-kz">${r.fall != null ? mk('gedFall:' + r.fall, 'Fall ansehen', 'sim') : ''}${mk('gv:1', 'Entscheidungen', 'memo')}</div></div>`).join('');
    return teil(`<h3>Was die Erfahrung jetzt ändert</h3><p>Wer in dieser Probe absagt, wird in dieser Woche nicht mehr vorgeschlagen: Alle Fälle werden sofort neu gerechnet. ${draht ? 'Bei gleichen Stunden entscheidet die Erfahrung aus den echten Antworten.' : 'Die Erfahrung aus den echten Antworten steht bei jedem Vorschlag.'}</p><div class="kz4">${kz(de(G.personen), 'Personen mit echten Antworten', C.blau)}${kz(mitAbzug, 'haben gerade Abzug', mitAbzug ? C.rot : C.soft)}${kz(pe, 'in dieser Probe gelernt', pe ? C.lila : C.soft)}${kz(rech && !ge.length ? '…' : ge.length, rech ? 'Empfehlungen geändert · es wird noch gerechnet' : ge.length === 1 ? 'Empfehlung geändert' : 'Empfehlungen geändert', ge.length ? C.gelb : C.soft)}</div>`
      + (rech ? `<div class="warte" role="status" style="margin-top:10px"><i></i><span>${rech === 1 ? 'Ein Fall wird' : rech + ' Fälle werden'} neu gerechnet …<small>Der Rechenkern der App rechnet mit den Annahmen dieser Probe.</small></span></div>` : '')
      + mehr + geschT + geS.map(zeile).join('')
      + (!ge.length && !rech ? `<p class="kleinp">${AN.zahl() ? 'Mit den Annahmen dieser Probe bleibt jede Empfehlung, wie sie war.' : 'Im Moment ändert die Erfahrung keine Empfehlung: In dieser Probe hat noch niemand abgesagt, und in den gerechneten Vorschlägen hat keine Person Abzug.'} So probierst du es: in der Simulation einen Vorschlag übernehmen und die Anfrage mit „Absage (Probe)“ beantworten.</p>` : '')
      + (hin.length ? '<h3 class="grp">Hinweis der Erfahrung</h3>' + hin.map(q => `<div class="wahl ged-e"><div class="split"><b>${fallVon(q.fall).n}</b>${chip('Hinweis', C.lila)}</div>${zl('Empfohlen', wegT(q.liste[q.mit]))}${zl('Ohne Abzug', wegT(q.liste[q.tipp]))}${zl('Grund', pkt(q.grund))}<div class="ap-kz">${mk('gedFall:' + q.fall, 'Fall ansehen', 'sim')}</div></div>`).join('') : ''), 'eng ged-w');
  }
  const lehren = () => !DA ? ['Die echten Antworten sind nicht gelesen: Aus ihnen folgt hier keine Lehre.'] : !G.n ? ['Es gibt noch keine echte Antwort auf eine Schicht.'] : [
    `${de(G.ab)} von ${de(G.n)} Antworten waren Absagen (${komma(G.ab / G.n * 100)} %), ${G.un} waren unsicher.`,
    `Nach dem Versand des Plans kommt die Antwort in der Mitte nach ${pkt(dauer(G.med))} ${de(G.sp)} von ${de(G.mv)} gemessenen Antworten kamen später als 24 Std.`,
    `${G.bliebOffen} abgelehnte Plätze blieben ohne Zusage, ${G.dannBesetzt} wurden danach besetzt.`,
    `${G.mehrfachZahl} ${G.mehrfachZahl === 1 ? 'Platz wurde' : 'Plätze wurden'} von mehr als einer Person abgelehnt.`,
    `${de(G.versand.ohneAntwort)}-mal ging ein Wochenplan hinaus und es kam keine Antwort.`,
    !G.tag[0] || !G.nacht[0] ? 'Tag und Nacht lassen sich nicht vergleichen: Zu einer der beiden gibt es keine Antwort.' : G.tag[1] / G.tag[0] >= G.nacht[1] / G.nacht[0] ? `Tagschichten werden öfter abgelehnt als Nachtschichten: ${G.tag[1]} von ${de(G.tag[0])} gegen ${G.nacht[1]} von ${de(G.nacht[0])}.` : `Nachtschichten werden öfter abgelehnt als Tagschichten: ${G.nacht[1]} von ${de(G.nacht[0])} gegen ${G.tag[1]} von ${de(G.tag[0])}.`];
  /* Stunden einer Übernahme: gelesen aus NEHMEN.minuten(g), mit den gemeinsamen Wörtern. Welche Schlüssel NEHMEN liefert, entscheidet NEHMEN. */
  const MINW = [['gesichert', ['gesichert', 'sicher'], 1], ['zugesagt, noch nicht machbar', ['zugesagt', 'nichtMachbar', 'bedingt', 'zugesagtOffen', 'wartetMachbar'], 0], ['angefragt', ['angefragt', 'offen'], 1], ['geleistet', ['geleistet'], 0], ['verfallen', ['verfallen', 'weg'], 0]];
  const minT = m => MINW.map(([wort, ks, immer]) => { const k = ks.find(x => typeof m[x] === 'number'); return k == null || (!immer && !m[k]) ? '' : wort + ' ' + stdM(m[k]); }).filter(Boolean).join(' · ');
  /* Zustand einer Übernahme: das Wort sagt NEHMEN (kurzwort). Grün ist sie erst, wenn keine Stunde mehr offen ist. */
  const standG = g => { const N = nehmen(), w = typeof g.kurzwort === 'function' ? g.kurzwort() : g.verfallen ? 'verfallen' : 'übernommen', m = N && AN.genommen.includes(g) ? N.minuten(g) : null, ges = m ? (m.gesichert != null ? m.gesichert : m.sicher) || 0 : 0;
    if (g.verfallen || /verfallen|gescheitert/.test(w)) return [w, C.rot]; if (/^angefragt/.test(w)) return ['wartet auf Antwort', C.gelb];
    return [w, m && ges > 0 && ges >= m.alle - (m.weg || 0) && !/noch nicht|zum Teil|offen|fehlt/.test(w) ? C.mint : C.gelb]; };
  const CHIPE = r => r.gesperrt ? ['gesperrt', C.rot] : r.zurueck || r.weg ? ['zurückgenommen', C.gelb] : r.g && r.g.verfallen ? ['verfallen', C.rot] : r.bedOffen && r.bedOffen.length ? ['Bedingung gescheitert', C.rot] : r.g ? standG(r.g) : r.wahl ? (r.absagen ? ['abgesagt', C.rot] : r.stufen.length ? ['ausgeführt', C.mint] : r.zusagen ? ['zugesagt', C.gelb] : ['gewählt', C.lila]) : ['Autopilot', C.lila];
  function tEntsch(l0) {
    const l = entscheidungen(), ZE = Z.ent || {}, U = ZE.unterkunft, RG = (Z.auto || {}).regler, A = (Z.auto || {}).auftraege, TN = { zwilling_entscheidungen: 'Entscheidungen des Zwillings', ln_entscheidungen: 'Entscheidungen zu Leistungsnachweisen', statistik_entscheidungen: 'Entscheidungen der Statistik', autopilot_planung_spur: 'Spur des Planungs-Autopiloten' }, nl = t => `<div class="wahl ged-e"><div class="split"><b>${t}</b><strong>nicht gelesen</strong></div></div>`, st0 = n => n == null ? 'ohne eigene Stufe' : 'Stufe ' + n, N = nehmen(), pu = e => uhr(e) + ' Uhr' + (e.daten && e.daten.uhr ? ' (Probe-Uhr ' + e.daten.uhr + ')' : ''), gross = t => t ? t[0].toUpperCase() + t.slice(1) : '';
    const karte = r => { const s = CHIPE(r), w = r.wahl, b = r.bei || {}, lebt = !!(r.g && AN.genommen.includes(r.g)), m = lebt && N ? N.minuten(r.g) : null;
      return `<div class="wahl ged-e"><div class="split"><b>${r.titel}</b>${chip(s[0], s[1])}</div>`
        + (r.versuch > 1 ? `<p class="kleinp" style="color:${C.gelb}">${r.versuch}. Versuch für diesen Fall in dieser Probe.</p>` : '')
        + zl('Gewählt', w ? `<b>${String(w.titel || '').replace(/^Gewählt:\s*/, '') || (b.weg != null ? wegN(b.weg) : 'Vorschlag')}</b><br>um ${pu(w)}, ${w.wer === 'autopilot' ? 'vom Autopilot' : 'von dir'}` : '')
        + zl('Grund', w ? pkt(r.grund || 'kein Grund eingetragen') : '') + zl('Andere Vorschläge', w ? (r.alt.length ? r.alt.join(' · ') : 'keine') : '')
        + zl('Geprüft', [r.pruef ? String(r.pruef.titel).replace(/^Vor dem Ja geprüft:\s*/, '') : '', ...r.bed.map(e => `<span class="ged-bed" data-ok="${e.ok === false ? 0 : 1}">${uhr(e)} Uhr · Bedingung <b style="color:${e.ok === false ? C.rot : C.mint}">${e.ok === false ? 'gescheitert' : 'erfüllt'}</b>: ${bedT(e)}${e.grund ? '<br><small>' + pkt(e.grund) + '</small>' : ''}</span>`)].filter(Boolean).join('<br>'))
        + zl('Angefragt', r.anfragen.map(a => String(a.titel).replace(/^Anfrage an\s*/, '')).join('<br>'))
        + zl('Antwort', r.antworten.map(a => { const p = pers(a), wer = p.length ? p.map(name).join(', ') : (BEI.get(a.nr) || {}).rolle || 'Das Büro'; return `${uhr(a)} Uhr · ${wer} hat <b style="color:${istAb(a) ? C.rot : C.mint}">${istAb(a) ? 'abgesagt' : 'zugesagt'}</b>`; }).join('<br>') || (w && !r.zurueck && !r.weg ? 'noch keine Antwort' : ''))
        + zl('Vorhersage', w && b.std != null ? `${std(b.std)} gerettet: So stand es im Vorschlag` : '')
        + zl('Eingetroffen', !w ? '' : r.zurueck || r.weg ? 'zurückgenommen: Es gilt wieder der Stand davor' : m ? minT(m) : '')
        + zl('Ergebnis', [lebt && !r.stufen.length ? gross(r.g.wort()) : '', ...r.stufen.map(a => `${uhr(a)} Uhr · ${String(a.titel).replace(' (Probe)', '')}`), r.gesperrt ? `${uhr(r.gesperrt)} Uhr · ${r.gesperrt.titel}${r.gesperrt.grund ? '<br><small>' + r.gesperrt.grund + '</small>' : ''}` : '', r.zurueck ? `${uhr(r.zurueck)} Uhr · ${r.zurueck.titel}` : r.weg ? 'Mit einer früheren Übernahme zurückgenommen' : ''].filter(Boolean).join('<br>'))
        + zl('Autopilot', r.aktionen.map(a => `${pu(a)} · ${a.titel}${a.grund ? '<br><small>' + a.grund + '</small>' : ''}`).join('<br>'))
        + zl('Lehre', r.lehre.join('<br>'))
        + `<div class="ap-kz">${r.fall != null ? mk('gedFall:' + r.fall, 'Fall ansehen', 'sim') : ''}${lebt ? mk('nehmenZeig:' + AN.genommen.indexOf(r.g), 'Stand ansehen', 'next') : ''}${r.pers.slice(0, 2).map(i => mk('ged:' + i, 'Erfahrung: ' + name(i), 'memo')).join('')}</div></div>`; };
    return teil('<h3>In dieser Probe</h3>' + (l.length ? l.map(karte).join('') : `<p>Noch nichts entschieden. Übernimm in der Simulation einen Vorschlag: Hier steht dann, was gewählt wurde, warum, welche Wege es sonst gab, was geprüft und angefragt wurde, was geantwortet wurde, was herauskam und was daraus gelernt ist.</p>`) + `<p class="kleinp">${PROT.l.length} ${PROT.l.length === 1 ? 'Eintrag' : 'Einträge'} im Protokoll dieser Probe. ${ENTW}</p><div style="margin-top:8px">${kn('protokoll', 'Ganzes Protokoll der Probe', 'memo', 'neben')}</div>`, 'eng ged-ent')
      + teil('<h3>Echte Entscheidungen</h3>'
        + (!U ? nl('Unterkunft: Bedarf bestätigt') : `<div class="wahl ged-e"><div class="split"><b>Unterkunft: Bedarf bestätigt</b><strong>${U.n}</strong></div><p>${U.von ? U.von + ' bis ' + U.bis + '. ' : ''}<span style="color:${C.gelb}">${U.zurueck} wieder zurückgenommen.</span></p>${U.bs.slice(0, 4).map(q => `<div class="balken hoch" style="--p:${Math.round(q[1] / U.bs[0][1] * 100)}%;--t:${C.blau}"><span>${bsName(q[0])}${q[2] ? `<small class="ged-k">${q[2]} zurückgenommen</small>` : ''}</span><i></i><span>${q[1]}</span></div>`).join('')}<p class="kleinp">Vorhersage zu diesen Entscheidungen: ${U.prognose ? U.prognose + ' gespeichert' : 'keine gespeichert'}. Der Grund einer Rücknahme wird nicht gelesen.</p></div>`)
        + (!RG ? nl('Stufen des Zwillings geändert') : `<div class="wahl ged-e"><div class="split"><b>Stufen des Zwillings geändert</b><strong>${RG.n}</strong></div>${RG.n ? `<p>Zuletzt am ${RG.tag}${RG.wechsel.length ? ': ' + RG.wechsel.map(q => `${q[2]} von ${st0(q[0])} auf ${st0(q[1])}`).join(', ') : ''}.</p><p class="kleinp">${RG.voreinstellung === RG.n ? 'Alle' : RG.voreinstellung} über die Voreinstellung.</p>` : ''}</div>`)
        + (!A ? nl('Vorschläge des Zwillings') : `<div class="wahl ged-e"><div class="split"><b>Vorschläge des Zwillings</b><strong>${A.n}</strong></div><p>${A.entschieden} entschieden, ${A.ausgefuehrt} ausgeführt, ${A.rueck} zurückgenommen. Ein Ergebnis ist bei ${A.ergebnis} eingetragen.</p></div>`)
        + `<p>${l0.et}</p>${ZE.leer && ZE.leer.length ? `<p class="kleinp">Noch leer: ${ZE.leer.map(k => TN[k] || k).join(', ')}.</p>` : ''}${(ZE.voll || []).map(q => `<p class="kleinp">${TN[q[0]] || q[0]}: ${q[1]}.</p>`).join('')}`, 'eng fuell');
  }
  function tAntw() {
    if (!DA) return NGT('Antworten auf Schichten');
    const mx = Math.max(1, ...G.wochen.map(q => q[2])), auff = kennt().map(i => [i, erfahrung(i)]).filter(q => q[1] && q[1].abzug > 0).sort((a, b) => b[1].abzug - a[1].abzug || b[1].ab - a[1].ab);
    return teil(`<div class="kz4">${kz(de(G.n), 'Antworten auf Schichten', C.blau)}${kz(de(G.zu), 'zugesagt', C.mint)}${kz(G.ab, 'abgelehnt', C.rot)}${kz(G.un, 'unsicher', C.gelb)}</div><p>Von ${G.personen} Personen, ${G.von} bis ${G.bis}. ${de(G.app)} kamen aus der App, ${G.whatsapp} hat das Büro über WhatsApp eingetragen.</p>`
      + `<h3 style="margin-top:14px">Wie schnell kommt die Antwort?</h3><div class="gross" style="color:${C.gelb}">${dauer(G.med)}</div><p>in der Mitte, nach dem Versand des Plans. Gemessen bei ${de(G.mv)} Antworten, ${G.sp} davon später als 24 Std.</p><p class="kleinp">${de(G.n - G.mv)} Antworten kamen schon vor dem Versand oder ohne Versand: Dort ist die Antwortzeit nicht gelesen. ${de(G.versand.ohneAntwort)}${G.versand.ohneAntwort == null ? ': ob ein Wochenplan ohne Antwort blieb' : '-mal ging ein Wochenplan hinaus und es kam keine Antwort'}.</p>`, 'eng')
      + teil('<h3>Absagen je Woche</h3>' + G.wochen.filter(q => q[1] >= 20).map(q => `<div class="balken" style="--p:${Math.round(q[2] / mx * 100)}%;--t:${q[2] ? C.rot : C.soft}"><span>ab ${q[0].slice(0, 5)}.</span><i></i><span>${q[2]} von ${q[1]}</span></div>`).join('') + '<p class="kleinp">Wochen mit weniger als 20 Antworten sind nicht gezeigt.</p>', 'eng')
      + teil(`<h3>Wer gerade Abzug hat (${auff.length})</h3><p class="kleinp">Regel der App: letzte 8 Wochen vor dieser Woche. Dazu diese Woche und diese Probe. Tippe eine Person an: Du siehst jeden früheren Fall.</p>` + (auff.length ? auff.slice(0, 12).map(([i, e]) => `<button class="wahl" data-do="ged:${i}"><div class="split"><b>${name(i)}</b><strong style="color:${C.rot}">${e.abzug} ${e.abzug === 1 ? 'Punkt' : 'Punkte'}</strong></div><p>${e.satz}</p></button>`).join('') + (auff.length > 12 ? `<p class="kleinp">und ${auff.length - 12} weitere.</p>` : '') : '<p>Niemand.</p>'), 'eng')
      + teil('<h3>Plätze, die mehr als eine Person abgelehnt hat</h3>' + G.mehrfach.map(q => `<div class="wahl"><div class="split"><b>${q[0] ? 'Schicht am ' + q[0] : 'Tag nicht gelesen'}${q[2] ? ' · Nacht' : ''}</b><strong style="color:${C.rot}">${q[3]} Absagen</strong></div><p>${q[1] >= 0 ? bsName(q[1]) : 'Baustelle nicht gelesen'} · ${q[4] ? 'danach besetzt' : 'blieb ohne Zusage'}</p></div>`).join('') + `<p class="kleinp">${G.einmal} Plätze wurden einmal abgelehnt. Insgesamt wurden ${G.dannBesetzt} danach besetzt, ${G.bliebOffen} blieben ohne Zusage.</p>`, 'eng')
      + teil('<h3>Wo am häufigsten abgesagt wird</h3>' + G.bs.slice(0, 6).map(q => `<button class="balken" data-ort="bs.${q[0]}" style="--p:${Math.round(q[2] / G.bs[0][2] * 100)}%;--t:${C.rot}"><span>${bsName(q[0])}</span><i></i><span>${q[2]} von ${q[1]}</span></button>`).join('') + `<p class="kleinp">Nacht: ${G.nacht[1]} von ${de(G.nacht[0])} abgelehnt. Tag: ${G.tag[1]} von ${de(G.tag[0])}.</p><p class="kleinp">Nicht gelesen: ${wortDa() ? '' : 'der Grund einer Absage und '}Antworten am Telefon, die niemand eingetragen hat.</p>`, 'eng fuell');
  }
  function tVor() {
    const V = vorhersage(), d = V.diese, F0 = Z.fakten, BN = ['Beauftragt', 'Geplant', 'Bestätigt'];
    /* Was die App vorher geschrieben hat und was schon abgelaufen ist, bleibt hier stehen: aus dem Register (kommt.js), nicht aus der Zeile dieser Woche */
    const K = typeof KOMMT !== 'undefined' ? KOMMT : null, da = K && K.kern(), alt = da ? K.zfest().filter(e => e.j === 0 && !e.doppelt && e.angesagt != null && e.stand !== 'offen') : [], gz = da ? K.zgenau(K.zfrist(0)) : null, mo = da ? [...new Set(alt.map(e => e.von))].sort().reverse() : [], tg = s => s.slice(8, 10) + '.' + s.slice(5, 7) + '.' + s.slice(0, 4);
    const karte = (titel, ch, drei, text) => `<div class="wahl"><div class="split"><b>${titel}</b>${ch}</div><div class="ged-v">${drei.map(([n, v, c]) => `<div><small>${n}</small><b${c ? ` style="color:${c}"` : ''}>${v}</b></div>`).join('')}</div>${text ? `<p class="kleinp">${text}</p>` : ''}</div>`;
    return teil('<h3>Vorhersage von damals, Ergebnis von heute</h3><p class="kleinp">Die App hat sie vorher geschrieben. Danach wird sie nicht geändert, auch wenn ihre Woche vorbei ist.</p>'
      + (d ? karte('Diese Woche, ab ' + d.woche, chip('läuft noch', C.gelb), [['vorhergesagt am ' + d.am + ' Uhr', std(d.vorhergesagt)], ['im Plan, heute ' + UM + ' Uhr', std(d.heute)], ['Unterschied bis jetzt', std(d.fehler) + ' ' + (d.mehr ? 'mehr' : 'weniger'), C.gelb]], `Das Ergebnis steht erst am ${da ? tg(K.zfen(0).faellig) : 'Ende der Woche'} fest.${gz ? ` Genauigkeit für 1 Woche: ${gz.wort}.` : ''}`) : '<p>Für diese Woche ist keine Vorhersage gespeichert: nicht gelesen.</p>')
      + mo.slice(0, 3).map(m => alt.filter(e => e.von === m).map(e => karte(`Woche ab ${tg(m)} · ${BHF['g' + e.glied] ? BHF['g' + e.glied].n : 'Bahnhof ' + e.glied}`, chip('abgelaufen', C.blau), [['vorhergesagt am ' + tg(e.tag), std(e.angesagt)], ['eingetroffen', e.ist == null ? 'nicht gemessen' : std(e.ist)], ['Unterschied', e.abw == null ? 'nicht gemessen' : std(Math.abs(e.abw)) + ' ' + (e.abw < 0 ? 'weniger' : 'mehr'), e.abw == null ? '' : C.rot]])).join('')).join('')
      + (mo.length > 3 ? `<p class="kleinp">und ${mo.length - 3} ältere ${mo.length === 4 ? 'Woche' : 'Wochen'}.</p>` : '') + (da ? `<button class="mini" data-do="vreg:0">Alle Vorhersagen mit Datum ansehen${ico('next')}</button>` : ''), 'eng')
      + teil('<h3>Übung im Rückblick</h3><p class="kleinp">Heute nachgerechnet, nur mit den Wochen davor. Damals hat diese Zahl niemand gesehen: Sie misst keine Genauigkeit.</p>' + RE.m.kommt.k.lw.map(q => { const l = V.letzte.find(x => x.bahnhof === q[0]); return l ? karte('Letzte Woche · ' + BHF[q[0]].n, chip('Übung', C.soft), [['heute nachgerechnet', std(l.vorhergesagt)], ['eingetroffen', std(l.eingetroffen)], ['Unterschied', std(l.fehler) + ' ' + (l.mehr ? 'mehr' : 'weniger')]]) : `<div class="wahl"><div class="split"><strong>${BHF[q[0]].n}</strong><span>${q[2] == null ? 'nicht gelesen' : 'erste Messung'}</span></div>${q[2] == null ? '' : `<p>Eingetroffen: ${std(q[2])}. Davor war noch keine Woche gemessen.</p>`}</div>`; }).join('') + `<p class="kleinp">Gemessen seit ${V.seit}, ${V.gemessen} Wochen.</p>`, 'eng')
      + teil(`<h3>Eingetroffen je Woche</h3><table class="tab ged-t"><thead><tr><th>Woche ab</th>${BN.map(n => `<th>${n}</th>`).join('')}</tr></thead><tbody>${V.wochen.map(q => `<tr><td>${q[0].slice(0, 6)}</td>${q[1].slice(0, 3).map(x => `<td>${x == null ? '<span style="color:' + C.soft + '">nicht gelesen</span>' : komma(x)}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="kleinp">Stunden. Durchgeführt, Nachgewiesen, Freigegeben und Bilanz: für diese Wochen nicht gelesen. ${V.korrekturen} spätere Korrekturen an alten Wochen sind vermerkt.</p>`, 'eng')
      + (!F0 ? NGT('Warnungen und was aus ihnen wurde') : teil(`<h3>Warnungen und was aus ihnen wurde</h3><div class="kz4">${kz(F0.n, 'Meldungen' + (F0.seit ? ' seit dem ' + F0.seit.slice(0, 6) : ''), C.blau)}${kz(F0.zu, 'gelöst' + (F0.mitteTage == null ? '' : ', in der Mitte nach ' + komma(F0.mitteTage) + ' Tagen'), C.mint)}${kz((F0.ende.nicht_mehr_gemeldet || 0), 'ohne Folge verschwunden', C.soft)}${kz(F0.offenUeber7, 'länger als 7 Tage offen', C.rot)}</div><p>${F0.fristVorbei} offene Meldungen haben eine Frist, die schon vorbei ist.</p><p class="kleinp">Verpasste Risiken (etwas ist passiert, ohne dass vorher gewarnt wurde): nicht gelesen. Die App führt dazu keine Tabelle.</p>`, 'eng fuell'));
  }
  /* „Auf Dauer“: Hat der Abzug Absagen vorher erkannt ? Zahl der Fälle, Quote ohne und mit Gedächtnis, Zeitraum, und was das nicht zeigt. */
  function tDauer() {
    const D = aufDauer(); if (!D) return teil('<h3>Hilft das Gedächtnis auf Dauer?</h3><p class="ngl">nicht gelesen: Die Antworten je Woche fehlen in dieser Fassung.</p>', 'eng fuell');
    const pz = v => v == null ? 'nicht gelesen' : komma(v) + ' %', kwN = t => { const d = new Date(t + 'T12:00:00Z'), w = new Date(d); w.setUTCDate(d.getUTCDate() + 3 - ((d.getUTCDay() + 6) % 7)); const j = new Date(Date.UTC(w.getUTCFullYear(), 0, 4)); return 1 + Math.round(((w - j) / 864e5 - 3 + ((j.getUTCDay() + 6) % 7)) / 7); }, tg = t => t.slice(8, 10) + '.' + t.slice(5, 7) + '.' + t.slice(0, 4), A = Z.auto ? Z.auto.auftraege : null;
    const besser = D.quoteMit != null && D.quoteOhne != null && D.quoteMit < D.quoteOhne, warnt = D.quoteAbzug != null && D.quoteOhne != null && D.quoteAbzug > D.quoteOhne;
    const urteil = !D.faelle ? 'Noch keine Woche lässt sich nachspielen.' : (D.genug ? '' : `Für ein Urteil auf Dauer ist das noch zu wenig: ${D.n} Wochen und ${de(D.sum.mit.n)} Antworten von Personen mit Abzug. Nötig sind mindestens ${D.noetig} Wochen und 100 Antworten. Bis jetzt: `)
      + (warnt ? `Personen mit Abzug haben öfter abgesagt: <b class="hell">${pz(D.quoteAbzug)}</b> gegen ${pz(D.quoteOhne)} bei allen. ` : `Personen mit Abzug haben nicht öfter abgesagt: ${pz(D.quoteAbzug)} gegen ${pz(D.quoteOhne)} bei allen. `)
      + (besser ? `Bei Personen ohne Abzug waren es <b class="hell">${pz(D.quoteMit)}</b> statt ${pz(D.quoteOhne)} bei allen.` : `Bei Personen ohne Abzug waren es nicht weniger: ${pz(D.quoteMit)} gegen ${pz(D.quoteOhne)} bei allen.`);
    const zelle = o => o.n ? `${o.s} von ${o.n}` : '<span class="ngl">–</span>';
    return teil(`<h3 class="ged-dT">Hilft das Gedächtnis auf Dauer?</h3><p class="kleinp">Nachgespielt in der Reihenfolge der Zeit: Jede Woche wird noch einmal bewertet, nur mit den Antworten der Wochen davor, und nur mit denen, die an ihrem Montag schon in der App standen. Daneben steht, wie in dieser Woche wirklich geantwortet wurde.</p>`
      + `<div class="kz4 ged-dK">${kz(de(D.faelle), 'Antworten nachgespielt', C.blau)}${kz(pz(D.quoteOhne), 'abgelehnt oder unsicher · ohne Gedächtnis', C.soft)}${kz(pz(D.quoteMit), 'bei Personen ohne Abzug · mit Gedächtnis', besser ? C.mint : C.gelb)}${kz(pz(D.quoteAbzug), 'bei Personen mit Abzug', warnt ? C.rot : C.soft)}</div>`
      + `<p class="zurteil" id="gedUrteil">${urteil}</p>`
      + `<p class="kleinp">Zeitraum: ${D.von ? `KW ${kwN(D.von)} bis KW ${kwN(D.bis)} (${tg(D.von)} bis ${tg(new Date(new Date(D.bis + 'T12:00:00Z').getTime() + 6 * 864e5).toISOString().slice(0, 10))}), ${D.n} Wochen` : 'nicht gelesen'}. Die Regel schaut 8 Wochen zurück: In ${D.voll} dieser Wochen gab es schon 8 Wochen davor. ${D.erkannt != null ? `Von allen ${de(D.alle.s)} Absagen und unsicheren Antworten kamen ${de(D.sum.mit.s)} von Personen mit Abzug (${pz(D.erkannt)}). Sie gaben ${pz(D.anteilAbzug)} aller Antworten.` : ''}${D.datiert ? ` <span id="gedSpaet">${D.spaet ? de(D.spaet) + (D.spaet === 1 ? ' Antwort kam' : ' Antworten kamen') + ' erst nach ihrer Woche in die App: Sie zählen erst ab dem Montag danach.' : 'Keine Antwort kam erst nach ihrer Woche in die App.'} Die App bewahrt nur die letzte Antwort auf.</span>` : ' <span id="gedSpaet">Wann eine Antwort in die App kam, ist in dieser Fassung nicht gelesen.</span>'}</p>`, 'eng')
      + teil(`<h3>Woche für Woche</h3><p class="kleinp">Abgelehnt oder unsicher von allen Antworten der Gruppe. Der Abzug kommt immer aus den Wochen davor.</p><div class="breit"><table class="tab ged-t ged-dt"><thead><tr><th>Woche</th><th>mit Abzug</th><th>ohne Abzug</th><th>ohne Vor&shy;geschichte</th></tr></thead><tbody>${D.wochen.filter(z => z.zaehlt || z.lauf).map(z => `<tr data-w="${z.w}"${z.lauf ? ' class="ged-lauf"' : ''}><td>KW ${kwN(z.w)}${z.lauf ? '<br><small>läuft, zählt nicht</small>' : ''}</td><td${z.mit.s ? ` style="color:${C.rot}"` : ''}>${zelle(z.mit)}</td><td>${zelle(z.ohne)}</td><td>${zelle(z.neu)}</td></tr>`).join('')}</tbody><tfoot><tr><td>zusammen</td><td>${zelle(D.sum.mit)}</td><td>${zelle(D.sum.ohne)}</td><td>${zelle(D.sum.neu)}</td></tr></tfoot></table></div>`
        + `<p class="kleinp">Nach Punkten: 1 Punkt Abzug ${D.sum.p1.n ? zelle(D.sum.p1) + ' (' + pz(D.quote1) + ')' : 'kein Fall'} · 2 und mehr Punkte ${D.sum.p2.n ? zelle(D.sum.p2) + ' (' + pz(D.quote2) + ')' : 'kein Fall'}.</p>`, 'eng')
      + teil(`<h3>Was das zeigt, und was nicht</h3>${[['Das zeigt: ob der Abzug eine Absage vorher erkennt. Gemessen an echten Antworten, ohne Wissen von später: Eine Antwort zählt erst, wenn sie in der App stand.', C.mint], [`Das zeigt nicht: ob eine Entscheidung dadurch besser wurde. Dafür muss die App festhalten, welcher Vorschlag empfohlen war, welcher gewählt wurde und was daraus wurde.${A ? ` In der Kopie: ${A.ergebnis} von ${A.n} Vorschlägen mit eingetragenem Ergebnis.` : ''}`, C.gelb], ['Der Grund bleibt nachlesbar: Bei jeder Person steht, welche Regel den Abzug gibt und aus welchen Antworten. Der Grund einer Absage wird nie gelesen.', C.blau]].map(([t, c]) => `<div class="log oz" style="--t:${c}"><i class="pkt" style="color:${c}"></i><span>${t}</span></div>`).join('')}<p class="hinw" style="margin-top:12px">${ico('info')}<span>In dieser Probe zählt das Gedächtnis schon: Bei gleichen Stunden wird ein Vorschlag ohne Abzug empfohlen. Probiere es in der Simulation.</span></p>`, 'eng fuell');
  }
  return { erfahrung, warum, weg, empfehlung, wirkung, rat: ratMit, entscheidungen, vorhersage, antworten, personen: pers, absagenJeFall, tafel, fensterAuf, spielen, verdrahtet, satz, daten: Z, name, abzug8, aufDauer };
})();
window.GED = GED; if (!window.PROT) window.PROT = PROT; if (!window.AN) window.AN = AN;
ACT.gv = n => { S.gv = n; S.gm = 1; tafelR(true); };
ACT.ged = n => GED.fensterAuf(n); ACT.gedAb = n => GED.spielen(n, 1); ACT.gedWeg = n => GED.spielen(n, 0);
ACT.gedFall = (n, v) => { zuF(); if (!faelle().some(f => f.id === v)) S.profil = 'gf'; fallSetzen(v, null, false); S.sim = 0; kopf(); modus(2); };
ACT.sim2gv = () => { S.sim = 0; modus(2); };
ACT.mgelernt = n => { modus(1); S.verl = 2; if (n >= 0) { S.gv = n; S.gm = 1; } malen({ oben: true }); };
MSATZ.gelernt = () => GED.satz();
LEGX.push(({ pk }) => `<h3 class="grp">Gedächtnis</h3><div class="lg">${pk(C.lila, 'Aus dieser Probe', 'Eine gespielte Absage zählt sofort: Alle Fälle werden ohne diese Person neu gerechnet. Wird sie zurückgenommen, zählt sie nicht mehr.')}${pk(C.rot, 'Punkte Abzug', 'Die Person hat oft abgesagt oder spät geantwortet.' + (GED.verdrahtet() ? ' Bei gleichen Stunden wird ein Vorschlag ohne Abzug empfohlen.' : ' Der Abzug steht bei jedem Vorschlag mit dieser Person.'))}${pk(C.soft, 'Grund einer Absage', 'Gezeigt wird nur seine Art, nie der Wortlaut.')}</div>`);
/* „Prüfen“ meldet sich an, sobald die Liste da ist (sie wird weiter hinten geladen). */
(function gedAn() {
  try {
    const g = GED.daten.g || { n: 0, ab: 0 };
    PRUEF.push(['Gedächtnis', [['Gelernt: was diese Probe und die echten Antworten an den Empfehlungen ändern', go(() => act('mgelernt:0'))], ['Entscheidungen dieser Probe: Wahl, Grund, andere Vorschläge, Antwort, Ergebnis, Lehre', go(() => act('mgelernt:1'))], [UNGELESEN.has('stück ged') ? 'Echte Antworten: nicht gelesen' : 'Echte Antworten: ' + g.n.toLocaleString('de-DE') + ' Antworten, ' + g.ab + ' Absagen, Antwortzeit', go(() => act('mgelernt:2'))], ['Vorhersage von damals gegen das Ergebnis von heute', go(() => act('mgelernt:3'))], ['Auf Dauer: jede Woche nachgespielt, Absagen mit und ohne Gedächtnis', go(() => act('mgelernt:4'))]]]);
  } catch (e) { if ((gedAn.n = (gedAn.n || 0) + 1) < 600) setTimeout(gedAn, 5); else console.error('Gedächtnis: Anmeldung bei „Prüfen“ gescheitert', e); }
})();
