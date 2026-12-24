f='/tmp/claude-0/s/431028195639/scratchpad/sinn/bau-eins/teile/c7-zahlen.js'
t=open(f,encoding='utf8').read()
def eins(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a[:90])
    t=t.replace(a,b)
# 1 · das Fenster: eine Liste, oder ein Baum aus Ursachen, von denen eine offen ist
eins("""    fenster(Z.titel, `<p class="zsatz">${Z.satz || ''}</p>${l ? (n ? `${Z.filter || ''}<div class="liste zliste" data-n="${n}">${teilL.map((q, i) => kopfG(i) + zeile(q)).join('')}</div>${blatt}` : '') :""",
"""    const lt = n && l ? `<div class="liste zliste" data-n="${n}">${teilL.map((q, i) => kopfG(i) + zeile(q)).join('')}</div>${blatt}` : '';
    fenster(Z.titel, `<p class="zsatz">${Z.satz || ''}</p>${Z.baum ? Z.baum(lt) : l ? (Z.vor || '') + lt :""")
eins("""<div class="paar zpaar" style="margin-top:14px">${kn2.join('') || kn('zu', 'Schließen', 'check')}</div>`);
  }
  const stand""","""<div class="paar zpaar" style="margin-top:14px">${(Z.knoepfe || kn2).join('') || kn('zu', 'Schließen', 'check')}</div>`);
  }
  const stand""")
eins("""  ACT.zahlS = n => { if (!Z) return; Z.s = Math.max(0, Z.s + n); return zeigen(); };""",
"""  ACT.zahlS = n => { if (!Z) return; Z.s = Math.max(0, Z.s + n); zeigen(); const e = Z.baum && $('fenster').querySelector('.staur.auf'); if (e) e.scrollIntoView({ block: 'start' }); };
  /* eine Ursache auf oder zu: Die Zeile, die du antippst, bleibt genau dort, wo dein Finger ist */
  ACT.zahlU = (n, v, w, s) => { if (!Z || !Z.uh) return; const k = s.slice(s.indexOf(':') + 1), f = $('fenster'), sel = `.staur[data-do="zahlU:${k}"]`, a = f.querySelector(sel), y = a ? a.getBoundingClientRect().top : 0, oben = f.scrollTop; ursachen(Z.uh, Z.uk, Z.uo === k ? '' : k); const e = f.querySelector(sel); f.scrollTop = oben; if (e) { f.scrollTop += e.getBoundingClientRect().top - y; e.focus({ preventScroll: true }); } };""")
# 2 · die Ursachen als Liste statt als Wand aus Knöpfen
a=t.index("  /* k = Klasse, Klasse.Ursache oder alle */")
b=t.index("  /* Im Gebäude: je Klasse die Zahl und darunter ihre größten Ursachen, mit dem, der dran ist */")
t=t[:a]+"""  /* k = Klasse, Klasse.Ursache oder alle. Eine Ursache: ihre Zeilen. Mehrere: eine Liste der Ursachen, eine davon ist offen (keine Wand aus Knöpfen: PREMIUM.md) */
  function ursachen(h, k, offen) {
    const H = STAU.haus(h), U = STAU.U, l = H.u.filter(q => k === 'alle' || q.kl === k || q.kl + '.' + q.u === k), n = l.reduce((a, q) => a + q.l.length, 0), kl = l.length ? l[0].kl : 'steht', eins = l.length === 1 && k !== 'alle', mehr = l.reduce((a, q) => a + q.m, 0), id = q => q.kl + '.' + q.u, z = zeileU(h);
    const uo = eins ? id(l[0]) : offen === undefined ? (k !== 'alle' && l.length && l[0].l.length <= 12 ? id(l[0]) : '') : offen, da = l.find(q => id(q) === uo), hilft = q => { const w = STAU.wer(q.l, 3, true); return `<p class="kleinp stauh">${U[q.u][2]}${w ? ` <b>Dran: ${w}.</b>` : ''}</p>`; };
    const gleiche = mehr > n ? ` Gleiche stehen in einer Zeile, die Zahl daneben sagt, wie oft: zusammen ${tsd(mehr)} Einträge.` : '';
    const titel = eins ? `${U[l[0].u][0]}: ${tsd(n)}` : k === 'alle' ? `${HAUS[h].n}: ${zahl(n, 'Sache', 'Sachen').replace(/^\\d+/, tsd(n))} nach Ursache` : `${HAUS[h].n}: ${STAU.sache(n, kl)}`;
    const baum = lt => `<div class="staul" data-n="${n}">${STAU.KLR.map(c => { const g = l.filter(q => q.kl === c), W = STAU.KL[c], m = g.reduce((a, q) => a + q.l.length, 0); return !g.length ? '' : `<section style="--t:${W[2]}">${k === 'alle' ? `<h3 class="stauk"><i class="pkt"></i><b>${tsd(m)}</b><span>${m === 1 ? W[0] : W[1]}</span></h3>` : ''}${g.map(q => { const an = id(q) === uo; return `<button class="staur${an ? ' auf' : ''}" data-do="zahlU:${id(q)}" aria-expanded="${an}"><span>${U[q.u][0]}${dran(q)}</span><b>${tsd(q.l.length)}</b>${ico('next')}</button>${an ? `<div class="stauo">${hilft(q)}${lt}</div>` : ''}`; }).join('')}</section>`; }).join('')}</div>`;
    const knoepfe = [k !== 'alle' && H.u.length > l.length ? kn(`zahl:u:${h}:alle`, `Alle ${tsd(H.n)} nach Ursache`, 'list', 'neben') : '', S.haus === h ? kn('zu', 'Schließen', 'check') : kn('zahlAlle', 'Gebäude ansehen', 'city', 'neben')].filter(Boolean);
    return zeigen({ titel, satz: `${eins ? HAUS[h].n + '. ' : ''}${stand()}. ${k === 'alle' ? 'Jede Sache steht einmal da, unter ihrer Ursache.' : STAU.KL[kl][3]}${gleiche}`, fest: 1, vor: eins ? hilft(l[0]) : '', baum: eins ? null : baum, l: da ? da.l.map(z) : [], alle: h, knoepfe, uh: h, uk: k, uo });
  }
"""+t[b:]
# 3 · der Block im Gebäude: Punkt, Zahl, Wort ; darunter Zeilen mit der Zahl rechts
eins("""      return `<section style="--t:${c}"><button class="stauk" data-do="zahl:h:${h}:${k}"><b>${tsd(n)}</b><span>${n === 1 ? w[0] : w[1]}</span>${ico('next')}</button>${l.length === 1 ? `<p class="stauw">${U[l[0].u][0]}${dran(l[0])}</p>` : zeig.map(q => `<button class="stauu" data-do="zahl:u:${h}:${k}.${q.u}"><b>${tsd(q.l.length)}</b><span>${U[q.u][0]}${dran(q)}</span></button>`).join('') + (rest ? `<button class="stauu mehr" data-do="zahl:h:${h}:${k}"><b></b><span>${zahl(rest, 'weitere Ursache', 'weitere Ursachen')}</span></button>` : '')}</section>`; }).join('')}${H.u.length > 1 ? `<button class="mini" data-do="zahl:h:${h}:alle">Alle ${tsd(H.n)} nach Ursache${ico('next')}</button>` : ''}</div>`;""",
"""      return `<section style="--t:${c}"><button class="stauk" data-do="zahl:h:${h}:${k}"><i class="pkt"></i><b>${tsd(n)}</b><span>${n === 1 ? w[0] : w[1]}</span>${ico('next')}</button>${l.length === 1 ? `<p class="stauu ohne"><span>${U[l[0].u][0]}${dran(l[0])}</span></p>` : zeig.map(q => `<button class="stauu" data-do="zahl:u:${h}:${k}.${q.u}"><span>${U[q.u][0]}${dran(q)}</span><b>${tsd(q.l.length)}</b></button>`).join('') + (rest ? `<button class="stauu mehr" data-do="zahl:h:${h}:${k}"><span>${zahl(rest, 'weitere Ursache', 'weitere Ursachen')}</span></button>` : '')}</section>`; }).join('')}${H.u.length > 1 ? kn(`zahl:h:${h}:alle`, `Alle ${tsd(H.n)} nach Ursache`, 'next', 'neben') : ''}</div>`;""")
open(f,'w',encoding='utf8').write(t)
c='/tmp/claude-0/s/431028195639/scratchpad/sinn/bau-eins/stil-w9-stau.css'
s=open(c,encoding='utf8').read()
i=s.index("/* Ein langes Wort trennt sich"); rest=s[i:]
s="""/* ---- Was steht still, warum, bei wem (stau.js) ---- Pieces und Maße aus PREMIUM.md: ein Punkt, eine Zahl, ein Wort ; Zeilen mit der Zahl rechts ; eine feine Linie, keine Kästen */
.stau,.staul{--x1:var(--txt,#eef4f9);--x2:var(--txt2,#a9bccb);--x3:var(--txt3,#8299ab);--hl:var(--haar,#ffffff14);display:grid;gap:var(--a4,16px);margin-top:var(--a3,12px)}.stau section,.staul section{display:grid;align-content:start}
.stauk{display:grid;grid-template-columns:8px auto 1fr auto;align-items:center;gap:0 10px;width:100%;min-height:44px;margin:0;padding:0;border:0;border-radius:var(--r1,8px);background:none;color:var(--x1);text-align:left}
.stauk .pkt{width:8px;height:8px;border-radius:50%;background:var(--t);box-shadow:none}.stauk b{font-size:24px;line-height:28px;font-weight:600;letter-spacing:-.2px;font-variant-numeric:tabular-nums;color:var(--x1)}.stauk span{font-size:15px;line-height:20px;font-weight:600}
.stauu,.staur{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:0 12px;width:100%;min-height:52px;margin:0;padding:7px 0 7px 18px;border:0;border-top:1px solid var(--hl);border-radius:0;background:none;color:var(--x1);text-align:left;font-size:14px;line-height:21px;font-weight:500}
.staur{grid-template-columns:minmax(0,1fr) auto 16px;padding-right:6px}.stauu span,.staur span{min-width:0;overflow-wrap:anywhere}.stauu small,.staur small{display:block;font-size:12.5px;line-height:18px;font-weight:400;color:var(--x2)}
.stauu b,.staur b{font-size:15px;line-height:20px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--x1)}.stauu.mehr{color:var(--x2);min-height:44px}.stauk .ico,.staur .ico{width:16px;height:16px;color:var(--x3);transition:transform var(--ruhig,.18s cubic-bezier(.2,.8,.2,1))}
button.stauk:hover b,button.stauk:hover span,button.stauu:hover span,.staur:hover span{color:#fff}button.stauu:hover,.staur:hover{background:linear-gradient(90deg,transparent,#ffffff08 18px)}.staur.auf{background:var(--p3,#17293b);box-shadow:inset 2px 0 0 var(--t)}.staur.auf .ico{transform:rotate(90deg)}
.stauo{padding:var(--a2,8px) 0 var(--a3,12px) 18px}#fenster .stauh{margin:0 0 var(--a2,8px);font-size:14px;line-height:21px;color:var(--x2,#a9bccb)}#fenster .stauh b{font-weight:600;color:var(--x1,#eef4f9)}
.stau>.neben{width:100%}.staumal{font-variant-numeric:tabular-nums;font-weight:600;color:var(--txt2,#a9bccb)}
@media(prefers-reduced-motion:reduce){.stauk .ico,.staur .ico{transition:none}}
"""+rest
open(c,'w',encoding='utf8').write(s)
