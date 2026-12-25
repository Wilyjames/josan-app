/* ---------- Jetzt lösen (JUMEAU-1, 24.12.2026 ; Chef, 23:08) ----------
   „Auf einen Knopf drücken, und alle, die ihren Tankbeleg noch nicht geschickt haben, bekommen eine Erinnerung.“
   Die Seite schreibt nichts. Sie nennt der App die Ursache und genau die Dinge, die gerade zu sehen sind ; die App kennt die Knöpfe, die Rechte und die Türen (src/lib/zwilling/loesen/vertrag.js, josan-app).
     LOESEN.zone(ursache, [Dinge], Fall?)   der volle Knopf und die anderen Wege ; nach dem Druck am selben Platz, was getan ist, mit „Rückgängig“
     LOESEN.zeile(ursache, Ding, html, Liste)   dieselbe Zeile wie immer, rechts ihr eigener Knopf
   Ohne die App (Marke fehlt, Schalter aus, ältere Daten) und in der Simulation bleibt alles, wie es war: beide geben nichts dazu.
   data-do: loesung:<Zone>:<Lösung> · loesungZ:<Zone>:<Ding>:<Lösung> · loesungZurueck:<Nr> · loesungOeffnen:<Nr> · loesungJa · loesungNein */
const LOESEN = (() => {
  const KANAL = 'josan-planspiel', MARKE = 'josan-planspiel-loesen-an', GEDULD = 60000, L = x => (Array.isArray(x) ? x : []), rein = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const Z = new Map(), RUF = new Map(); let NR = 0, SCHRITT = null;   /* Z: Zone → { u, l, dinge, knoepfe, zeilen, schon, fertig, laeuft } · SCHRITT: ein Wert oder eine Rückfrage, bevor es losgeht */
  const klar = (t, n) => String(t == null ? '' : t).replace(/&#(\d+);/g, (q, c) => String.fromCharCode(c)).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').slice(0, n);   /* Die Seite trägt fertiges HTML ; die App vergleicht mit dem Namen im Plan */
  const quelle = () => (typeof ZUSATZ !== 'undefined' && ZUSATZ && ZUSATZ.loesen) || null;
  const da = () => { try { return !!quelle() && S.modus === 0 && !S.live && window.parent !== window && window.parent.location.origin === location.origin && sessionStorage.getItem(MARKE) === '1'; } catch (e) { return false; } };
  /** Ein Ding der Seite → die Dinge der App dahinter (eine Zeile kann mehrere zusammenfassen) */
  function dinge(d) { const q = quelle(), o = OBJ[d]; if (!q || !o) return []; if (typeof LOHND !== 'undefined' && LOHND.has(d)) return [{ id: 'lohnschritt:' + LOHND.get(d), name: klar(o.n, 200), ...(o.v ? { dran: klar(o.v, 300) } : {}), ...(o.g ? { grund: klar(o.g, 200) } : {}) }];   /* ein Schritt des Lohn-Monats entsteht erst hier (echt.js) und hat keine Nummer der App (Z4) */
    let i = q.i[d]; if (i == null) { if (!STAU.von(d) || !o.n) return []; i = 'zeile:' + klar(o.n, 200); }   /* die App führt diese Zeile nicht einzeln: Als Aufgabe lässt sie sich trotzdem weitergeben, mit ihrem Titel */ const leute = L(q.p && q.p[d]), namen = STAU.namen(d); return (Array.isArray(i) ? i : [i]).map(id => ({ id, name: klar(o.n, 200), ...(leute.length ? { leute } : {}), ...(namen.length ? { namen: namen.map(x => klar(x, 200)) } : {}), ...(q.a && (q.a[id] || q.a[d]) ? { auch: q.a[id] || q.a[d] } : {}), ...(q.t && q.t[d] ? { tag: q.t[d] } : {}), ...(o.v ? { dran: klar(o.v, 300) } : {}), ...(o.g ? { grund: klar(o.g, 300) } : {}) })); }
  /* Welche Sache der App steht hinter dieser Zeile? Danach findet der neue Rahmen die offene Tafel wieder (JUMEAU-3, 25.12.2026): Manche Sachen heißen gleich (Signale, Fahrzeuge, Baustellen), und wechselt ihre Reihenfolge, führt der Name zur falschen. */
  const nummern = d => dinge(d).map(x => x.id).filter(i => !/^zeile:/.test(i));
  const mitNummer = (ids, h) => { const w = new Set(ids), l = []; OBJ.forEach((o, d) => { if (nummern(d).some(i => w.has(i))) l.push(d); }); const hier = h && HAUS[h] ? new Set(HAUS[h].r.flatMap(r => r[3])) : null, m = hier ? l.filter(d => hier.has(d)) : l, genau = m.filter(d => { const n = nummern(d); return n.length === ids.length && n.every(i => w.has(i)); }); return genau.length ? genau[0] : m.length ? m[0] : -1; };
  const senden = (art, m, ziel) => { const nr = 'l' + Date.now().toString(36) + (++NR); RUF.set(nr, ziel); parent.postMessage({ kanal: KANAL, v: 1, art, nr, ...m }, location.origin); return nr; };
  const schluessel = (u, l) => { let h = 7; for (const x of l) h = (h * 31 + x) >>> 0; return `${u}-${l.length}-${h.toString(36)}`; };
  /* Neue Daten kommen in einem neuen Rahmen an (A4, 25.12.2026): Das Ergebnis des letzten Drucks und sein „Rückgängig“ gehen mit, solange eine der Sachen noch dasteht. */
  let MIT = []; const mitgebracht = (u, D) => { const da = new Set(D.map(x => x.id)), q = MIT.find(x => x.u === u && Date.now() - x.fertig.um < 120000 && x.ids.some(i => da.has(i))); return q ? q.fertig : null; };
  const raus = () => [...Z.values()].filter(z => z.fertig && (z.fertig.ok || z.fertig.zurueckgenommen || L(z.fertig.nicht).length) && Date.now() - z.fertig.um < 120000).map(z => ({ u: z.u, ids: z.dinge.map(x => x.id), fertig: z.fertig })), ruht = () => !SCHRITT && ![...Z.values()].some(z => z.laeuft);
  /* Steht gerade eine Rückfrage zu sehen da, oder läuft ein Druck? Dann tauscht die Bühne nicht (JUMEAU-3, 25.12.2026): Am Rechner ist die Auswahl ein Knopf, kein Feld, und die halb ausgefüllte Rückfrage verschwand mit den neuen Daten. Wer sie offen lässt und weitergeht, hält nichts an */
  const offen = () => { if ([...Z.values()].some(z => z.laeuft)) return true; const e = SCHRITT && zeigt(SCHRITT.z); return !!e && e.getClientRects().length > 0; };
  function zoneVon(u, l, fall, roh = []) {   /* roh: Dinge der App ohne Zeile in der Stadt (ein ganzer Ort, die kommende Woche), aus dem Dossier */
    const k = schluessel(u, l) + (roh.length ? '-r' + schluessel('', roh.flatMap(x => [...String(x.id)].map(c => c.charCodeAt(0)))).slice(1) : '') + (fall ? '-' + String(fall.id).replace(/[^a-z0-9]/gi, '') : ''); let z = Z.get(k); if (z && z.q === quelle()) return z;
    const D = l.flatMap(n => dinge(n)).concat(roh), alt = z; if (!D.length && fall) D.push({ id: 'fall:' + fall.id, name: klar(fall.f.ti, 200) }); if (!D.length) return null;
    z = { k, u, l, q: quelle(), dinge: D, von: new Map(l.map(d => [d, dinge(d).map(x => x.id)])), knoepfe: null, zeilen: {}, schon: {}, fertig: alt && alt.fertig && !alt.fertig.wartet && Date.now() - alt.fertig.um < 120000 ? alt.fertig : mitgebracht(u, D),   /* neue Daten: Das Ergebnis bleibt noch zwei Minuten stehen */
      laeuft: alt ? alt.laeuft : '' }; if (z.fertig && z.fertig.einzeln) { const w = new Set(z.fertig.getan); z.rest = D.filter(x => !w.has(x.id)); } Z.set(k, z); if (Z.size > 40) Z.delete(Z.keys().next().value);
    senden('loesung-lesen', { ursache: u, dinge: D, lernt: true }, { z, art: 'lesen' }); return z;
  }
  /* ---------- Was man sieht ---------- */
  const heute = am => { const t = x => x.toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin' }), d = new Date(am); return !isNaN(d) && t(d) === t(new Date()); };
  /* Das Wort sagt die App mit jedem Druck selbst (worte, aus dem Vertrag). Mehrere Wirkungen nebeneinander heißen zusammen „bearbeitet“, nie „erledigt“. */
  const tat = l => { const w = [...new Set(l.map(q => String(q.wort).replace(/, \d\d:\d\d.*$/, '').replace(/^(An|In) /, x => x.toLowerCase())))]; return w.length === 1 ? rein(w[0]) : 'bearbeitet'; };
  /** Nach dem Druck auf viele: wer übrig bleibt, warum, und der nächste Weg für ihn (V3, JUMEAU-2, 25.12.2026). „17 erinnert“, darunter „Noch 2 offen“ */
  function restT(z, f) {
    const je = new Map(), l = f.nicht.map(([id, g]) => ({ g, n: (z.dinge.find(x => x.id === id) || {}).name || '' })), b = L(z.knoepfe).find(q => q.id !== f.loesung || q.eingabe); l.forEach(x => je.set(x.g, [...(je.get(x.g) || []), x.n]));
    const wer = a => { const w = [...new Set(a.filter(Boolean))]; return w.length > 3 ? `${w.slice(0, 2).map(rein).join(', ')} und ${w.length - 2} weitere` : w.map(rein).join(', '); };
    return `<div class="loes-rest"><p><b>Noch ${l.length} offen</b></p>${[...je].slice(0, 4).map(([g, a]) => `<p class="loes-w">${je.size > 1 ? a.length + '-mal: ' : ''}${rein(g)}${l.length > 1 && wer(a) ? `<small>${wer(a)}</small>` : ''}</p>`).join('')}${b ? `<div class="loes-haupt"><button class="loes-weg" data-do="loesung:${z.k}:${b.id}" title="${rein(b.wirkung)}">${rein(b.knopf)}</button></div>` : ''}</div>`;
  }
  /* „Bei 3 Personen fehlt noch …“ zählt selbst und ist kein Fehler: was noch offen ist, steht grau */
  const nichtT = l => { const m = new Map(); L(l).forEach(q => m.set(q[1], (m.get(q[1]) || 0) + 1)); return [...m].slice(0, 4).map(([g, n]) => (/^Bei (einer|\d+) /.test(g) ? `<p class="loes-w">${rein(g)}</p>` : `<p class="loes-w nein">${l.length > 1 ? n + '-mal: ' : ''}${rein(g)}</p>`)).join(''); };
  /* Eine Menge je Zeile (« 5 × Handlampe · im Lager 1, mindestens 6 ») ; Namen bleiben ein Satz (CSS-BUERO, 25.12.) */
  const mengeT = t => rein(t).replace(/ \(([^()]*\d[^()]*)\)$/, ' · $1'), namenT = l => (l.length && l.every(x => /^\d+(,\d+)? × /.test(x)) ? `<small>${l.slice(0, 12).map(x => `<span class="loes-m">${mengeT(x)}</span>`).join('')}${l.length > 12 ? `<span class="loes-m">und ${l.length - 12} weitere</span>` : ''}</small>` : l.length > 1 ? `<small>${l.slice(0, 12).map(rein).join(', ')}${l.length > 12 ? ` und ${l.length - 12} weitere` : ''}</small>` : '');
  function feld(e) {
    const id = `loes-${rein(e.id)}`, a = `id="${id}" name="${rein(e.id)}"${e.frei ? '' : ' required'}`; if (e.art === 'wahl') return `<label>${rein(e.wort)}<select ${a}>${e.wahl ? `<option value="">Bitte wählen</option>${e.wahl.map(w => `<option value="${rein(w[0])}"${w[3] ? ` data-knopf="${rein(w[3])}"` : ''}>${rein(w[1])}${w[2] ? ` · ${rein(w[2])}` : ''}</option>`).join('')}` : '<option value="">Wird gelesen …</option>'}</select></label>`;
    const vor = e.vor === 'heute' ? new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' }) : e.vor || ''; return `<label>${rein(e.wort)}<input ${a} type="${{ tag: 'date', uhrzeit: 'time', zahl: 'number' }[e.art] || 'text'}"${e.art === 'zahl' ? ' step="any" inputmode="decimal"' : ''} value="${rein(vor)}" autocomplete="off"></label>`;
  }
  const leerT = q => { const e = L(q.b.eingabe).find(x => x.art === 'wahl' && x.wahl && !x.wahl.length); return e ? `<p class="loes-w">${rein(e.wort)}: ${e.ungelesen ? 'Ohne Netz nicht gelesen.' : 'Gerade gibt es dafür nichts zur Auswahl.'}</p><div class="loes-haupt"><button class="loes-weg" data-do="loesungNein">Andere Lösungen zeigen</button></div>` : ''; };
  const schrittT = q => leerT(q) || `${q.b.eingabe ? `<div class="loes-e">${q.b.eingabe.map(feld).join('')}</div>` : ''}<p class="loes-w">${rein(q.b.bestaetigen || q.b.wirkung)}</p><div class="loes-haupt"><button class="loes-ja" data-do="loesungJa">${q.z ? wortT(q.z, q.b) : rein(q.b.knopf)}</button><button class="loes-weg" data-do="loesungNein">Abbrechen</button></div>`;
  /* Höchstens drei Knöpfe auf einmal: der volle und seine Nachbarn. Sind es mehr, bleibt einer daneben, der Rest liegt unter „Weitere Möglichkeiten“ (CSS-BUERO, 25.12.2026) */
  /* „Alle 2 genehmigen“ bei drei Sachen im Fenster stimmt nicht: Der Knopf sagt, wie viele von wie vielen er trifft */
  const wortT = (z, q) => { const m = /^Alle (\d+) /.exec(q.knopf || ''), von = L(z.rest && z.rest.length ? z.rest : z.dinge).length; return rein(m && +m[1] === q.n && q.n < von ? `${q.n} von ${von} ${q.knopf.slice(m[0].length)}` : q.knopf); };
  const knopfT = (z, q) => `<button class="${q.haupt ? 'loes-ja' : 'loes-weg'}" data-do="loesung:${z.k}:${q.id}" title="${rein(q.wirkung)}"${z.laeuft === q.id ? ' aria-busy="true"' : ''}>${wortT(z, q)}</button>`;
  const knoepfeT = z => { const l = z.knoepfe, vorn = DOS.an ? 1 : l.length > 3 ? 2 : 3, r = l.slice(vorn); return l.slice(0, vorn).map(q => knopfT(z, q)).join('') + (r.length ? `<button class="loes-mehr" data-do="loesungMehr:${z.k}" aria-expanded="${!!z.mehr}">${DOS.an ? 'Mehr' : `Weitere Möglichkeiten (${r.length})`}${ico('next')}</button>${z.mehr ? r.map(q => knopfT(z, q)).join('') : ''}` : ''); };
  /* Was die Person hier meist wählt, steht vorn, und sie kann es vergessen lassen (SMART-3, gelernt.js) */
  const lerntT = z => { const q = L(z.knoepfe)[0]; return q && q.gelernt ? `<p class="loes-w">${rein(q.gelernt)} <button class="loes-link" data-do="loesungVergessen:${z.k}">Vergessen</button></p>` : ''; };
  /* Der Beweis: Die App liest nach dem Druck selbst nach (ZWILLING-SMART-3, vertrag.js: loesung-beweis). Eine misslungene Lesung ist nie ein Erfolg ; ohne Nachricht steht hier nichts */
  const beweisT = f => { const b = f.beweis; if (!b || !b.satz) return ''; const w = b.schritte.map(q => q && q.wort).filter(q => q && !String(b.satz).toLowerCase().includes(String(q).toLowerCase()));   /* was der Satz schon sagt, steht nicht noch einmal darunter */
     return `<small class="loes-bw" data-stand="${rein(b.stand)}"><b>${rein(b.satz)}</b>${w.length ? `<span>${w.slice(0, 6).map(rein).join(' · ')}</span>` : ''}${b.stand === 'ungelesen' ? `<button class="loes-mehr" data-do="loesungNach:${f.nr}">Neu lesen</button>` : ''}</small>`; };
  /* Ohne Netz gedrückt (JUMEAU-3, 25.12.2026): Die App hebt den Druck auf und sendet ihn einmal, sobald das Netz da ist. Bis dahin steht hier, dass er wartet, und kein Knopf lädt zum zweiten Mal ein */
  const wartetT = (z, f) => `<div class="loes fertig wartet" role="status"><i></i><p><b>${rein(f.text)}</b><small>Geht von selbst raus, sobald das Netz da ist.</small></p><button class="loes-weg" data-do="loesungWarte:${z.k}"${z.laeuft ? ' aria-busy="true"' : ''}>Abbrechen</button></div>`;
  function innen(z) {
    if (SCHRITT && SCHRITT.z === z) return schrittT(SCHRITT); const f = z.fertig; if (f && f.wartet) return wartetT(z, f);
    const hin = f && f.oeffnen ? `<div class="loes-haupt"><button class="loes-ja" data-do="loesungOeffnen:${f.nr}">${rein(f.oeffnen.text)}</button></div>` : '';
    if (hin && !f.ok) return `<p class="loes-w" role="status">${rein(f.text)}</p>${hin.replace('</div>', (z.knoepfe ? knoepfeT({ ...z, knoepfe: z.knoepfe.map(q => ({ ...q, haupt: false })) }) : '') + '</div>')}`;   /* hier entscheidet nur ein Mensch: der Satz und die Tür dorthin */
    const getan = !f || !f.ok ? '' : `<div class="loes fertig${f.beweis && f.beweis.stand === 'offen' ? ' nochoffen' : ''}" role="status"><i></i><p><b>${rein(f.text)}</b>${namenT(f.namen)}${f.hinweis ? `<small>${rein(f.hinweis)}</small>` : ''}${beweisT(f)}</p>${f.zurueck ? `<button class="loes-weg" data-do="loesungZurueck:${f.nr}"${z.laeuft ? ' aria-busy="true"' : ''}>Rückgängig</button>` : ''}</div>${f.nicht.length ? (f.einzeln || f.zurueckNein ? nichtT(f.nicht) : restT(z, f)) : ''}${hin}`;
    if (getan && f.beweis && f.beweis.stand === 'offen') return getan + (z.knoepfe ? `<div class="loes-haupt">${knoepfeT(z)}</div>` : '');   /* nachgelesen und noch offen: die Knöpfe kommen zurück */
    if (getan && !(f.einzeln && L(z.rest).length)) return getan;   /* nach dem Knopf einer Zeile bleibt oben der Knopf für die übrigen */
    if (getan) return getan + (z.knoepfe ? `<div class="loes-haupt">${knoepfeT(z)}</div>` : '');
    if (!z.knoepfe) return f && f.zurueckgenommen ? `<p class="loes-w" role="status">${rein(f.text).replace(/\.$/, '')}.</p>` : ''; const hs = Object.values(z.schon).filter(q => heute(q.am)), n = hs.length, b = z.knoepfe[0], neu = Object.values(z.schon).sort((a, c) => (a.am < c.am ? 1 : -1))[0];
    return `<div class="loes-haupt">${knoepfeT(z)}</div>${lerntT(z)}${f && !f.ok && !f.zurueckgenommen ? (f.nicht.length ? nichtT(f.nicht) : `<p class="loes-w nein" role="status">${rein(f.text)}</p>`) : f && f.zurueckgenommen ? `<p class="loes-w" role="status">${rein(f.text).replace(/\.$/, '')}.</p>` : z.satz ? `<p class="loes-w">${rein(z.satz)}</p>` : n ? `<p class="loes-w">${n === z.dinge.length ? 'Heute schon ' + tat(hs) : `${n} von ${z.dinge.length} heute schon ${tat(hs)}`}, zuletzt von ${rein(neu.von)}.</p>` : b && !(DOS.an && z.knoepfe.length > 1 && !z.mehr) /* was der volle Knopf bewirkt, steht hinter „Mehr“ und beim Zeigen am Knopf */ ? `<p class="loes-w">${rein(b.wirkung)}</p>` : ''}`;
  }
  function innenZ(z, d) {
    const l = z.von.get(d) || [], s = l.map(x => z.schon[x]).filter(Boolean)[0], b = l.length ? L(z.zeilen[l[0]])[0] : null; const wort = s && (heute(s.am) || s.relais) ? `<span class="loes-s" title="${rein(s.von)}">${rein(s.wort)}</span>` : ''; if (!b || (wort && !s.offen)) return wort;
    return wort + `<button class="loes-z" data-do="loesungZ:${z.k}:${d}:${b.id}" title="${rein(b.knopf)}"${z.laeuft === d + ':' + b.id ? ' aria-busy="true"' : ''}>${rein(b.kurz)}</button>`;
  }
  /* Dieselbe Zone kann im Fenster und auf der Karte der Sache liegen: Es gilt die, die man sieht */
  const zeigt = z => { const l = [...document.querySelectorAll(`[data-loes="${z.k}"]`)]; return l.find(e => e.getClientRects().length) || l[0] || null; };
  function malen(z) { document.querySelectorAll(`[data-loes="${z.k}"]`).forEach(e => { e.innerHTML = innen(z); e.hidden = !e.innerHTML; e.dataset.leer = leer(z); }); document.querySelectorAll(`[data-loesz^="${z.k}:"]`).forEach(e => { e.innerHTML = innenZ(z, +e.dataset.loesz.split(':')[1]); }); }
  const leer = z => (z.knoepfe && !z.knoepfe.length && !z.fertig ? '1' : '');   /* die App hat geantwortet: dafür gibt es keinen Knopf */
  function zone(u, l, fall, roh) { if (!da() || !u) return ''; const z = zoneVon(u, l, fall, roh), h = z ? innen(z) : ''; return z ? `<div class="loes" data-leer="${leer(z)}" data-loes="${z.k}"${h ? '' : ' hidden'}>${h}</div>` : ''; }
  /* Nach dem Druck heißt dieselbe Sache oft anders („abgelehnt“ wird „Zusage fehlt“): Unter der neuen Ursache fände niemand mehr, was gerade getan ist. Das Ergebnis, sein Beweis und „Rückgängig“ bleiben im Dossier stehen, zwei Minuten wie überall (JUMEAU-1, 25.12.2026). ids: die Sachen, schonDa: Ursachen, deren Zone es selbst zeigt */
  function bleibt(ids, schonDa) {
    if (!da()) return ''; const w = new Set(ids), hat = new Set(schonDa), ok = (u, f, l) => !hat.has(u) && f && (f.ok || f.zurueckgenommen) && Date.now() - f.um < 120000 && l.some(i => w.has(i)), aus = new Map();
    for (const z of Z.values()) if (ok(z.u, z.fertig, z.dinge.map(x => x.id))) aus.set(z.fertig.nr, z);
    for (const q of MIT) if (!aus.has(q.fertig.nr) && ok(q.u, q.fertig, q.ids)) { const k = 'war-' + String(q.fertig.nr).replace(/[^a-z0-9]/gi, ''); if (Z.has(k)) continue; const z = { k, u: q.u, l: [], q: quelle(), dinge: q.ids.map(id => ({ id })), von: new Map(), knoepfe: null, zeilen: {}, schon: {}, fertig: q.fertig, laeuft: '' }; Z.set(k, z); aus.set(q.fertig.nr, z); }
    return [...aus.values()].map(z => `<div class="loes" data-loes="${z.k}">${innen(z)}</div>`).join('');
  }
  /* Dasselbe an der Karte einer Sache (sie heißt jetzt anders), und am Gebäude, wenn sie nach dem Druck gar nicht mehr in der Stadt steht: Ohne das verschwand „Rückgängig“ mit den neuen Daten nach wenigen Sekunden (JUMEAU-3, 25.12.2026) */
  const ander = (d, u) => (d == null ? '' : bleibt(nummern(d), u ? [u] : []));
  const weg = () => { if (!da()) return ''; const hier = new Set(Object.values(quelle().i || {}).flat()); return bleibt([...[...Z.values()].filter(z => z.fertig).flatMap(z => z.dinge.map(x => x.id)), ...MIT.flatMap(x => x.ids)].filter(i => !hier.has(i)), []); };
  function zeile(u, d, html, l) { if (!da() || !u || !(d >= 0) || !dinge(d).length) return html; const z = zoneVon(u, l); return z ? `<div class="loes-r">${html}<span class="loes-p" data-loesz="${z.k}:${d}">${innenZ(z, d)}</span></div>` : html; }
  /* ---------- Der Druck ---------- */
  function los(z, b, D, eingabe, an) {
    if (z.laeuft) return; z.laeuft = an; z.fertig = null; malen(z); const nr = senden('loesung-tun', { ursache: z.u, loesung: b.id, dinge: D, ...(an !== b.id ? { zeile: true } : {}), ...(eingabe == null ? {} : { eingabe }) }, { z, art: 'tun', loesung: b.id, einzeln: an !== b.id });
    const warten = () => { const r = RUF.get(nr); if (r && r.wartet) return; if (r && Date.now() - (r.lebt || 0) < GEDULD) return setTimeout(warten, GEDULD); if (r) { z.laeuft = ''; z.fertig = { ok: false, nicht: [], text: 'Die App hat noch nicht geantwortet. Ob es geschrieben ist, siehst du nach dem Neuladen hier.', namen: [] }; malen(z); } }; setTimeout(warten, GEDULD);
  }
  function drueck(z, b, D, an) {
    if (!b || z.laeuft) return; if (!b.eingabe && !b.bestaetigen) return los(z, b, D, null, an); SCHRITT = { z, b, D, an }; malen(z); const e = zeigt(z); if (e) { e.scrollIntoView({ block: 'nearest' }); const q = e.querySelector('input,select,button'); if (q) q.focus(); }
    L(b.eingabe).forEach(f => { if (f.art === 'wahl' && !f.wahl) senden('loesung-wahl', { ursache: z.u, loesung: b.id, feld: f.id, dinge: D }, { z, art: 'wahl', f }); });
  }
  const nurDie = (z, ids) => { const s = new Set(ids); return z.dinge.filter(x => s.has(x.id)); };
  ACT.loesung = (n, v, w, s) => { const t = s.split(':'), z = Z.get(t[1]), b = z && L(z.knoepfe).find(q => q.id === t[2]); if (b) drueck(z, b, nurDie(z, b.dinge), b.id); };
  ACT.loesungZ = (n, v, w, s) => { const t = s.split(':'), z = Z.get(t[1]), l = z ? z.von.get(+t[2]) || [] : [], b = l.length ? L(z.zeilen[l[0]]).find(q => q.id === t[3]) : null; if (b) drueck(z, b, nurDie(z, l), t[2] + ':' + b.id); };
  ACT.loesungVergessen = (n, v, w, s) => { const z = Z.get(s.slice(17)), b = z && L(z.knoepfe)[0]; if (b) senden('loesung-vergessen', { ursache: z.u, loesung: b.id, dinge: z.dinge }, { z, art: 'lesen' }); };
  ACT.loesungMehr = (n, v, w, s) => { const z = Z.get(s.slice(12)); if (!z) return; z.mehr = !z.mehr; malen(z); const b = zeigt(z), k = b && b.querySelector('.loes-mehr'); if (k) k.focus(); };
  ACT.loesungNach = (n, v, w, s) => { const nr = s.slice(12), z = [...Z.values()].find(q => q.fertig && q.fertig.nr === nr); if (!z) return; z.fertig = { ...z.fertig, beweis: { ...z.fertig.beweis, stand: 'liest', satz: 'Wird nachgelesen …' } }; malen(z); parent.postMessage({ kanal: KANAL, v: 1, art: 'loesung-nachlesen', nr: 'n' + (++NR), von: nr }, location.origin); };
  /* Die Wahl sagt es schon: Der volle Knopf nennt, was er eintragen wird (wahl: [Wert, Wort, Zusatz, Knopf]) */
  document.addEventListener('change', e => { const o = SCHRITT && e.target.matches && e.target.matches('.loes-e select') && e.target.selectedOptions[0], j = o && e.target.closest('[data-loes]'), b = j && j.querySelector('[data-do="loesungJa"]'); if (b && (o.dataset.knopf || b.dataset.war)) { b.dataset.war = b.dataset.war || b.textContent; b.textContent = o.dataset.knopf || b.dataset.war; } });
  ACT.loesungNein = () => { const q = SCHRITT; SCHRITT = null; if (q) malen(q.z); };
  ACT.loesungJa = () => {
    const q = SCHRITT; if (!q) return; let w = null; if (q.b.eingabe) { const e = zeigt(q.z), f = [...e.querySelectorAll('input,select')], leer = f.find(x => (x.required && !x.value.trim()) || !x.checkValidity()); if (leer) { leer.focus(); if (leer.reportValidity) leer.reportValidity(); return; } const m = Object.fromEntries(f.map(x => [x.name, x.value.trim()])); w = f.length === 1 && f[0].name === 'f0' ? f[0].value.trim() : m; }
    SCHRITT = null; los(q.z, q.b, q.D, w, q.an); const e = zeigt(q.z); if (e) e.scrollIntoView({ block: 'nearest' });   /* die Rückfrage ist zu und die Tafel kürzer: Das Ergebnis steht da, wo man hinsieht (JUMEAU-3, 25.12.) */
  };
  ACT.loesungOeffnen = (n, v, w, s) => { const nr = s.split(':')[1], z = [...Z.values()].find(q => q.fertig && q.fertig.nr === nr), o = z && z.fertig.oeffnen; if (o) GESTEN.hin([o.pfad, o.schirm, 0, 0, 0, 0, { seg: o.seg, anker: o.anker, monat: o.monat }]); };
  ACT.loesungWarte = (n, v, w, s) => { const z = Z.get(s.split(':')[1]); if (!z || z.laeuft || !z.fertig || !z.fertig.wartet) return; z.laeuft = 'warte'; malen(z); senden('loesung-wartet-weg', { von: z.fertig.nr }, { z, art: 'warte' }); };
  ACT.loesungZurueck = (n, v, w, s) => { const nr = s.split(':')[1], z = [...Z.values()].find(q => q.fertig && q.fertig.nr === nr); if (!z || z.laeuft) return; z.laeuft = 'zurueck'; malen(z); senden('loesung-zurueck', { von: nr }, { z, art: 'zurueck' }); };
  /* Ist inzwischen etwas darauf aufgebaut (ein Tankbeleg), geht „Rückgängig“ weg, bevor jemand drückt: Solange der Knopf zu sehen ist, liest die App still nach. */
  const FRAGT = new Set(); setInterval(() => { if (document.hidden || !da()) return; for (const z of Z.values()) { const f = z.fertig; if (f && f.ok && f.zurueck && !z.laeuft && !FRAGT.has(f.nr) && zeigt(z)) { FRAGT.add(f.nr); setTimeout(() => FRAGT.delete(f.nr), 30000); senden('loesung-zurueck-geht', { von: f.nr }, { z, art: 'geht', von: f.nr }); } } }, 4000);
  window.addEventListener('message', e => {
    const d = e.data; if (e.origin !== location.origin || e.source !== window.parent || !d || d.kanal !== KANAL || !/^loesung-/.test(d.art)) return;
    if (d.art === 'loesung-beweis') { const z = [...Z.values()].find(q => q.fertig && q.fertig.nr === d.von); if (z && !z.fertig.zurueckgenommen) {
      if (d.stand === 'offen' && (z.fertig.beweis || {}).stand !== 'offen') { const o = new Map(L(d.offen)); z.dinge = z.dinge.map(x => (o.has(x.id) ? { ...x, grund: String(o.get(x.id)) } : x)); z.knoepfe = null; senden('loesung-lesen', { ursache: z.u, dinge: z.dinge.filter(x => o.has(x.id)), lernt: true }, { z, art: 'rest' }); }   /* das Problem heißt jetzt anders („nicht angekommen“): Die Knöpfe von vorher passen nicht mehr */
      z.fertig = { ...z.fertig, beweis: { stand: String(d.stand || ''), satz: String(d.satz || ''), schritte: L(d.schritte), offen: L(d.offen) } }; malen(z); } return; }
    if (!RUF.has(d.nr)) return; const r = RUF.get(d.nr), z = r.z;
    if (d.art === 'loesung-knoepfe') { z.knoepfe = L(d.knoepfe); z.zeilen = { ...z.zeilen, ...d.zeilen }; if (!SCHRITT || SCHRITT.z !== z) malen(z); return; }   /* kommt zweimal, wenn die App erst rechnet: Was gerade getippt wird, bleibt */
    if (d.art === 'loesung-zurueck-geht') { RUF.delete(d.nr); FRAGT.delete(r.von); const v = z.fertig; if (d.geht !== false || !v || v.nr !== r.von || !v.zurueck || z.laeuft) return; z.fertig = { ...v, zurueck: false, nicht: [...L(v.nicht), ['', String(d.text || 'Das lässt sich nicht mehr zurücknehmen.')]] }; return malen(z); }
    if (d.art === 'loesung-laeuft') { r.lebt = Date.now(); return; }
    if (d.art === 'loesung-schon') { RUF.delete(d.nr); z.schon = { ...d.schon, ...z.schon }; z.satz = String(d.satz || ''); return malen(z); }
    if (d.art === 'loesung-wartet') {   /* beim Druck oder beim Lesen: Er wartet, oder die App hat inzwischen nein gesagt */
      const q = r.art === 'lesen' ? { z, art: 'tun', einzeln: L(d.dinge).length < z.dinge.length } : r; if (r.art !== 'lesen') { RUF.delete(d.nr); z.laeuft = ''; } if (d.fehler) { z.fertig = { nr: d.von, ok: false, getan: [], nicht: [], namen: [], text: String(d.fehler), um: Date.now() }; } else { RUF.set(d.von, { ...q, wartet: 1 }); z.fertig = { nr: d.von, wartet: true, ok: false, getan: [], nicht: [], namen: [], text: String(d.text || 'Wartet auf das Netz'), um: Date.now() }; } return malen(z);
    }
    if (r.art === 'warte') { RUF.delete(d.nr); z.laeuft = ''; if (d.wartetWeg) { RUF.delete(d.wartetWeg); z.fertig = { nr: d.nr, ok: false, getan: [], nicht: [], namen: [], zurueckgenommen: true, text: String(d.text || ''), um: Date.now() }; } return malen(z); }
    if (d.bleibt) { RUF.delete(d.nr); z.laeuft = ''; if (z.fertig) z.fertig = { ...z.fertig, um: Date.now(), nicht: [['', String(d.text || '')]] }; return malen(z); }   /* ohne Netz: Das Rückgängig bleibt stehen */
    RUF.delete(d.nr); if (d.art === 'loesung-wahl-da') { r.f.wahl = L(d.wahl); r.f.ungelesen = !!d.ungelesen; if (SCHRITT && SCHRITT.z === z) malen(z); return; }
    if (d.art !== 'loesung-stand') return; z.laeuft = ''; const getan = L(d.getan), f = { nr: d.nr, loesung: r.loesung || '', ok: !!d.ok, getan, nicht: L(d.nicht), text: String(d.text || ''), namen: L(d.namen).map(String), hinweis: String(d.hinweis || ''), um: Date.now(), einzeln: !!r.einzeln, zurueck: !!d.zurueck, zurueckgenommen: !!d.zurueckgenommen, oeffnen: d.oeffnen && d.oeffnen.pfad ? d.oeffnen : null };
    if (f.zurueckgenommen) { z.satz = ''; /* „Liegt bei …“ galt der Aufgabe, die es nicht mehr gibt */ getan.forEach(x => { delete z.schon[x]; }); z.fertig = { ...f, ok: false, nicht: [] }; } else if (r.art === 'zurueck') { const v = z.fertig; z.fertig = v && v.ok ? { ...v, zurueck: false, zurueckNein: true, um: Date.now(), nicht: f.nicht.length ? f.nicht : [['', f.text]] } : { ...f, ok: false }; }   /* geht nicht zurück: Was getan ist, bleibt stehen, der Grund darunter, und der Knopf davor wird nicht noch einmal angeboten */
      else { z.fertig = f; const um = new Date(), uz = um.toLocaleTimeString('de-DE', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit' }), W = d.worte || {}; getan.forEach(x => { z.schon[x] = { wort: `${W[x] || 'geschrieben'}, ${uz}`, am: um.toISOString(), von: 'dir' }; }); }
    const rest = z.dinge.filter(x => !z.schon[x.id] || !heute(z.schon[x.id].am)); if (f.ok || f.zurueckgenommen) { z.rest = f.zurueckgenommen ? z.dinge : rest; if (z.rest.length && (r.einzeln || f.zurueckgenommen || f.nicht.length)) { if (!f.zurueckgenommen) z.knoepfe = null; senden('loesung-lesen', { ursache: z.u, dinge: z.rest }, { z, art: 'rest' }); } }
    malen(z); if (typeof PROT !== 'undefined' && (f.ok || f.zurueckgenommen)) PROT.neu({ art: f.zurueckgenommen ? 'zurueck' : 'ausfuehrung', titel: 'In der App: ' + rein(f.text), wer: 'du' });
  });
  return { da, zone, zeile, bleibt, dinge, ruht, offen, raus, nummern, mitNummer, ander, weg, nimm: l => { MIT = L(l); }, sorte: so => { const q = quelle(); return (q && q.s && q.s[so]) || ''; }, zonen: Z };
})();
window.LOESEN = LOESEN;
