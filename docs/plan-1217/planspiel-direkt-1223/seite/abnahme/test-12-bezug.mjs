// Abnahme 12 · Bezugsminute: Zusage, Abfahrt, Stunden (Audit vom 23.12.2026, Priorität 2 auf Seite 5 und Kontrolle 2 auf Seite 7).
// Am Rechner (1440×900) und am Telefon (390×844). Aufruf: node abnahme/test-12-bezug.mjs [datei.html]
// Erwartet:
//  · Variante 1 (so steht es in der App, keine Fahrt bestätigt): Um 05:52 Uhr und am Ende sind Fahrzeug und Fahrt nicht erfüllt,
//    „In Gefahr“ bleibt bei 16 Std., die Woche bleibt wie nach dem Ausfall, die Karte zeigt keine Ankunft, der Ausgang steht da.
//    Kein Satz sagt „angekommen“ oder „wieder gedeckt“.
//  · Variante 2 (mit machbarer Fahrt): Dauer und Herkunft stehen da, Ankunft = Abfahrt + Fahrt, Fahrzeug und Fahrt heißen „erfüllt (Probe)“.
//    Zahlen, Bedingungen und Karte ändern sich im selben Augenblick. Jede Änderung hat ihre Zeile mit Uhrzeit im Protokoll.
//  · Vier Ausgänge sind erreichbar: gelungen, verspätet (mit den genau verlorenen Minuten), Ausweichlösung, gescheitert.
//    Jede Annahme heißt „(Probe)“, steht im Protokoll und lässt sich lösen.
//  · Die Tour: sechs Halte, 88 Sekunden, Pause und Weiterlaufen ; eine Annahme mitten in der Tour gilt ab dem nächsten Halt.
//  · Nichts ragt hinaus, auch nicht am Telefon.
// Direkt (PS_DIREKT): Die Schicht ist die nächste echte, also stehen hier ihre Zeiten statt 05:41 bis 13:32 Uhr. Die Abstände zum Schichtbeginn bleiben die des Hefts.
//    Der volle Rechenkern der Seite rechnet jeden Fall in der Probe selbst nach (lib.mjs, bezugKern).
// Keine Namen: Personen und Baustelle werden nur über ihren Platz in den Daten gewählt. Die Ausgabe nennt nur Zahlen, Uhrzeiten und Zustände.
import fs from 'node:fs'; import path from 'node:path'; import { probe, HIER, direktDa, bezugKern } from './lib.mjs';
/* die Bilder des letzten Laufs dieser Probe wegräumen (nur die eigenen: test-12-bezug-<breite>-<nn>-<name>.png) */
{ const d = path.join(HIER, 'bilder'); if (fs.existsSync(d)) for (const f of fs.readdirSync(d)) if (/^test-12-bezug-\d+-\d\d-[a-z0-9-]+\.png$/.test(f)) fs.unlinkSync(path.join(d, f)); }
const zuMin = s => +s.slice(0, 2) * 60 + +s.slice(3, 5), hm = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const dauerT = m => (m < 60 ? m + ' Min.' : m % 60 ? Math.floor(m / 60) + ' Std. ' + (m % 60) + ' Min.' : m / 60 + ' Std.');   /* wie die Tafel schreibt: 12 Min. · 15 Std. 48 Min. · 16 Std. */
const stdK = m => String(Math.round(m / 6) / 10).replace('.', ',') + ' Std.';                                                       /* Stunden der Woche: 1068,8 Std. */
const gut = await probe('test-12-bezug', process.argv[2], async (T) => {
  const ms = t => T.p.waitForTimeout(t);
  /* jede Probe mit ihrem Messwert mitschreiben: abnahme/bilder/test-12-bezug-<breite>-protokoll.txt (keine Namen von Personen) */
  const zeilen = [], pr0 = T.pruefe; T.pruefe = (was, wahr, mehr = '') => { zeilen.push((wahr ? 'ja   · ' : 'NEIN · ') + was + (mehr ? ' → ' + mehr : '')); pr0(was, wahr, mehr); };
  const schreib = () => fs.writeFileSync(path.join(HIER, 'bilder', `test-12-bezug-${T.w}-protokoll.txt`), `Abnahme 12 · Bezugsminute · ${T.w}×${T.h} · Fassung ${T.fassung}\n` + zeilen.map((z, i) => String(i + 1).padStart(2, '0') + ' ' + z).join('\n') + '\n');
  const bis = async (f, t = 30000) => { try { await T.warte(f, t); return true; } catch (e) { return false; } };
  const tempo = async v => { for (let k = 0; k < 5 && (await T.js(() => S.tempo)) !== v; k++) await T.tu('tempo', 30); };
  const oben = () => T.js(() => { scrollTo(0, 0); const a = document.getElementById('seite'); if (a) a.scrollTop = 0; });
  const B = await T.js(() => { const D = ZUSATZ.bew; if (!D || !D.zeit || !window.BEZUG || !BEZUG.da) return null; const Z = D.zeit;
    return { halte: D.halte, uhr: D.uhr, vor: D.lage.vor.gedeckt, nach: D.lage.nach.gedeckt, gefordert: D.lage.vor.gefordert, min: Z.minuten, von: Z.von, bis: Z.bis, dauer: Z.dauer, aA: Z.antwortA, aB: Z.antwortB, fuss: Z.fussKmh, tafel: Z.gerettet, geprueft: Z.geprueft || [], wege: D.optionen.length, kand: D.kandidaten.length }; });
  T.pruefe('Die Datei trägt die Rechnung der Probe: sechs Halte, die Tafel des Rechenkerns (je Minute Verspätung ein Lauf) und die nachgerechneten Fälle', !!B && B.halte.length === 6 && B.tafel.length === B.dauer + 1 && B.tafel[0] === B.min && B.tafel[B.dauer] === 0 && (direktDa || B.geprueft.length >= 10), B ? `${B.halte.length} Halte, ${B.tafel.length - 1} Läufe, ${direktDa ? 'jeder Fall wird unten' : B.geprueft.length + ' Fälle'} nachgerechnet, ${B.wege} Wege` : 'fehlt');
  if (!B) return schreib();
  const U = B.uhr, ST = U.map(q => q[0]), VOR = stdK(B.vor), NACH = stdK(B.nach), ALLE = dauerT(B.min), BEGINN = hm(B.von), KONTR = direktDa ? hm(B.von - 8) : '05:52';   /* die Kontrolle des Hefts: acht Minuten vor dem Beginn */
  const fall = async (weg, n) => { if (!direktDa) return B.geprueft.find(q => q.weg === weg && q.minuten === n) || null; const k = await bezugKern(T, weg, weg === 'B' ? B.aB : B.aA, n); return k.fehlt || !k.wer ? { minuten: n, fehlt: k.fehlt || 'andere Person' } : k; };   /* derselbe Fall, beim Bauen mit dem vollen Rechenkern nachgerechnet */
  await T.tu('profil:gf', 500); await T.rechnet();

  /* ---------- das Werkzeug in der Seite: liest Zahlen, Zustände und die Szene der Karte. Texte mit Namen bleiben in der Seite. ---------- */
  await T.js(() => {
    const q = (s, e = document) => e.querySelector(s), tx = e => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
    const ort = g => (/translate\(([-\d.]+) ([-\d.]+)\)/.exec(g.getAttribute('transform') || '') || []).slice(1, 3).join(' ');
    const kern = Q => [Q.gedeckt, Q.gefahr, Q.weg, Q.zn, Q.zv, Q.zs[0], Q.ab[0], Q.sd[0], Q.bed.map(b => b[2]).join(','), JSON.stringify(Q.br), Q.X.n].join('|');
    window.__b12 = {
      lies() {
        const Q = BEZUG.stand(), L = Q.L, Z = BEZUG.szene(), R = q('#tafelR'), text = R ? R.innerText : '', a = q('#tafelR .bza'), an = q('#tafelR .bzvar button[aria-pressed="true"]');
        const bed = {}; document.querySelectorAll('#tafelR .bzbed [data-bed]').forEach(e => { bed[e.dataset.bed] = [e.dataset.st, tx(q('em', e)), tx(q('u', e))]; });
        const fz = /\(Probe\): (\d+) Min\. \(([\d,]+) km einfach, ([^,]+), (?:geschätzt nach der Regel der App: )?(\d+) km\/h(?: angenommen)?\)\. Abfahrt (\d\d:\d\d) Uhr, Ankunft geschätzt (\d\d:\d\d) Uhr\./.exec(tx(q('#tafelR .bzbed [data-bed="fahrt"] small')));
        const pj = [...document.querySelectorAll('#tafelR .bzj > div')].map(e => [tx(q('time', e)), /Ankunft/.test(tx(q('span', e))), /wieder gedeckt/.test(tx(q('span', e)))]);
        return { t: S.bezug ? S.bezug.t : null, uhr: tx(q('#uhrZ')), meldung: tx(q('#meldung')), titel: tx(q('#tafelR .bzk h2')), chip: tx(q('#tafelR .bzk .chip')), schritt: tx(q('#tafelR .bzwo small')),
          werte: [...document.querySelectorAll('#werte .wert')].map(b => [tx(q('small', b)), tx(q('b', b))]), kv: [...document.querySelectorAll('#tafelR .kv > span')].map(e => [tx(q('small', e)), tx(q('b', e))]),
          drei: [...document.querySelectorAll('#tafelR .bz3 > span')].map(e => tx(q('b', e))), dreiN: [...document.querySelectorAll('#tafelR .bz3 > span')].map(e => tx(q('small', e))), bed,
          ausgang: a ? a.dataset.ausgang : '', wort: a ? tx(q('b', a)) : '', satz: a ? tx(q('span', a)) : '', angekommen: /angekommen/.test(text), wieder: /wieder gedeckt/.test(text),
          fahrt: fz ? fz.slice(1) : null, dauerZeile: [...document.querySelectorAll('#tafelR .bzh > small')].map(tx).find(s => /^Dauer \(Probe\):/.test(s)) || '', minB: tx(q('#tafelR .bzmin b')), ziel: !!q('#tafelR .bzh [data-ziel]'),
          varAn: an ? an.dataset.do : '', zurueck: !!q('#tafelR [data-do="bezugApp"]'), eigen: [...document.querySelectorAll('#tafelR .chip')].some(e => tx(e) === 'Eigene Annahmen'), prot: pj,
          akt: [...document.querySelectorAll('#akteure > g')].filter(g => g.getAttribute('opacity') !== '0').map(g => ({ fig: g.dataset.fig, gang: g.dataset.gang, von: +g.dataset.von, bis: +g.dataset.bis, ort: ort(g) })),
          wl: [...document.querySelectorAll('#schilder .wl')].map(e => e.innerText.trim()), kran: !!q('#kraene .last.js'),
          sz: { b: Object.assign({}, Z.b), kran: Z.kran.length, ring: Z.ringe.some(r => /^bs\./.test(String(r[0]))), haupt: Z.w.filter(w => w.haupt).map(w => [w.fig, w.st[0], w.st[1], w.ohne ? 1 : 0]) },
          Q: { i: Q.i, n: Q.X.n, gedeckt: Q.gedeckt, offen: Q.offen, gefahr: Q.gefahr, weg: Q.weg, aus: Q.aus, zus: Q.zus, los: Q.los, da: Q.da, beg: Q.beg, ende: Q.ende, tot: Q.tot },
          L: { b: L.b, N: L.N, machbar: L.machbar, kommt: L.kommt, eigen: L.eigen, zus: L.zus, abf: L.abf, ank: L.ank, spaet: L.spaet, gerettet: L.gerettet, verloren: L.verloren, ausgang: L.ausgang, tZ: L.tZ, tA: L.tA, tB: L.tB, km: L.wahl ? L.wahl.km : null, her: L.wahl ? L.wahl.her : '', v: L.v } };
      },
      /* alle Texte der Probe zu allen Zeiten (Tafel, sieben Gebäude, Halte, Protokoll): Zurück kommen nur Zahlen */
      scan() {
        const Bz = S.bezug, t0 = Bz.t, H = ['einsatzleitung', 'mitarbeiter', 'unterkunft', 'material', 'fuhrpark', 'bs.' + ZUSATZ.bew.schicht.bs, 'berichte'], roh = h => String(h).replace(/<[^>]+>/g, ' ');
        let n = 0, ang = 0, wg = 0, ank = 0; const pr = s => { n++; if (/angekommen/.test(s)) ang++; if (/wieder gedeckt/.test(s)) wg++; };
        for (let k = 0; k <= 240; k++) { Bz.t = k / 4; pr(roh(BEZUG.tafel())); for (const h of H) pr(roh(BEZUG.hausTeil(h))); if (/Ankunft/.test(BEZUG.stand().X.n)) ank++; }
        Bz.t = t0; BEZUG.halte().forEach(h => pr(h.s)); BEZUG.fakten().forEach(f => pr(f[2]));
        return { texte: n, angekommen: ang, wiederGedeckt: wg, ankunftSchritt: ank };
      },
      /* jede Änderung von Zahlen, Zuständen, Bedingungen, Schranken und Schritt (in Schritten von 0,05 s) und die Zeilen des Protokolls */
      spur() {
        const l = []; let v = kern(BEZUG.stand(0)); for (let k = 1; k <= 1200; k++) { const t = k / 20, s = kern(BEZUG.stand(t)); if (s !== v) { l.push(t); v = s; } }
        const f = BEZUG.fakten(); return { wechsel: l, ohne: l.filter(t => !f.some(q => Math.abs(q[0] - t) < .026)), zeilen: f.length, uhren: f.map(q => q[1]), sek: f.map(q => q[0]) };
      },
      sig() { const l = []; for (let k = 0; k <= 240; k++) { const Q = BEZUG.stand(k / 4); l.push(kern(Q) + '|' + Q.uhr); } return l.join('\n'); },
      prot() { return PROT.l.filter(e => /^Probetag · /.test(e.titel || '')).map(e => [e.art, e.titel, e.wer || '', e.grund || '']); },
      /* im laufenden Bild mitlesen: Zahlen, Kran, Schild am Weg, Stunden, Uhr. Ein Bild = eine Zeile. */
      film(t0, t1) { return new Promise(res => { const l = []; act('bezugT:' + t0); if (!S.spielt) act('los');
        const f = () => { const w = [...document.querySelectorAll('#werte .wert b')].map(tx), d = [...document.querySelectorAll('#tafelR .bz3 > span b')].map(tx), b = q('#tafelR .bzbed [data-bed="fahrt"]');
          l.push({ t: S.bezug ? S.bezug.t : -1, ged: w[0], gef: w[1], kran: !!q('#kraene .last.js'), wl: [...document.querySelectorAll('#schilder .wl')].map(e => e.innerText.trim()).join('|'), sd: d[2] || '', uhr: tx(q('#uhrZ')), kopf: tx(q('#tafelR .bzk h2')) });
          if (!S.bezug || S.bezug.t >= t1 || l.length > 900) { if (S.spielt) act('los'); res(l); } else requestAnimationFrame(f); }; requestAnimationFrame(f); }); },
      /* ragt etwas hinaus oder ist etwas breiter als sein Kasten? Gemessen wird, nichts davon wird als Text zurückgegeben. */
      breit() {
        const W = innerWidth, out = [], rein = (e, P, name) => { const r = e.getBoundingClientRect(); if (r.width && (r.right > P.right + 1.5 || r.left < P.left - 1.5)) out.push(`${e.tagName.toLowerCase()}.${String(e.className && e.className.baseVal != null ? e.className.baseVal : e.className).split(' ')[0]} ragt aus ${name} (${Math.round(r.left)}–${Math.round(r.right)}, Kasten ${Math.round(P.left)}–${Math.round(P.right)})`); };
        const sicht = e => { const c = getComputedStyle(e); return c.display !== 'none' && c.visibility !== 'hidden' && e.getClientRects().length > 0; };
        for (const [sel, name] of [['#tafelR', 'der Tafel'], ['#fenster[open]', 'dem Fenster']]) { const K = q(sel); if (!K || !sicht(K)) continue; const P = K.getBoundingClientRect(); for (const e of K.querySelectorAll('*')) { if (e.ownerSVGElement || !sicht(e)) continue; rein(e, P, name); } }
        for (const e of document.querySelectorAll('#werte, #werte *, #meldung, #meldung *, #tourBar, #tourBar *')) { if (e.ownerSVGElement || !sicht(e)) continue; rein(e, { left: 0, right: W }, 'dem Bildschirm'); }
        for (const e of document.querySelectorAll('#tafelR .bza *, #tafelR .bz3 *, #tafelR .bzbed *, #tafelR .bzh *, #tafelR .bzk *, #tafelR .bzj *, #tafelR .kv *, #werte *, #fenster[open] .bzfall *, #fenster[open] .bza *, #fenster[open] .bz3 *')) { if (e.ownerSVGElement || !sicht(e)) continue; const c = getComputedStyle(e); if (c.display !== 'inline' && e.clientWidth && e.scrollWidth > e.clientWidth + 2) out.push(`${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]} ist breiter als sein Kasten (${e.scrollWidth} > ${e.clientWidth})`); }
        const we = q('#werte'), wz = q('#werkzeug'); const ra = we && we.getBoundingClientRect(), rb = wz && wz.getBoundingClientRect(); if (ra && rb && ra.right > rb.left && ra.left < rb.right && ra.bottom > rb.top && ra.top < rb.bottom) out.push('Die Zahlen liegen unter den Werkzeugen der Karte');
        return { seite: document.documentElement.scrollWidth, fenster: W, n: out.length, zuBreit: out.slice(0, 6), zahlen: we ? we.children.length : 0 };
      },
    };
  });
  const lies = () => T.js(() => window.__b12.lies()), prot = () => T.js(() => window.__b12.prot()), zeit = async (t, w = 380) => { await T.tu('bezugT:' + t, w); return lies(); };
  const kl = (d, w = 450) => T.klick(`#tafelR [data-do="${d}"]`, w);
  const zahl2 = a => a.werte.slice(0, 2).map(q => q.join(' ')).join(' · ');
  const helm = a => a.akt.find(q => q.fig === 'helm') || null;
  /* das Schild am Weg: Maßgeblich ist die Szene, aus der die Karte zeichnet. Am Telefon blendet die Karte ein Schild aus, wenn es mit einem anderen zusammenstößt ; was zu sehen ist, darf nie etwas anderes sagen. */
  const schild = a => a.sz.haupt.map(q => q[2]).filter(Boolean), schildT = a => schild(a).join(' | ') + (a.wl.length ? '' : ' (am Schirm gerade ausgeblendet)');
  const breite = async (wo) => { const r = await T.js(() => window.__b12.breit()); T.pruefe(`Nichts ragt hinaus (${wo})`, r.n === 0 && r.seite <= r.fenster + 1 && r.zahlen >= 2, `Seite ${r.seite} von ${r.fenster} breit, ${r.zahlen} Zahlen oben links` + (r.n ? ' · ' + r.zuBreit.join(' · ') : '')); };
  /* die eigene Dauer auf genau n Minuten stellen ; jeder Druck ist eine Annahme und hat seine Zeile im Protokoll */
  const dauerAuf = async (n) => { for (let k = (await lies()).L.N; k !== n;) { const z = Math.abs(n - k) >= 10 ? 10 : 1, v = n > k ? z : -z; await kl('bezugMin:' + v, 160); gesetzt++; k += v; } await ms(300); return lies(); };
  let gesetzt = 0;   /* so viele Annahmen hat die Probe gesetzt oder gelöst: Jede muss ihre Zeile im Protokoll haben */

  /* ---------- A · Variante 1: so steht es in der App, keine Fahrt bestätigt ---------- */
  await T.tu('bezugFrei:0', 700); const a0 = await lies(), var0 = await T.js(() => ({ v: BEZUG.variante(), h: BEZUG.annahmen(), name: BEZUG.varName() }));
  T.pruefe('Ohne eigene Annahme gilt Variante 1, so steht es in der App: Zusage in der Probe, Fahrt nicht bestätigt', var0.v === 1 && var0.h.antwort === 'ja' && var0.h.fahrt === 'ohne' && a0.varAn === 'bezugVar:1' && !a0.zurueck && !a0.eigen, `${var0.name}, Antwort „${var0.h.antwort}“, Fahrt „${var0.h.fahrt}“`);
  T.pruefe('Drei getrennte Dinge stehen nebeneinander: Zusage · Abfahrt machbar? · Stunden', a0.dreiN.join(' · ') === 'Zusage · Abfahrt machbar? · Stunden' && a0.drei.join(' · ') === 'noch nicht angefragt · noch offen · geplant', a0.dreiN.map((n, k) => `${n}: ${a0.drei[k]}`).join(' · '));
  T.pruefe(U[0][1] + ' Uhr, vor dem Ausfall: Die Woche ist gedeckt wie im Plan, nichts ist in Gefahr', a0.werte[0][1] === VOR && a0.werte[1].join(' ') === 'In Gefahr 0 Std.' && a0.Q.gedeckt === B.vor, zahl2(a0));
  const a1 = await zeit(ST[1]);
  T.pruefe(U[1][1] + ' Uhr, der Ausfall: Die Woche verliert genau die Stunden der Schicht, sie sind in Gefahr', a1.werte[0][1] === NACH && a1.werte[1].join(' ') === 'In Gefahr ' + ALLE && B.vor - B.nach === B.min && a1.drei[2] === 'in Gefahr', `${zahl2(a1)} (vorher ${VOR})`);
  const a4 = await zeit(ST[4]);
  T.pruefe(U[4][1] + ' Uhr: Die Zusage ist angefragt, mehr nicht', a4.drei.join(' · ') === 'angefragt · noch offen · in Gefahr' && a4.bed.zusage[0] === 'offen' && a4.titel === 'Zusage angefragt', a4.drei.join(' · '));
  const a5 = await zeit(ST[5]), w1 = helm(await zeit(ST[5] + .5));
  T.pruefe(U[5][1] + ' Uhr: Die Zusage ist da (Probe), aber die Abfahrt ist gesperrt. Die Stunden heißen „zugesagt, noch nicht machbar“', a5.drei.join(' · ') === 'da (Probe) · nein · zugesagt, noch nicht machbar' && a5.bed.zusage.join(' ') === 'okP erfüllt (Probe) Probe' && a5.titel === 'Abfahrt gesperrt' && a5.uhr === B.aA && a5.sz.b.fahrzeug === 'x' && a5.sz.b.fahrt === 'x', `${a5.uhr} Uhr · ${a5.drei.join(' · ')} · Schranken Fahrzeug „${a5.sz.b.fahrzeug}“, Fahrt „${a5.sz.b.fahrt}“`);
  /* die Kontrolle des Audits: 05:52 Uhr */
  const a6 = await zeit(ST[6]), w2 = helm(a6);
  T.pruefe(KONTR + ' Uhr, Variante 1: Fahrzeug und Fahrt sind nicht erfüllt (so steht es in der App)', a6.uhr === KONTR && a6.bed.fahrzeug.join(' ') === 'fehlt fehlt App' && a6.bed.fahrt.join(' ') === 'fehlt fehlt App' && a6.sz.b.fahrzeug === 'x' && a6.sz.b.fahrt === 'x' && a6.drei[1] === 'nein', `Fahrzeug und Fahrer: ${a6.bed.fahrzeug[1]} (${a6.bed.fahrzeug[2]}) · Fahrt: ${a6.bed.fahrt[1]} (${a6.bed.fahrt[2]}) · Abfahrt machbar? ${a6.drei[1]}`);
  T.pruefe(KONTR + ' Uhr, Variante 1: „In Gefahr“ bleibt bei ' + ALLE + ', oben links und in der Tafel', a6.werte[1].join(' ') === 'In Gefahr ' + ALLE && a6.kv[1].join(' ') === 'In Gefahr ' + ALLE && a6.Q.gefahr === B.min && (direktDa || ALLE === '16 Std.'), `${zahl2(a6)} · Tafel: ${a6.kv.map(q => q.join(' ')).join(' · ')}`);
  T.pruefe(KONTR + ' Uhr, Variante 1: Die Woche ist unverändert seit dem Ausfall', a6.werte[0][1] === a1.werte[0][1] && a6.werte[0][1] === NACH && a6.Q.gedeckt === B.nach && a6.kv[0][1] === NACH && a6.kv[2][1] === stdK(B.gefordert - B.nach), `gedeckt ${a6.werte[0][1]} (nach dem Ausfall ${a1.werte[0][1]}, im Plan ${VOR}), offen ${a6.kv[2][1]}`);
  T.pruefe(KONTR + ' Uhr, Variante 1: Die Karte zeigt keine Ankunft. Die Person wartet an ihrem Ort, ihr Weg ist gepunktet und sagt warum', !a6.kran && a6.sz.kran === 0 && a6.sz.ring && !!w1 && !!w2 && w1.ort === w2.ort && w2.von > 900 && a6.sz.haupt.some(q => q[0] === 'helm' && q[1] === 'wartet' && /^Probe · (Abfahrt )?gesperrt$/.test(q[2])) && !a6.wl.some(s => /Ankunft/.test(s)) && !a6.akt.some(q => q.fig === 'wagen' || q.gang === 'gang'), `Kran steht, roter Ring an der Baustelle, Figur wartet (${w1 && w2 && w1.ort === w2.ort ? 'selbe Stelle bei 36,5 s und 45 s' : 'bewegt sich'}), Schild „${schildT(a6)}“`);
  T.pruefe(KONTR + ' Uhr, Variante 1: Der Ausgang steht da: gescheitert', a6.ausgang === 'gescheitert' && a6.wort === 'gescheitert' && /niemand fährt ab/.test(a6.satz) && a6.satz.includes(ALLE + ' verloren') && a6.titel === 'Kontrolle: niemand unterwegs', `„${a6.wort}“ · ${a6.satz}`);
  T.pruefe(KONTR + ' Uhr, Variante 1: Kein Satz sagt „angekommen“ oder „wieder gedeckt“', !a6.angekommen && !a6.wieder && !/Ankunft/.test(a6.titel + a6.meldung));
  await T.bild('v1-0552-kontrolle'); await T.hin('#tafelR .bzbed', T.klein ? 'center' : 'start'); await T.bild('v1-0552-bedingungen'); await breite('Variante 1, 05:52 Uhr'); await oben();
  /* Schichtbeginn ohne Ersatz */
  const a7 = await zeit(a6.L.tB), w3 = helm(a7);
  T.pruefe(BEGINN + ' Uhr, Variante 1: Schichtbeginn ohne Ersatz. Fahrzeug und Fahrt heißen „gescheitert“, die Stunden „zugesagt, nicht machbar“', a7.uhr === BEGINN && a7.titel === 'Schichtbeginn ohne Ersatz' && a7.bed.fahrzeug[1] === 'gescheitert' && a7.bed.fahrt[1] === 'gescheitert' && a7.drei[2] === 'zugesagt, nicht machbar' && a7.werte[1].join(' ') === 'In Gefahr ' + ALLE && a7.werte[0][1] === NACH && !!w3 && w3.ort === w2.ort && schild(a7).some(s => /nicht besetzt$/.test(s)), `${a7.uhr} Uhr · ${a7.titel} · ${zahl2(a7)} · Stunden: ${a7.drei[2]} · Schild „${schildT(a7)}“`);
  await T.bild('v1-0600-schichtbeginn');
  /* das Ende */
  const a8 = await zeit(ST[7]), a9 = await zeit(ST[8]);
  T.pruefe(U[7][1] + ' Uhr, Variante 1: „Nicht geleistet“ statt „Leistung“', a8.uhr === U[7][1] && a8.titel === 'Nicht geleistet' && a8.drei[2] === 'nicht geleistet' && a8.werte[1].join(' ') === 'In Gefahr ' + ALLE && a8.werte[0][1] === NACH, `${a8.uhr} Uhr · ${a8.titel} · ${zahl2(a8)}`);
  T.pruefe('Am Ende, Variante 1: Fahrzeug und Fahrt sind nicht erfüllt, „In Gefahr“ = ' + ALLE + ', die Woche ist unverändert seit dem Ausfall', a9.uhr === U[8][1] && a9.bed.fahrzeug[0] === 'aus' && a9.bed.fahrt[0] === 'aus' && a9.werte[1].join(' ') === 'In Gefahr ' + ALLE && a9.kv[1].join(' ') === 'In Gefahr ' + ALLE && a9.werte[0][1] === a1.werte[0][1] && a9.Q.gedeckt === B.nach, `${a9.uhr} Uhr · ${zahl2(a9)} · Fahrzeug und Fahrer: ${a9.bed.fahrzeug[1]} · Fahrt: ${a9.bed.fahrt[1]}`);
  T.pruefe('Am Ende, Variante 1: keine Ankunft auf der Karte, „Kein Nachweis“ statt „Nachweis“, der Ausgang steht da', a9.titel === 'Kein Nachweis' && !a9.kran && a9.sz.kran === 0 && a9.sz.ring && a9.akt.length === 0 && a9.sz.haupt.some(q => q[0] === 'blatt' && q[1] === 'wartet' && q[3] === 1) && a9.ausgang === 'gescheitert' && a9.wort === 'gescheitert' && a9.drei.join(' · ') === 'da (Probe) · nein · nicht geleistet', `${a9.titel} · ${a9.akt.length} Figuren unterwegs · Ausgang „${a9.wort}“ · ${a9.drei.join(' · ')}`);
  await T.bild('v1-ende'); await T.hin('#tafelR .bz3', 'center'); await T.bild('v1-ende-tafel'); await oben();
  const sc1 = await T.js(() => window.__b12.scan());
  T.pruefe('Variante 1, die ganze Probe: Kein Text sagt „angekommen“ oder „wieder gedeckt“, kein Schritt heißt „Ankunft“ (Tafel, sieben Gebäude, Halte, Protokoll ; alle 0,25 s)', sc1.texte > 1900 && sc1.angekommen === 0 && sc1.wiederGedeckt === 0 && sc1.ankunftSchritt === 0, `${sc1.texte} Texte gelesen, „angekommen“ ${sc1.angekommen}, „wieder gedeckt“ ${sc1.wiederGedeckt}, Schritt „Ankunft“ ${sc1.ankunftSchritt}`);
  const sp1 = await T.js(() => window.__b12.spur()), sigV1 = await T.js(() => window.__b12.sig());
  T.pruefe('Variante 1: Jede Änderung von Zahlen, Zuständen, Bedingungen und Schritt hat ihre Zeile im Protokoll', sp1.wechsel.length >= 8 && sp1.ohne.length === 0, `${sp1.wechsel.length} Änderungen bei ${sp1.wechsel.join(' · ')} s, ${sp1.zeilen} Zeilen im Protokoll, ohne Zeile: ${sp1.ohne.length}`);
  await T.tu('bezugAlles', 500); const al1 = await T.js(() => { const f = document.getElementById('fenster'), t = f.innerText, z = [...f.querySelectorAll('.bzj.gross > div')]; return { offen: f.open, ang: /angekommen|wieder gedeckt/.test(t), zeilen: z.length, uhr: z.map(e => e.querySelector('time').textContent.trim()), faelle: [...f.querySelectorAll('.bzfall .chip')].map(e => e.textContent.trim()), an: [...f.querySelectorAll('.bzfall')].findIndex(e => e.classList.contains('an')), ausgang: (f.querySelector('.bza') || { dataset: {} }).dataset.ausgang, woher: [...f.querySelectorAll('.bzf small')].map(e => e.textContent.trim()) }; });
  T.pruefe('„Alles zeigen“, Variante 1: der Ausgang, die ganze Zeitfolge mit Uhrzeit je Zeile, kein „angekommen“', al1.offen && al1.ausgang === 'gescheitert' && !al1.ang && al1.zeilen === sp1.zeilen && al1.uhr.every((u, k) => /^\d\d:\d\d$/.test(u) && u === sp1.uhren[k]) && al1.an === 0, `${al1.zeilen} Zeilen von ${al1.uhr[0]} bis ${al1.uhr[al1.uhr.length - 1]} Uhr`);
  T.pruefe('„Alles zeigen“: Die Ausgänge im Vergleich nennen alle vier: gelungen, verspätet, Ausweichlösung, gescheitert ; dazu steht, woher Strecke, Fahrzeit und Ankunft kommen', ['gelungen', 'verspätet', 'Ausweichlösung', 'gescheitert'].every(w => al1.faelle.includes(w)) && ['Strecken', 'Fahrzeit', 'Ankunft', 'Späte Ankunft'].every(w => al1.woher.includes(w)), al1.faelle.join(' · '));
  await T.bild('v1-alles-zeigen'); await breite('„Alles zeigen“'); await T.tu('zu', 300);

  /* ---------- B · Variante 2: mit machbarer Fahrt ---------- */
  await zeit(ST[6]); const p0 = await prot(); await kl('bezugVar:2', 550); gesetzt++; let b1 = await lies(); const p1 = await prot(), pz = p1[p1.length - 1] || [];
  /* Ob die kürzeste gemeldete Strecke rechtzeitig ankommt, entscheiden die Daten: Der Ausgang heißt „gelungen“ oder „verspätet“, hier selbst nachgerechnet. */
  const SPAET2 = zuMin(B.aA) + b1.L.N > B.von, A2 = SPAET2 ? 'verspaetet' : 'gelungen', W2 = SPAET2 ? 'verspätet' : 'gelungen';
  T.pruefe('Variante 2 gesetzt: Sie heißt „(Probe)“, steht im Protokoll und nennt den Ausgang', p1.length === p0.length + 1 && pz[0] === 'annahme' && pz[2] === 'du' && pz[1] === 'Probetag · Variante 2 gesetzt: mit machbarer Fahrt (Probe). Ausgang der Probe: ' + W2 && b1.varAn === 'bezugVar:2' && b1.zurueck && b1.ausgang === A2, pz[1] || 'keine Zeile');
  let bN = b1.fahrt ? +b1.fahrt[0] : NaN; const bKm = b1.fahrt ? +b1.fahrt[1].replace(',', '.') : NaN, bV = b1.fahrt ? +b1.fahrt[3] : NaN;
  T.pruefe('Variante 2: Die Fahrt steht mit Dauer UND Herkunft da (Strecke, woher sie kommt, angenommenes Tempo), die gemeldete Fahrt lässt sich öffnen', !!b1.fahrt && bN === b1.L.N && bN === Math.max(1, Math.round(bKm / bV * 60)) && bKm === b1.L.km && b1.fahrt[2] === b1.L.her && /gemeldete Fahrt zu dieser Baustelle/.test(b1.fahrt[2]) && b1.dauerZeile.includes(`${bN} Min.`) && b1.dauerZeile.includes(b1.fahrt[2]) && b1.minB === bN + ' Min.' && b1.ziel, b1.fahrt ? `${bN} Min. = ${b1.fahrt[1]} km einfach bei ${bV} km/h · Herkunft: ${b1.fahrt[2]}` : 'fehlt');
  T.pruefe('Variante 2: Ankunft = Abfahrt + Fahrt, die Abfahrt ist die Minute der Zusage', !!b1.fahrt && b1.fahrt[4] === B.aA && zuMin(b1.fahrt[5]) === zuMin(b1.fahrt[4]) + bN && b1.L.ank === b1.L.abf + b1.L.N && hm(b1.L.ank) === b1.fahrt[5], b1.fahrt ? `${b1.fahrt[4]} Uhr + ${bN} Min. = ${b1.fahrt[5]} Uhr` : 'fehlt');
  T.pruefe(KONTR + ' Uhr, Variante 2: Fahrzeug und Fahrt heißen „erfüllt (Probe)“, die Schranken sind offen', b1.uhr === KONTR && b1.bed.fahrzeug.join(' ') === 'okP erfüllt (Probe) Probe' && b1.bed.fahrt.join(' ') === 'okP erfüllt (Probe) Probe' && !b1.sz.b.fahrzeug && !b1.sz.b.fahrt && b1.drei[1] === 'ja (Probe)', `Fahrzeug und Fahrer: ${b1.bed.fahrzeug[1]} · Fahrt: ${b1.bed.fahrt[1]} · Abfahrt machbar? ${b1.drei[1]}`);
  T.pruefe(KONTR + ' Uhr, Variante 2: Die Person ist unterwegs, noch nicht da. „In Gefahr“ bleibt ' + ALLE + ', die Woche unverändert, die Ankunft ist gerechnet', b1.werte[1].join(' ') === 'In Gefahr ' + ALLE && b1.werte[0][1] === NACH && b1.drei[2] === 'zugesagt, unterwegs' && b1.titel === 'Kontrolle: Ersatz ist unterwegs' && !b1.kran && schild(b1).some(s => s === `Probe · Ankunft ${b1.fahrt ? b1.fahrt[5] : ''} gerechnet`) && !b1.wl.some(s => /Ankunft \d\d:\d\d$/.test(s)) && b1.akt.some(q => q.fig === 'wagen' && q.von === ST[5] && q.bis === (SPAET2 ? b1.L.tA - 4 : ST[6])) && (SPAET2 || b1.akt.some(q => q.fig === 'helm' && q.gang === 'gang' && q.von === ST[6] && q.bis === b1.L.tA)), `${zahl2(b1)} · Stunden: ${b1.drei[2]} · Schild „${schildT(b1)}“`);
  await T.bild('v2-0552-kontrolle'); await T.hin('#tafelR .bzbed', T.klein ? 'center' : 'start'); await T.bild('v2-0552-bedingungen'); await breite('Variante 2, 05:52 Uhr'); await oben();
  if (SPAET2) { b1 = await dauerAuf(10); bN = b1.L.N; T.pruefe('In diesen Daten ist auch die kürzeste Strecke zu weit für den Schichtbeginn: Mit einer eigenen Dauer von 10 Minuten gelingt es', b1.ausgang === 'gelungen' && b1.L.N === 10 && /eigene Dauer, von dir gesetzt/.test(b1.dauerZeile), b1.wort); }
  /* die Ankunft: derselbe Augenblick für Zahlen, Bedingungen und Karte */
  const tA = b1.L.tA, b2 = await zeit(+(tA - .05).toFixed(2)), b3 = await zeit(tA), ANK = hm(b1.L.ank);
  T.pruefe('Variante 2, 0,05 s vor der Ankunft: noch nichts ist gedeckt', b2.werte[0][1] === NACH && b2.werte[1].join(' ') === 'In Gefahr ' + ALLE && !b2.kran && b2.sz.ring && b2.drei[2] === 'zugesagt, unterwegs' && !b2.wieder, `${b2.t} s · ${zahl2(b2)} · Kran steht`);
  T.pruefe('Variante 2, die Ankunft: Im selben Augenblick ist die Woche wieder gedeckt, nichts mehr in Gefahr, der Kran arbeitet, die Stunden sind „gesichert“', b3.uhr === ANK && b3.werte[0][1] === VOR && b3.werte[1].join(' ') === 'In Gefahr 0 Std.' && b3.kv[0][1] === VOR && b3.kv[1].join(' ') === 'In Gefahr 0 Std.' && b3.kran && b3.sz.kran === 1 && !b3.sz.ring && b3.drei[2] === 'gesichert' && schild(b3).includes('Probe · Ankunft ' + ANK) && !b3.wl.some(s => /gerechnet/.test(s)) && b3.wieder && b3.Q.gedeckt === B.nach + b3.L.gerettet, `${b3.t} s = ${b3.uhr} Uhr · ${zahl2(b3)} · Kran arbeitet · Stunden: ${b3.drei[2]} · Schild „${schildT(b3)}“`);
  T.pruefe('Variante 2, die Ankunft: Das Protokoll der Tafel beginnt mit dieser Zeile, mit ihrer Uhrzeit', b3.prot.length > 0 && b3.prot[0][0] === ANK && b3.prot[0][1] && b3.prot[0][2], b3.prot.map(q => q[0]).join(' · '));
  await T.bild('v2-ankunft'); await T.hin('#tafelR .bz3', 'center'); await T.bild('v2-ankunft-tafel'); await oben();
  await tempo(1); const film = await T.js(([a, b]) => window.__b12.film(a, b), [+(tA - 1).toFixed(2), +(tA + .8).toFixed(2)]);
  const nachher = s => s.ged === VOR, einig = s => (s.kran === nachher(s)) && ((s.gef === '0 Std.') === nachher(s)) && (nachher(s) ? !/gerechnet/.test(s.wl) : !s.wl.split('|').includes('Probe · Ankunft ' + ANK)) && ((s.sd === 'gesichert') === nachher(s)) && ((s.uhr === ANK) === nachher(s));
  const fv = film.filter(s => !nachher(s)), fn = film.filter(nachher), uneins = film.filter(s => !einig(s));
  T.pruefe('Variante 2, im laufenden Bild: In jedem Bild stimmen Zahlen, Stunden, Uhr, Kran und Schild am Weg überein ; der Wechsel fällt auf die Sekunde der Ankunft', film.length >= 10 && fv.length >= 4 && fn.length >= 4 && uneins.length === 0 && fv.every(s => s.t < tA + 1e-9) && fn.every(s => s.t >= tA - 1e-9), `${film.length} Bilder, ${fv.length} davor (bis ${fv.length ? fv[fv.length - 1].t.toFixed(2) : '–'} s), ${fn.length} danach (ab ${fn.length ? fn[0].t.toFixed(2) : '–'} s), uneins: ${uneins.length}`);
  const b4 = await zeit(b1.L.tB);
  T.pruefe(BEGINN + ' Uhr, Variante 2: Schichtbeginn, der Posten ist besetzt. Die Stunden sind gesichert, noch nicht geleistet', b4.uhr === BEGINN && b4.titel === 'Schichtbeginn, Posten besetzt' && b4.drei.join(' · ') === 'da (Probe) · ja (Probe) · gesichert' && b4.werte[0][1] === VOR, `${b4.uhr} Uhr · ${b4.titel} · ${b4.drei.join(' · ')}`);
  const b5 = await zeit(ST[7]), b6 = await zeit(ST[8]);
  T.pruefe(U[7][1] + ' Uhr, Variante 2: „Leistung erbracht“, erst jetzt heißen die Stunden „geleistet“', b5.uhr === U[7][1] && b5.titel === 'Leistung erbracht' && b5.drei[2] === 'geleistet' && b4.drei[2] !== 'geleistet', `${b5.uhr} Uhr · ${b5.titel} · Stunden: ${b5.drei[2]}`);
  T.pruefe('Am Ende, Variante 2: „Nachweis eingegangen“, die Woche ist gedeckt wie im Plan, Ausgang gelungen', b6.uhr === U[8][1] && b6.titel === 'Nachweis eingegangen' && b6.werte[0][1] === VOR && b6.werte[1].join(' ') === 'In Gefahr 0 Std.' && b6.ausgang === 'gelungen' && b6.wort === 'gelungen' && b6.akt.some(q => q.fig === 'blatt') && b6.satz.includes(`Am Ende der Schicht: ${ALLE} geleistet`), `${b6.uhr} Uhr · ${zahl2(b6)} · „${b6.wort}“ · ${b6.satz}`);
  await T.bild('v2-ende');
  const sp2 = await T.js(() => window.__b12.spur()), fa9 = await fall('A', bN);
  T.pruefe('Variante 2: Jede Änderung (Zahlen, Zustände, Bedingungen, Schranken, Schritt) hat ihre Zeile mit Uhrzeit im Protokoll, auch die Ankunft', sp2.wechsel.length >= 9 && sp2.ohne.length === 0 && sp2.wechsel.includes(tA) && sp2.sek.includes(tA) && sp2.uhren[sp2.sek.indexOf(tA)] === ANK, `${sp2.wechsel.length} Änderungen bei ${sp2.wechsel.join(' · ')} s, ${sp2.zeilen} Zeilen, ohne Zeile: ${sp2.ohne.length}`);
  T.pruefe('Variante 2: Der volle Rechenkern hat denselben Fall nachgerechnet (Ankunft, verlorene Minuten, Stand der Woche)', !!fa9 && fa9.ankunft === ANK && fa9.verloren === 0 && fa9.gedeckt === B.vor && b6.L.verloren === 0, fa9 && !fa9.fehlt ? `${fa9.minuten} Min. → ${fa9.ankunft} Uhr, verloren ${fa9.verloren} Min., Woche ${stdK(fa9.gedeckt)}` : 'nicht nachgerechnet' + (fa9 ? ': ' + fa9.fehlt : ''));
  /* eine Annahme ändert alles zugleich: am selben Punkt der Zeit hin und zurück */
  const c1 = await zeit(tA + .5); await kl('bezugVar:1', 550); gesetzt++; const c2 = await lies(); await kl('bezugVar:2', 550); gesetzt++; const c3 = SPAET2 ? await dauerAuf(10) : await lies();
  T.pruefe('Eine Annahme ändert Karte, Bedingungen und Zahlen zugleich (bei derselben Sekunde, Variante 2 → 1 → 2)', c1.werte[0][1] === VOR && c1.kran && c1.bed.fahrt[0] === 'okP' && c2.werte[0][1] === NACH && c2.werte[1].join(' ') === 'In Gefahr ' + ALLE && !c2.kran && c2.bed.fahrt[0] === 'aus' && c2.ausgang === 'gescheitert' && !c2.angekommen && !c2.wieder && c3.werte[0][1] === VOR && c3.kran && c3.bed.fahrt[0] === 'okP' && c3.ausgang === 'gelungen' && c1.t === c2.t && c2.t === c3.t, `bei ${c1.t} s: ${zahl2(c1)} → ${zahl2(c2)} → ${zahl2(c3)}`);

  /* ---------- C · die anderen Ausgänge: verspätet, Ausweichlösung, gescheitert ---------- */
  /* ein Ausgang, ganz geprüft: gerechnete Ankunft, verlorene Minuten nach der Tafel des Rechenkerns, Zahlen bei der Ankunft und am Ende */
  const ausgang = async (name, soll, weg) => {
    const a = await lies(), L = a.L, zus = zuMin(weg === 'B' ? B.aB : B.aA), ank = zus + L.N, spaet = Math.max(0, ank - B.von), ger = B.tafel[spaet], verl = B.min - ger, f = await fall(weg, L.N);
    const x = await zeit(L.tA), e = await zeit(ST[8]);
    const zahlOk = verl ? x.werte[1].join(' ') === 'Verloren ' + dauerT(verl) && x.kv[1].join(' ') === 'Verloren ' + dauerT(verl) : x.werte[1].join(' ') === 'In Gefahr 0 Std.';
    T.pruefe(`${name}: Ausgang „${soll[1]}“. Ankunft = Zusage + Fahrt, verloren ist genau, was die Tafel des Rechenkerns für diese Verspätung sagt`, a.ausgang === soll[0] && a.wort === soll[1] && L.abf === zus && L.ank === ank && L.spaet === spaet && L.verloren === verl && L.gerettet === ger && x.uhr === hm(ank) && zahlOk && x.werte[0][1] === stdK(B.nach + ger) && x.Q.gedeckt === B.nach + ger && (direktDa ? !!f && f.verloren === verl && f.gedeckt === B.nach + ger && f.ankunft === hm(ank) : !f || (f.verloren === verl && f.gedeckt === B.nach + ger && f.ankunft === hm(ank))),
      `${hm(zus)} Uhr + ${L.N} Min. = ${hm(ank)} Uhr, ${spaet} Min. nach Schichtbeginn, verloren ${dauerT(verl)}, geleistet ${dauerT(ger)}, Woche ${x.werte[0][1]} · ${zahl2(x)}` + (f ? f.fehlt ? ' · Rechenkern: ' + f.fehlt : ' · vom vollen Rechenkern nachgerechnet' : ''));
    T.pruefe(`${name}: Am Ende nennt der Ausgang die geleisteten und die verlorenen Stunden genau`, e.drei[2] === 'geleistet' && e.satz.includes(`Am Ende der Schicht: ${dauerT(ger)} geleistet`) && (!verl || e.satz.includes(`${dauerT(verl)} verloren`)) && e.titel === 'Nachweis eingegangen' && e.werte[0][1] === stdK(B.nach + ger), e.satz);
    return { a, x, e, verl, ger, spaet, ank };
  };
  await kl('bezugH:km:mittel', 550); gesetzt++; const v1 = await ausgang('Mit dem Auto, mittlere Strecke', ['verspaetet', 'verspätet'], 'A');
  const v1b = await zeit(v1.a.L.tB);
  T.pruefe('Verspätet: Zum Schichtbeginn ist der Posten noch nicht besetzt, der Ersatz ist unterwegs. Erst die Ankunft ändert die Zahlen', v1b.uhr === BEGINN && v1b.titel === 'Schichtbeginn, Ersatz unterwegs' && v1b.werte[1].join(' ') === 'In Gefahr ' + ALLE && v1b.werte[0][1] === NACH && !v1b.kran && v1.a.L.tB < v1.a.L.tA && v1.x.titel === 'Ankunft, verspätet' && v1.x.kran && v1.verl > 0, `${v1b.uhr} Uhr: ${v1b.titel}, ${zahl2(v1b)} · ${v1.x.uhr} Uhr: ${v1.x.titel}, ${zahl2(v1.x)}`);
  await zeit(v1.a.L.tA); await T.bild('verspaetet-ankunft'); await T.hin('#tafelR .bz3', 'center'); await T.bild('verspaetet-tafel'); await breite('verspätet'); await oben();
  await kl('bezugH:km:lang', 550); gesetzt++; const v2 = await ausgang('Mit dem Auto, längste Strecke', ['verspaetet', 'verspätet'], 'A');
  /* eigene Dauer: Die Grenze liegt genau am Schichtbeginn */
  await kl('bezugH:km:kurz', 450); gesetzt++; const g0 = await lies(), bisBeginn = B.von - zuMin(B.aA) - g0.L.N; const g1 = await dauerAuf(B.von - zuMin(B.aA)); await kl('bezugMin:1', 400); gesetzt++; const g2 = await lies();
  T.pruefe('Eigene Dauer: Genau zum Schichtbeginn heißt „gelungen“, eine Minute später „verspätet“ mit den verlorenen Minuten', bisBeginn !== 0 && g1.L.eigen && g1.L.ank === B.von && g1.ausgang === 'gelungen' && /genau zum Schichtbeginn/.test(g1.satz) && g1.L.verloren === 0 && g2.L.ank === B.von + 1 && g2.ausgang === 'verspaetet' && g2.L.verloren === B.min - B.tafel[1] && g2.satz.includes(dauerT(B.min - B.tafel[1]) + ' verloren') && /eigene Dauer, von dir gesetzt/.test(g2.dauerZeile) && g2.eigen, `${g1.L.N} Min. → ${hm(g1.L.ank)} Uhr: ${g1.wort} · ${g2.L.N} Min. → ${hm(g2.L.ank)} Uhr: ${g2.wort}, verloren ${dauerT(g2.L.verloren)}`);
  await kl('bezugMin:0:x', 450); gesetzt++; const g3 = await lies();
  T.pruefe('„Eigene Dauer lösen“: Es gilt wieder die gewählte Strecke', !g3.L.eigen && g3.L.N === g0.L.N && g3.ausgang === A2 && !g3.eigen && g3.varAn === 'bezugVar:2', `${g3.L.N} Min., ${g3.wort}`);
  /* zu Fuß: Dauer und Herkunft stehen da */
  await kl('bezugH:fahrt:fuss', 550); gesetzt++; const f1 = await lies(), fT = await T.js(() => { const e = document.querySelector('#tafelR .bzbed [data-bed="fahrt"] small'), z = e ? /Fußweg \(Probe\): (\d+) Min\. \(([\d,]+) km einfach, ([^,]+), (\d+) km\/h angenommen\)/.exec(e.textContent) : null; return z ? z.slice(1) : null; });
  T.pruefe('Zu Fuß: Dauer und Herkunft stehen da, Fahrzeug und Fahrer sind „erfüllt (Probe)“ ohne Fahrzeug', !!fT && +fT[0] === f1.L.N && f1.L.N === Math.round(+fT[1].replace(',', '.') / B.fuss * 60) && +fT[3] === B.fuss && f1.bed.fahrzeug[0] === 'okP' && f1.L.v === B.fuss, fT ? `${fT[0]} Min. = ${fT[1]} km bei ${fT[3]} km/h · ${fT[2]}` : 'fehlt');
  /* ab 180 Minuten braucht der Weg nach der Regel der App ein Bett: Dann fährt oder geht niemand los, solange keins vergeben ist */
  let v3 = { verl: B.min };
  if (f1.L.N >= 180) { const e3 = await zeit(ST[8]); T.pruefe('Zu Fuß, kürzeste Strecke: Der Weg ist so lang, dass ein Bett nötig ist. Keins ist vergeben, also bleibt die Abfahrt gesperrt: gescheitert, alle Stunden verloren', f1.ausgang === 'gescheitert' && e3.satz.includes(`Weg ${f1.L.N} Min., ein Bett ist nötig und nicht vergeben`) && e3.satz.includes(ALLE + ' verloren') && !e3.angekommen && !e3.wieder && e3.werte[0][1] === NACH, e3.satz); }
  else { v3 = await ausgang('Zu Fuß, kürzeste Strecke', ['verspaetet', 'verspätet'], 'A'); const f2 = await zeit(+(f1.L.tZ + 2).toFixed(2));
    T.pruefe('Zu Fuß: Auf der Karte geht die Person den ganzen Weg, kein Auto fährt', f2.akt.some(q => q.fig === 'helm' && q.gang === 'gang' && q.von === f1.L.tZ && q.bis === f1.L.tA) && !f2.akt.some(q => q.fig === 'wagen'), f2.akt.map(q => `${q.fig} ${q.von}–${q.bis} s`).join(' · ')); }
  /* Ausweichlösung: Weg A sagt ab, Weg B springt ein */
  await kl('bezugH:fahrt:auto', 450); gesetzt++; await kl('bezugH:antwort:b', 550); gesetzt++; const w0 = await zeit(ST[5]), wB = await zeit(ST[5] + 2), wK = await zeit(ST[6]);
  T.pruefe('Ausweichlösung, ' + U[5][1] + ' Uhr: Vorschlag A sagt ab (Probe), Vorschlag B wird angefragt. Die Zusage fehlt wieder, niemand ist unterwegs', w0.titel === 'Absage, Vorschlag B angefragt' && w0.drei.join(' · ') === 'Absage (Probe) · noch offen · in Gefahr' && w0.bed.zusage[0] === 'offen' && wB.akt.some(q => q.fig === 'brief' && q.von === ST[5]) && wB.sz.haupt.some(q => q[0] === 'brief' && q[2] === 'Probe · Anfrage an Vorschlag B') && w0.werte[1].join(' ') === 'In Gefahr ' + ALLE, `${w0.titel} · ${w0.drei.join(' · ')} · Schild „${schildT(wB)}“`);
  T.pruefe('Ausweichlösung, ' + KONTR + ' Uhr: Vorschlag B sagt zu (Probe) und fährt jetzt erst los', wK.uhr === B.aB && wK.drei.join(' · ') === 'da (Probe) · ja (Probe) · zugesagt, unterwegs' && wK.L.abf === zuMin(B.aB) && wK.titel === 'Kontrolle: Vorschlag B ist unterwegs' && wK.werte[1].join(' ') === 'In Gefahr ' + ALLE, `${wK.uhr} Uhr · ${wK.titel} · ${wK.drei.join(' · ')}`);
  const v4 = await ausgang('Vorschlag B mit dem Auto', ['ausweich', 'Ausweichlösung'], 'B');
  await zeit(v4.a.L.tA); await T.bild('ausweich-ankunft'); await T.hin('#tafelR .bz3', 'center'); await T.bild('ausweich-tafel'); await breite('Ausweichlösung'); await oben();
  await kl('bezugH:fahrt:ohne', 550); gesetzt++; const x1 = await zeit(ST[8]);
  T.pruefe('Vorschlag B ohne bestätigte Fahrt: wieder gescheitert, ' + ALLE + ' bleiben in Gefahr, nichts ist angekommen', x1.ausgang === 'gescheitert' && x1.wort === 'gescheitert' && x1.werte[1].join(' ') === 'In Gefahr ' + ALLE && x1.werte[0][1] === NACH && x1.titel === 'Kein Nachweis' && !x1.angekommen && !x1.wieder && !x1.kran, `„${x1.wort}“ · ${zahl2(x1)}`);
  const erreicht = [...new Set([a9.ausgang, b6.ausgang, v1.a.ausgang, v4.a.ausgang])];
  T.pruefe('Alle vier Ausgänge sind in der Probe erreicht worden: gescheitert, gelungen, verspätet, Ausweichlösung', ['gescheitert', 'gelungen', 'verspaetet', 'ausweich'].every(k => erreicht.includes(k)), `verloren: gescheitert ${ALLE} · gelungen 0 Min. · verspätet ${dauerT(v1.verl)}, ${dauerT(v2.verl)} und zu Fuß ${dauerT(v3.verl)} · Ausweichlösung ${dauerT(v4.verl)}`);

  /* ---------- D · alles lässt sich lösen ---------- */
  const d0 = await lies(); await kl('bezugApp', 550); gesetzt++; const d1 = await zeit(ST[6]), sigD = await T.js(() => window.__b12.sig()), pd = await prot();
  T.pruefe('„Zurück auf den Stand der App“: Es gilt wieder Variante 1, jede Sekunde der Probe ist wie am Anfang, der Knopf ist weg', d0.zurueck && d0.eigen && !d1.zurueck && !d1.eigen && d1.varAn === 'bezugVar:1' && sigD === sigV1 && /^Probetag · Annahmen gelöst: Es gilt wieder der Stand der App \(Variante 1\)\. Ausgang der Probe: gescheitert$/.test((pd[pd.length - 1] || [])[1] || '') && d1.werte[1].join(' ') === 'In Gefahr ' + ALLE, `241 Zeitpunkte verglichen: ${sigD === sigV1 ? 'gleich' : 'verschieden'} · ${zahl2(d1)}`);
  await kl('bezugH:fahrt:auto', 450); gesetzt++; const d2 = await lies(); await kl('bezugH:fahrt:ohne', 450); gesetzt++; const d3 = await lies(), sigD3 = await T.js(() => window.__b12.sig());
  T.pruefe('Eine einzelne Annahme lösen: „mit dem Auto“ und zurück auf „nicht bestätigt“ gibt wieder Variante 1', d2.ausgang === A2 && d2.varAn === 'bezugVar:2' && d3.ausgang === 'gescheitert' && d3.varAn === 'bezugVar:1' && sigD3 === sigV1);
  await kl('bezugVar:2', 450); gesetzt++; const pv = await prot(); await T.tu('anleer', 450); const d4 = await lies(), pn = await prot(); gesetzt++;
  T.pruefe('„Zurücksetzen“ im Band der Annahmen löst auch die Annahmen der Bezugsminute', d4.varAn === 'bezugVar:1' && d4.ausgang === 'gescheitert' && pn.length === pv.length + 1 && (await T.js(() => window.__b12.sig())) === sigV1, `Variante ${d4.varAn.slice(-1)}, Ausgang „${d4.wort}“`);
  /* ein Fall aus dem Vergleich in „Alles zeigen“ setzt die Annahmen ; das Fenster zeigt sofort den neuen Stand */
  await T.tu('bezugAlles', 450); const e0 = await T.js(() => [...document.querySelectorAll('#fenster .bzfall')].map(e => [e.dataset.do, e.querySelector('.chip').textContent.trim(), e.classList.contains('an')])); const kB = e0.findIndex(q => q[1] === 'Ausweichlösung');
  await T.klick(`#fenster .bzfall[data-do="bezugSetz:${kB}"]`, 550); gesetzt++; const e1 = await T.js(() => ({ offen: document.getElementById('fenster').open, an: [...document.querySelectorAll('#fenster .bzfall')].findIndex(e => e.classList.contains('an')), ausgang: (document.querySelector('#fenster .bza') || { dataset: {} }).dataset.ausgang, tafel: (document.querySelector('#tafelR .bza') || { dataset: {} }).dataset.ausgang })), pe = await prot();
  T.pruefe('Ein Fall aus „Die Ausgänge im Vergleich“ setzt die Annahmen: Fenster, Tafel und Protokoll zeigen ihn sofort', kB > 0 && e1.offen && e1.an === kB && e1.ausgang === 'ausweich' && e1.tafel === 'ausweich' && /^Probetag · Annahmen gesetzt: Vorschlag B, .*\(Probe\)\. Ausgang der Probe: Ausweichlösung$/.test((pe[pe.length - 1] || [])[1] || ''), (pe[pe.length - 1] || [])[1] || '');
  await T.tu('zu', 300); await kl('bezugApp', 450); gesetzt++;
  const pa = await prot(), ohneWort = pa.filter(q => !/\(Probe\)|so steht es in der App|Annahmen? gelöst/.test(q[1]) || !/Ausgang der Probe: (gelungen|verspätet|Ausweichlösung|gescheitert)$/.test(q[1]) || q[0] !== 'annahme' || q[2] !== 'du' || !q[3]);
  T.pruefe('Jede Annahme steht im Protokoll: mit „(Probe)“ oder „so steht es in der App“, mit dem Ausgang und mit dem Satz dazu', pa.length === gesetzt && ohneWort.length === 0, `${gesetzt} Annahmen gesetzt oder gelöst, ${pa.length} Zeilen im Protokoll, ohne Kennzeichen: ${ohneWort.length}`);
  /* die Legende erklärt die Wörter */
  const leg = await T.js(async () => { const b = [...document.querySelectorAll('button')].find(e => (e.dataset.do === 'legende' || /Legende/.test(e.textContent)) && e.offsetParent); if (!b) return null; b.click(); await new Promise(r => setTimeout(r, 350)); const t = document.getElementById('fenster').textContent; act('zu'); return ['Probetag: Zusage, Abfahrt, Stunden', 'gelungen', 'verspätet', 'Ausweichlösung', 'gescheitert', 'zugesagt, noch nicht machbar', 'gesichert, dann geleistet', '(Probe)'].filter(w => !t.includes(w)); });
  T.pruefe('Die Legende erklärt die Wörter der Probe: die vier Ausgänge, „zugesagt, noch nicht machbar“, „gesichert, dann geleistet“, „(Probe)“', !!leg && leg.length === 0, leg ? (leg.length ? 'fehlt: ' + leg.join(', ') : 'alle acht da') : 'Legende nicht gefunden');
  await ms(300);

  /* ---------- E · die geführte Tour: sechs Halte, 88 Sekunden, Pause und Weiterlaufen ; eine Annahme mitten in der Tour ---------- */
  await T.tu('bezugEnde', 450); await oben();
  const lageT = () => T.js(() => { const R = S.tour, x = R && R.in ? R.in.x : null, s = x ? String(x.s) : '', tf = document.getElementById('tafelR').innerText.replace(/\s+/g, ' ');
    return { bt: S.bezug ? S.bezug.t : null, art: R ? R.art : '', i: R ? R.i : null, inn: R && R.in ? R.in.t : null, d: R && R.in ? R.in.d : null, halt: R ? !!R.halt : null, fertig: R ? !!R.fertig : null, n: R ? R.l.length : 0, dauer: R ? R.dauer : 0, z0: R ? R.z0 : null, haus: S.haus, uhr: document.getElementById('uhrZ').textContent, zaehler: (document.getElementById('tourUhr') || {}).textContent || '',
      satzDa: !!s && tf.includes(s.replace(/\s+/g, ' ').trim()), absage: /abgesagt \(Probe\)\. Vorschlag B ist angefragt/.test(s), gesperrt: /niemand fährt ab|Niemand ist unterwegs/.test(s), ankunft: (/Ankunft um (\d\d:\d\d) Uhr gerechnet/.exec(s) || [])[1] || '', nachweis: (/Der Nachweis über (.+?) ist noch unterwegs/.exec(s) || [])[1] || '', modus: S.modus, tourDa: !!S.tour, bezugDa: !!S.bezug }; });
  const vor0 = await lageT(); await tempo(1); await T.tu('tourBezug', 60); const s0 = await lageT();
  T.pruefe('Tour: Start bei 4,98 s, sechs Halte, zusammen 88 s (Variante 1, so steht es in der App)', s0.art === 'bezug' && s0.z0 === 4.98 && s0.bt >= 4.98 && s0.bt < 5.4 && s0.n === 6 && Math.abs(s0.dauer - 88.02) < .01 && /1:28/.test(s0.zaehler), `Start ${s0.z0} s, ${s0.n} Halte, ${s0.dauer.toFixed(2)} s, Zähler „${s0.zaehler}“`);
  await ms(700); await T.tu('tourHalt', 150); const q1 = await lageT(); await ms(500); const q2 = await lageT(), q3 = await T.js(() => { act('tourHalt'); return S.bezug.t; }); await bis(`!S.bezug || S.bezug.t > ${q3}`, 6000); const q4 = await lageT();
  T.pruefe('Tour: Pause hält die Zeit an ; „Weiter abspielen“ geht am selben Augenblick weiter', q1.halt && q1.bt === q2.bt && q3 === q2.bt && q4.bt > q3 && q4.bt < q3 + 1.5, `steht bei ${q1.bt.toFixed(2)} s, weiter bei ${q3.toFixed(2)} s, dann ${q4.bt.toFixed(2)} s`);
  await tempo(4); const gez = []; let mitte = null, pauseH = null, vorEnde = '';
  for (let n = 0; n < 6; n++) {
    const da = await bis(`S.tour && S.tour.in && S.tour.i === ${n}`, 25000); if (!da) break; await ms(120); const x1 = await lageT(); await ms(250); const x2 = await lageT(); gez.push(Object.assign(x1, { steht: x1.bt === x2.bt && x2.inn > x1.inn }));
    if (n === 2) {   /* Halt 3 liegt vor der Antwort: Jetzt sagt Weg A ab, Weg B springt ein und fährt mit dem Auto */
      await T.tu('tourHalt', 100); await T.tu('bezugH:antwort:b', 200); gesetzt++; await T.tu('bezugH:fahrt:auto', 200); gesetzt++; const y = await lageT(), a = await T.js(() => { const L = BEZUG.lauf(); return { ausgang: L.ausgang, N: L.N, ank: L.ank, gerettet: L.gerettet, verloren: L.verloren }; }); mitte = Object.assign(y, a); await T.tu('tourHalt', 100); }
    if (n === 4) { await T.tu('tourHalt', 120); const y1 = await lageT(); await ms(450); const y2 = await lageT(); await T.bild('tour-halt-5-weg-b'); await T.tu('tourHalt', 120); pauseH = y1.halt && y1.inn === y2.inn && y1.bt === y2.bt; }
    if (n === 5) await tempo(1);
    await bis(`S.tour && (!S.tour.in || S.tour.i !== ${n})`, 12000);
  }
  try { const h = await T.warte(() => { const R = S.tour; return R && !R.in && !R.fertig && R.i >= 6 && S.bezug && S.bezug.t >= 58.6 ? document.getElementById('tourUhr').textContent : false; }, 9000); vorEnde = await h.jsonValue(); } catch (e) { vorEnde = ''; }
  const HEFT = direktDa ? [...[-19, -16, -16, -12, -8].map(m => hm(B.von + m)), hm(B.bis)] : ['05:41', '05:44', '05:44', '05:48', '05:52', '13:30'];   /* Heft: die Abstände zum Schichtbeginn 06:00 Uhr, der letzte Halt am Ende der Schicht */
  T.pruefe('Tour: sechs Halte an den festen Stellen, die Uhr folgt dem Heft, an jedem Halt steht die Karte und der Halt zählt 5,5 s', gez.length === 6 && gez.every((q, n) => Math.abs(q.bt - B.halte[n][0]) < 1e-6 && q.haus === B.halte[n][1] && q.uhr === HEFT[n] && q.steht && q.d === 5.5 && q.satzDa), gez.map((q, n) => `${n + 1}: ${q.bt} s ${q.uhr}`).join(' · '));
  T.pruefe('Tour: Eine Annahme mitten in der Tour (am Halt 3) lässt die Tour weiterlaufen: weiter sechs Halte und 88 s', !!mitte && mitte.tourDa && mitte.n === 6 && Math.abs(mitte.dauer - 88.02) < .01 && mitte.ausgang === 'ausweich' && mitte.i === 2, mitte ? `Ausgang jetzt „${mitte.ausgang}“, ${mitte.n} Halte, ${mitte.dauer.toFixed(2)} s` : 'nicht gesetzt');
  T.pruefe('Tour: Die nächsten Halte sagen sofort, was jetzt gilt: Halt 4 die Absage und Vorschlag B, Halt 5 die gerechnete Ankunft, Halt 6 den Nachweis über die geleisteten Stunden', gez.length === 6 && !!mitte && gez[3].absage && gez[4].ankunft === hm(mitte.ank) && gez[5].nachweis === dauerT(mitte.gerettet) && !gez[2].absage, gez.length === 6 && mitte ? `Halt 5: Ankunft ${gez[4].ankunft} Uhr (gerechnet ${hm(mitte.ank)}) · Halt 6: Nachweis über ${gez[5].nachweis}` : 'Halte fehlen');
  T.pruefe('Tour: Pause im Halt, der Halt zählt nicht weiter', pauseH === true);
  T.pruefe('Tour: Kurz vor dem Ende zeigt der Zähler die ganze Länge von 88 Sekunden', /^1:2[678] \/ 1:28$/.test(vorEnde.trim()), `Zähler „${vorEnde.trim()}“`);
  const fertig = await bis('S.tour && S.tour.fertig', 15000), f9 = await lageT(), n9 = await T.js(() => ({ n: BEZUG.stand().X.n, a: BEZUG.lauf().ausgang }));
  T.pruefe('Tour: Ende bei 60 s, ' + U[8][1] + ' Uhr. Mit Vorschlag B ist der Nachweis eingegangen, der Ausgang heißt Ausweichlösung', fertig && f9.bt === 60 && f9.uhr === U[8][1] && n9.n === 'Nachweis eingegangen' && n9.a === 'ausweich', `${f9.bt} s, ${f9.uhr} Uhr, Schritt „${n9.n}“`); await T.bild('tour-ende-ausweich');
  const zur = await bis('!S.tour && !S.bezug', 9000); await ms(350); const v9 = await lageT();
  T.pruefe('Tour: Am Ende ist die Ansicht von vorher zurück', zur && v9.modus === vor0.modus && !v9.tourDa && !v9.bezugDa);
  await tempo(1); await T.tu('bezugApp', 300); gesetzt++; const zuletzt = await T.js(() => ({ v: BEZUG.variante(), n: window.__b12.prot().length }));
  T.pruefe('Zum Schluss gilt wieder der Stand der App (Variante 1) ; das Protokoll hat jede Annahme der Probe', zuletzt.v === 1 && zuletzt.n === gesetzt, `Variante ${zuletzt.v}, ${zuletzt.n} Zeilen für ${gesetzt} Annahmen`);

  /* ---------- F · die Probe von Hand mit einem Gebäude: Der Fuhrpark sagt, was eingetragen ist und was die Probe annimmt ---------- */
  await T.js(() => { document.getElementById('toast').hidden = true; });   /* der Hinweis „Annahmen gelöst“ von eben soll nicht im Bild stehen */
  await T.tu('bezugFrei:' + ST[6], 600); await T.tu('haus:fuhrpark', 900);
  const fp1 = await T.js(() => { const t = (document.querySelector('#tafelR .teil.halt') || document.getElementById('tafelR')).textContent; return { kein: /kein Fahrzeug eingetragen/.test(t), probe: /Angenommen in der Probe/.test(t) && /keine Fahrt \(so steht es in der App\)/.test(t), frei: /In der Zeit der Schicht frei/.test(t), schein: /Führerschein von /.test(t), diese: ((ZUSATZ.bew.wocheBed || []).find(q => q.key === 'fahrzeug') || {}).diese === 'rot', woche: /in der ganzen Woche/.test(t), nicht: /nicht in dieser/.test(t), ang: /angekommen|wieder gedeckt/.test(t) }; });
  T.pruefe('Fuhrpark in der Probe, Variante 1: „kein Fahrzeug eingetragen“, keine Fahrt angenommen ; die rote Bedingung der Woche gilt ' + (fp1.diese ? 'auch für diese Schicht, und so steht es da' : 'für andere Schichten, nicht für diese'), fp1.kein && fp1.probe && fp1.frei && fp1.schein && fp1.woche && fp1.nicht === !fp1.diese && !fp1.ang);
  await T.bild('fuhrpark-variante-1'); await breite('Fuhrpark von Hand'); await T.tu('raus', 300); await T.tu('bezugEnde', 400);
  schreib();
});
process.exit(gut ? 0 : 1);
