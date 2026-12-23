// Die neun Motoren einer SCHON OFFENEN Planspiel-Seite lesen: Schild, vier Sätze, Zahlen. Nur lesen.
//   import { neunSaetze, alsText } from './neun-saetze.mjs';  const r = await neunSaetze(frame);  console.log(alsText(r));
//   frame = die Seite oder der Rahmen, in dem die Stadt steht (stadt.html). Ohne Anmeldung, ohne eigenes Netz.
//   Probe mit einer Datei: node abnahme/neun-saetze.mjs x.html
// Es wird nur zwischen den Ansichten der neun Motoren gewechselt (act('motor:n')), am Ende steht wieder „Jetzt“ da. Kein Knopf, der etwas übernimmt, antwortet oder stoppt.
// Namen, Baustellen, Fahrzeuge und Beträge werden IN der Seite ersetzt, bevor etwas herauskommt. Zahlen von Schichten, Stunden und Kilometern bleiben.
export async function neunSaetze(f, { warte = 90000 } = {}) {
  await f.waitForFunction(() => window.FERTIG === 1 && window.MOTV && window.WISSEN, null, { timeout: warte });
  const fertig = await f.waitForFunction(() => MOTV.fertig && !document.querySelector('#motoren [data-z="rechnet"]'), null, { timeout: warte }).then(() => true, () => false);
  return f.evaluate(async fertig => {
    const M = new Map(), nimm = (n, w) => { const t = String(n || '').replace(/\s+/g, ' ').trim(); if (t.length > 2 && !M.has(t)) M.set(t, w); };
    MA.forEach(m => nimm(m.n, '(Person)')); OBJ.forEach(o => { if (o && o.n && /fahrzeug/i.test(o.a || '')) nimm(o.n, '(Fahrzeug)'); });
    const W = (ZUSATZ.kern && ZUSATZ.kern.welt) || {}; (W.engagements || []).forEach(e => nimm(e.baustelle, '(Baustelle)')); ((RE.sh || {}).b || []).forEach(b => nimm(b && b.n, '(Baustelle)')); Object.entries(HAUS).forEach(([k, h]) => { if (/^bs\./.test(k)) nimm(h.n, '(Baustelle)'); if (/^ma\./.test(k)) nimm(h.n, '(Person)'); });
    /* jeder längere Teil eines Personennamens einzeln, falls nur der Nachname dasteht */
    const teile = new Set(); MA.forEach(m => String(m.n || '').split(/[\s,]+/).forEach(t => { if (t.length > 3) teile.add(t); }));
    const l = [...M].sort((a, b) => b[0].length - a[0].length), re = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), rand = (t, g) => new RegExp('(?<![\\p{L}\\d])' + re(t) + '(?![\\p{L}\\d])', g);
    const maske = t => {
      let x = String(t || '').replace(/\s+/g, ' ').trim().replace(/„([^“]*)“/g, (g, i) => (M.get(i.trim()) === '(Baustelle)' ? '„(Baustelle)“' : g));
      for (const [n, w] of l) if (x.includes(n)) x = x.replace(rand(n, 'gu'), w);
      for (const n of teile) if (x.includes(n)) x = x.replace(rand(n, 'gu'), '(Person)');
      return x.replace(/\d[\d.,]*\s*€/g, '(Betrag)').replace(/\b[A-ZÄÖÜ]{1,3}[- ][A-Z]{1,2}[- ]?\d{1,4}[EH]?\b/g, '(Kennzeichen)').replace(/[\w.+-]+@[\w.-]+/g, '(Adresse)').replace(/\+?\d[\d /-]{8,}\d/g, z => (/\d\.\d/.test(z) ? z : '(Nummer)'));
    };
    const aus = [], merk = S.ruhig; S.ruhig = true;
    for (let i = 0; i < 9; i++) {
      act('zu'); act('motor:' + i); for (let k = 0; k < 40; k++) { await new Promise(r => setTimeout(r, 300)); if (!/Ich rechne gerade|Ich prüfe gerade/.test((document.querySelector('#tafelR .mvw') || {}).textContent || '')) break; }
      const s = document.querySelectorAll('#motoren button')[i], q = [...document.querySelectorAll('#tafelR .mvw dd')].map(e => maske(e.textContent));
      aus.push({ motor: s.querySelector('.mvn b').textContent, zustand: s.dataset.z, schild: maske([...s.querySelectorAll('.mvz,.mvt')].map(e => e.textContent).join(' · ')), weiss: q[0] || '', fehlt: q[1] || '', vorschlag: q[2] || '', seit: q[3] || '' });
    }
    act('zu'); act('modus:0'); S.ruhig = merk;
    const V = (ZUSATZ.kern || {}).vergleich, z = q => (q ? { verglichen: q.n, ohneBeleg: q.ohneBeleg, ohneSchaetzung: q.ohneSchaetzung } : null);
    return { fassung: window.VERSION || '', profil: S.profil, fertig, motoren: aus, schaetzungen: V ? { fahrten: z(V.fahrt), naechte: z(V.nacht) } : null };
  }, fertig);
}
export const alsText = r => [`${r.fassung} · Profil ${r.profil}${r.fertig ? '' : ' · nicht jedes Schild war fertig'}`, ...r.motoren.map((m, i) => `${i + 1}. ${m.motor} [${m.zustand}] ${m.schild}\n   weiß: ${m.weiss}\n   fehlt: ${m.fehlt}\n   Vorschlag: ${m.vorschlag}\n   seit: ${m.seit}`), `Stimmen die Schätzungen? ${r.schaetzungen ? JSON.stringify(r.schaetzungen) : 'nicht geliefert'}`].join('\n');
if (process.argv[1] && import.meta.url.endsWith('/' + process.argv[1].split('/').pop())) {
  const { createRequire } = await import('node:module'), { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('file://' + (await import('node:path')).resolve(process.argv[2])); const r = await neunSaetze(p), t = alsText(r); console.log(t);
  const namen = await p.evaluate(() => [...new Set([...MA.map(m => m.n), ...ZUSATZ.kern.welt.engagements.map(e => e.baustelle)])]), leck = namen.filter(n => n && n.length > 3 && t.includes(n)); console.log(leck.length || /\d\s*€/.test(t) ? `LECK: ${leck.length} Namen, Betrag ${/\d\s*€/.test(t)}` : `Geprüft: keiner von ${namen.length} Namen und kein Betrag im Text`); await b.close(); if (leck.length) process.exitCode = 1;
}
