import sys
D='/tmp/claude-0/s/431028195639/scratchpad/sinn/bau-jetzt/'
def r(f): return open(D+f,encoding='utf-8').read()
def w(f,t): open(D+f,'w',encoding='utf-8').write(t)
def ers(f,a,b,n=1):
    t=r(f)
    if t.count(a)!=n: print('FEHLT',f,t.count(a),a[:110]); sys.exit(1)
    w(f,t.replace(a,b))
K='klar.js'
# 1 · eine Schicht ohne Nummer im Plan wiederfinden (Baustelle und Beginn)
ers(K,"""const l = [...m.values()].sort((a, b) => a.von - b.von); MEM.set(f.id, l); return l;""","""const l = [...m.values()].sort((a, b) => a.von - b.von); l.forEach(s => { if (s.d < 0) { const q = PLAN().find(x => x.von === s.von && x.bn.toLowerCase() === s.bn.toLowerCase()); if (q) { s.d = q.d; s.std = s.std || q.std; } } }); MEM.set(f.id, l); return l;""")
ers(K,"""  function schichten(f) {""","""  let PL = null; const PLAN = () => PL || (PL = Object.values(ZUSATZ.kern.eo || {}).map(ausDing).filter(Boolean));
  function schichten(f) {""")
ers(K,"""const plan = () => Object.values(ZUSATZ.kern.eo || {}).map(ausDing).filter(Boolean), grundD""","""const plan = PLAN, grundD""")
# 2 · Punkte
ers(K,"""const kurzJahr = t => String(t).replace(new RegExp('(\\\\d\\\\d\\\\.\\\\d\\\\d\\\\.)' + HEUTE().slice(0, 4), 'g'), '$1');""","""const kurzJahr = t => String(t).replace(new RegExp('(\\\\d\\\\d\\\\.\\\\d\\\\d\\\\.)' + HEUTE().slice(0, 4), 'g'), '$1').replace(/(\\d\\d\\.\\d\\d\\.)\\.(?=\\s|$)/g, '$1');""")
ers(K,"""t = t || [fkt(f.f.ti || f.karte[0]), kurzJahr(fkt(f.f.x || ''))]; TX.set(f.id, t);""","""t = t || [fkt(f.f.ti || f.karte[0]), kurzJahr(fkt(f.f.x || ''))]; t[1] = kurzJahr(t[1]); TX.set(f.id, t);""")
# 3 · ein Zeitraum, der vorbei ist, ist keine offene Woche mehr, sondern Büro
ers(K,"""  const gruppe = f => { const s = SORTE(f.id); return EINSATZ.test(s) && offen(f).length ? 0 : WOCHE.includes(s) ? 1 : APP.includes(s) ? 3 : 2; }""","""  const bisTag = f => { const m = / bis (\\d\\d)\\.(\\d\\d)\\.(\\d{4})/.exec(f.f.x || ''); return m ? `${m[3]}-${m[2]}-${m[1]}` : ''; }, vorbeiZ = f => /^(unterkunft|fahrzeug-bedarf|material)$/.test(SORTE(f.id)) && !!bisTag(f) && bisTag(f) < HEUTE();
  const gruppe = f => { const s = SORTE(f.id); return EINSATZ.test(s) && offen(f).length ? 0 : WOCHE.includes(s) && !vorbeiZ(f) ? 1 : APP.includes(s) ? 3 : 2; }""")
ers(K,"""    unterkunft(f, { B }) { return [`${B}: Bett fehlt`, kurzJahr(fkt(f.f.x)).replace('In der App ist kein Haus zugewiesen.', 'Gebucht ist noch keins.')]; },""","""    unterkunft(f, { B }) { const v = vorbeiZ(f), x = kurzJahr(fkt(f.f.x)); return v ? [`${B}: Bett nie eingetragen`, x.replace(/ (braucht|brauchen) /, (_, q) => (q === 'braucht' ? ' brauchte ' : ' brauchten ')).replace('In der App ist kein Haus zugewiesen.', 'In der App steht bis heute kein Haus dafür. Bitte nachtragen, wo geschlafen wurde.')] : [`${B}: Bett fehlt`, x.replace('In der App ist kein Haus zugewiesen.', 'Gebucht ist noch keins.')]; },""")
# 4 · Büro-Sätze
ers(K,"""    tankanfrage(f) { return [fkt(f.f.ti), kurzJahr(fkt(f.f.x)) + ' Die Fahrt wartet auf das Tankgeld.']; },""","""    tankanfrage(f) { const m = /gilt für (.+?) am (\\d\\d)\\.(\\d\\d)\\.(\\d{4})/.exec(f.f.x || ''); return [fkt(f.f.ti), m ? `Zuerst: ${m[1]}, Fahrt am ${m[2]}.${m[3]}. ` + (`${m[4]}-${m[3]}-${m[2]}` < HEUTE() ? 'Die Fahrt ist vorbei, das Tankgeld ist noch nicht freigegeben.' : 'Ohne Freigabe gibt es kein Tankgeld.') : kurzJahr(fkt(f.f.x))]; },
    rechnung(f) { const n = (/^Für (\\d+) Baustellen/.exec(f.f.ti || '') || [])[1], a = /älteste ist (.+?) vom (\\d\\d\\.\\d\\d\\.\\d{4})/.exec(f.f.x || ''), w = (/dieser Woche sind es (\\d+)/.exec(f.f.x || '') || [])[1]; return n ? [`${n} Rechnungen fehlen`, `Für ${n} Arbeitswochen auf Baustellen ist noch keine Rechnung geschrieben${w ? `, ${w} davon sind aus dieser Woche` : ''}.${a ? ` Die älteste: ${a[1]}, ${kurzJahr(a[2])}` : ''}`] : null; },
    dokument(f) { const q = [[/(\\d+) × Eine ersetzte Fassung ist noch als aktuell zugeordnet/, n => (n === 1 ? '1 veraltete Fassung gilt noch als aktuell.' : n + ' veraltete Fassungen gelten noch als aktuell.')], [/(\\d+) × Dokument ohne Zuordnung/, n => (n === 1 ? '1 Dokument gehört' : n + ' Dokumente gehören') + ' noch zu niemandem.'], [/(\\d+) × Versandtes Dokument ohne Rücklauf/, n => (n === 1 ? '1 versandtes Dokument kam' : n + ' versandte Dokumente kamen') + ' nicht zurück.']], x = f.f.x || '', n = (/^(\\d+)/.exec(f.f.ti || '') || [])[1], l = q.map(([r, t]) => (m => (m ? t(+m[1]) : ''))(r.exec(x))).filter(Boolean); return n && l.length ? [`${n} Dokumente nicht in Ordnung`, l.join(' ')] : null; },""")
# 5 · Karte: Zusagen und Anträge zählen ihre Schichten im Titel
ers(K,"""w.text + (s.std ? ' · ' + hs(s.std) : '') + (w.n > 1 ? ` · dazu ${w.n - 1} weitere` : ''), s.d]; }""","""(/^(zusage|antrag)$/.test(SORTE(f.id)) ? 'Zuerst: ' + w.text[0].toLowerCase() + w.text.slice(1) : w.text + (s.std ? ' · ' + hs(s.std) : '') + (w.n > 1 ? ` · dazu ${w.n - 1} weitere` : '')).replace('Zuerst: ' + (/^(mo|di|mi|do|fr|sa|so) /.exec(w.text.toLowerCase()) ? w.text[0].toLowerCase() + w.text.slice(1) : '\\u0000'), 'Zuerst: ' + w.text), s.d]; }""")
# 6 · Vorschlag: im Büro springt niemand ein ; bei fehlenden Zusagen ist er die Absicherung
ers(K,"""    if (GERECHNET(f.id) && !RF()) return { stand: 'rechnet' };""","""    if (gruppe(f) > 1 && GERECHNET(f.id)) return { stand: 'keiner', grund: '' };
    if (GERECHNET(f.id) && !RF()) return { stand: 'rechnet' };""")
ers(K,"""z.push([`${hs(o.std)} gerettet${alle > 1 && n ? ` (${n} von ${alle} Schichten)` : ''}`, 'ok']);""","""if (SORTE(f.id) === 'zusage') z.push([n > 1 ? `deckt die nächsten ${n} Schichten ab, ${hs(o.std)}` : `deckt die nächste Schicht ab, ${hs(o.std)}`, 'ok']); else z.push([`${hs(o.std)} gerettet${alle > 1 && n ? ` (${n} von ${alle} Schichten)` : ''}`, 'ok']);""")
ers(K,"""    return { stand: 'da', i, o, titel: ti, zeilen: z };""","""    const mehrf = doppelt(f, x && x.p); if (mehrf) z.push([`${o.p.length === 1 ? 'dieselbe Person' : 'eine dieser Personen'} ist auch für ${mehrf === 1 ? 'einen anderen Fall' : mehrf + ' andere Fälle'} der Vorschlag`, 'w']);
    return { stand: 'da', i, o, titel: ti, zeilen: z, falls: SORTE(f.id) === 'zusage' };""")
ers(K,"""  /** nur für den offenen Fall (S.fall):""","""  /* Jeder Fall wird für sich gerechnet: Steht dieselbe Person bei mehreren Fällen an erster Stelle, sagt es der Vorschlag. Den gemeinsamen Plan rechnet „Der beste Plan“. */
  function doppelt(f, p) { if (!p || !p.length) return 0; const m = new Set(p); return FALL.filter(q => q !== f && gruppe(q) === 0 && GERECHNET(q.id) && !NEHMEN.von(q.id)).filter(q => { const r = R.fall(q.id), o = r && r.gelesen && r.opt[0]; return o && o.p.some(i => m.has(i)); }).length; }
  /** nur für den offenen Fall (S.fall):""")
# 7 · Handgriff je Sorte: zuerst der, der den Fall löst ; [Name in der App, kurzes Wort für den schmalen Knopf]
ers(K,"""  function griff(f) { if (typeof GESTEN === 'undefined' || !GESTEN.da()) return null;""","""  const HAND = { niemand: ['Schicht besetzen', 'Selbst einteilen'], posten: ['Fehlende Person einteilen', 'Selbst einteilen'], abwesend: ['Ersatz einteilen', 'Selbst einteilen'], 'absage-gemeldet': ['Ersatz einteilen', 'Selbst einteilen'], abgesagt: ['Ersatz einteilen', 'Selbst einteilen'], pflicht: ['Neuen Nachweis hinterlegen', 'Schein eintragen'], fahrzeug: ['Fahrzeug zuordnen', 'Auto zuordnen'], 'fahrzeug-bedarf': ['Fahrzeug zuordnen', 'Auto zuordnen'], tuev: ['Anderes Fahrzeug zuordnen', 'Auto tauschen'], zusage: ['Bestätigung nachfassen', 'Nachfassen'], antrag: ['Abwesenheit entscheiden', 'Entscheiden'], unterkunft: ['Bett zuweisen', 'Bett zuweisen'], material: ['Material klären', 'Material klären'], 'ln-fehlt': ['Leistungsnachweis anfordern', 'Anfordern'], 'ln-pruefen': ['Leistungsnachweis prüfen', 'Prüfen'], feierabend: ['Ist-Zeiten bestätigen', 'Ist-Zeiten'], nachweis: ['Neuen Nachweis hinterlegen', 'Nachweis eintragen'], schaden: ['Fahrzeug-Ereignisse öffnen', 'Ereignisse'], planaenderung: ['Wochenplan öffnen', 'Wochenplan'], tankbeleg: ['An den Tankbeleg erinnern', 'Erinnern'], tankanfrage: ['Tankanfrage entscheiden', 'Entscheiden'], rechnung: ['Leistung abrechnen', 'Abrechnen'], aufgabe: ['Aufgabe als erledigt melden', 'Aufgaben'], stunden: ['Nachtrag für Mehrstunden erfassen', 'Nachtrag'], dokument: ['Datei prüfen', 'Dateien'], traeger: ['Recht je Konto geben', 'Recht geben'] };
  /** → [Befehl, voller Name, kurzes Wort] oder null. Zuerst am Ding selbst (der Bildschirm steht dann schon richtig), sonst der Bildschirm. */
  function griff(f) { if (typeof GESTEN === 'undefined' || !GESTEN.da()) return null; const h = HAND[SORTE(f.id)]; if (h) { const s0 = offen(f)[0]; for (const d of [...(s0 && s0.d >= 0 ? [s0.d] : []), ...L(f.f.ob)]) { const o = OBJ[d], i = o ? L(o.h).indexOf(h[0]) : -1; if (i >= 0 && GESTEN.ziel(d, i) != null) return [`geste:${d}:${i}`, h[0], h[1]]; } if ((ZUSATZ.gesten.n || {})[h[0]] != null) return ['griff:' + h[0], h[0], h[1]]; }""")
ers(K,"""if (i >= 0) return [`geste:${d}:${i}`, o.h[i], d]; } return null; }""","""if (i >= 0) return [`geste:${d}:${i}`, o.h[i], o.h[i]]; } return null; }""")
# 8 · nächster Schritt in Worten
ers(K,"""return q ? { t: fkt(q[0]).replace(/ \\([^)]*\\)$/, ''),""","""return q ? { t: fkt(q[0]).replace(/ \\([^)]*\\)$/, '').replace(/^Rechte: Rechte Setzen$/, 'Rechte setzen').replace(/^Rechte: Je Konto Geben$/, 'Recht für das Konto geben').replace(/^Ablauf von Nachweisen überwachen: /, ''),""")
ers(K,"""frist: q[3] && !/^(sofort|Nicht hinterlegt)$/.test(q[3])""","""frist: q[3] && !/^(sofort|überfällig|Nicht hinterlegt)$/.test(q[3])""")
# 9 · Ereignisse in Worten
ers(K,"""const EREIG = t => fkt(String(t || ''))""","""const EREIG = t => fkt(String(t || '')).replace(/^Vom Zwilling gemeldet\\.?$/, 'Der Zwilling hat den Fall gemeldet').replace(/^Unterkunft-EL-Marke gesetzt/, 'Im Plan markiert: Bett nötig').replace(/^Unterkunft-EL-Marke entfernt/, 'Im Plan gelöscht: Bett nötig').replace(/^Empfänger der Schicht geändert/, 'Eingeteilte Personen geändert').replace(/ — /g, ': ')""")
B='teile/b5-jetzt.js'
ers(B,"""<small class="ob">${v.stand === 'da' ? 'Bester Vorschlag' : 'Das hilft'}</small>""","""<small class="ob">${v.falls ? 'Falls jemand absagt' : v.stand === 'da' ? 'Bester Vorschlag' : 'Das hilft'}</small>""")
ers(B,"""${v.zeilen.slice(0, 3).map(""","""${v.zeilen.slice(0, 4).map(""")
ers(B,"""  if (KLAR.gruppe(f) === 0 || (v.grund && GERECHNET(f.id)))""","""  if (KLAR.gruppe(f) === 0)""")
ers(B,"""const LTT = { zusage: 'Wer noch nicht geantwortet hat', pflicht: 'Wem ein Nachweis fehlt', nachweis: 'Wessen Nachweis abgelaufen ist',""","""const LTT = { zusage: 'Wer noch nicht geantwortet hat', pflicht: 'Diese Woche ohne Nachweis', nachweis: 'Abgelaufene Nachweise',""")
ers(B,"""const l = f.f.lt; if (!l.length) return '';""","""const l = f.f.lt.filter(q => q[0]); if (!l.length) return '';""")
t=r(B); a=t.index("function knoepfe(f) {"); b=t.index("\n}\n",a)+3
t=t[:a]+"""function knoepfe(f) {
  /* Der große Knopf löst den Fall: Kostet er eine Schicht, führt er zum Ersatz ; sonst zu dem Handgriff der App, der ihn erledigt. Daneben der andere Weg und das Haus. */
  const v = KLAR.vorschlag(f), g = KLAR.griff(f), h = HAUS[f.haus], so = KLAR.sorte(f), sim = v.stand === 'da' || v.stand === 'rechnet' || v.stand === 'handgriff', zuerst = sim && (KLAR.gruppe(f) === 0 || !g), auto = /^(fahrzeug|tuev|fahrzeug-bedarf)$/.test(so);
  const haus = cl => kn('haus:' + f.haus, cl ? h.n : h.n + ' öffnen', 'arrow', cl || 'haupt'), sk = cl => kn('modus:2', auto ? 'Lösung prüfen' : 'Ersatz prüfen', 'sim', cl || 'haupt'), gk = cl => kn(g[0], cl ? g[2] : g[1], 'hand', cl || 'haupt');
  const l = zuerst ? [sk(), g ? gk('neben') : '', haus('neben')] : g ? [gk(), sim ? sk('neben') : '', haus('neben')] : [haus()], z = l.slice(1).filter(Boolean);
  return `<div class="tun t-tun">${l[0]}${z.length > 1 ? `<div class="paar">${z.join('')}</div>` : z.join('')}</div>`;
}
"""+t[b:]; w(B,t)
ers(B,"""ACT.mehr = () =>""","""ACT.griff = (n, v, x, s) => { const i = (ZUSATZ.gesten.n || {})[s.slice(6)]; return i == null ? undefined : GESTEN.auf(i); };
ACT.mehr = () =>""")
# Fenster „In Gefahr“: der gemeinsame Plan
ers(B,""": weg ? `<p class="kleinp">Schon verloren""",""": (l.length ? `<div class="paar" style="margin-top:14px">${kn('zu', 'Schließen', 'check', 'neben')}${kn('besterPlan', 'Ein Plan für alle', 'sim')}</div>` : '') + (weg ? `<p class="kleinp">Schon verloren""")
ers(B,"""daran lässt sich nichts mehr ändern.</p>` : ''));""","""daran lässt sich nichts mehr ändern.</p>` : '')));""")
ers(B,"""ACT.faelle = () =>""","""ACT.besterPlan = () => { zuF(); S.sim = 3; return S.modus === 2 ? malen({ alles: true, oben: true }) : modus(2); };
ACT.faelle = () =>""")
C='stil-w0-klar.css'
t=r(C)
t=t.replace("/* Mehr dazu */",""".t-log .log{grid-template-columns:62px 12px 1fr}.t-log .log time{white-space:nowrap}
/* Mehr dazu */"""); w(C,t)
print('gut')
