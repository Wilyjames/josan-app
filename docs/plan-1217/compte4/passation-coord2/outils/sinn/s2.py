import sys
P = '/tmp/claude-0/s/431028195639/scratchpad/sinn/bau-eins/'
def ers(datei, paare):
    t = open(P + datei, encoding='utf-8').read()
    for a, b in paare:
        n = t.count(a)
        if n != 1:
            sys.exit(f'{datei}: {n}x gefunden: {a[:140]}')
        t = t.replace(a, b)
    open(P + datei, 'w', encoding='utf-8').write(t)
    print(datei, 'ok', len(paare))

ers('teile/c7-zahlen.js', [
    # ein Gebäude: jede Sache einmal ; k = Klasse (steht, wartet, termin, meldung, hinweis) oder Zustand (x, w)
    ("  /* ---------- Gebäude: alles darin, und nur das Rote oder Wartende. Gezählt wie an den Räumen und im Satz des Gebäudes ---------- */\n"
     "  const imHaus = (h, z) => { const l = HAUS[h] ? HAUS[h].r.flatMap(r => r[3]) : []; return z ? l.filter(d => OBJ[d].z === z) : l; };",
     "  /* ---------- Gebäude: alles darin, jede Sache einmal (stau.js). k = eine Klasse: steht, wartet, termin, meldung, hinweis ; oder ein Zustand: x, w ---------- */\n"
     "  const imHaus = (h, k) => (!k ? STAU.alle(h) : STAU.KL[k] ? STAU.haus(h).kl[k] : STAU.alle(h).filter(d => OBJ[d].z === k));"),
    # das Fenster kann nach Ursache ordnen: gr = [{ n, name, hilft, wer }], jede Zeile nennt ihre Gruppe (g)
    ("s = Math.min(Z.s, Math.max(0, Math.ceil(n / PAG) - 1)), teilL = l ? l.slice(s * PAG, (s + 1) * PAG) : [],",
     "s = Math.min(Z.s, Math.max(0, Math.ceil(n / PAG) - 1)), teilL = l ? l.slice(s * PAG, (s + 1) * PAG) : [], kopfG = i => { const q = teilL[i], g = Z.gr && Z.gr[q.g]; if (!g || (i && teilL[i - 1].g === q.g)) return ''; const mitten = !i && s && l[s * PAG - 1].g === q.g; return `<div class=\"ugr\" data-n=\"${g.n}\"${mitten ? ' data-weiter=\"1\"' : ''}><h3 class=\"grp\">${g.name} <small>${mitten ? 'weiter' : tsd(g.n)}</small></h3>${mitten ? '' : `<p class=\"kleinp\">${g.hilft}${g.wer ? ` <b>Dran: ${g.wer}.</b>` : ''}</p>`}</div>`; },"),
    ("`<div class=\"liste zliste\" data-n=\"${n}\">${teilL.map(zeile).join('')}</div>${blatt}`", "`${Z.filter || ''}<div class=\"liste zliste\" data-n=\"${n}\">${teilL.map((q, i) => kopfG(i) + zeile(q)).join('')}</div>${blatt}`"),
    # Gebäude: eine Klasse, eine Ursache oder alles, nach Ursache geordnet
    ("    h: (h, z) => { const l = imHaus(h, z), w = { x: ['blockiert', 'blockiert'], w: ['wartet', 'warten'] }[z]; if (!HAUS[h]) return; return zeigen({ titel: h === 'mitarbeiter' && !z ? zahl(l.length, 'Person', 'Personen') : w ? `${HAUS[h].n}: ${tsd(l.length)} ${l.length === 1 ? w[0] : w[1]}` : `${HAUS[h].n}: ${zahl(l.length, 'Eintrag', 'Einträge')}`, satz: `${stand()}. ${z ? 'Das Dringende steht oben.' : ''}`, l: l.map(ausDing), alle: h }); },",
     "    h: (h, k) => { if (!HAUS[h]) return; if (k) return ursachen(h, k); const l = imHaus(h); return zeigen({ titel: h === 'mitarbeiter' ? zahl(l.length, 'Person', 'Personen') : `${HAUS[h].n}: ${zahl(l.length, 'Eintrag', 'Einträge')}`, satz: stand() + '.', l: l.map(ausDing), alle: h }); },\n"
     "    u: (h, k) => (HAUS[h] ? ursachen(h, k) : undefined),"),
    ("  /* Im Gebäude: wie viele blockiert sind und wie viele warten, jede Zahl öffnet genau diese */\n"
     "  const hausZeile = h => { if (!HAUS[h] || HAUS[h].modul || /^(bs\\.|ma\\.|bed\\.|ort\\.|g\\d|netz|kat)/.test(h)) return ''; const x = imHaus(h, 'x').length, w = imHaus(h, 'w').length; return x || w ? `<div class=\"hzahl\">${x ? `<button data-do=\"zahl:h:${h}:x\" style=\"--t:${C.rot}\"><b>${tsd(x)}</b> blockiert</button>` : ''}${w ? `<button data-do=\"zahl:h:${h}:w\" style=\"--t:${C.gelb}\"><b>${tsd(w)}</b> ${w === 1 ? 'wartet' : 'warten'}</button>` : ''}</div>` : ''; };\n"
     "  /* der Satz des Gebäudes ohne die beiden Zahlen, die jetzt als Knöpfe darunter stehen */\n"
     "  const hausSatz = h => { const a = HAUS[h].a || ''; return hausZeile(h) ? a.replace(/^(?:An \\d+ Stellen? geht es nicht weiter(?:, (?:\\d+ warten|\\d+ Sachen sind noch offen|eine wartet))?|\\d+ Sachen (?:warten|sind noch offen))\\.? ?/, '') : a; };",
     "  /* ---------- Nach Ursache: Was steht, warum, bei wem (stau.js). Jede Zahl öffnet genau so viele Zeilen ---------- */\n"
     "  const zeileU = h => d => { const o = OBJ[d], n = STAU.mal(h, d), g = o.g && o.g.length < 150 ? o.g : o.k || o.u || o.g; return { t: o.n, u: [g, o.u && o.u !== g ? o.u : '', o.v ? 'Dran: ' + o.v : /[Bb]raucht deine? /.test(o.g || '') ? 'Dran: du' : 'niemand genannt', o.f && !(g || '').includes(o.f) ? 'Frist ' + o.f.replace(/^Frist: /, '') : ''].filter(Boolean).map(t => t.replace(/\\.$/, '')).join(' · '), z: o.z, d, r: n > 1 ? `<b class=\"mal\">${tsd(n)} ×</b>` : '' }; };\n"
     "  /* k = Klasse, Klasse.Ursache oder alle */\n"
     "  function ursachen(h, k) {\n"
     "    const H = STAU.haus(h), U = STAU.U, l = H.u.filter(q => k === 'alle' || q.kl === k || q.kl + '.' + q.u === k), n = l.reduce((a, q) => a + q.l.length, 0), nr = zahl, kl = l.length ? l[0].kl : 'steht', eins = l.length === 1 && k.includes('.'), je = q => q.l.reduce((a, d) => a + STAU.mal(h, d), 0), mehr = l.reduce((a, q) => a + je(q), 0);\n"
     "    const wo = k.includes('.') ? H.u.filter(q => q.kl === kl) : l, chip2 = (d, t, z, an, c) => `<button class=\"${an ? 'an' : ''}\" data-do=\"${d}\" style=\"--t:${c}\">${t} <b>${tsd(z)}</b></button>`, ganz = wo.reduce((a, q) => a + q.l.length, 0);\n"
     "    const filter = wo.length > 1 || (eins && H.u.length > 1) ? `<div class=\"ufil\" role=\"group\" aria-label=\"Nach Ursache\">${chip2(`zahl:u:${h}:${k.includes('.') ? kl : k}`, 'Alle', ganz, !k.includes('.'), C.ink)}${wo.map(q => chip2(`zahl:u:${h}:${q.kl}.${q.u}`, U[q.u][0], q.l.length, k === q.kl + '.' + q.u, STAU.KL[q.kl][2])).join('')}</div>` : '';\n"
     "    const titel = eins ? `${U[l[0].u][0]}: ${tsd(n)}` : k === 'alle' ? `${HAUS[h].n}: ${nr(n, 'Sache', 'Sachen').replace(/^\\d+/, tsd(n))} nach Ursache` : `${HAUS[h].n}: ${STAU.sache(n, kl)}`;\n"
     "    return zeigen({ titel, satz: `${eins ? HAUS[h].n + ', ' : ''}${eins ? stand().replace(/^S/, 'S') : stand()}. ${k === 'alle' ? 'Jede Sache steht einmal da, unter ihrer Ursache.' : STAU.KL[kl][3]}${mehr > n ? ` Gleiche stehen in einer Zeile: Zusammen sind es ${tsd(mehr)} Einträge.` : ''}`, fest: 1, filter, gr: l.map(q => ({ n: q.l.length, name: U[q.u][0], hilft: U[q.u][2], wer: STAU.wer(q.l, 3) })), l: l.flatMap((q, g) => { const z = zeileU(h), a = q.l.map(d => ({ ...z(d), g })); return a; }), alle: h });\n"
     "  }\n"
     "  /* Im Gebäude: je Klasse die Zahl und darunter ihre größten Ursachen, mit dem, der dran ist */\n"
     "  const hausZeile = h => {\n"
     "    if (!HAUS[h] || /^(bed\\.|ort\\.|g\\d|netz|kat|lohn)/.test(h)) return ''; const H = STAU.haus(h); if (!H.n) return ''; const U = STAU.U, MAX = 3;\n"
     "    return `<div class=\"stau\" data-n=\"${H.n}\">${STAU.KLR.filter(k => H.kl[k].length).map(k => { const n = H.kl[k].length, l = H.u.filter(q => q.kl === k), c = STAU.KL[k][2], w = STAU.KL[k], zeig = l.length > MAX + 1 ? l.slice(0, MAX) : l, rest = l.length - zeig.length;\n"
     "      return `<section style=\"--t:${c}\"><button class=\"stk\" data-do=\"zahl:h:${h}:${k}\"><b>${tsd(n)}</b><span>${n === 1 ? w[0] : w[1]}</span>${ico('next')}</button>${l.length === 1 && l[0].u !== 'anders' ? `<p class=\"stw\">${U[l[0].u][0] === w[0] ? '' : U[l[0].u][0]}${STAU.wer(l[0].l) ? `<small>${STAU.wer(l[0].l)}</small>` : ''}</p>` : zeig.map(q => `<button class=\"stu\" data-do=\"zahl:u:${h}:${k}.${q.u}\"><b>${tsd(q.l.length)}</b><span>${U[q.u][0]}${STAU.wer(q.l) ? `<small>${STAU.wer(q.l)}</small>` : ''}</span></button>`).join('') + (rest ? `<button class=\"stu mehr\" data-do=\"zahl:h:${h}:${k}\"><b></b><span>${zahl(rest, 'weitere Ursache', 'weitere Ursachen')}</span></button>` : '')}</section>`; }).join('')}${H.u.length > 1 ? `<button class=\"mini\" data-do=\"zahl:h:${h}:alle\">Alle ${tsd(H.n)} nach Ursache${ico('next')}</button>` : ''}</div>`;\n"
     "  };\n"
     "  /* der Satz des Gebäudes ohne den gezählten Teil, der jetzt darunter steht (HAUS[h].zs) */\n"
     "  const hausSatz = h => { const a = HAUS[h].a || '', z = HAUS[h].zs; return z && hausZeile(h) && a.startsWith(z) ? a.slice(z.length).trim() : a; };"),
])
