/* ---------- „Zuerst bei dir“: drei bis fünf Dinge je Profil (PROFILE-ZUERST-1223.md) ----------
   Eine Zeile je Punkt: Zahl, das Dringendste davon, ein Klick zur genauen Liste. Quelle ist eine Sorte von Fällen oder ein Raum im eigenen Gebäude.
   Nur was wirklich offen ist, bekommt eine Zeile ; was nicht gelesen ist, steht mit Namen darunter. Wer selbst nicht dran ist, steht dabei. */
const ZUERST = (() => {
  /* [Titel, 'f', Sorten] oder [Titel, 'r', Haus, Raum, 1 = alle Einträge, sonst nur rote und gelbe] */
  const P = {
    el: [['Schichten in Gefahr', 'g'], ['Zusagen fehlen', 'f', 'zusage'], ['Abwesenheit ohne Antwort', 'f', 'antrag'], ['Ohne Feierabend', 'f', 'feierabend'], ['Änderungen am Plan', 'f', 'planaenderung']],
    tl: [['Überfällige Aufgaben', 'f', 'aufgabe'], ['Abwesenheit ohne Antwort', 'r', 'antraege', 'Annahme'], ['Heute abwesend', 'k', 'weg'], ['Jetzt zu tun', 'r', 'teamleiter', 'Jetzt zu tun', 1], ['Schichten in Gefahr', 'g']],
    vw: [['Nachweis fehlt vor dem Einsatz', 'f', 'pflicht'], ['Nachweis abgelaufen', 'f', 'nachweis'], ['Dokumente prüfen', 'r', 'verwaltung', 'Prüfbüro'], ['Läuft bald ab', 'r', 'verwaltung', 'Fristenraum'], ['Abwesenheit ohne Antwort', 'f', 'antrag']],
    pm: [['Stunden ohne Auftrag', 'f', 'stunden'], ['Nachtrag vorbereiten', 'r', 'projekte', 'Nachtrag vorbereiten', 1], ['Nachtrag abrechnen', 'r', 'projekte', 'Nachtrag abrechnen', 1], ['Rechnung fehlt', 'f', 'rechnung'], ['Schichten in Gefahr', 'g'], ['Projekt aufsetzen', 'r', 'projekte', 'Projekt aufsetzen', 1]],
    ln: [['Leistungsnachweise prüfen', 'f', 'ln-pruefen'], ['Leistungsnachweis fehlt', 'f', 'ln-fehlt'], ['Rückstand', 'r', 'berichte', 'Rückstand'], ['Korrektur', 'r', 'berichte', 'Korrektur', 1], ['Rechnung schreiben', 'f', 'rechnung']],
    uk: [['Bett fehlt', 'f', 'unterkunft'], ['Bedarf klären', 'r', 'unterkunft', 'Bedarf klären', 1], ['Aufenthalt bestätigen', 'r', 'unterkunft', 'Aufenthalt bestätigen', 1], ['Problem klären', 'r', 'unterkunft', 'Problem klären', 1], ['Auszug', 'r', 'unterkunft', 'Auszug', 1]],
    fg: [['Schichten ohne Fahrt', 'r', 'fahrgemeinschaft', 'Ohne Fahrt', 1], ['Auto fällt aus', 'f', 'fahrzeug|tuev'], ['Vorschlag entscheiden', 'r', 'fahrgemeinschaft', 'Vorschlag entscheiden', 1], ['Zusagen der Mitfahrer', 'r', 'fahrgemeinschaft', 'Zusagen holen', 1]],
    fp: [['Fehlt oder darf nicht fahren', 'f', 'fahrzeug|tuev|fahrzeug-bedarf'], ['Schaden und Werkstatt', 'r', 'fuhrpark', 'Panne und Werkstatt', 1], ['Anfrage beantworten', 'r', 'fuhrpark', 'Anfrage beantworten', 1], ['Frist oder Mangel', 'r', 'fuhrpark', 'Prüfen und verlängern'], ['Bereit zur Übergabe', 'r', 'fuhrpark', 'Bereit zur Übergabe', 1]],
    kr: [['Tankanfrage wartet', 'r', 'kraftstoff', 'Angefragt', 1], ['Tankbeleg fehlt', 'r', 'kraftstoff', 'Tankbeleg fehlt', 1], ['Tankbeleg prüfen', 'r', 'kraftstoff', 'Tankbeleg prüfen', 1], ['Rückzahlung offen', 'r', 'kraftstoff', 'Rückzahlung offen', 1]],
    ma: [['Fehlt für eine Schicht', 'f', 'material'], ['Übergabe offen', 'r', 'material', 'Übergabe offen', 1], ['Nachbestellen', 'r', 'material', 'Nachbestellen', 1], ['Rückgabe prüfen', 'r', 'material', 'Rückgabe prüfen', 1], ['Defekt oder verloren', 'r', 'material', 'Defekt oder verloren', 1]],
    qm: [['Einweisung fehlt', 'r', 'qm', 'Einweisungsraum', 1], ['Nachweis fehlt vor dem Einsatz', 'f', 'pflicht'], ['Neue Meldung', 'r', 'qm', 'Annahme', 1], ['Maßnahme überfällig', 'r', 'qm', 'Werkraum'], ['Wirkung prüfen', 'r', 'qm', 'Prüfraum', 1]],
    st: [['Rechnung fehlt', 'f', 'rechnung'], ['Kosten ohne Baustelle', 'r', 'statistiker', 'Sortierraum'], ['Zahlen passen nicht zusammen', 'r', 'statistiker', 'Klärung', 1]]
  };
  const R = { x: 0, w: 1 }, titel = f => KLAR.fkt(KLAR.titel(f)), wer = f => (f.f.lage || {}).wer || f.wer, MEM = new Map();
  function punkt(q) {
    const [t, art, a, b, alle] = q;
    if (art === 'g') { const A = UEBER.lage(); return { t, l: A && A.rot.length ? A.rot : A ? [] : null, erst: A && A.rot[0] ? `${A.rot[0].bn}: ${A.rot[0].gr || 'nicht vollständig'}` : '', do: 'uebL:rot', dran: 'el' }; }
    if (art === 'k') { const v = UEBER.ansicht(a)[0]; return { t, l: v ? v.l : null, erst: v && v.l && v.l[0] ? v.l[0].t : '', do: `ueb:${a}:0` }; }
    if (art === 'f') {
      if (UNGELESEN.has('faelle')) return { t, l: null }; const so = a.split('|'), l = UEBER.ordne(FALL.filter(f => so.includes(KLAR.sorte(f)))).map(x => x.f); if (!l.length) return { t, l };
      const f = l[0], liste = l.length === 1 ? ZAHLEN.ausFall(f) : null, um = Math.min(...l.map(f => (KLAR.gruppe(f) === 0 ? KLAR.offen(f)[0].von : Infinity))); return { t, um: um < Infinity ? um : null, l: liste && liste.length > 1 ? liste : l, f, eins: l.length === 1, erst: `${titel(f)}, ${UEBER.zeit(f)}`, dran: f.werc, werT: wer(f), fl: l };
    }
    const r = HAUS[a] && HAUS[a].r.find(x => x[0] === b); if (!r || r[9]) return { t, l: null };
    const l = r[3].filter(d => alle || /^[xw]$/.test(OBJ[d].z)).sort((x, y) => (R[OBJ[x].z] ?? 2) - (R[OBJ[y].z] ?? 2)); return { t, l, h: a, erst: l.length ? (o => (o.n.endsWith(t) ? String(o.g || '').replace(/\.$/, '') : '') || o.n)(OBJ[l[0]]) : '', satz: r[1] }; /* „5 Kosten ohne Baustelle“ unter der Überschrift „Kosten ohne Baustelle: 5“ sagte zweimal dasselbe: Dann steht dort der Grund */
  }
  const punkte = p => { if (!P[p]) return []; if (!MEM.has(p)) MEM.set(p, P[p].map((q, i) => { let x; try { x = punkt(q); } catch (e) { x = { t: q[0], l: null }; } return { ...x, i, n: x.l ? x.l.length : null }; })); return MEM.get(p); };
  /* Was eine Schicht sperrt, steht vorn, nach ihrer Uhrzeit, auch wenn gerade ein anderer dran ist (Abnahme, 23.12.2026: Der TÜV für morgen, 07:00 Uhr, stand an vierter Stelle).
     Sonst ist, was ein anderer erledigt, nie die erste Meldung: zuerst das Eigene, darin die Reihenfolge der Tabelle. um: Beginn der ersten Schicht, die der Punkt sperrt */
  const offen = (p = S.profil) => punkte(p).filter(q => q.n).sort((a, b) => (a.um == null) - (b.um == null) || (a.um != null ? a.um - b.um : 0) || (!!a.dran && a.dran !== p) - (!!b.dran && b.dran !== p) || a.i - b.i), eigen = p => offen(p).find(q => q.um != null || !q.dran || q.dran === (p || S.profil));
  const befehl = q => q.do || (q.f && q.eins && q.n === 1 ? 'fallId:' + q.f.id : 'zuerst:' + q.i);
  /* Was im eigenen Haus liegt und kein Fall ist: die Summe der Zeilen, die darunter stehen */
  const haus = p => offen(p).slice(0, 5).filter(q => q.h).reduce((n, q) => n + q.n, 0);
  function auf(i) {
    const q = punkte(S.profil)[i]; if (!q || !q.l) return; const zu = kn('zu', 'Schließen', 'check');
    if (q.f && q.eins) return ZAHLEN.zeigen({ titel: `${q.t}: ${q.n}`, satz: `Stand ${UM} Uhr. ${KLAR.satz(q.f)}`, l: q.l, fall: q.f.id, zusatz: kn('zu', 'Schließen', 'check', 'neben') });
    if (q.f) return ZAHLEN.zeigen({ titel: `${q.t}: ${q.n}`, satz: `Stand ${UM} Uhr. Antippen öffnet den Fall.`, l: q.fl.map(f => ({ t: titel(f), u: `${UEBER.zeit(f)} · dran: ${wer(f)}`, z: f.z, d: -1, do: 'fallId:' + f.id })), fest: 1, zusatz: zu });
    return ZAHLEN.zeigen({ titel: `${q.t}: ${q.n}`, satz: `Stand ${UM} Uhr. ${HAUS[q.h].n}.`, l: q.l.map(d => { const o = OBJ[d]; return { t: o.n, u: [...new Set([o.k, o.u, o.g].filter(Boolean))].slice(0, 2).join(' · '), z: o.z, d }; }), fest: 1, knopf: kn('haus:' + q.h, HAUS[q.h].n + ' öffnen', 'city'), zusatz: kn('zu', 'Schließen', 'check', 'neben') });
  }
  function teilT() {
    const p = S.profil; if (!P[p]) return ''; const l = offen(p), ng = punkte(p).filter(q => q.n == null);
/* Drei Zeilen, ohne Erklärung (Chef, 23.12., 19:40): Was genau dahinter steckt, steht in der Liste, die sich öffnet. Der Rest liegt darunter, zugeklappt. */
    const z = q => `<button class="zeile folge uebz zuerstZ" data-do="${befehl(q)}" data-n="${q.n}"><strong>${q.t}${q.dran && q.dran !== p ? `<small>dran: ${q.werT || PN[q.dran]}</small>` : ''}</strong><span class="st"><b>${tsdZ(q.n)}</b>${ico('next')}</span></button>`, rest = l.slice(3, 5);
    return teil(`<h2 class="uebh">Zuerst bei dir</h2>${l.length ? `<div class="liste">${l.slice(0, 3).map(z).join('')}</div>${rest.length ? `<details class="zuerstM"><summary class="zeile"><strong>Alle zeigen (${l.slice(0, 5).length})</strong><span class="st">${ico('next')}</span></summary><div class="liste">${rest.map(z).join('')}</div></details>` : ''}` : `<p>${ng.length ? 'In dem, was gelesen ist, wartet nichts.' : 'Hier wartet gerade nichts.'}</p>`}${ng.length ? `<p class="kleinp">${NGW.replace(/^./, c => c.toUpperCase())}: ${ng.map(q => q.t).join(', ')}.</p>` : ''}`, 'eng uebt" id="ueb-z');
  }
  const tsdZ = n => n.toLocaleString('de-DE');
  return { teil: teilT, haus, offen, eigen, auf, befehl, punkte, da: p => !!P[p] };
})();
window.ZUERST = ZUERST;
ACT.zuerst = n => ZUERST.auf(n);
