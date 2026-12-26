/* ---------- Josan antwortet in der Stadt (Zeile 15, Compte 2, C2-ANTWORTEN, 23.12.2026) ----------
   Die Frage bleibt hier: Die Antwort steht im selben Fenster, mit Herkunft und Uhrzeit, und jeder Knopf öffnet die richtige Stelle.
   Zuerst die Zahlen, die die Stadt selbst zeigt (UEBER.kz, Bahnhöfe, Stand der Lesung): derselbe Text wie auf der Tafel, nie eine zweite Rechnung.
   Dann Josan in der App, mit der Lesung, die hier zu sehen ist (app: planspielFassung/josanStadt/vertrag.js). Weiß es keiner, öffnet sich der Assistent wie bisher (josan.js#schicken).
   Ohne die Marke der App (Schalter planspiel:josan_antwort_1223 aus) bleibt alles, wie es war. Nichts wird geschrieben. */
const JOSANHIER = (() => {
  const MARKE = 'josan-planspiel-josan-an', FRAGE = 'josan-hier', STAND = 'josan-hier-stand', GEDULD = 1500, RECHNET = 60000;
  const da = () => { try { return parent !== window && parent.location.origin === location.origin && sessionStorage.getItem(MARKE) === '1'; } catch (e) { return false; } };
  const rein = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const gross = t => String(t).charAt(0).toUpperCase() + String(t).slice(1);
  const flach = t => String(t || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const zeit = iso => { const d = new Date(iso || NaN); if (isNaN(d)) return ''; const t = Object.fromEntries(new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).formatToParts(d).map(p => [p.type, p.value])); return `${t.day}.${t.month}.${t.year}, ${t.hour}:${t.minute} Uhr`; };
  let NR = 0, Z = null, uhr = 0, GAB = null;   /* Z = was gerade im Fenster steht: { frage, stand: 'liest' | 'da', a } */

  /* ---------- Was die Stadt selbst weiß ---------- */
  const kz = k => () => { const q = UEBER.kz(k); return q ? { titel: `${q.t}: ${q.w.replace(/\.$/, '')}.`, html: `<p>${gross(q.u).replace(/[.\s]+$/, '')}.</p>`, knoepfe: q.v && q.v.some(v => v.l.length) ? [{ text: 'Alle Schichten dazu', tun: `uebK:${k}:0` }] : [], quelle: 'Die Woche in Zahlen, auf der Tafel dieser Stadt' } : null; };
  /* „Was brennt?“ ist die Liste der Tafel: dieselbe Reihenfolge, dieselben Worte, dieselben Stunden */
  /* Beim Öffnen ist der zweite Teil noch unterwegs (BALD): Das Fenster sagt es, und die Antwort kommt von selbst, sobald er da ist (teile/e1-direkt.js: frei, sicht, zeig). */
  const wartet = was => ({ wartet: true, titel: `${was} werden gerade gelesen.`, html: '<p>Die Antwort kommt gleich von selbst. Du musst nichts tun.</p>', quelle: 'diese Stadt, wird gelesen' });
  /* Steht Smart offen, sagt Wily dessen ersten Fall ; Lohn und QM haben sonst ihre eigene Tafel: Wily sagt, was dort zuerst steht, nie den Fall eines anderen (FONCTIONS-2, 25.12.2026) */
  const eigenZ = () => { const p = S.profil, h = p === 'lo' && typeof LOHNHAUS !== 'undefined' ? LOHNHAUS : p === 'qm' && typeof QMLEIT !== 'undefined' ? QMLEIT : null; try { return (p === 'lo' && h && h.zuerst()) || (typeof SMARTTAFEL !== 'undefined' && SMARTTAFEL.erste && SMARTTAFEL.erste()) || (h && h.zuerst()) || null; } catch (e) { return null; } };
  /* Der erste Fall trägt seinen Knopf gleich hier (loesen.js): dieselbe Lösung wie am offenen Fall */
  const zoneF = f => { try { return typeof ZAHLEN !== 'undefined' && ZAHLEN.loesFall ? ZAHLEN.loesFall(f) || '' : ''; } catch (e) { return ''; } };
  const brennt = () => {
    const e = eigenZ(); if (e) return { titel: e.titel, html: e.zone || '', knoepfe: e.tun ? [{ text: e.wort, tun: e.tun }] : [], quelle: e.quelle };
    if (BALD && UNGELESEN.has('faelle')) return wartet('Die Fälle');
    if (UNGELESEN.has('faelle')) return { titel: `Die Fälle ${NGSIND}. Was heute brennt, ist deshalb nicht bekannt.`, quelle: 'die Fälle dieser Stadt' };
    const lf = faelle(), mein = KLAR.leitung(S.profil) ? [] : lf.filter(f => f.werc === S.profil), o = [...UEBER.ordne(mein), ...UEBER.ordne(lf.filter(f => !mein.includes(f)))];   /* wie auf der Tafel: zuerst, was bei dieser Person liegt */ if (!o.length) return { titel: 'Bei dir ist gerade kein Fall offen.', quelle: 'die Fälle dieser Stadt' };
    const n = o.filter(q => q.st < 2).length, z = o.slice(0, 5), hs = v => (v ? komma(v) + ' Std.' : ''), wann = n === 1 ? '1 davon jetzt oder bis morgen' : n ? `${n} davon jetzt oder bis morgen` : 'keiner davon bis morgen', dir = mein.length ? `, bei ${mein.length === o.length ? (o.length === 1 ? 'ihm' : 'allen') : mein.length} bist du dran` : '';
    return { titel: `${zahl(o.length, 'Fall ist', 'Fälle sind')} offen, ${wann}${dir}. Zuerst: ${String(KLAR.titel(o[0].f)).replace(/\.$/, '')}.`, html: `${zoneF(o[0].f)}<div class="liste">${z.map(({ f }) => `<button class="zeile folge" data-do="josanZu:${f.id}"><i class="pkt" style="color:${f.z === 'x' ? C.rot : C.gelb}"></i><strong>${KLAR.titel(f)}<small>${gross(UEBER.zeit(f))}</small><small>${gross(UEBER.folge(f))} · dran: ${(f.f.lage || {}).wer || f.wer}</small></strong><span class="st">${hs(UEBER.stunden(f))}${ico('next')}</span></button>`).join('')}</div>${o.length > z.length ? `<p class="kleinp">Dazu ${o.length - z.length === 1 ? 'ein weiterer Fall' : o.length - z.length + ' weitere Fälle'} auf der Tafel.</p>` : ''}`, quelle: 'die offenen Fälle auf der Tafel dieser Stadt' };
  };
  /* Eine Kachel des Überblicks: ihr Name, ihre Zahl, ihre ersten Einträge; der Knopf öffnet ihre ganze Liste */
  const kachel = (k, rx, name) => () => {
    const v = UEBER.ansicht(k), i = Math.max(0, rx ? v.findIndex(q => rx.test(q.n)) : 0), a = v[i]; if (!a || (rx && !rx.test(a.n))) return null; const n = UEBER.wieviel(a), was = name || a.n;
    if (n == null && BALD) return wartet('Die Angaben dazu');
    if (n == null) return { titel: `${was}: ${NGW}.`, html: a.warum ? `<p>${a.warum}</p>` : '', quelle: 'der Überblick dieser Stadt' };
    const l = (a.l || []).slice(0, 5), rest = v.filter((q, j) => j !== i && UEBER.wieviel(q) != null).map(q => `${q.n}: ${UEBER.wieviel(q)}`).join(', ');
    return { titel: `${was}: ${n || 'keine'}${a.von ? ' ' + a.von : ''}.`, html: (l.length ? `<div class="jol">${l.map(q => `<p><b>${KLAR.fkt(q.t)}</b>${q.u ? `<small>${KLAR.fkt(q.u)}</small>` : ''}</p>`).join('')}</div>` : '') + (n > l.length && l.length ? `<p class="kleinp">Dazu ${n - l.length} weitere.</p>` : '') + (rest ? `<p class="kleinp">${rest}.</p>` : ''), knoepfe: n ? [{ text: 'Ganze Liste ansehen', tun: `ueb:${k}:${i}` }] : [], quelle: 'der Überblick dieser Stadt' };
  };
  const gare = nr => () => bahnhofA('g' + nr);
  /* „Wie viele / welche Schichten sind unbesetzt?“ beginnt mit der Zahl: genau die Schichten, die am Bahnhof „Geplant“ hängen */
  const unbesetzt = () => {
    const a = bahnhofA('g2'), l = HAUS.g2 ? HAUS.g2.r[1][3] : []; if (!a || /nicht gelesen/.test(a.titel)) return BALD ? wartet('Die Schichten') : a;
    return { ...a, titel: l.length ? `${zahl(l.length, 'Schicht ist', 'Schichten sind')} diese Woche unbesetzt oder nicht voll besetzt.` : 'Diese Woche ist jede Schicht besetzt.', html: `<p>${a.titel}</p>` + (l.length ? `<div class="jol">${l.slice(0, 5).map(d => `<p><b>${KLAR.fkt(OBJ[d].n)}</b>${OBJ[d].u ? `<small>${KLAR.fkt(OBJ[d].u)}</small>` : ''}</p>`).join('')}</div>` + (l.length > 5 ? `<p class="kleinp">Dazu ${l.length - 5} weitere.</p>` : '') : '') + a.html };
  };
  const EIGEN = [
    [/^welche baustellen (sind|laufen|arbeiten)( heute| gerade)*( aktiv)?$|^wo (wird|arbeiten wir) heute( gearbeitet)?$/, kachel('orte', null, 'Baustellen heute')],
    [/^(welche|wie viele) schichten sind( heute| gerade| diese woche| noch)* (unbesetzt|nicht besetzt|offen besetzt)$|^welche schichten sind( heute| gerade| diese woche| noch)* (offen|frei)$/, unbesetzt],
    [/^(welche|wie viele) schichten sind( diese woche| noch)* nicht bestatigt$/, gare(3)],
    [/^welche ist zeiten (sind|fehlen)( noch)?( offen)?$/, gare(4)],
    [/^(wie viele|welche) (leistungsnachweise|ln) fehlen( noch| uns| diese woche)*$/, kachel('ln', null, 'Fehlende Leistungsnachweise dieser Woche')],
    [/^welche (scheine|nachweise|dokumente|unterlagen) (sind (abgelaufen|ungultig|zu klaren)|fehlen)$/, kachel('papier', null, 'Nachweise zu klären')],
    [/^welche (scheine|nachweise|dokumente|unterlagen) laufen (bald |demnachst )?ab$/, kachel('papier', /Frist/, 'Nachweise mit Frist')],
    [/^was ist (im|beim|in der) (qm|qualitatsmanagement) offen$/, kachel('qm', null, 'Meldungen zu prüfen')],
    [/^(welche|wie viele) fahrzeuge sind( heute| gerade)* unterwegs$|^wer fahrt( heute)? welches (fahrzeug|auto)$/, kachel('autos', null, 'Fahrzeuge heute')],
    [/^wer hat( fur den plan)?( noch)? keine? (unterkunft|bett)$|^wer braucht( noch)? (eine unterkunft|ein bett)$/, kachel('betten', /gebraucht/, 'Personen, die noch ein Bett brauchen')],
    [/^(wie viele )?(kraftstoff|tank) ?anfragen (sind|warten)( noch)?( offen)?$/, kachel('tank', null, 'Offene Tankanfragen')],
    [/^(was|wo) brennt( es)?( heute| jetzt| gerade| diese woche| bei uns| bei mir| am meisten| im plan)*$|^was ist( heute| jetzt| gerade)*( am)? (dringend|dringendsten|kritisch|wichtigsten)$|^was droht( heute| uns| diese woche)*$|^(welche|wie viele) falle sind( heute| gerade| jetzt| noch)* (offen|dringend)$|^gibt es( heute| gerade)*( probleme| etwas dringendes)$|^was (muss|soll) (ich|man) (heute |jetzt )?zuerst (tun|machen|losen)$/, brennt],
    [/^(wie viele|welche) (stunden|schichten) (fehlen|sind (noch )?offen)( uns)?( noch)?( diese woche| bis sonntag)?$|^wie gross ist (die|unsere) (netto ?)?lucke( diese woche| noch)?$|^was bleibt (noch )?offen$/, kz('luecke')],
    [/^(welche|was fur) (bedingungen|grunde|ursachen) (blockieren|halten|kosten)( uns)?( die)?( meisten)? ?(stunden|schichten)?( auf)?$|^was (blockiert|bremst|halt)( uns)?( am meisten)?( auf)?( diese woche)?$|^woran (hangt|liegt|hakt)( es)?( am meisten| gerade)*$|^warum fehlen( uns)?( so viele)? stunden$|^was ist (die|unsere) (grosste|haupt) ?(ursache|blockade|bremse)( diese woche)?$/, kz('blockade')],
    [/^wie viele stunden (haben wir|sind|wurden)( diese woche| seit montag)? (gearbeitet|geleistet)( worden)?$|^wie viel (wurde|haben wir)( schon| diese woche)* (gearbeitet|geleistet)$|^geplant (und|gegen) (gearbeitet|geleistet)$/, kz('planIst')],
  ];
  const bahnhof = n => {
    const m = /^(?:warum ist (?:der bahnhof )?(.+?) (?:rot|gelb|offen|nicht fertig)|wie steht es (?:mit|bei|um) (?:dem bahnhof )?(.+)|was hakt (?:bei|am bahnhof) (.+))$/.exec(n), w = m && (m[1] || m[2] || m[3]); if (!w) return null;
    return bahnhofA(Object.keys(BHF).find(k => flach(BHF[k].n) === (w === 'besetzt' ? 'geplant' : w)));
  };
  const bahnhofA = k => {
    if (!k || !BHF[k]) return null; const b = BHF[k], ng = /nicht gelesen/.test(b.x || '');
    return { titel: b.x.startsWith(b.n) ? b.x : `${b.n}: ${b.x}`, html: !ng && b.g.length ? `<p>Der Grund: ${b.g.map(q => `${KLAR.fkt(q[0])} (${zahl(q[1], 'Schicht', 'Schichten')})`).join(', ')}.</p>` : '', knoepfe: [{ text: `Bahnhof „${b.n}“ ansehen`, tun: 'haus:' + k }], quelle: `${HAUS[k].n}, diese Woche` };
  };
  const alter = n => { if (!/^wie (aktuell|frisch|alt) (ist|sind) (der zwilling|die stadt|das planspiel|die daten|die zahlen)$|^(ist|sind) (die stadt|die daten|die zahlen) aktuell$|^von wann (ist|sind) (der stand|die daten|die zahlen)$/.test(n)) return null; const ng = [...UNGELESEN].length; return { titel: `Gelesen um ${UM} Uhr.`, html: ng ? `<p>Nicht alles ist gelesen. Was fehlt, steht im Haus „${HAUS.zwilling.n}“ mit Namen.</p>` : '', knoepfe: [{ text: `„${HAUS.zwilling.n}“ ansehen`, tun: 'haus:zwilling' }], quelle: 'Stand dieser Stadt' }; };
  const eigene = text => { const n = flach(text); if (!n) return null; try { for (const [rx, f] of EIGEN) if (rx.test(n)) { const a = f(n); if (a) return a; } return bahnhof(n) || alter(n); } catch (e) { console.warn('[planspiel] Josan, eigene Antwort: ' + (e && e.message)); return null; } };

  /* ---------- Das Fenster ---------- */
  const HAUSN = (h, r) => (HAUS[h] ? HAUS[h].n + (r ? ', ' + r : '') : 'diese Stadt');
  const quelleT = q => (typeof q === 'string' ? q : !q ? 'diese Stadt' : q.art === 'zahl' ? (q.haus ? `Haus „${HAUSN(q.haus, q.raum)}“` : 'die Woche dieser Stadt') : { brennt: 'die offenen Fälle dieser Stadt', einspringen: 'Wochenplan dieser Stadt, gerechnet und nicht ausgeführt', wenn: 'Wochenplan dieser Stadt, gerechnet und nicht ausgeführt', entschieden: 'das Gedächtnis des Zwillings' }[q.art] || 'diese Stadt');
  const wort = t => rein(KLAR.fkt(t)), p1 = z => `<p>${wort(z)}</p>`;
  /* Eine Karte zeigt zuerst, wer und womit, und was vorher zu prüfen ist; der Rest klappt auf */
  const karte = k => { const vorn = k.zeilen.length > 4 && k.offen !== true /* ein Auftrag: vor dem Ja steht alles da (S2) */ ? k.zeilen.filter((z, i) => !i || /^(Wer|Vor dem|Nachweis fehlt)/.test(z) || (/^Fahrzeug/.test(z) && !/kein Wechsel/.test(z))) : k.zeilen, rest = k.zeilen.filter(z => !vorn.includes(z)); return `<article class="joka"><div class="split"><b>${wort(k.name)}</b>${k.zahl ? `<span class="pill">${rein(k.zahl)}</span>` : ''}</div>${vorn.map(p1).join('')}${rest.length ? `<details><summary>${[...new Set(rest.map(z => z.split(':')[0]).filter(t => t.length < 14))].join(', ') || 'Mehr dazu'}</summary>${rest.map(p1).join('')}</details>` : ''}</article>`; };
  /* Ein Fall und ein Haus heißen hier wie auf der Tafel */
  const FALLZ = id => FALL.find(f => f.id === id), knopfT = k => { const z = k.ziel || {}, f = z.fall && FALLZ(z.fall); return f ? 'Fall ansehen: ' + KLAR.titel(f) : z.haus && HAUS[z.haus] ? `„${HAUS[z.haus].n}“ ansehen` : wort(k.text); };
  const titelT = a => { const k = (a.knoepfe || []).find(x => x.ziel && x.ziel.fall), f = k && FALLZ(k.ziel.fall), ti = f && String(f.f.ti || ''); return ti && a.titel.startsWith(ti) ? KLAR.titel(f) + rein(a.titel.slice(ti.length).replace(/^: /, '. ')) : wort(a.titel); };
  const feld = () => `<div class="josan-feld"><input id="josanText" type="text" maxlength="300" placeholder="Noch eine Frage …" aria-label="Noch eine Frage an Wily" autocomplete="off"><button data-do="josanFrage:eigen">${ico('chat')}Fragen</button></div><p id="josanSagt" role="status"></p>`;
  /* Wohin die Antwort geht: in das Fenster, oder an die Stelle, von der die Frage kam (smart-tafel.js). hierher(f) gilt für die nächste Frage und alles, was aus ihrer Antwort folgt */
  let PLATZ = null, NAECHST = null; const platzDa = () => !!PLATZ && !!PLATZ.da(), zeigF = h => { if (platzDa()) PLATZ.schreib(h); else fenster('Wily', h); }, auf = () => platzDa() || $('fenster').open;
  function malenF() {
    const a = Z.a, frage = `<p class="jofr">${rein(Z.frage)}</p>`;
    if (Z.stand === 'liest') return zeigF(`<div data-jo="liest">${frage}<div class="sprich" role="status">${ico('chat')}<span>Ich schaue in die Stadt …</span></div></div>`);
    const kn2 = (a.knoepfe || []).map((k, i) => `<button data-do="josanHin:${i}">${ico('next')}<span>${k.tun ? rein(k.text) : knopfT(k)}</span></button>`).join('') + (a.fragen || []).map((k, i) => `<button${k.haupt && i === (a.fragen || []).findIndex(q => q.haupt) ? ' class="joh"' : ''} data-do="josanDu:${i}">${k.haupt ? '' : ico('chat')}<span>${rein(k.text)}</span></button>`).join('');
    zeigF(`<div data-jo="da">${frage}<div class="sprich">${ico('chat')}<span aria-live="polite">${titelT(a)}</span></div>${a.html || ''}${(a.saetze || []).map(p1).join('')}${(a.karten || []).map(karte).join('')}${(a.grenzen || []).map(t => `<p class="hinw">${ico('info')}<span>${wort(t)}</span></p>`).join('')}${kn2 ? `<div class="pl jokn">${kn2}</div>` : ''}<p class="kleinp joq">Quelle: ${rein(quelleT(a.quelle))}. ${a.gelesen ? `${a.alt ? 'Alter Stand' : 'Gelesen'} ${zeit(a.gelesen)}.` : `Stand ${UM} Uhr.`}${a.alt ? ' Die App liest gerade neu.' : ''}</p>${platzDa() ? '' : feld()}<div class="pl"><button data-do="josanApp">${sym('chat', C.mint)}<span>In der App mit Wily weiterfragen</span>${ico('next')}</button></div></div>`);
    if (!platzDa()) $('fenster').scrollTop = 0;
  }
  const zeig = a => { Z = { ...Z, stand: 'da', a }; malenF(); };
  /** true: Die Stadt kümmert sich um die Frage. `weiter`: der Weg in den Assistenten, wenn hier keiner antworten kann. */
  function nimm(text, dazu, weiter) {
    PLATZ = NAECHST; NAECHST = null; if (!da()) return false; const t = String(text || '').replace(/\s+/g, ' ').trim(); if (!t) return false; clearTimeout(uhr); const nr = ++NR; GAB = () => weiter(t); Z = { frage: t, stand: 'liest', a: null, nr };
    const e = eigene(t); if (e) { zeig(e); return true; }
    malenF(); uhr = setTimeout(() => ab(nr), GEDULD); const h = ort(); parent.postMessage({ art: FRAGE, nr, text: t, ...dazu, ...(h ? { hier: h } : {}) }, location.origin); return true;
  }
  /* Wo die Frage gestellt wurde (S2, josanStadt/vertrag.js): Haus und Raum, der offene Fall, oder die Fälle der Tafel. So weiß Wily, worum es geht, ohne dass es jemand dazuschreibt */
  function ort() {
    const o = {}, h = S.haus && HAUS[S.haus], r = h && S.raum != null && h.r[S.raum]; if (h) { o.haus = S.haus; o.name = String(h.n); if (r && r[0]) o.raum = String(r[0]); }
    const D = typeof DOSSIER !== 'undefined' && DOSSIER.jetzt(); if (D) { o.dossier = D; const t = [...new Set((D.dinge || []).filter(x => x.gewaehlt !== false && x.tag).map(x => x.tag))]; if (t.length === 1) o.tag = t[0]; }
    else if (typeof SMARTTAFEL !== 'undefined' && SMARTTAFEL.da()) { const f = ((S.smart || {}).faelle || []).slice(0, S.smartM ? 40 : 3).map(x => x.dossier || { id: x.id, titel: x.titel, ort: x.ort, dinge: [] }); if (f.length) o.faelle = f;   /* ganze Dossiers, in der Folge der Tafel: „Nimm die zweite“ */ }
    return Object.keys(o).length ? o : null;
  }
  /* Drei Fragen, die hier gerade passen: die App schlägt sie vor (josan-hier-fragen). Antwortet sie nicht, gelten die der Seite */
  let FRA = { k: '', l: [] }, FRAK = '', fuhr = 0; const wo = () => JSON.stringify(ort());
  const vorschlaege = () => (FRA.l.length && FRA.k === wo() ? FRA.l : null);
  const fragLesen = () => { if (fuhr) return; fuhr = setTimeout(() => { fuhr = 0; if (!da() || !window.FERTIG) return; const k = wo(); if (k === FRAK) return; FRAK = k; const h = ort(); parent.postMessage({ art: 'josan-hier-fragen-lesen', ...(h ? { hier: h } : {}) }, location.origin); }, 400); };
  addEventListener('message', e => { const d = e.data; if (parent === window || e.source !== parent || e.origin !== location.origin || !d || d.von !== 'josan-app' || d.art !== 'josan-hier-fragen' || !Array.isArray(d.fragen)) return; FRA = { k: FRAK, l: d.fragen.map(q => (typeof q === 'string' ? { text: q, frage: q } : q && q.text ? { text: String(q.text), frage: String(q.frage || q.text) } : null)).filter(Boolean).slice(0, 3) }; dispatchEvent(new Event('josan-fragen')); });
  const ab = nr => { if (nr !== NR) return; clearTimeout(uhr); NR++; const w = GAB; Z = null; w(); };
  addEventListener('message', e => {
    const d = e.data; if (parent === window || e.source !== parent || e.origin !== location.origin || !d || d.von !== 'josan-app' || d.art !== STAND || d.nr !== NR || !Z) return;
    if (!auf()) { clearTimeout(uhr); NR++; Z = null; return; }   /* das Fenster ist zu: Die Antwort drängt sich nicht auf */
    clearTimeout(uhr); const steht = Z.stand === 'da' && !(Z.a && Z.a.wartet); if (steht && !(d.stand === 'antwort' && d.antwort && d.antwort.titel)) return;   /* Eine Antwort darf in mehreren Schritten kommen (S2: vorgeschlagen, eingetragen, zurückgenommen) ; was schon dasteht, nimmt keine leere Meldung weg */
    if (d.stand === 'liest') { uhr = setTimeout(() => ab(d.nr), RECHNET); return; }
    if (d.stand === 'antwort' && d.antwort && d.antwort.titel) zeig(d.antwort); else ab(d.nr);
  });
  /* Die Frage, auf deren Antwort jemand gerade wartet (nur solange das Fenster offen ist), und dieselbe Frage nach dem Tausch */
  const wart = () => (Z && Z.a && Z.a.wartet && $('fenster').open ? Z.frage : '');
  const wieder = t => { if (!t) return; NR++; GAB = () => JOSAN.app(t); Z = { frage: t, stand: 'liest', a: null }; zeig(eigene(t) || { titel: 'Das ist gerade nicht gelesen.', quelle: 'diese Stadt' }); };
  ACT.josanHin = n => { const k = Z && Z.a && (Z.a.knoepfe || [])[n]; if (!k) return; if (k.tun) { zuF(); act(k.tun); } else JOSAN.ziel(k.ziel); };
  ACT.josanEig = () => { const e = eigenZ(); zuF(); if (e && e.tun) act(e.tun); };
  ACT.josanZu = (n, v) => { zuF(); act('fallId:' + v); };
  ACT.josanDu = n => { if (platzDa()) NAECHST = PLATZ; const k = Z && Z.a && (Z.a.fragen || [])[n]; if (k) JOSAN.schicken(k.frage); };
  ACT.josanApp = () => { if (GAB) GAB(); };
  /* dazu: Eine andere Datei der Seite kann eine eigene Antwort anmelden (dossier-telefon.js: „Was fehlt für …?“). Sie bekommt den Satz ohne Umlaute und Zeichen ; null = nicht ihre Frage */
  return { zuerst: eigenZ, zoneF, hierher: f => { NAECHST = f; }, stelle: (z, f) => { if (Z && !(z.nr > (Z.nr || 0))) return; /* begann ein Tausch schon vor der Frage, steht hier noch die vorige: Die neuere gilt, sonst findet ihre Antwort nicht hierher (26.12.2026) */ Z = z; PLATZ = f; GAB = () => JOSAN.app(z.frage); /* Die Stadt wurde getauscht, während Wily rechnete: dieselbe Nummer weiter, sonst findet seine Antwort nicht hierher */ if (z.nr > NR) NR = z.nr; if (z.stand === 'liest') { clearTimeout(uhr); uhr = setTimeout(() => ab(z.nr), RECHNET); } }, dazu: (rx, f) => EIGEN.unshift([rx, f]), flach, da, nimm, eigene, wart, wieder, fragLesen, vorschlaege, get stand() { return Z; } };
})();
