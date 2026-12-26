/* ---------- ANFAHRT: Was von einer Schicht bleibt, wenn der Ersatz erst hinkommen muss ----------
   Der Rechenkern der App liest keine Fahrzeiten: Läuft eine Schicht schon, rechnet er so, als stünde der Ersatz sofort auf der Baustelle.
   Darum stehen hier drei Zeiten nebeneinander: die Zeit bis zum Schichtende, die Ankunft, und was davon noch machbar ist.
   Die Fahrzeit einer Person zu einer Baustelle: deine Angabe (0 = schon vor Ort) ; sonst von der App gelesen ; sonst aus der Entfernung mit dem Tempo der App geschätzt ; sonst fehlt sie.
   Fehlt sie, bleibt „machbar“ offen: Es wird nichts geraten, und keine Stunde gilt als gesichert. */
const ANFAHRT = window.ANFAHRT = (() => {
  const JZ = () => ZUSATZ.kern.jetzt, L = x => (Array.isArray(x) ? x : []), uhr = t => KERN.berlinTeile(t).uhr;
  /* genau, ohne Runden: 42 Min. · 5 Std. 12 Min. */
  const dauer = m => { const v = Math.round(m), h = Math.floor(v / 60); return !v ? '0 Std.' : v < 60 ? v + ' Min.' : h.toLocaleString('de-DE') + ' Std.' + (v % 60 ? ' ' + (v % 60) + ' Min.' : ''); };
  /* Die Rechnung selbst: Schicht von–bis, Stand jetzt, Fahrt in Minuten (null = nicht gelesen), Puffer der App vor dem Schichtbeginn.
     bis zum Ende = Schichtende − jetzt (oder − Beginn, wenn sie noch kommt). Ankunft = Abfahrt + Fahrt, Abfahrt nie vor jetzt. machbar = Arbeitszeit von der Ankunft bis zum Ende, ohne Pause (Regel der App) ; nach dem Ende: 0. */
  function zeit(von, bis, jetzt, fahrt, puffer = 0) {
    const beginn = Math.max(von, jetzt), frei = Math.max(0, bis - beginn); if (fahrt == null) return { frei, ab: null, an: null, mach: null };
    const ab = fahrt ? Math.max(jetzt, von - fahrt - puffer) : beginn, an = ab + fahrt; return { frei, ab, an, mach: an >= bis ? 0 : RECHNER.arbeitAb(von, bis, an) };
  }
  const person = (q, s) => { const r = KOSTEN.reise(q.p, s.b, q.fahrt ? q.fahrt.min : null); return { p: q.p, fn: q.fn, r, ...zeit(s.von, s.bis, JZ(), r.min, FPUFFER()) }; };
  /* Eine Schicht des Vorschlags. s.min = Minuten, wie der Kern sie rechnet (alle Plätze, ohne Anfahrt). Ein Team beginnt erst, wenn die letzte Person da ist: So rechnet auch der Kern eine Verspätung. */
  function schicht(s) {
    const l = L(s.bes).filter(q => q.p >= 0).map(q => person(q, s)), ganz = RECHNER.arbeitAb(s.von, s.bis, s.beginn), pl = ganz > 0 ? s.min / ganz : 1, laeuft = s.von < JZ();
    if (l.some(x => x.an == null)) return { s, l, laeuft, pl, an: null, mach: null, verl: 0, wartet: s.min };
    const an = l.length ? Math.max(...l.map(x => x.an)) : null, mach = an == null ? s.min : Math.min(s.min, Math.round(pl * (an >= s.bis ? 0 : RECHNER.arbeitAb(s.von, s.bis, an)))); return { s, l, laeuft, pl, an, mach, verl: s.min - mach, wartet: 0 };
  }
  /* ---------- Nicht mehr zu erreichen ----------
     Wer erst nach dem Ende ankäme, wird für diese Schicht nicht gefragt: kein Schritt, keine Fahrt, keine Kosten. EINE Regel für jeden Vorschlag, für „Vom Ziel her“ und für „Der beste Plan“.
     zuSpaet(s) : jemand müsste hin, jede Fahrzeit ist da, und der Letzte käme nach dem Ende. Fehlt eine Fahrzeit, wird nichts gestrichen: Dann weiß es niemand.
     nurErreichbar(x) : derselbe Vorschlag ohne diese Schichten und ohne die Personen und Fahrzeuge, die nur für sie gebraucht würden. x.ur = wie der Rechenkern ihn nennt: Die Stunden (plan, STUNDEN) zählen weiter alles.
     Eine kürzere Fahrzeit (Probe) holt die Schicht zurück. Bleibt keine Schicht übrig, steht der Vorschlag noch da, damit du die Fahrzeit ändern kannst, aber er ist nicht zu übernehmen (umsonst). */
  const zuSpaet = s => L(s.bes).some(q => q.p >= 0) && schicht(s).mach === 0, alle = x => L(x && (x.ur || x).wahl);
  function nurErreichbar(x) {
    if (!x || x.statisch) return x; const u = x.ur || x, da = L(u.wahl).filter(s => !zuSpaet(s)); if (da.length === L(u.wahl).length) return u; if (!da.length) return { ...u, ur: u, umsonst: 1 };
    return { ...u, ur: u, wahl: da, p: L(u.p).filter(p => da.some(s => s.bes.some(q => q.p === p))), f: L(u.f).filter(f => da.some(s => s.fz && s.fz.art !== 'bleibt' && s.fz.f === f)) };
  }
  /* Ein ganzer Vorschlag: voll = wie der Kern rechnet ; verl = was die Anfahrt kostet ; wartet = Minuten, für die keine Fahrzeit da ist */
  function plan(x) { const l = alle(x).map(schicht), sum = f => l.reduce((n, q) => n + f(q), 0), spaet = l.filter(q => q.verl > 0).sort((a, b) => a.an - b.an); return { l, voll: sum(q => q.s.min), verl: sum(q => q.verl), wartet: sum(q => q.wartet), mach: sum(q => q.mach || 0), nWartet: l.filter(q => q.wartet).length, nWeg: l.filter(q => q.mach === 0).length, erst: spaet[0] || null, gesch: l.some(q => q.verl > 0 && q.l.some(p => p.r.art === 'geschaetzt')) }; }
  /* Wird die Zeit knapp? Eine Schicht läuft schon, der Ersatz käme zu spät, die Fahrzeit fehlt, oder du hast eine Fahrzeit eingetragen: Dann bleibt die Tabelle stehen, auch bei 0 Minuten, damit du die Angabe wieder ändern kannst. */
  const eng1 = q => q.l.length > 0 && (q.laeuft || q.verl > 0 || q.wartet > 0 || q.l.some(p => p.r.art === 'angabe')), knapp = A => !!A && A.l.some(eng1);
  /* wovon die Anfahrt abhängt: Ändert sich das, werden die Vorschläge neu geschrieben */
  const stand = () => AN.kmh + '|' + JSON.stringify(AN.geld.km) + '|' + JSON.stringify(AN.geld.min);
  /* woher die Fahrzeit kommt, in Worten */
  const ausKm = w => KOSTEN.kmT(w.km) + ' mit ' + AN.kmh + ' km/h' + (w.art === 'annahme' ? ' (deine Entfernung)' : w.art === 'eigen' ? ' (Entfernung aus eigener Tankanfrage)' : w.art === 'gemessen' ? ' (Strecke im Wochenplan gemessen)' : ' (Entfernung nach ' + (w.n > 1 ? w.n + ' Fahrten' : '1 Fahrt') + ' der Kollegen)');
  const quelle = r => (r.art === 'angabe' ? (r.min ? 'Fahrzeit ' + dauer(r.min) + ', deine Angabe' : 'schon vor Ort, deine Angabe') : r.art === 'gelesen' ? 'Fahrzeit ' + dauer(r.min) + ', von der App gelesen' : r.art === 'geschaetzt' ? 'Fahrzeit ' + dauer(r.min) + ', geschätzt: ' + ausKm(r.w) : r.w.km == null ? (KOSTEN.kmGelesen() ? 'Fahrzeit fehlt: Für diese Person und diese Baustelle ist keine Entfernung eingetragen' : 'Fahrzeit nicht gelesen: Für diese Person und diese Baustelle kennt die App keine Entfernung') : 'Fahrzeit nicht gelesen: Das Tempo der App fehlt');
  const wort = r => ({ angabe: 'deine Angabe', gelesen: 'gelesen', geschaetzt: 'geschätzt', fehlt: 'fehlt' }[r.art]);
  /* Bis wann zu entscheiden ist: spätestens zur Abfahrt der ersten Person (Beginn − Fahrzeit − Puffer), nicht erst zum Schichtbeginn. s.spaet = Frist des Kerns, ohne Fahrzeit */
  const bis = s => Math.min(s.spaet == null ? s.beginn : s.spaet, ...L(s.bes).filter(q => q.p >= 0).map(q => person(q, s).ab).filter(t => t != null));
  /* die Stunden eines Schritts, so wie sie zu schaffen sind */
  const std1 = s => { const q = schicht(s); return q.wartet ? 'bis zu ' + stdM(s.min) + ', Fahrzeit fehlt' : q.verl ? (q.mach ? dauer(q.mach) + ' machbar, Ankunft gegen ' + uhr(q.an) + ' Uhr' : 'nicht mehr zu erreichen') : stdM(s.min); };
  const feld = (p, b) => { const r = KOSTEN.reise(p, b), a = AN.geld.min[p + '|' + b]; return `<label class="feld anff">Fahrzeit (Probe)<input type="number" inputmode="numeric" min="0" max="2880" step="5" data-geld="min:${p}|${b}" value="${a == null ? '' : a}" placeholder="${r.min == null ? 'fehlt' : r.min}"><span>Min.</span></label>`; };
  /* eine Zeile der Tabelle: eine Person in einer Schicht */
  function zeile(q, s, mitFeld) {
    const an = q.an == null ? KOSTEN.fzWort() : q.an >= s.bis ? 'erst ' + uhr(q.an) + ' Uhr, nach dem Ende' : uhr(q.an) + ' Uhr', mach = q.mach == null ? 'wartet auf die Fahrzeit' : q.mach ? dauer(q.mach) : '0 Std.';
    return `<div class="anfz" data-anf="${q.p}|${s.id}" data-zeit="${q.frei}" data-an="${q.an == null ? '' : uhr(q.an)}" data-mach="${q.mach == null ? 'wartet' : q.mach}" data-quelle="${q.r.art}"><p><b>${NM(q.p)}</b><small>${s.bn || 'Baustelle'} · ${zeitW(s.von, s.bis)}</small></p><dl><div><dt>Zeit bis Schichtende</dt><dd>${dauer(q.frei)}</dd></div><div class="${q.an == null ? 'ge' : ''}"><dt>Ankunft${q.an != null && q.r.art === 'geschaetzt' ? ', geschätzt' : ''}</dt><dd>${an}</dd></div><div class="${q.mach == null ? 'ge' : q.mach ? 'gr' : 'ro'}"><dt>Machbar</dt><dd>${mach}</dd></div></dl><small class="anfq">${quelle(q.r)}${q.mach != null && q.mach && s.bis - q.an > 360 ? '. Die Pause ist abgezogen' : ''}.</small>${mitFeld ? feld(q.p, s.b) : ''}</div>`;
  }
  /* Die Tabelle: zuerst nur, wo die Zeit knapp ist (die Schicht läuft schon, der Ersatz käme zu spät, oder die Fahrzeit fehlt). Der Rest in einem Satz. */
  function tafel(wahl, o = {}) {
    const A = plan({ wahl }), eng = A.l.filter(eng1), rest = A.l.filter(q => q.l.length && !eng.includes(q)), n = eng.reduce((a, q) => a + q.l.length, 0); if (!eng.length && !rest.length) return '';
    const team = q => (q.l.length > 1 && q.mach != null ? `<p class="kleinp">Das Team beginnt, wenn die letzte Person da ist: zusammen ${dauer(q.mach)}.</p>` : ''), zeig = eng.slice(0, o.max || 4), mehr = eng.slice(zeig.length), z = q => q.l.map(p => zeile(p, q.s, !o.ohneFeld)).join('') + team(q);
    return `<div class="anft" data-anft="${n}">${eng.length ? `<h4>Kommt der Ersatz noch rechtzeitig?</h4>${zeig.map(z).join('')}${mehr.length ? `<p class="kleinp">Dazu ${zahl(mehr.length, 'weitere Schicht', 'weitere Schichten')} mit offener Anfahrt.</p>` : ''}` : ''}${rest.length ? `<p class="kleinp" data-puenktlich="${rest.length}">${eng.length ? (rest.length === 1 ? 'Die andere Schicht beginnt' : 'Die anderen ' + rest.length + ' Schichten beginnen') : (rest.length === 1 ? 'Die Schicht beginnt' : 'Alle ' + rest.length + ' Schichten beginnen')} erst später: Wer rechtzeitig losfährt, ist pünktlich da.</p>` : ''}</div>`;
  }
  /* Alle Fahrten eines Vorschlags, je Person und Baustelle, mit der Fahrzeit und einem Feld für deine Angabe */
  function fahrten(wahl) {
    const m = new Map(); for (const q of plan({ wahl }).l) for (const p of q.l) { const k = p.p + '|' + q.s.b, e = m.get(k) || { p: p.p, b: q.s.b, bn: q.s.bn, r: p.r, n: 0, ab: Infinity }; e.n++; if (p.ab != null) e.ab = Math.min(e.ab, p.ab); m.set(k, e); } const l = [...m.values()];
    return { l, fehlt: l.filter(e => e.r.min == null).length, gesch: l.filter(e => e.r.art === 'geschaetzt').length, html: l.map(e => `<div class="log oz" data-fahrt="${e.p}|${e.b}" data-quelle="${e.r.art}" style="--t:${e.r.min == null ? C.gelb : C.lila}"><i class="pkt" style="color:${e.r.min == null ? C.gelb : C.lila}"></i><span>${NM(e.p)} → ${e.bn || 'Baustelle'}<br><small>${quelle(e.r)} · ${zahl(e.n, 'Schicht', 'Schichten')}${e.ab < Infinity ? ' · Abfahrt spätestens ' + (e.ab <= JZ() ? 'sofort' : uhrM(e.ab) + ' Uhr') : ''}</small>${feld(e.p, e.b)}</span></div>`).join('') };
  }
  /* Je Baustelle: ist die Fahrzeit bekannt, geschätzt, oder fehlt sie? */
  function jeBaustelle(wahl) {
    const m = new Map(); for (const e of fahrten(wahl).l) { const x = m.get(e.b) || { b: e.b, bn: e.bn, bekannt: 0, geschaetzt: 0, fehlt: 0, min: [] }; x[e.r.art === 'geschaetzt' ? 'geschaetzt' : e.r.art === 'fehlt' ? 'fehlt' : 'bekannt']++; if (e.r.min != null) x.min.push(e.r.min); m.set(e.b, x); }
    const ohne = [...new Map(L(wahl).filter(s => !L(s.bes).length && !m.has(s.b)).map(s => [s.b, s.bn])).values()], l = [...m.values()]; return { l, ohne, html: l.map(x => { const a = Math.min(...x.min), z = Math.max(...x.min), t = x.min.length ? (a === z ? dauer(z) : dauer(a) + ' bis ' + dauer(z)) : '', w = x.fehlt && x.min.length ? 'zum Teil nicht gelesen' : x.fehlt ? 'nicht gelesen' : x.geschaetzt ? 'geschätzt' : 'bekannt'; return `<div class="split anfb" data-fzb="${x.fehlt ? 'fehlt' : x.geschaetzt ? 'geschaetzt' : 'bekannt'}"><span>${x.bn || 'Baustelle'}</span><strong class="${x.fehlt ? 'ge' : ''}">${t ? t + ', ' : ''}${w}</strong></div>`; }).join('') + (ohne.length ? `<p class="kleinp">${und(ohne.map(n => n || 'Baustelle'))}: Dort braucht es niemand Neues, nur das Fahrzeug würde wechseln.</p>` : '') };
  }
  /* Der Satz für die Karte und das Fenster des Ja: so viele Stunden sind mit der Anfahrt zu schaffen. A = plan(x), ger = Minuten des Kerns */
  const satz = o => { const A = o.anf; if (!A || (!A.verl && !A.wartet)) return ''; const lang = A.erst ? A.erst.l.reduce((m, p) => (p.an != null && p.an >= m.an ? p : m)) : null; return [A.verl ? 'Die Anfahrt ist abgezogen' + (lang ? `: ${dauer(lang.r.min)} Fahrt${lang.r.art === 'geschaetzt' ? ', geschätzt' : ''}, Ankunft gegen ${uhr(A.erst.an)} Uhr` : '') : '', A.wartet ? `Für ${zahl(A.nWartet, 'Schicht', 'Schichten')} (${stdM(A.wartet)}) ist die Fahrzeit nicht gelesen: So viel davon übrig bleibt, wartet darauf` : ''].filter(Boolean).join('. ') + '.'; };
  /* Die Zeilen der Karte auf der ersten Seite. Nie Stunden, von denen die Anfahrt noch abgeht: Läuft die Schicht schon, stehen die machbaren Stunden und die Ankunft da ; fehlt die Fahrzeit, nur „bis zu“. */
  function kartenZeilen(o, n, alle) {
    const A = o.anf || { verl: 0, wartet: 0, nWeg: 0 }, h = komma(o.std) + ' Std.', da = (A.l ? A.l.length : n) - (A.nWeg || 0), wie = alle > 1 && n ? ` (${da} von ${alle} Schichten)` : '', sicher = o.std - o.si <= .04, wort = sicher ? 'gerettet' : 'zu retten', z = [];
    z.push([A.wartet ? `bis zu ${h}${wie}: ${KOSTEN.fzWort()}` : `${h} ${wort}${A.verl ? ', Anfahrt abgezogen' : ''}${wie}`, A.wartet ? 'w' : 'ok']);
    if (A.erst) z.push([`${n > 1 ? 'erste Ankunft' : 'Ankunft'} gegen ${uhr(A.erst.an)} Uhr${A.gesch ? ', geschätzt' : ''}`, 'w']); else if (A.wartet && A.l.some(q => q.laeuft && q.wartet)) z.push(['Die Schicht läuft schon: Ankunft offen', 'w']);
    if (A.nWeg) z.push([`${zahl(A.nWeg, 'Schicht ist', 'Schichten sind')} nicht mehr zu erreichen`, 'x']); return z;
  }
  return { kartenZeilen, zeit, person, schicht, zuSpaet, alle, nurErreichbar, plan, knapp, bis, stand, dauer, quelle, wort, std1, tafel, fahrten, jeBaustelle, satz, uhr };
})();
